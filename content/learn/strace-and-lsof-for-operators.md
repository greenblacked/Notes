---
title: "Career 36: Diagnosing a misbehaving process with strace, lsof and /proc"
description: "Reproduce four process failures on a generated sample program and read them with strace, lsof and /proc: missing file, denied access, hang, fd leak."
type: guide
tags:
  - learning
  - linux
  - reliability
created: 2026-12-03
modified: 2026-12-03
draft: false
---

> [!info] Level: middle | Time: about 3 h | You need: [[learn/linux-processes-memory-and-disk|Linux 04: Processes, memory and disk]], [[learn/linux-users-permissions-sudo-and-ssh|Linux 02: Users, permissions, sudo and SSH]] and [[learn/troubleshooting-method|Incidents 01: A troubleshooting method]] | Lab: Lab A, the VM with sudo from [[learn/lab-setup|Start 01: Lab setup]], as a normal non-root user; no cloud resources, no containers

> [!info] What was run, and what only read
> The sample program and every command in the exercises were run once on Linux with strace 6.8 and lsof 4.95.0, in a sandbox that ran them as an unprivileged user. The outputs below are adapted from those runs and are illustrative: your process IDs, timings, descriptor numbers and library paths will differ. That sandbox kernel had no `/proc/sys/kernel/yama/ptrace_scope` file, so nothing here was tested against Yama. Not verified: how much slower your machine runs under strace, how your distribution sets `ptrace_scope`, what a container runtime's default seccomp profile allows, and whether older strace versions accept every flag used here. Check the manual pages in Sources on the version you run.

> [!danger] Sample program only, never a shared or production process
> Everything below traces a program that the lesson generates in a temporary directory, started by you, under your own user. The one listener it needs binds to `127.0.0.1` and stops by itself. Do not point `strace -p` at a process you did not start for this lab. The section on limits explains why, and what to do when a real incident seems to call for it.

A process that misbehaves has usually done one of three things: asked the kernel for something and been refused, asked and not been answered, or asked for more than it gave back. Logs show what the author chose to say about it, and the author often said "could not load configuration" and nothing else. The kernel saw the actual request. `strace` prints each system call a process makes with its arguments and its return value, `lsof` and `/proc` show what the process holds right now, and between them the vague message turns into a path, an error code, a socket or a count.

The story below is an invented one, about an invented team and a small program of theirs. A nightly job called `invoice-export` began failing after a server rebuild, with a one-line message in its log and nothing else. The logs told them the job could not read something. The first conversation was about attaching to the live process, because that felt fast. The lead asked for the other approach: reproduce the failure under strace from a clean start, and touch the running worker only with a written reason. That cost most of a morning, because the reproduction had to match the service account, the working directory and the environment, and the first try matched none of them.

This lesson follows that case and then has you repeat the four failures on a generated sample program, with a prediction before every trace, in the habit of the troubleshooting method.

## What you will learn

- What `strace`, `lsof` and `/proc` each show, what each costs the target, and why that ordering decides what you reach for first.
- How to read a trace line: the call, its arguments, the return value and the error name.
- How to find the one relevant failure among the harmless ones a program makes at startup.
- How to tell a program that is blocked in a call from one that is working, and what a socket stuck in a call looks like from outside.
- How to separate a real file descriptor leak from output that only looks like one.
- The limits that apply before you attach to anything you do not own: privacy of the output, slowdown, disk use and who must approve.

## Three views of one process

`/proc/<pid>` is the cheapest. The kernel generates it on read, nothing in the target stops, and the target does not know. Read `status` for the state, `limits` for the descriptor ceiling, `fd/` for what is open and `cmdline` for how it was started. [[learn/linux-processes-memory-and-disk|Linux 04]] covers the basics, so this lesson only leans on `fd/` and `limits`. Entries such as `fd/` and `environ` are restricted to the owner (they follow the ptrace access check) and to root, so a normal user cannot read another user's `fd/` directory. Files such as `status`, `cmdline` and `limits` are normally readable by any user unless `/proc` is mounted with `hidepid`.

`lsof` is a reader of the same kernel information, laid out for people: each open file with its type, its mode, its path or socket endpoints. It does not stop the target either, but on a busy machine it can take a long time, because it walks a lot of state. Name the process with `-p` and turn off name lookups with `-n -P`, or it may try to resolve every address and port to a name.

`strace` works differently from the other two. It uses the `ptrace` mechanism: the kernel stops the target at each traced system call, hands control to strace to print it, and lets the target go on. That is why you see arguments and results nobody logged, and also why the target runs slower, sometimes by a lot. Only one tracer can attach to a process at a time, so strace fails on a process that a debugger already holds. The rule that follows is the order of the sections below: read `/proc` and `lsof` first, and use strace when you know which question it should answer.

| View          | Stops the target?                | Shows                               | Reach for it when                             |
| ------------- | -------------------------------- | ----------------------------------- | --------------------------------------------- |
| `/proc/<pid>` | No                               | State, limits, open descriptors     | Always first; it is nearly free               |
| `lsof -p`     | No, though it can be slow        | Files and sockets with paths, modes | You need names for the descriptors            |
| `strace`      | Yes, at every traced system call | Each call, its arguments and result | You need to know what the program asked for   |
| `strace -c`   | Yes, still                       | Counts, time and errors per call    | You want a cheap overview before a full trace |

### Reading one line

A trace line is the system call, its arguments in the C form, then `=` and the return value. A failed call returns `-1` and strace adds the error name and its text:

```text
openat(AT_FDCWD, "/tmp/lab.x/conf/settings.ini", O_RDONLY|O_CLOEXEC) = -1 ENOENT (No such file or directory)
```

Read it left to right: the program asked to open that path for reading and the kernel said the path does not exist. Three error names carry most of the cases in this lesson. `ENOENT` means a component of the path does not exist. `EACCES` means the path exists and the permission checks refused the caller, which includes a missing search (`x`) bit on a directory along the way. `EMFILE` means the process has reached its own limit on open descriptors. The `-1` is never an error in the sense of a bug. It is a normal return that the program should have handled, and the interesting question is what it did next.

Two details cause confusion. A call that has not returned yet is printed without its result, and the line stays unfinished until it does, which is exactly what a blocked call looks like. And a call can fail legitimately all the time: a program searching a list of directories for a library fails with `ENOENT` on every directory except the last. That second point is the one the team lost an hour to.

## The case, and where it went sideways

`invoice-export` is a small job that reads a settings file, reads a credentials file, calls an internal backend over TCP and writes a report. After the rebuild it failed in three different ways over two days, which is why this lesson has four exercises and not one. (The program in the lab is a reduced stand-in with the same four symptoms; the team's was larger.)

### The first trace was full of noise

They reproduced under `strace -f -e trace=openat` and found a screenful of failures: library paths, locale files, interpreter configuration files. One engineer read `libpthread.so.0` failing with `ENOENT` and spent an hour on a theory about a missing package. The trace was telling the truth and the theory was wrong, because the dynamic loader tries several directories in turn and the failures were each a miss on the way to a hit. Nothing was missing. The relevant line was the last failure before the program exited, and it named a path under the job's own directory. Their fix was to filter the trace to the paths the job owns and to read failures near the exit, not at the top.

The settings file had been moved by the rebuild. The decision at this point was a narrow one: restore the file where the job expected it, or change the job's configuration to point at the new location. They did the second, in the job's own settings, because the rebuild's new layout was intended and moving files back to suit one job would have undone it.

### The second failure only reproduced for the right user

The next day the job failed reading the credentials file. A reproduction run as root succeeded, because root passes almost every file permission check, and the team lost half an hour concluding the problem had gone away. Run as the service account, the trace showed `EACCES` on the credentials path. The file existed and was readable by its owner, but the rebuild had left it owned by another account. The trace pointed at ownership, not at the mode. Someone also proposed injecting the error with `-e inject=` to rehearse how the program handles `EACCES`, which shows what the message looks like but proves nothing about the permission model. The actual repair was a `chown` to the service account, followed by a rerun as that account.

### The third failure was a hang, and watching it changed it

Then the job began stalling for minutes. An engineer attached strace to the live process on the production host, which the lead had asked them not to do without a ticket, and wrote the trace to a terminal with a long `-s` so strings would not be cut. Two things went wrong. The slowdown from tracing changed the timing enough that the stall stopped for the several minutes that strace was attached, so the observation hid the symptom it was meant to explain. And the long string limit meant the output included request bytes, among them an API token, which then went into a pasted ticket comment. The token was rotated within the hour, and the cost was the rotation and an uncomfortable review.

The right move at that point would have been the one the lead had asked for: read `/proc/<pid>/status`, `/proc/<pid>/wchan`, `fd/` and `lsof` on the live process, which do not stop it (`/proc/<pid>/stack` needs root, so a normal user will not get it), then reproduce the stall on a copy under strace with a small `-s` and the output in a file only the engineer could read. Exercise 5 shows how little the status, `fd/` and `lsof` reads need.

### The fourth failure was a slow leak that a restart kept hiding

Every few days the job died with "too many open files". A restart cured it, so for weeks the fix was a restart. When they finally watched the descriptor count climb they found a code path that opened a file per record and closed it only on the success branch. They also made a counting mistake worth repeating here: they read the line count of `lsof -p` and compared it to the limit, and the numbers never agreed, because `lsof` also lists the working directory, the program binary and memory-mapped libraries, none of which are descriptors. Count entries in `/proc/<pid>/fd` for descriptors, and use `lsof` to find out what they are.

### What they would do again

They would reproduce before attaching, run the reproduction as the service account every time, filter by owned paths, keep traces in a private file with a short string limit, and compare `/proc/<pid>/fd` with `lsof` before drawing any conclusion about a leak.

## Trade-offs: attach, filter, inject

### Reproduce or attach

Reproducing is slower, and it sometimes fails to reproduce, because the real failure needs production data or a production peer. Attaching to a live process is fast and gives the real thing, but it stops the target at each traced call, it can change timing, it exposes whatever the process handles, and on a shared host it is a change. The team's rule was: reproduce first; attach only with a ticket, a time limit, a named person who will detach, and the `/proc` and `lsof` reads already done. They accepted that this would occasionally cost an hour when attaching would have been faster, because the failure they had actually paid for was the reverse.

### Summary or timestamped trace

`strace -c` counts calls, errors and time per call and prints a table at the end. It is cheap to read and makes an error-heavy or syscall-heavy program obvious. It loses the order, and the order is what tells a missing file from a hang. The team used the summary as a first look and the timestamped trace as the answer.

### A narrow filter or the whole stream

`-e trace=openat` shows only that call, `-e trace=network` shows the network family, and `-e status=failed` shows only calls that returned an error. Narrow filters make a trace readable and small, and that is also their risk: you can filter out the call that explains the failure. Start narrow on the symptom, and widen when the narrow view does not explain it.

### Injection or a real change

`-e inject=openat:error=EACCES` makes the kernel report an error that did not happen, so you can watch the program's error handling without changing a file's mode. It is a good way to learn what the message looks like in a trace. It does not show that your permissions are right, and an injection with no filter hits the loader's calls first. Combine it with `-P <path>` for an exact path, as in exercise 4, and treat it as a rehearsal of the reading, not a test of the fix.

### Trace in a container or give up the trace

A container or a debug pod needs the right to use `ptrace`, which many runtimes withhold by default. Granting a capability such as `SYS_PTRACE` to a pod widens what that pod can do to every process it can see, which is a cost to weigh against what `/proc`, logs and metrics already tell you. [[learn/running-and-debugging-containers|Containers 02]] covers entering a container, and [[learn/kubernetes-probes-resources-and-debugging|Kubernetes 05]] covers ephemeral debug containers. What a default seccomp profile or admission policy allows depends on the runtime and cluster version, so check their documentation instead of assuming.

## Limits before you touch anything real

These are the limits the team wrote down after the token incident. They are general practice with a few details to check on your own systems, not a policy.

- **Stopping.** The target stops at every traced call, so a busy process can become very slow. Measure the effect on a lab process, as exercise 7 does, and do not quote a multiplier from anyone else's machine.
- **Privacy.** A trace of `read`, `write`, `sendto` and `recvfrom` shows data. With a long `-s` it can include tokens, headers, passwords and customer data. Keep `-s` small, write to a file in a directory only you can read, filter to the calls you need, and redact before sharing. Treat a trace file as sensitive until you have read all of it.
- **Disk.** A trace of a busy process grows fast. Write to a filesystem with room and watch it. `-o` is safer than a terminal or a pipe you forgot.
- **Who may attach.** You can trace your own process. Tracing another user's process needs root or a capability, and on kernels with the Yama security module a non-root tracer may be limited to its own descendants (value 1), to nothing at all without CAP_SYS_PTRACE (2), or not allowed at all (3). Whether your host has that module and what it is set to, check there: `cat /proc/sys/kernel/yama/ptrace_scope` fails if the file does not exist.
- **Detaching.** `Ctrl-C` on strace detaches it and the target keeps running. What happens to the target if strace is killed with `SIGKILL` can vary, so test it on a lab process on your kernel before relying on it.
- **`lsof` cost.** Prefer `-p <pid>` with `-n -P`. The `+D` option walks a whole directory tree and is documented as slow, and `-O` is documented as risky; check the manual before using either.
- **Change control.** On a shared or production host, an attach is a change. Use [[standards/production-change-checklist]] for the risk class, the approver, the time limit and the way back, and say in the ticket what the trace will capture.

## Where strace is the wrong tool

If the question is "why is the whole machine slow", the right tool is [[learn/linux-performance-triage-with-mpstat-pidstat-sar-and-psi|Linux 06]], and strace is a later step on one process that triage names. If the process is a managed runtime and the failure is inside its own code, a trace of system calls will show the symptoms at the edge, not the cause. If the target is a hot production service and a ticket cannot be raised in time, prefer `/proc`, `lsof`, logs and metrics, and consider whether a tracer with lower overhead that works inside the kernel is available; check kernel support and its own overhead before trusting it. And if the lab cannot reproduce the failure as the right user in the right directory, fix the reproduction first, because a trace of a different run explains a different failure.

## Hands-on exercises

Run these in Lab A as a normal user, not root, because the permission exercise cannot fail for root. They are zsh and Bash compatible. None uses `exit`, `return`, `set -e` or `set -u`, every wait is bounded and prints a message when it gives up, and every trace goes to a file in the lab directory. The sample program needs Python 3.10 or newer, which a current Ubuntu or Debian lab VM has.

1. **Install the tools and generate the lab.** Check the versions, check that you are not root, and create a temporary directory with the sample program.

   ```bash
   sudo apt install -y strace lsof
   strace -V | head -n 1
   lsof -v 2>&1 | grep revision
   python3 --version
   [ "$(id -u)" -ne 0 ] && echo "user ok: $(id -un)" || echo "STOP: you are root; use a normal user, or the permission exercise will not fail" >&2
   cat /proc/sys/kernel/yama/ptrace_scope 2>&1 | head -n 1
   ```

   Expected output (illustrative):

   ```text
   strace -- version 6.8
       revision: 4.95.0
   Python 3.12.3
   user ok: lab
   1
   ```

   If you see something else: the last line may be `No such file or directory` if your kernel has no Yama module, which is fine; note the value if there is one. With 0 or 1 the exercises work, because strace starts its own child. With 2 only a process with CAP_SYS_PTRACE (in practice root) can trace anything, so as a normal user strace fails with `Operation not permitted`: use a lab VM set to 0 or 1, or lower it for the session with `sudo sysctl kernel.yama.ptrace_scope=1` and restore the old value afterwards. With 3 tracing is disabled until reboot. `STOP: you are root` means switch user before going on. Then create the directory and the program.

   ```bash
   WORK="$(mktemp -d)"
   mkdir -p "$WORK/conf" "$WORK/data" "$WORK/out"
   chmod 700 "$WORK"
   echo "record" > "$WORK/data/records.txt"
   echo "lab-token-not-a-real-secret" > "$WORK/data/token.txt"
   chmod 000 "$WORK/data/token.txt"

   cat > "$WORK/labapp.py" <<'EOF'
   #!/usr/bin/env python3
   """Sample program for the strace and lsof lab. Touches only its own directory and 127.0.0.1."""
   import os, socket, sys, time

   HERE = os.path.dirname(os.path.abspath(__file__))


   def load_config() -> str:
       path = os.path.join(HERE, "conf", "settings.ini")
       try:
           with open(path) as fh:
               return fh.read()
       except OSError:
           print("labapp: could not load configuration", file=sys.stderr)
           sys.exit(2)


   def read_secret_file() -> str:
       path = os.path.join(HERE, "data", "token.txt")
       try:
           with open(path) as fh:
               return fh.read().strip()
       except OSError:
           print("labapp: could not read credentials", file=sys.stderr)
           sys.exit(3)


   def call_backend(port: int, timeout: float | None) -> None:
       sock = socket.create_connection(("127.0.0.1", port))
       sock.settimeout(timeout)
       sock.sendall(b"PING\n")
       print("labapp: waiting for reply", flush=True)
       try:
           data = sock.recv(64)
       except socket.timeout:
           print("labapp: backend did not answer in time", file=sys.stderr)
           sys.exit(5)
       finally:
           sock.close()
       print("labapp: got", data)


   def leak(count: int, close: bool) -> None:
       held = []
       for i in range(count):
           try:
               fh = open(os.path.join(HERE, "data", "records.txt"))
               if close:
                   fh.close()
               else:
                   held.append(fh)
           except OSError as exc:
               print(f"labapp: failed after {i} opens: {exc}", file=sys.stderr)
               sys.exit(4)
           time.sleep(0.01)
       print(f"labapp: holding {len(held)} files", flush=True)
       if not close:
           time.sleep(30)


   def main() -> None:
       mode = sys.argv[1] if len(sys.argv) > 1 else "help"
       if mode == "missing":
           load_config()
       elif mode == "denied":
           read_secret_file()
       elif mode == "hang":
           call_backend(int(sys.argv[2]), float(sys.argv[3]) if len(sys.argv) > 3 else None)
       elif mode == "leak":
           leak(int(sys.argv[2]), close=False)
       elif mode == "tidy":
           leak(int(sys.argv[2]), close=True)
       else:
           print("usage: labapp.py missing | denied | hang PORT [SECONDS] | leak COUNT | tidy COUNT")
           sys.exit(1)
       print("labapp: ok")


   main()
   EOF

   cat > "$WORK/silent_server.py" <<'EOF'
   #!/usr/bin/env python3
   """Accepts connections on 127.0.0.1 and never answers. Stops by itself after a time limit."""
   import socket, sys, time

   port_file, limit = sys.argv[1], int(sys.argv[2])
   srv = socket.socket()
   srv.bind(("127.0.0.1", 0))
   srv.listen(5)
   with open(port_file, "w") as fh:
       fh.write(str(srv.getsockname()[1]))
   srv.settimeout(1.0)
   end = time.monotonic() + limit
   conns = []
   while time.monotonic() < end:
       try:
           conns.append(srv.accept()[0])
       except socket.timeout:
           pass
   EOF
   ls "$WORK"
   ```

   Expected output (illustrative):

   ```text
   conf
   data
   labapp.py
   out
   silent_server.py
   ```

   If you see something else: an empty `labapp.py` means the closing `EOF` line was indented when you pasted, so paste again with `EOF` at the start of its line. The `data/token.txt` file has mode 000 on purpose. The listener binds port 0, so the kernel picks a free port and the server writes the number to a file, and it exits by itself after the time limit you give it.

2. **Run the program untraced and write a prediction.** Each mode fails with a message that names no path. Before you trace, write one sentence per mode: which call you expect to fail, with which error.

   ```bash
   python3 "$WORK/labapp.py" missing; echo "exit=$?"
   python3 "$WORK/labapp.py" denied; echo "exit=$?"
   ```

   Expected output (illustrative):

   ```text
   labapp: could not load configuration
   exit=2
   labapp: could not read credentials
   exit=3
   ```

   If you see something else: `denied` printing `labapp: ok` means the file is readable by you, so check `ls -l "$WORK/data"` and the `id` line from exercise 1; you must not be root. A `SyntaxError` on the type hints means Python older than 3.10.

3. **File not found: read a trace for the one failure that matters.** Trace the failing calls only, following child processes (`-f`), writing to a file.

   ```bash
   strace -f -e trace=openat -e status=failed -o "$WORK/out/missing.trace" python3 "$WORK/labapp.py" missing
   wc -l < "$WORK/out/missing.trace"
   head -n 3 "$WORK/out/missing.trace"
   tail -n 3 "$WORK/out/missing.trace"
   ```

   Expected output (illustrative):

   ```text
   labapp: could not load configuration
   19
   10674 openat(AT_FDCWD, "/usr/local/bin/../lib/glibc-hwcaps/x86-64-v4/libpthread.so.0", O_RDONLY|O_CLOEXEC) = -1 ENOENT (No such file or directory)
   10674 openat(AT_FDCWD, "/usr/local/bin/../lib/glibc-hwcaps/x86-64-v3/libpthread.so.0", O_RDONLY|O_CLOEXEC) = -1 ENOENT (No such file or directory)
   10674 openat(AT_FDCWD, "/usr/local/bin/../lib/glibc-hwcaps/x86-64-v2/libpthread.so.0", O_RDONLY|O_CLOEXEC) = -1 ENOENT (No such file or directory)
   10674 openat(AT_FDCWD, "/usr/local/bin/pybuilddir.txt", O_RDONLY|O_CLOEXEC) = -1 ENOENT (No such file or directory)
   10674 openat(AT_FDCWD, "/tmp/tmp.k3Jx9Qa2Vb/conf/settings.ini", O_RDONLY|O_CLOEXEC) = -1 ENOENT (No such file or directory)
   10674 +++ exited with 2 +++
   ```

   Most of those nineteen lines are the loader and the interpreter searching for libraries and configuration, and they are normal. The failure is the last one before the exit line, and it names a path under your lab directory. Now narrow the trace to the exact path, check it with `ls`, create the file and rerun.

   ```bash
   strace -f -P "$WORK/conf/settings.ini" -e trace=openat -e status=failed -o "$WORK/out/missing2.trace" python3 "$WORK/labapp.py" missing
   cat "$WORK/out/missing2.trace"
   ls -l "$WORK/conf/settings.ini"
   echo "mode=lab" > "$WORK/conf/settings.ini"
   python3 "$WORK/labapp.py" missing; echo "exit=$?"
   ```

   Expected output (illustrative):

   ```text
   labapp: could not load configuration
   11190 openat(AT_FDCWD, "/tmp/tmp.k3Jx9Qa2Vb/conf/settings.ini", O_RDONLY|O_CLOEXEC) = -1 ENOENT (No such file or directory)
   11190 +++ exited with 2 +++
   ls: cannot access '/tmp/tmp.k3Jx9Qa2Vb/conf/settings.ini': No such file or directory
   labapp: ok
   exit=0
   ```

   If you see something else: if the trace file is empty, you probably mistyped the path in `-P`, which matches an exact path and not a directory. If the loader lines look different from the ones above, your interpreter and distribution search other places; the pattern of many misses and one relevant miss near the exit holds. If the program still fails after you create the file, the trace will show the next failing call, so read it again.

4. **Permission denied: the syscall view.** Trace the credentials read as your normal user. Then use `namei -l` from [[learn/linux-users-permissions-sudo-and-ssh|Linux 02]] to see why, and fix the mode.

   ```bash
   strace -f -P "$WORK/data/token.txt" -e trace=openat -o "$WORK/out/denied.trace" python3 "$WORK/labapp.py" denied
   cat "$WORK/out/denied.trace"
   namei -l "$WORK/data/token.txt"
   chmod 600 "$WORK/data/token.txt"
   python3 "$WORK/labapp.py" denied; echo "exit=$?"
   ```

   Expected output (illustrative):

   ```text
   labapp: could not read credentials
   11204 openat(AT_FDCWD, "/tmp/tmp.k3Jx9Qa2Vb/data/token.txt", O_RDONLY|O_CLOEXEC) = -1 EACCES (Permission denied)
   11204 +++ exited with 3 +++
   f: /tmp/tmp.k3Jx9Qa2Vb/data/token.txt
   drwxr-xr-x root root /
   drwxrwxrwt root root tmp
   drwx------ lab  lab  tmp.k3Jx9Qa2Vb
   drwxr-xr-x lab  lab  data
   ---------- lab  lab  token.txt
   labapp: ok
   exit=0
   ```

   The trace tells you the call and the error. `namei` tells you which component of the path to blame. Together they say that the file exists and the owner has no permission bits at all, so the fix is the mode. Now the injection variant, on the settings file that exists. It rehearses how an error looks, and proves nothing about permissions.

   ```bash
   strace -f -P "$WORK/conf/settings.ini" -e trace=openat -e inject=openat:error=EACCES -o "$WORK/out/inject.trace" python3 "$WORK/labapp.py" missing
   cat "$WORK/out/inject.trace"
   ```

   Expected output (illustrative):

   ```text
   labapp: could not load configuration
   11230 openat(AT_FDCWD, "/tmp/tmp.k3Jx9Qa2Vb/conf/settings.ini", O_RDONLY|O_CLOEXEC) = -1 EACCES (Permission denied) (INJECTED)
   11230 +++ exited with 2 +++
   ```

   If you see something else: if `EACCES` does not appear for the first run, you are running as root, which passes the check; use a normal user. If `-e inject` is rejected, your strace is older than the one tested here; check `strace --help` and the manual for your version. Note that the program reports "could not load configuration" for an injected `EACCES`, exactly as it did for a missing file: the program does not distinguish the two, and the trace does.

5. **Stuck on network: read the process without stopping it, then trace.** Start the silent listener, then run the program in the background without any timeout and look at it from outside before you trace anything.

   ```bash
   python3 "$WORK/silent_server.py" "$WORK/port" 120 &
   TRY=1; MAXTRY=10
   while [ ! -s "$WORK/port" ] && [ "$TRY" -le "$MAXTRY" ]; do TRY=$((TRY + 1)); sleep 1; done
   [ -s "$WORK/port" ] && echo "listener on 127.0.0.1:$(cat "$WORK/port")" || echo "listener did not start; read the error above" >&2
   PORT="$(cat "$WORK/port")"

   python3 "$WORK/labapp.py" hang "$PORT" > "$WORK/out/hang.out" 2>&1 &
   sleep 2
   PID="$(pgrep -f "^python3 $WORK/labapp.py hang" | head -n 1)"
   echo "target pid: $PID"
   grep State "/proc/$PID/status"
   ls -l "/proc/$PID/fd"
   lsof -nP -p "$PID" | grep -E "TCP|IPv4"
   ss -tnp 2>/dev/null | grep "pid=$PID,"
   ```

   Expected output (illustrative):

   ```text
   listener on 127.0.0.1:40415
   target pid: 10737
   State:	S (sleeping)
   total 0
   lr-x------ 1 lab lab 64 Dec  3 17:54 0 -> /dev/null
   l-wx------ 1 lab lab 64 Dec  3 17:54 1 -> /tmp/tmp.k3Jx9Qa2Vb/out/hang.out
   l-wx------ 1 lab lab 64 Dec  3 17:54 2 -> /tmp/tmp.k3Jx9Qa2Vb/out/hang.out
   lrwx------ 1 lab lab 64 Dec  3 17:54 3 -> socket:[17910]
   python3 10737 lab    3u  IPv4  17910      0t0     TCP 127.0.0.1:54006->127.0.0.1:40415 (ESTABLISHED)
   ESTAB 0      0      127.0.0.1:54006    127.0.0.1:40415 users:(("python3",pid=10737,fd=3))
   ```

   You learnt three things with no stop: the process is sleeping, not running; it holds an established connection on descriptor 3; and the peer is the listener on that port. The `ss` line is filtered on the target's pid: without that filter, `grep ":$PORT"` also prints the accepted end of the connection, owned by the listener's own pid. A sleeping process with an established socket and nothing else open is waiting for the other end. Now the trace. Stop the stuck process and run it again under strace, with `-yy` so descriptors print with their addresses.

   ```bash
   kill "$PID"
   strace -f -tt -T -yy -s 32 -e trace=connect,sendto,recvfrom,poll -o "$WORK/out/hang.trace" python3 "$WORK/labapp.py" hang "$PORT" > "$WORK/out/hang2.out" 2>&1 &
   sleep 3
   tail -n 2 "$WORK/out/hang.trace"
   ```

   Expected output (illustrative):

   ```text
   10781 17:55:12.007840 sendto(3<TCP:[127.0.0.1:54010->127.0.0.1:40415]>, "PING\n", 5, 0, NULL, 0) = 5 <0.000051>
   10781 17:55:12.008207 recvfrom(3<TCP:[127.0.0.1:54010->127.0.0.1:40415]>,
   ```

   The last line has no `=` and no result. The program sent five bytes, then called `recvfrom` on that socket, and it is still inside that call. It is not failing; it is waiting, and no timeout was ever set. Stop it and run the version with a two-second timeout to see what a bounded wait looks like.

   ```bash
   pkill -f "^python3 $WORK/labapp.py hang"
   sleep 1
   strace -f -tt -T -yy -s 32 -e trace=sendto,poll -o "$WORK/out/hang3.trace" python3 "$WORK/labapp.py" hang "$PORT" 2; echo "exit=$?"
   tail -n 2 "$WORK/out/hang3.trace"
   ```

   Expected output (illustrative):

   ```text
   labapp: waiting for reply
   labapp: backend did not answer in time
   exit=5
   10802 17:55:57.014981 poll([{fd=3<TCP:[127.0.0.1:35044->127.0.0.1:40415]>, events=POLLIN}], 1, 2000) = 0 (Timeout) <2.003083>
   10802 17:55:57.025202 +++ exited with 5 +++
   ```

   If you see something else: `pgrep` printing nothing means the program had already exited, so check `cat "$WORK/out/hang.out"` for the connection error and confirm the listener is still running (it stops after 120 seconds). The first line printed by `ss` may differ in column spacing. A `PID` of more than one number means an earlier run is still alive; list with `pgrep -af labapp` and stop it. This is also where the team's trace of the live process hid the symptom: tracing slows the program and changes its timing, so a stall can disappear while strace is attached.

6. **File descriptor leak: count honestly.** Run the leaking mode under a deliberately low limit, set inside a subshell so that it affects only that subshell.

   ```bash
   ( ulimit -n 64; python3 "$WORK/labapp.py" leak 200 ); echo "exit=$?"
   ```

   Expected output (illustrative):

   ```text
   labapp: failed after 61 opens: [Errno 24] Too many open files: '/tmp/tmp.k3Jx9Qa2Vb/data/records.txt'
   exit=4
   ```

   The program has told you the symptom. Now look at a live one without stopping it, and compare the two counts. The limit of 64 applies only inside the parentheses, so the 50 opens here stay under it.

   ```bash
   ( ulimit -n 64; python3 "$WORK/labapp.py" leak 50 > "$WORK/out/leak.out" 2>&1 ) &
   sleep 2
   PID="$(pgrep -f "^python3 $WORK/labapp.py leak" | head -n 1)"
   echo "descriptors in /proc: $(ls "/proc/$PID/fd" | wc -l)"
   echo "lines from lsof:      $(lsof -nP -p "$PID" | wc -l)"
   grep "open files" "/proc/$PID/limits"
   lsof -nP -p "$PID" | awk 'NR>1 {print $4}' | sed 's/[0-9]*//' | sort | uniq -c
   ls -l "/proc/$PID/fd" | awk '{print $NF}' | sort | uniq -c | sort -rn | head -n 3
   ```

   Expected output (illustrative):

   ```text
   descriptors in /proc: 53
   lines from lsof:      66
   Max open files            64                   64                   files
         1 cwd
         9 mem
        51 r
         1 rtd
         1 txt
         2 w
        50 /tmp/tmp.k3Jx9Qa2Vb/data/records.txt
         2 /tmp/tmp.k3Jx9Qa2Vb/out/leak.out
         1 0
   ```

   Descriptor 0 points at `/dev/null` here because the job was started from a non-interactive shell. In an interactive shell with job control it may be your terminal (`/dev/pts/N`, mode `u`), so the mode tally can read 50 `r` and 1 `u`; the descriptor count of 53 does not change.

   The two counts differ because `lsof` also lists the header, the working directory, the root, the program text and memory-mapped libraries, none of which are descriptors. The count that is compared with the limit is the first one. The path count says which file is held fifty times, which is the thing to hand to the author. To see the failing call, trace the low-limit run and keep only failures.

   ```bash
   pkill -f "^python3 $WORK/labapp.py leak"
   ( ulimit -n 64; strace -f -e trace=openat -e status=failed -yy -o "$WORK/out/leak.trace" python3 "$WORK/labapp.py" leak 200 > /dev/null 2>&1 )
   tail -n 2 "$WORK/out/leak.trace"
   ( ulimit -n 64; python3 "$WORK/labapp.py" tidy 200 ); echo "exit=$?"
   ```

   Expected output (illustrative):

   ```text
   10858 openat(AT_FDCWD</home/lab>, "/tmp/tmp.k3Jx9Qa2Vb/data/records.txt", O_RDONLY|O_CLOEXEC) = -1 EMFILE (Too many open files)
   10858 +++ exited with 4 +++
   labapp: holding 0 files
   labapp: ok
   exit=0
   ```

   The path inside `AT_FDCWD<...>` is the directory you ran the command from, so you will see your own current directory, not necessarily `/home/lab`.

   If you see something else: if the first run reports a different number of opens, that is the interpreter's own descriptors and the limit; the point is that it fails near the limit. If `pgrep` finds nothing, the program finished before you looked, so rerun the second command and look sooner. The `tidy` mode closes each file and succeeds with the same limit, which is the shape of a fix.

7. **Measure what watching costs, on this machine.** Time a loop of cheap system calls with and without strace, then run the summary view. Do not carry the ratio to another machine.

   ```bash
   cat > "$WORK/spin.py" <<'EOF'
   import os
   for _ in range(200000):
       os.stat("/tmp")
   EOF
   time python3 "$WORK/spin.py"
   time strace -f -c -o "$WORK/out/spin.summary" python3 "$WORK/spin.py"
   head -n 4 "$WORK/out/spin.summary"
   ```

   Expected output (illustrative; the sandbox where this was run was far slower under strace than a typical VM may be, so your ratio will differ):

   ```text
   real    0m0.132s
   real    0m11.501s
   % time     seconds  usecs/call     calls    errors syscall
   ------ ----------- ----------- --------- --------- ----------------
    96.31    1.240115           6    200000           newfstatat
   ```

   On x86_64 with glibc 2.33 or newer, Python's `os.stat` shows up as `newfstatat` (or `statx`); older systems show `stat`.

   If you see something else: a large ratio is the point, and it is why a timing-sensitive bug can behave differently under the tracer. Write your own ratio on the plan, labelled with the machine. A summary like this one is a cheap first look when you do not yet know what to filter on, and it still stops the target on every call.

8. **Clean up.** Stop anything left running and remove only the lab directory.

   ```bash
   [ -n "${WORK:-}" ] && pkill -f "$WORK/labapp.py"
   [ -n "${WORK:-}" ] && pkill -f "$WORK/silent_server.py"
   case "${WORK:-}" in */tmp.*) [ -d "$WORK" ] && chmod -R u+rwX "$WORK" && rm -rf "$WORK" ;; *) echo "WORK is not a mktemp path; not removing anything" >&2 ;; esac
   unset WORK PORT PID TRY MAXTRY
   ```

   Expected output (illustrative): none, or a shell line such as `[1]+ Terminated` for a background job.

   If you see something else: `WORK is not a mktemp path` means the variable was lost in a new shell, so delete the directory printed by `mktemp -d` in exercise 1 by hand. The `chmod` first makes sure no directory in the tree has lost its write or search bit, which would block the recursive removal.

## A short checklist for a real incident

Keep this in the ticket or in your notes. It is a template to adapt, not a rule.

```text
Process:            (name, pid, owner, host, how it was started)
Symptom:            (one line, and the first time seen)
Prediction:         (which call, which error, which path or socket, and what would disprove it)
Read without stopping: /proc status, limits, fd count; lsof -nP -p; ss for sockets
Reproduced under strace first? yes/no, and as which user and directory
Attach to live process?  yes/no; if yes: ticket, approver, time limit, who detaches, what it may capture
Trace written to:   (private file, filesystem with room, -s value used)
Redacted before sharing? yes/no
Finding:            (call, error, path or socket, what the program did next)
Fix and recheck:    (change made, rerun as the same user, result)
```

## Common mistakes

- Running the reproduction as root. Root passes most permission checks, so the `EACCES` never appears and the problem seems to have gone.
- Reading startup misses as the bug. The loader and the interpreter fail on many paths before finding the right one. Filter to paths the program owns, and read failures near the exit.
- Forgetting `-f`. A program that forks leaves the interesting calls in its children, and the parent looks idle.
- Attaching to one thread of a multi-threaded program and reading its calls as the whole process.
- Counting `lsof -p` lines as descriptors. Count `/proc/<pid>/fd`, then use `lsof` for names.
- Reading `EAGAIN` on a non-blocking socket as a failure. It is the normal answer to "nothing yet".
- Blaming the network for a timeout that appeared only under the tracer. Compare behaviour with and without it.
- Leaving a trace with tokens or customer data in a shared directory or a ticket comment.
- Setting `ulimit -n` in the shell you work in. In a subshell it affects only that subshell, and a system-wide change is out of scope for a lab.
- Treating an injected error as proof about permissions.

## Check your understanding

1. Why is `/proc/<pid>/fd` the first thing to read, and what does `strace` cost that it does not?
2. In a trace, what does `-1 ENOENT` mean, how does it differ from `-1 EACCES`, and which of the two do you expect for a directory component without the `x` bit?
3. A trace ends with `recvfrom(3<TCP:[...]>, ` and no result. What does that tell you, and what two cheap reads confirm it without stopping the process?
4. `lsof -p` shows 66 lines and `/proc/<pid>/fd` has 53 entries, with a limit of 64. Which number goes against the limit, and what are the extra lines?
5. Why can a reproduction under strace fail to show a hang that production has, and what do you do about it?
6. Give three limits you apply before attaching to a process you did not start.

> [!question]- Answers
>
> 1. It costs nearly nothing and does not stop the target. `strace` stops the target at every traced call, which slows it and can change timing, and it can capture data the process handles.
> 2. `ENOENT` means a component of the path does not exist. `EACCES` means the path was found but the permission checks refused the caller. A directory component without the `x` bit produces `EACCES`, because the caller may not search it.
> 3. The program is blocked inside a call waiting for the other end, with no timeout in force. `/proc/<pid>/status` shows a sleeping state and `lsof -nP -p` or `ss -tnp` shows an established connection to the peer, and neither stops the process.
> 4. The 53 from `/proc` goes against the limit. The extra `lsof` lines are the header, the working directory, the root, the program text and memory-mapped libraries.
> 5. Tracing slows the target and can change timing, so a race or a timeout can behave differently, and the peer or the data may differ from production. Compare with and without the tracer, read `/proc` and `lsof` on the live process first, and record the difference in the report.
> 6. Any three of: get approval and raise a change; set a time limit and name the person who detaches; keep `-s` small and write to a private file; check disk space; avoid it when a debugger already holds the process; check the Yama setting and capabilities; prefer `/proc` and `lsof` first.

## Next steps

This is an optional Going deeper lesson of Stage 11. Previous optional lesson: [[learn/tracing-a-request-through-a-kubernetes-cluster-in-a-lab|Career 35: Tracing one request through a Kubernetes cluster in a lab]]. Next optional lesson: [[learn/running-a-game-day-in-a-lab|Career 37: Designing and running a small game day in a kind lab]].

Senior reading: [[learn/linux-processes-memory-and-disk|Linux 04]] for process states and `lsof +L1`, [[learn/linux-performance-triage-with-mpstat-pidstat-sar-and-psi|Linux 06]] for the triage that leads to a single process, [[learn/network-layers-tcp-and-udp|Networking 01]] for `ss` and the TCP states you saw in exercise 5, [[learn/running-and-debugging-containers|Containers 02]] and [[learn/kubernetes-probes-resources-and-debugging|Kubernetes 05]] for the container and debug-pod versions of this work, and [[standards/production-change-checklist]] for the change record an attach needs. Back to [[learn/index|the learning path]].

## Sources

- strace(1) manual page (https://man7.org/linux/man-pages/man1/strace.1.html): `-f`, `-c`, `-T`, `-tt`, `-y` and `-yy`, `-s`, `-o`, `-P`, `-e trace=`, `-e status=` and `-e inject=`. Read the page for your installed version.
- ptrace(2) manual page (https://www.man7.org/linux/man-pages/man2/ptrace.2.html): how tracing works, the single-tracer rule and the permission model.
- Linux kernel documentation, Yama (https://docs.kernel.org/admin-guide/LSM/Yama.html): `ptrace_scope` and what each value restricts (0 classic, 1 descendants only, 2 admin-only, 3 no attach).
- proc(5) manual page (https://man7.org/linux/man-pages/man5/proc.5.html): `status`, `limits`, `fd` and the access rules for `/proc/<pid>`.
- lsof(8) manual page and the lsof project documentation: `-p`, `-n`, `-P`, `+D`, `-O` and `+L1`.
- errno(3) and open(2) manual pages: the meaning of `ENOENT`, `EACCES` and `EMFILE`.

The sources were not re-checked on 2026-12-03.

## Related

- [[learn/linux-processes-memory-and-disk]]
- [[learn/troubleshooting-method]]
- [[learn/linux-users-permissions-sudo-and-ssh]]
- [[learn/network-layers-tcp-and-udp]]
