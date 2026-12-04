---
title: "Career 46: Reading packet captures in a lab, line by line"
description: "Write a small pcap with a known handshake, retransmission, reset and DNS exchange, read it with tcpdump, explain every line and keep captures private."
type: guide
tags:
  - learning
  - networking
  - security
  - linux
created: 2026-12-03
modified: 2026-12-03
draft: false
---

> [!info] Level: middle | Time: about 3 h | You need: [[learn/network-layers-tcp-and-udp|Networking 01: Layers, TCP, UDP and ports]] and [[learn/dns-resolution|Networking 03: DNS resolution end to end]] | Lab: Lab A (the VM from [[learn/lab-setup|Start 01: Set up your lab]]) with `python3` and `tcpdump` (`sudo apt install tcpdump` on Ubuntu); `tshark` is optional. Reading a capture file needs no root

> [!info] What was run, and what only read
> `make_pcap.py` and `read_pcap.py` were run on 2026-12-03 in a Linux sandbox with Python 3.13; no other Python version was tried. The outputs of exercises 2, 3, 7 and 9 that come from them are copied from those runs, with the temporary directory name replaced. **`tcpdump` and `tshark` were not installed in that sandbox, so neither was run.** Every `tcpdump` and `tshark` output below was worked out from the bytes the script writes and from the tcpdump man page, and is illustrative: spacing, option text and error wording differ between versions, and Ubuntu 24.04 is believed to ship tcpdump 4.99.x, which you should confirm with `tcpdump --version`. `zsh` was not installed either, so the shell lines are plain POSIX-style shell that should behave the same in zsh; check that in Lab A. The optional live capture in exercise 10 was not run. This lesson has no `kubectl` or `helm`, so the `kind-lab` context rule does not apply. Not verified: checksum wording under `-v`, the exact text of the file-format errors, and the `tshark` output shape.

> [!warning] Fixture first, real traffic only with approval
> Everything in exercises 1 to 9 reads a file that you generate. No network traffic is captured and nothing needs root. A capture of real traffic is a copy of other people's data. The capture-privacy rules are listed in their own section below, and the story shows what breaking them looks like.

> [!warning] Not legal or HR advice
> Capturing other people's traffic can fall under interception and data-protection rules, and the rules differ by country and by employer. Get written approval from the service owner and follow your organisation's policy. For a legal or HR question, ask the people responsible for it.

A packet capture is a record of what one network card saw, in the order it saw it. Reading it is a skill that is learned fastest on a file where you already know the answer. If you wrote the handshake, the retransmission, the reset and the DNS lookup yourself, then every line has a known cause, and you can see which parts of a line carry evidence and which parts only look as if they do.

The team here is invented, like its tickets. It ran a nightly upload to a partner, and the uploads sometimes stalled for a moment and sometimes failed at once. The on-call engineer captured traffic on the client VM during a slow run, attached the whole file to the ticket and wrote "firewall is dropping packets, see capture" as the summary. Two things went wrong over the next two days. The capture held real hostnames and a token in a plain-HTTP header, and it was now readable by everyone who could see the ticket. And the claim in the summary was a reading of the file that the file could not support. The team afterwards built a small synthetic capture to teach the rest of the rotation how to read one, and this lesson follows that and then has you build the same thing.

## What you will learn

- How a classic pcap file is laid out on disk, and how to check its header without any capture tool.
- How to read one `tcpdump` line: time, addresses and ports, flags, sequence and acknowledgement numbers, length.
- What a handshake, a reset, a retransmission and a DNS exchange look like as packets, and what each one cannot prove.
- Why a capture taken at one end shows one end's view, and which conclusions that rules out.
- How to make a safe, reproducible fixture, and the privacy rules for any capture that is not a fixture.

## The file on disk

A classic pcap file (the format `tcpdump -w` writes by default) is a 24-byte global header followed by records. Each record is a 16-byte header and then the packet bytes. The `pcap-savefile` manual page in Sources has the layout; the fields that matter here are these.

| Part                       | Size     | What it holds                                                                     |
| -------------------------- | -------- | --------------------------------------------------------------------------------- |
| Magic number               | 4 bytes  | `0xa1b2c3d4` for microsecond timestamps, `0xa1b23c4d` for nanosecond ones         |
| Version                    | 2 + 2    | Major and minor, 2 and 4                                                          |
| Zone and accuracy          | 4 + 4    | Both zero in practice                                                             |
| Snap length                | 4 bytes  | The most bytes kept per packet                                                    |
| Link type                  | 4 bytes  | 1 is Ethernet, 101 is raw IP                                                      |
| Record header (per packet) | 16 bytes | Seconds, microseconds, `incl_len` (bytes kept) and `orig_len` (bytes on the wire) |

The magic number doubles as a byte-order marker. Written little-endian, `0xa1b2c3d4` appears in the file as `d4 c3 b2 a1`, and a reader that sees the bytes the other way round knows the file came from a machine with the opposite order. The script uses an explicit `<` in `struct` so it writes little-endian on every machine, rather than whatever the host happens to use. When `incl_len` is smaller than `orig_len` the packet was cut short by the snap length, which is why a capture taken for headers only cannot be used to read a DNS answer later.

Timestamps are the capture host's clock at the moment the packet was handed to the capture. They are not the time the packet crossed the wire, and in this lesson's fixture they are not times at all: they are fixed numbers chosen so the output is the same on every run.

## One tcpdump line

Here is the first line of the fixture, read with `tcpdump -nn -tt -S -r`. The flags matter, so the reading starts with them.

```text
1767225600.000000 IP 192.0.2.10.40001 > 198.51.100.20.8080: Flags [S], seq 1000, win 64240, options [mss 1460], length 0
```

- `-r FILE` reads a saved file and needs no privilege. Capturing live is what needs `CAP_NET_RAW` or root.
- `-nn` stops address and port name lookups, so you see `8080` and not a service name, and no lookup traffic is added to what you are studying.
- `-tt` prints the time as seconds since the epoch. Without it, tcpdump prints the time of day in the local zone, which is why two people reading one file can quote different times. `-ttt` prints the gap since the previous packet, which is handy for retransmissions.
- `-S` prints absolute sequence numbers. By default tcpdump shows them relative to each direction's own first sequence number. Relative numbers are consistent with each other inside one capture, but they differ from the absolute numbers on the wire and in other tools or other capture points, so comparing across them goes wrong. `-S` makes every reading use the wire values; use it while you learn.
- `IP 192.0.2.10.40001 > 198.51.100.20.8080` is source address and port, then destination address and port. The last dot-separated number is the port.
- `Flags [S]` is the TCP flag set: `S` SYN, `.` ACK, `P` PSH, `F` FIN, `R` RST. A SYN-ACK is `[S.]`.
- `seq`, `ack`, `win` are the sequence number, the acknowledgement number (the next byte the sender expects) and the receive window. A SYN consumes one sequence number, so the reply to a SYN with `seq 1000` acknowledges `1001`.
- `options [mss 1460]` is the largest segment the sender will accept, and `length` is the number of data bytes, not the packet size.

One line of the same flow without `-S`, to see the difference (the time of day assumes `TZ=UTC`):

```text
00:00:00.000400 IP 192.0.2.10.40001 > 198.51.100.20.8080: Flags [P.], seq 1:19, ack 1, win 502, length 18
```

With `-S` the same packet reads `seq 1001:1019, ack 5001`. Both are correct. They describe the same bytes from different starting points, and mixing the two styles in one analysis, or comparing a relative reading with an absolute one from another tool, is how people convince themselves a number is wrong.

## What the fixture contains

The script writes 19 packets in four stories, using only documentation addresses (`192.0.2.10` as the client, `198.51.100.20` as the server, `203.0.113.53` as a resolver) and a name under `example.com`. Read each one for what the packets show and what they cannot.

### A handshake, a request and a close

Packets 1 to 9. The client sends `[S]` with `seq 1000`, the server answers `[S.]` with `seq 5000, ack 1001`, and the client sends `[.]` with `ack 5001`. That is the three-way handshake from [[learn/network-layers-tcp-and-udp|Networking 01]], and nothing here repeats its state table. Then an 18-byte request (`[P.]`, `seq 1001:1019`), a 19-byte reply (`seq 5001:5020`) and the close: `[F.]` from the client, `[F.]` from the server, a final `[.]`. The numbers hold together because each acknowledgement is the previous sequence number plus the bytes sent, plus one for each SYN or FIN. When they stop holding together in a real capture, something was lost, reordered or missed by the capture.

What it cannot prove: that the application was happy. A clean handshake and a clean close say the TCP layer worked. They say nothing about whether the reply was the right answer.

### A retransmission

Packets 10 to 15, on client port `40002`. The client sends its 18-byte request, `seq 2001:2019`, and sends the identical segment again 250 ms later with the same sequence number, then the server acknowledges it with `ack 2019`. `tcpdump` does not label this. You find a retransmission by seeing a sequence range that appeared before, and `tshark` has a field for it (`tcp.analysis.retransmission`) if you have it.

What it cannot prove: why. The client resent because no acknowledgement arrived in time. Either the first segment was lost, or it arrived and the acknowledgement was lost or late. A capture on the client sees the same two copies either way. The 250 ms in the fixture is a number chosen for the example and says nothing about how long a real stack waits; RFC 6298 sets rules for the retransmission timer, and the floor in a particular kernel is something to look up, not assume.

### A reset

Packets 16 and 17, on client port `40003` to server port `8081`. A `[S]` with `seq 3000` is answered at once by `[R.]` with `ack 3001`. There is no handshake. The reply acknowledges the SYN and ends the attempt, which is what a host does when nothing is listening on that port. It is the "refused is an instant answer" row of the table in Networking 01, seen as packets.

What it cannot prove: that the server crashed. A reset has several causes: a closed port, a connection the host no longer has state for, or a middlebox that injects one. Read where it sits (here, in answer to the first SYN) and what it acknowledges, and then ask the owner of the far end.

### A DNS exchange

Packets 18 and 19. The client sends a UDP datagram to port 53 with ID `0x1a2b` (6699 in decimal, which is how `tcpdump` prints it) asking for the A record of `www.example.com`. The response carries the same ID and the QR bit set, one answer and the address `198.51.100.80`. In the bytes, the name is length-prefixed labels ending in a zero byte (`3 www 7 example 3 com 0`), and the answer's name is the two bytes `0xc00c`, a compression pointer to offset 12, where the question's name starts. RFC 1035 defines all of it.

What it cannot prove: that the answer is right, or that this is what the application saw. The reader pairs a response to a query by ID and by the port pair, not by position in the file, because a busy resolver interleaves hundreds. For status codes such as SERVFAIL and NXDOMAIN, see [[learn/a-dns-and-tls-casebook-with-dig-curl-and-openssl|Career 40]]. This lesson stops at the packets. One size note: without EDNS (RFC 6891) a DNS answer over UDP is limited to 512 bytes, and a larger one is cut and flagged as truncated so the client retries over TCP; the fixture's 49-byte answer is far below that.

## What a capture cannot show

**The other end.** A capture is the view from one interface. Packets that never arrived there are absent, and what the far side received is a guess. This is why the retransmission above stays ambiguous, and why the investigation in the story needed a second capture point.

**Real timing.** Fixture gaps of a few hundred microseconds are not latency. Even in a real capture, the timestamp is when the capture saw the packet, which can be before it left the card or after it arrived.

**What the card actually sent.** Many network cards compute checksums and split large writes themselves, so a live capture on the sending host can show a checksum reported as wrong or a segment larger than the link allows. That is an artefact of where the capture happens, not a fault on the wire. The fixture computes its checksums in the script so that `-v` should not complain; check the wording in your version.

**Encrypted content.** TLS hides the payload, not the DNS names, the addresses, the timing or, unless Encrypted Client Hello is in use, the name in the TLS handshake. See [[learn/http-and-tls|Networking 04]]. Plain protocols are readable in full, and that is how the token in the story leaked.

## Capture-privacy rules

These apply to any capture that is not the fixture. [[learn/load-balancers-firewalls-and-network-troubleshooting|Networking 05]] has the longer version.

- Approval first: written, from the owner of the service and of the host, before the capture starts.
- The narrowest filter and the smallest snap length that answer the question (`-s 96` keeps mostly headers, but the first payload bytes of a packet can still be captured, so treat even a short-snaplen file as sensitive).
- A time or packet-count limit on every capture (`timeout`, `-c`), so it ends by itself.
- Write into a private directory with `umask 077`, on the host that took the capture.
- Never attach the file to a ticket, chat message or email. Paste only the few lines that matter.
- Name a deletion date when you take the capture, and delete it on that date.
- Treat any secret found in it (a token, a password, a cookie) as exposed, and have it replaced.

## Choices the team argued over

### Standard library or scapy to write the file

| Question       | Python `struct` and nothing else                | scapy                                              |
| -------------- | ----------------------------------------------- | -------------------------------------------------- |
| Install        | Nothing; the lab already has `python3`          | A third-party package to pin and to review         |
| Length         | About 140 lines for this fixture                | Much shorter                                       |
| What you learn | The header sizes, the checksums, the byte order | The packet model, with the bytes hidden            |
| Risk           | Your bug is yours, and the reader will show it  | A dependency on a lab machine that holds real data |

They chose the standard library. The point was to learn the bytes, and the lab rule is no dependency installed that nothing needs. scapy remains a fine cross-check later, on a machine without anything to protect.

### tcpdump or tshark as the reader

`tcpdump` prints one honest line per packet and does no interpretation. `tshark` adds analysis labels (`tcp.analysis.retransmission`), field extraction and a much larger parser. A large parser is a larger attack surface, so do not open captures from untrusted sources on a workstation that holds credentials, and keep Wireshark and its command-line tools updated. They kept `tcpdump` as the primary reader and `tshark` as an optional second opinion. One practical warning: installing `tshark` on Debian or Ubuntu can ask whether non-root users may capture, which changes a system setting. On a shared lab machine answer no, or skip it.

### Fixed timestamps or the wall clock

A fixed epoch makes the output identical every time, so two people can diff their readings and a test can compare a hash. The cost is that the file teaches nothing about timing. They accepted that and said so in the script header.

### A synthetic file first, a real capture second

A synthetic file is deterministic, has no privacy problem and contains exactly the cases you want. A real capture is noisy, needs approval and cleanup, and teaches the thing the fixture cannot: what real traffic looks like around the event. Fixture first, and a real capture of your own loopback as an optional step.

## The case, day by day

The days below follow that story.

### Day 0: the capture and the ticket

The upload stalled for a moment on some nights and failed at once on others. On-call captured on the client VM with a broad filter, got a large file, and attached it to the ticket so that the network team could look. The summary said the firewall was dropping packets, because the capture showed the same segment twice.

### Day 1: two readings that did not hold

A reviewer found a plain-HTTP health check in the file whose request carried a bearer token, and hostnames of internal services. The ticket was visible to a wider group than the incident. The attachment was removed, the token was treated as exposed and replaced, and the team recorded that the ticket's history might keep a copy until the tracker's own retention cleared it. The lesson from the exposure was cheap to state: the capture should not have left the machine, and the filter should have been the partner's address and port only.

The second reading was the retransmission. The network team asked what a client-side capture could say about a firewall, and the honest answer was: that a segment was sent twice. The first copy might have been lost, or it might have arrived with its acknowledgement lost on the way back. They took a second, narrowly filtered capture on the server side with the owner's approval and the retention rule written on the request. The server saw both copies arrive, which ruled out "the segment was dropped on the way there" and pointed at the return path or at the delay in acknowledging. That investigation moved elsewhere and is outside this lesson.

### Day 2: the reset that was a deploy

A different night produced a capture with a `[R.]` straight after a `[S]`. One person read it as the server process crashing. The evidence in the file said less: no handshake, a reset acknowledging the SYN, and in the same file other connections to the neighbouring port succeeding. A recent deploy had moved the listener from port 8081 to 8080 for some hosts and not others, so some clients were still knocking on the closed 8081. The packets agreed with "nothing is listening there" and could not tell them which host or which deploy.

### Day 3: the fixture and the reading sheet

They wrote the script in this lesson so that the next person could practise on a file with known answers, and a one-page reading sheet with the questions to ask of every capture. Reading the real capture afterwards was quicker, mainly because everyone had already been wrong on a file where being wrong cost nothing.

### What would change on a second try

They would take the narrow server-side capture first, before anyone wrote a conclusion into a ticket. They would capture to a private directory, read it there, and paste only the relevant lines. And they would write the capture point (which host, which interface) at the top of every reading, since the same file read without it invites the same overreach.

## Where a fixture is the wrong tool

For a single question on a single live connection, a fixture is overhead: capture a few packets with a tight filter and approval, read them, delete them. A fixture is also no way to prove a hypothesis about production, because a synthetic file shows how to read and does not show what your network does. Real captures make poor training material, even redacted, because redaction by editing bytes is easy to get wrong and the leftovers are hard to see.

## Hands-on exercises

Run these in Lab A. They are zsh and Bash compatible in intent, none uses `set -e` or `set -u`. Each exercise is a heading rather than a list item so that the scripts paste without indentation. Outputs marked illustrative were not run; the rest were, with the temporary path replaced.

### 1. Check the tools and make a private directory

```bash
python3 --version
tcpdump --version 2>&1 | head -n 2
tshark --version 2>&1 | head -n 1
OLD_UMASK="$(umask)"
umask 077
WORK="$(mktemp -d)"
[ -n "${WORK:-}" ] && [ -d "${WORK:?}" ] || { echo "stop: no work dir" >&2; false; }
echo "working in $WORK"
```

Expected output (illustrative; versions and the path will differ):

```text
Python 3.12.3
tcpdump version 4.99.4
libpcap version 1.10.4
TShark (Wireshark) 4.2.2
working in /tmp/tmp.k3Jt9XqLw1
```

If you see something else: `stop: no work dir` means `mktemp` failed; do not continue, because every later command writes through `${WORK:?}`, which refuses to expand an empty value. `command not found` for `tcpdump` means installing it first (`sudo apt install tcpdump`); you can still do exercises 2, 3 and 7 to 9 without it. `tshark` missing is fine, and exercise 8 says so.

### 2. Write the fixture

```bash
cat > "${WORK:?}/make_pcap.py" <<'EOF'
#!/usr/bin/env python3
"""Write a small synthetic pcap: handshake, retransmission, reset and DNS.

Every address is from a documentation range (RFC 5737) and every name is
under example.com (RFC 2606). Timestamps are fixed, so the output file is
byte for byte the same on every run. Standard library only.
"""
from __future__ import annotations

import argparse
import logging
import os
import struct
import sys
from pathlib import Path

log = logging.getLogger("make_pcap")

CLIENT, SERVER, RESOLVER = "192.0.2.10", "198.51.100.20", "203.0.113.53"
BASE_SEC = 1767225600  # 2026-01-01 00:00:00 UTC, fixed on purpose
RETRANSMIT_GAP_US = 250_000  # chosen for readability, not a measured timeout
FIN, SYN, RST, PSH, ACK = 0x01, 0x02, 0x04, 0x08, 0x10


def checksum(data: bytes) -> int:
    if len(data) % 2:
        data += b"\x00"
    total = sum(struct.unpack(f"!{len(data) // 2}H", data))
    while total >> 16:
        total = (total & 0xFFFF) + (total >> 16)
    return ~total & 0xFFFF


def addr(text: str) -> bytes:
    return bytes(int(x) for x in text.split("."))


def ip_packet(src: str, dst: str, proto: int, payload: bytes, ident: int) -> bytes:
    head = struct.pack("!BBHHHBBH4s4s", 0x45, 0, 20 + len(payload), ident, 0x4000, 64, proto, 0, addr(src), addr(dst))
    head = head[:10] + struct.pack("!H", checksum(head)) + head[12:]
    return head + payload


def tcp_segment(src: str, dst: str, sport: int, dport: int, seq: int, ack: int,
                flags: int, data: bytes = b"", mss: bool = False) -> bytes:
    opts = struct.pack("!BBH", 2, 4, 1460) if mss else b""
    off = (20 + len(opts)) // 4
    win = 64240 if flags & SYN else 502
    seg = struct.pack("!HHIIBBHHH", sport, dport, seq, ack, off << 4, flags, win, 0, 0) + opts + data
    pseudo = addr(src) + addr(dst) + struct.pack("!BBH", 0, 6, len(seg))
    return seg[:16] + struct.pack("!H", checksum(pseudo + seg)) + seg[18:]


def udp_datagram(src: str, dst: str, sport: int, dport: int, data: bytes) -> bytes:
    seg = struct.pack("!HHHH", sport, dport, 8 + len(data), 0) + data
    pseudo = addr(src) + addr(dst) + struct.pack("!BBH", 0, 17, len(seg))
    return seg[:6] + struct.pack("!H", checksum(pseudo + seg) or 0xFFFF) + seg[8:]


def frame(ip: bytes) -> bytes:
    return b"\x00" * 12 + b"\x08\x00" + ip  # zeroed MACs, EtherType IPv4


def dns_name(name: str) -> bytes:
    labels = name.rstrip(".").split(".")
    return b"".join(bytes([len(p)]) + p.encode("ascii") for p in labels) + b"\x00"


def build_packets() -> list[tuple[int, bytes]]:
    """Return (microseconds since BASE_SEC, ethernet frame), in time order."""
    out: list[tuple[int, bytes]] = []
    ident = 0

    def tcp(t: int, c2s: bool, sport: int, dport: int, seq: int, ack: int, flags: int,
            data: bytes = b"", mss: bool = False) -> None:
        nonlocal ident
        ident += 1
        src, dst = (CLIENT, SERVER) if c2s else (SERVER, CLIENT)
        a, b = (sport, dport) if c2s else (dport, sport)
        seg = tcp_segment(src, dst, a, b, seq, ack, flags, data, mss)
        out.append((t, frame(ip_packet(src, dst, 6, seg, ident))))

    req, resp = b"GET / HTTP/1.0\r\n\r\n", b"HTTP/1.0 200 OK\r\n\r\n"  # 18 and 19 bytes
    # A: handshake, one request and reply, orderly close (client port 40001, server port 8080)
    tcp(0, True, 40001, 8080, 1000, 0, SYN, mss=True)
    tcp(200, False, 40001, 8080, 5000, 1001, SYN | ACK, mss=True)
    tcp(300, True, 40001, 8080, 1001, 5001, ACK)
    tcp(400, True, 40001, 8080, 1001, 5001, PSH | ACK, req)
    tcp(900, False, 40001, 8080, 5001, 1019, PSH | ACK, resp)
    tcp(1000, True, 40001, 8080, 1019, 5020, ACK)
    tcp(1100, True, 40001, 8080, 1019, 5020, FIN | ACK)
    tcp(1300, False, 40001, 8080, 5020, 1020, FIN | ACK)
    tcp(1400, True, 40001, 8080, 1020, 5021, ACK)
    # B: the same request sent twice with the same sequence number (client port 40002)
    t = 1_000_000
    tcp(t, True, 40002, 8080, 2000, 0, SYN, mss=True)
    tcp(t + 200, False, 40002, 8080, 7000, 2001, SYN | ACK, mss=True)
    tcp(t + 300, True, 40002, 8080, 2001, 7001, ACK)
    tcp(t + 400, True, 40002, 8080, 2001, 7001, PSH | ACK, req)
    tcp(t + 400 + RETRANSMIT_GAP_US, True, 40002, 8080, 2001, 7001, PSH | ACK, req)
    tcp(t + 400 + RETRANSMIT_GAP_US + 200, False, 40002, 8080, 7001, 2019, ACK)
    # C: SYN to a port with no listener, answered with a reset (client port 40003, server port 8081)
    t = 2_000_000
    tcp(t, True, 40003, 8081, 3000, 0, SYN, mss=True)
    tcp(t + 150, False, 40003, 8081, 0, 3001, RST | ACK)
    # D: one DNS query and its answer over UDP
    t = 3_000_000
    qname = dns_name("www.example.com")
    query = struct.pack("!HHHHHH", 0x1A2B, 0x0100, 1, 0, 0, 0) + qname + struct.pack("!HH", 1, 1)
    answer = b"\xc0\x0c" + struct.pack("!HHIH", 1, 1, 300, 4) + bytes([198, 51, 100, 80])
    reply = struct.pack("!HHHHHH", 0x1A2B, 0x8180, 1, 1, 0, 0) + qname + struct.pack("!HH", 1, 1) + answer
    ident += 1
    out.append((t, frame(ip_packet(CLIENT, RESOLVER, 17, udp_datagram(CLIENT, RESOLVER, 53000, 53, query), ident))))
    ident += 1
    out.append((t + 800, frame(ip_packet(RESOLVER, CLIENT, 17, udp_datagram(RESOLVER, CLIENT, 53, 53000, reply), ident))))
    out.sort(key=lambda p: p[0])
    return out


def write_pcap(path: Path, packets: list[tuple[int, bytes]]) -> None:
    with path.open("xb") as fh:  # "x" refuses to overwrite an existing file
        fh.write(struct.pack("<IHHiIII", 0xA1B2C3D4, 2, 4, 0, 0, 65535, 1))
        for usec, data in packets:
            fh.write(struct.pack("<IIII", BASE_SEC + usec // 1_000_000, usec % 1_000_000, len(data), len(data)))
            fh.write(data)


def main(argv: list[str]) -> int:
    ap = argparse.ArgumentParser(description="Write a synthetic pcap with a handshake, a retransmission, a reset and a DNS exchange.")
    ap.add_argument("output", type=Path, help="pcap file to create; it must not exist, and its directory must")
    args = ap.parse_args(argv)
    logging.basicConfig(level=logging.INFO, format="%(levelname)s %(message)s")
    os.umask(0o077)
    if not args.output.parent.is_dir():
        log.error("directory does not exist: %s", args.output.parent)
        return 2
    try:
        packets = build_packets()
        write_pcap(args.output, packets)
    except FileExistsError:
        log.error("refusing to overwrite %s", args.output)
        return 2
    log.info("wrote %d packets to %s (%d bytes)", len(packets), args.output, args.output.stat().st_size)
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
EOF

python3 "${WORK:?}/make_pcap.py" "${WORK:?}/lab.pcap"
python3 "${WORK:?}/make_pcap.py" "${WORK:?}/lab.pcap"
python3 "${WORK:?}/make_pcap.py" "${WORK:?}/again.pcap" && cmp "${WORK:?}/lab.pcap" "${WORK:?}/again.pcap" && echo "identical"
ls -l "${WORK:?}/lab.pcap"
```

Expected output (run; the path differs):

```text
INFO wrote 19 packets to /tmp/tmp.k3Jt9XqLw1/lab.pcap (1505 bytes)
ERROR refusing to overwrite /tmp/tmp.k3Jt9XqLw1/lab.pcap
INFO wrote 19 packets to /tmp/tmp.k3Jt9XqLw1/again.pcap (1505 bytes)
identical
-rw------- 1 you you 1505 Dec  3 19:57 /tmp/tmp.k3Jt9XqLw1/lab.pcap
```

The script has no default output path on purpose: it fails loudly when you give none, and it refuses to overwrite. If you see something else: A different byte count means the heredoc was altered in the paste; `cmp` will print `differ` if two runs disagree, and they should not. Mode `-rw-------` shows the umask worked.

### 3. Check the file without tcpdump

First the global header as raw bytes, then a small reader that decodes it.

```bash
od -A d -t x1 -N 24 "${WORK:?}/lab.pcap"

cat > "${WORK:?}/read_pcap.py" <<'EOF'
#!/usr/bin/env python3
"""Print the pcap global header and one summary line per packet. Standard library only."""
from __future__ import annotations

import struct
import sys
from pathlib import Path

NAMES = {0xA1B2C3D4: "microseconds", 0xA1B23C4D: "nanoseconds"}


def main(argv: list[str]) -> int:
    if len(argv) != 1:
        print("usage: read_pcap.py FILE.pcap", file=sys.stderr)
        return 2
    data = Path(argv[0]).read_bytes()
    if len(data) < 24:
        print(f"error: {len(data)} bytes is shorter than the 24-byte global header", file=sys.stderr)
        return 1
    magic, major, minor, _zone, _figs, snaplen, linktype = struct.unpack("<IHHiIII", data[:24])
    if magic not in NAMES:
        print(f"error: magic 0x{magic:08x} is not a little-endian pcap file", file=sys.stderr)
        return 1
    print(f"version {major}.{minor} timestamps {NAMES[magic]} snaplen {snaplen} linktype {linktype}")
    pos, n = 24, 0
    while pos < len(data):
        if pos + 16 > len(data):
            print(f"error: record header cut off at byte {pos}", file=sys.stderr)
            return 1
        sec, frac, incl, orig = struct.unpack("<IIII", data[pos:pos + 16])
        pkt = data[pos + 16:pos + 16 + incl]
        if len(pkt) < incl:
            print(f"error: record {n + 1} wants {incl} bytes, file has {len(pkt)}", file=sys.stderr)
            return 1
        ip = pkt[14:]
        proto, src, dst = ip[9], ".".join(map(str, ip[12:16])), ".".join(map(str, ip[16:20]))
        l4 = ip[(ip[0] & 15) * 4:]
        n += 1
        head = f"{n:2d} {sec}.{frac:06d} {src} > {dst}"
        if proto == 6:
            sport, dport, seq, ack, off, flags = struct.unpack("!HHIIBB", l4[:14])
            names = "".join(c for bit, c in ((2, "S"), (1, "F"), (4, "R"), (8, "P"), (16, ".")) if flags & bit)
            print(f"{head} tcp {sport}>{dport} [{names}] seq {seq} ack {ack} len {len(l4) - (off >> 4) * 4}")
        elif proto == 17:
            sport, dport, _len, _ck = struct.unpack("!HHHH", l4[:8])
            qid, fl = struct.unpack("!HH", l4[8:12])
            print(f"{head} udp {sport}>{dport} dns id 0x{qid:04x} qr {fl >> 15} len {len(l4) - 8}")
        pos += 16 + incl
    print(f"{n} packets")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
EOF

python3 "${WORK:?}/read_pcap.py" "${WORK:?}/lab.pcap"
```

Expected output (run):

```text
0000000 d4 c3 b2 a1 02 00 04 00 00 00 00 00 00 00 00 00
0000016 ff ff 00 00 01 00 00 00
0000024
version 2.4 timestamps microseconds snaplen 65535 linktype 1
 1 1767225600.000000 192.0.2.10 > 198.51.100.20 tcp 40001>8080 [S] seq 1000 ack 0 len 0
 2 1767225600.000200 198.51.100.20 > 192.0.2.10 tcp 8080>40001 [S.] seq 5000 ack 1001 len 0
 3 1767225600.000300 192.0.2.10 > 198.51.100.20 tcp 40001>8080 [.] seq 1001 ack 5001 len 0
 4 1767225600.000400 192.0.2.10 > 198.51.100.20 tcp 40001>8080 [P.] seq 1001 ack 5001 len 18
 5 1767225600.000900 198.51.100.20 > 192.0.2.10 tcp 8080>40001 [P.] seq 5001 ack 1019 len 19
 6 1767225600.001000 192.0.2.10 > 198.51.100.20 tcp 40001>8080 [.] seq 1019 ack 5020 len 0
 7 1767225600.001100 192.0.2.10 > 198.51.100.20 tcp 40001>8080 [F.] seq 1019 ack 5020 len 0
 8 1767225600.001300 198.51.100.20 > 192.0.2.10 tcp 8080>40001 [F.] seq 5020 ack 1020 len 0
 9 1767225600.001400 192.0.2.10 > 198.51.100.20 tcp 40001>8080 [.] seq 1020 ack 5021 len 0
10 1767225601.000000 192.0.2.10 > 198.51.100.20 tcp 40002>8080 [S] seq 2000 ack 0 len 0
11 1767225601.000200 198.51.100.20 > 192.0.2.10 tcp 8080>40002 [S.] seq 7000 ack 2001 len 0
12 1767225601.000300 192.0.2.10 > 198.51.100.20 tcp 40002>8080 [.] seq 2001 ack 7001 len 0
13 1767225601.000400 192.0.2.10 > 198.51.100.20 tcp 40002>8080 [P.] seq 2001 ack 7001 len 18
14 1767225601.250400 192.0.2.10 > 198.51.100.20 tcp 40002>8080 [P.] seq 2001 ack 7001 len 18
15 1767225601.250600 198.51.100.20 > 192.0.2.10 tcp 8080>40002 [.] seq 7001 ack 2019 len 0
16 1767225602.000000 192.0.2.10 > 198.51.100.20 tcp 40003>8081 [S] seq 3000 ack 0 len 0
17 1767225602.000150 198.51.100.20 > 192.0.2.10 tcp 8081>40003 [R.] seq 0 ack 3001 len 0
18 1767225603.000000 192.0.2.10 > 203.0.113.53 udp 53000>53 dns id 0x1a2b qr 0 len 33
19 1767225603.000800 203.0.113.53 > 192.0.2.10 udp 53>53000 dns id 0x1a2b qr 1 len 49
19 packets
```

Read the header bytes against the table: `d4 c3 b2 a1` is the magic, `02 00 04 00` is version 2.4, `ff ff 00 00` is a snap length of 65535, and `01 00 00 00` is link type 1. If you see something else: a first line that begins `a1 b2 c3 d4` means the file was written in the other byte order. The reader would reject it, and that is the point of exercise 7.

### 4. Read it with tcpdump and explain every line

```bash
tcpdump -nn -tt -S -r "${WORK:?}/lab.pcap"
```

Expected output (illustrative, not run; your version may print the `reading from file` line first and may word options differently):

```text
reading from file lab.pcap, link-type EN10MB (Ethernet), snapshot length 65535
1767225600.000000 IP 192.0.2.10.40001 > 198.51.100.20.8080: Flags [S], seq 1000, win 64240, options [mss 1460], length 0
1767225600.000200 IP 198.51.100.20.8080 > 192.0.2.10.40001: Flags [S.], seq 5000, ack 1001, win 64240, options [mss 1460], length 0
1767225600.000300 IP 192.0.2.10.40001 > 198.51.100.20.8080: Flags [.], ack 5001, win 502, length 0
1767225600.000400 IP 192.0.2.10.40001 > 198.51.100.20.8080: Flags [P.], seq 1001:1019, ack 5001, win 502, length 18
1767225600.000900 IP 198.51.100.20.8080 > 192.0.2.10.40001: Flags [P.], seq 5001:5020, ack 1019, win 502, length 19
1767225600.001000 IP 192.0.2.10.40001 > 198.51.100.20.8080: Flags [.], ack 5020, win 502, length 0
1767225600.001100 IP 192.0.2.10.40001 > 198.51.100.20.8080: Flags [F.], seq 1019, ack 5020, win 502, length 0
1767225600.001300 IP 198.51.100.20.8080 > 192.0.2.10.40001: Flags [F.], seq 5020, ack 1020, win 502, length 0
1767225600.001400 IP 192.0.2.10.40001 > 198.51.100.20.8080: Flags [.], ack 5021, win 502, length 0
1767225601.000000 IP 192.0.2.10.40002 > 198.51.100.20.8080: Flags [S], seq 2000, win 64240, options [mss 1460], length 0
1767225601.000200 IP 198.51.100.20.8080 > 192.0.2.10.40002: Flags [S.], seq 7000, ack 2001, win 64240, options [mss 1460], length 0
1767225601.000300 IP 192.0.2.10.40002 > 198.51.100.20.8080: Flags [.], ack 7001, win 502, length 0
1767225601.000400 IP 192.0.2.10.40002 > 198.51.100.20.8080: Flags [P.], seq 2001:2019, ack 7001, win 502, length 18
1767225601.250400 IP 192.0.2.10.40002 > 198.51.100.20.8080: Flags [P.], seq 2001:2019, ack 7001, win 502, length 18
1767225601.250600 IP 198.51.100.20.8080 > 192.0.2.10.40002: Flags [.], ack 2019, win 502, length 0
1767225602.000000 IP 192.0.2.10.40003 > 198.51.100.20.8081: Flags [S], seq 3000, win 64240, options [mss 1460], length 0
1767225602.000150 IP 198.51.100.20.8081 > 192.0.2.10.40003: Flags [R.], seq 0, ack 3001, win 502, length 0
1767225603.000000 IP 192.0.2.10.53000 > 203.0.113.53.53: 6699+ A? www.example.com. (33)
1767225603.000800 IP 203.0.113.53.53 > 192.0.2.10.53000: 6699 1/0/0 A 198.51.100.80 (49)
```

Pure acknowledgements print no `seq`, because they carry no data. Now annotate it yourself. Fill in a table like this one on paper first, and compare it with the model afterwards.

| Lines    | What is happening                | Evidence in the line                                               | What the file cannot tell you           |
| -------- | -------------------------------- | ------------------------------------------------------------------ | --------------------------------------- |
| 1 to 3   | Three-way handshake on port 8080 | `[S]`, `[S.]` with `ack 1001`, `[.]` with `ack 5001`               | Whether the application accepted it     |
| 4 to 6   | Request of 18 bytes, reply of 19 | `seq 1001:1019`, then `ack 1019`; `seq 5001:5020`, then `ack 5020` | Whether the reply was correct           |
| 7 to 9   | Orderly close                    | `[F.]` each way, last `ack` is the server's FIN plus one           | Who decided to close                    |
| 10 to 15 | Same request sent twice          | `seq 2001:2019` appears at two times, 250 ms apart                 | Whether the segment or the ack was lost |
| 16 to 17 | SYN to a closed port, reset      | `[R.]` with `ack 3001` right after `[S]`, no handshake             | Why nothing listens there               |
| 18 to 19 | DNS query and response           | Same ID `6699`; `+` means recursion desired; `1/0/0` is one answer | Whether the answer is the right one     |

If you see something else: a first line `reading from file ...` goes to standard error and is not part of the packet lines. An error such as `unknown file format` or `truncated dump file` means the file was damaged (the wording differs between versions); recreate it in exercise 2.

### 5. Change the time and sequence style

The same file read three ways shows why two people can quote different times, and why `-S` matters.

```bash
TZ=UTC tcpdump -nn -S -r "${WORK:?}/lab.pcap" -c 2 2>/dev/null
TZ=America/New_York tcpdump -nn -S -r "${WORK:?}/lab.pcap" -c 2 2>/dev/null
tcpdump -nn -tt -r "${WORK:?}/lab.pcap" -c 4 2>/dev/null | tail -n 1
```

Expected output (illustrative, not run):

```text
00:00:00.000000 IP 192.0.2.10.40001 > 198.51.100.20.8080: Flags [S], seq 1000, win 64240, options [mss 1460], length 0
00:00:00.000200 IP 198.51.100.20.8080 > 192.0.2.10.40001: Flags [S.], seq 5000, ack 1001, win 64240, options [mss 1460], length 0
19:00:00.000000 IP 192.0.2.10.40001 > 198.51.100.20.8080: Flags [S], seq 1000, win 64240, options [mss 1460], length 0
19:00:00.000200 IP 198.51.100.20.8080 > 192.0.2.10.40001: Flags [S.], seq 5000, ack 1001, win 64240, options [mss 1460], length 0
1767225600.000400 IP 192.0.2.10.40001 > 198.51.100.20.8080: Flags [P.], seq 1:19, ack 1, win 502, length 18
```

The two zones disagree by five hours (midnight UTC is 19:00 the previous evening in New York in winter). The last line was read without `-S`, so it shows relative numbers (`seq 1:19, ack 1`) where the earlier output had `seq 1001:1019, ack 5001`. Put `-tt` and `-S` in every command you paste into a ticket, and the reading is the same for everyone. If you see something else: without `-S` the numbers are relative, so they will not match the absolute values in another tool or capture, which is the effect this exercise is about.

### 6. Filter by what you are looking for

Use a filter to pull one story out of a file instead of scrolling. These are standard `tcpdump` filters.

```bash
tcpdump -nn -tt -S -r "${WORK:?}/lab.pcap" 'tcp[tcpflags] & tcp-rst != 0' 2>/dev/null
tcpdump -nn -tt -S -r "${WORK:?}/lab.pcap" 'tcp port 40002 and tcp[tcpflags] & tcp-push != 0' 2>/dev/null
tcpdump -nn -tt -S -r "${WORK:?}/lab.pcap" 'udp port 53' 2>/dev/null
```

Expected output (illustrative, not run):

```text
1767225602.000150 IP 198.51.100.20.8081 > 192.0.2.10.40003: Flags [R.], seq 0, ack 3001, win 502, length 0
1767225601.000400 IP 192.0.2.10.40002 > 198.51.100.20.8080: Flags [P.], seq 2001:2019, ack 7001, win 502, length 18
1767225601.250400 IP 192.0.2.10.40002 > 198.51.100.20.8080: Flags [P.], seq 2001:2019, ack 7001, win 502, length 18
1767225603.000000 IP 192.0.2.10.53000 > 203.0.113.53.53: 6699+ A? www.example.com. (33)
1767225603.000800 IP 203.0.113.53.53 > 192.0.2.10.53000: 6699 1/0/0 A 198.51.100.80 (49)
```

The second command shows the retransmission as two identical lines, which is as close as `tcpdump` gets to naming it. If you see something else: no output at all usually means the filter was not quoted, so the shell tried to interpret the brackets. Quote the whole expression.

### 7. Break the file on purpose

Two broken copies show what a damaged capture looks like, and whether your tools say so.

```bash
head -c 200 "${WORK:?}/lab.pcap" > "${WORK:?}/truncated.pcap"
cp "${WORK:?}/lab.pcap" "${WORK:?}/badmagic.pcap"
printf '\000\000\000\000' | dd of="${WORK:?}/badmagic.pcap" conv=notrunc 2>/dev/null

python3 -u "${WORK:?}/read_pcap.py" "${WORK:?}/truncated.pcap" 2>&1 | tail -n 2
python3 "${WORK:?}/read_pcap.py" "${WORK:?}/badmagic.pcap"
tcpdump -nn -r "${WORK:?}/truncated.pcap" 2>&1 >/dev/null | tail -n 1
tcpdump -nn -r "${WORK:?}/badmagic.pcap" 2>&1 >/dev/null | tail -n 1
```

Expected output (the first three lines come from `read_pcap.py` and were run; the `tcpdump` lines are illustrative, and their wording differs between versions):

```text
 2 1767225600.000200 198.51.100.20 > 192.0.2.10 tcp 8080>40001 [S.] seq 5000 ack 1001 len 0
error: record 3 wants 54 bytes, file has 12
error: magic 0x00000000 is not a little-endian pcap file
tcpdump: pcap_loop: truncated dump file; tried to read 54 captured bytes, only got 12
tcpdump: unknown file format
```

The first says the file ends in the middle of a record, which is what a capture killed by a full disk or an interrupted copy looks like. The second says the first four bytes are not a pcap magic number, which is what you get when a text or compressed file has been given a `.pcap` name. Neither tells you the capture is empty. The `-u` matters: without it Python buffers standard output when it goes to a pipe but writes standard error at once, so the error line comes out first and `tail -n 2` can miss it (the sandbox that ran this had `PYTHONUNBUFFERED` set, so check without `-u` yourself and see). With `-u`, `tail -n 2` keeps the last intact record (packet 2) and the error. The `tcpdump` lines send standard output to `/dev/null` and keep only standard error, because tcpdump writes the error at once and flushes its buffered packet lines on exit. If you see something else: a different record number means a different cut point.

### 8. Optional: let tshark label the retransmission

Skip this if `tshark` is not installed, and note "not run" in your sheet. Do not install it on a shared lab machine without reading the permission question it asks.

```bash
tshark -r "${WORK:?}/lab.pcap" -Y 'tcp.analysis.retransmission' 2>/dev/null
tshark -r "${WORK:?}/lab.pcap" -Y 'dns' -T fields -e dns.id -e dns.flags.response -e dns.qry.name 2>/dev/null
```

Expected output (illustrative, not run; the layout of the first line is the part to expect, not the exact spacing):

```text
   14   1.250400 192.0.2.10 → 198.51.100.20 TCP 72 [TCP Retransmission] 40002 → 8080 [PSH, ACK] Seq=1 Ack=1 Win=502 Len=18
0x1a2b	0	www.example.com
0x1a2b	1	www.example.com
```

`tshark` reports 1.250400 because it counts from the first packet in the file. It decided this was a retransmission from the repeated sequence range, and the same limit applies as before: it knows a segment was resent, not why. If you see something else: an empty first result means a version that names the field differently, so check the display filter reference for yours. A permissions message means you tried to capture, not read; this lesson only reads.

### 9. Check the fixture for anything real

A fixture that a colleague might copy should hold only documentation values. Check the text, then the addresses, using the reader.

```bash
grep -a -o -E '[A-Za-z][A-Za-z0-9.]{3,}' "${WORK:?}/lab.pcap" | sort | uniq -c
python3 "${WORK:?}/read_pcap.py" "${WORK:?}/lab.pcap" | grep -o -E '[0-9]+\.[0-9]+\.[0-9]+\.[0-9]+' | sort -u
```

Expected output (run):

```text
      4 HTTP
      2 example
192.0.2.10
198.51.100.20
203.0.113.53
```

Four `HTTP` strings are the request sent three times and the reply once, and `example` is the DNS name in the query and again in the response. The three addresses are the RFC 5737 ranges. The check is only as good as the patterns, which is why the rule is to build the fixture from documentation values and not to scrub a real file. If you see something else: any address outside `192.0.2.0/24`, `198.51.100.0/24` or `203.0.113.0/24` means you changed the script, so find where it came from before you share the file.

### 10. Optional: a capture of your own loopback

Only on your own lab VM, with a tight filter and a time limit, and not on a host that carries anyone else's traffic. This step needs `sudo` for the live capture and was not run for this page. `sudo -v` asks for the password first, because a background `sudo` that has to prompt gets stopped and `wait` would hang. `-Z root` stops Ubuntu's tcpdump from dropping to the `tcpdump` user, which cannot write into your mode-700 directory (see Networking 05). The trade-off is that tcpdump keeps root while it parses packets, which is the exposure the privilege drop exists to remove; that is acceptable for a ten-second capture of your own loopback and not for a long capture on a shared host. The alternative is to leave out `-Z root` and write into a directory the `tcpdump` user can write, which cannot be inside `$WORK` (its parent is mode 700); use a separate directory under `/var/tmp` that you remove afterwards. The block also checks that the `http.server` process is alive before it captures, since a port already in use would make the capture empty. The file may end up owned by root; `rm -f` in exercise 11 still works because the directory is yours.

```bash
python3 -m http.server 8099 --bind 127.0.0.1 --directory "${WORK:?}" >/dev/null 2>&1 &
SERVER_PID=$!
sleep 1
if kill -0 "$SERVER_PID" 2>/dev/null; then
  if sudo -v; then
    sudo timeout 10 tcpdump -n -i lo -Z root -c 30 -s 96 -w "${WORK:?}/loop.pcap" 'tcp port 8099' &
    TD_PID=$!
    sleep 1
    curl -s -o /dev/null http://127.0.0.1:8099/lab.pcap
    wait "$TD_PID"
  fi
  kill "$SERVER_PID"
else
  echo "stop: http.server is not running (is port 8099 in use?)" >&2
fi
tcpdump -nn -tt -S -r "${WORK:?}/loop.pcap" 2>/dev/null | head -n 2
tcpdump -nn -e -c 1 -r "${WORK:?}/loop.pcap" 2>/dev/null
```

Expected output (illustrative, not run):

```text
1767999999.100000 IP 127.0.0.1.52114 > 127.0.0.1.8099: Flags [S], seq 3044901234, win 65495, options [mss 65495,sackOK,TS val 1 ecr 0,nop,wscale 7], length 0
1767999999.100010 IP 127.0.0.1.8099 > 127.0.0.1.52114: Flags [S.], seq 1181203311, ack 3044901235, win 65483, options [mss 65495,sackOK,TS val 1 ecr 1,nop,wscale 7], length 0
```

The `-e` command prints one more line, with the link-layer header in front (illustrative, and its form depends on the link type; on Linux loopback it is typically an Ethernet header with zero MAC addresses):

```text
12:00:00.100000 00:00:00:00:00:00 > 00:00:00:00:00:00, ethertype IPv4 (0x0800), length 74: 127.0.0.1.52114 > 127.0.0.1.8099: Flags [S], seq 3044901234, win 65495, length 0
```

Real traffic differs from the fixture in ways that are worth looking at: random starting sequence numbers instead of round ones, more options, and a header on each packet whose link type you can see with `-e`. Check the link type and MAC addresses on your own loopback rather than assuming them. The `timeout` and `-c 30` make the capture end by itself, and `-s 96` keeps mostly headers: the first bytes of the payload can still land in the file (with a 54-byte TCP header over Ethernet that leaves up to 42 bytes of payload, and more with options), so treat `loop.pcap` as sensitive, keep it in the mode-700 directory and delete it in exercise 11. If you see something else: `tcpdump: lo: You don't have permission` means the `sudo` did not apply to the right command. Then delete the file in exercise 11. A capture that was never approved for anything but your own loopback does not leave this machine.

### 11. Write the reading sheet and clean up

This is the one-page sheet the team kept. Fill it in for every capture you read, and put its answers into the ticket in place of the capture.

```bash
cat > "${WORK:?}/reading-sheet.md" <<'EOF'
# Capture reading sheet

- [ ] Where was this captured (host, interface), by whom, with whose approval, and with what filter and snap length?
- [ ] Was it read with -nn -tt -S, and which tool version?
- [ ] Which flows are in it? One line per flow: endpoints, ports, what it shows.
- [ ] Handshake: do the acks follow the SYN rule (ack = seq + 1)?
- [ ] Any reset: where in the flow, what does it acknowledge, who owns the far end?
- [ ] Any repeated sequence range: how many times, how far apart, and is the capture on the sender or receiver?
- [ ] DNS: is each response matched to a query by ID and ports, and what is the rcode?
- [ ] What can this capture NOT show (the other end, real timing, offload artefacts)?
- [ ] Were any tokens, names or personal data present? If yes, the file stays private.
- [ ] Where is the file stored, who can read it, and when is it deleted?
EOF
head -n 3 "${WORK:?}/reading-sheet.md"

case "${WORK:-}" in
  */tmp.*)
    if [ -d "$WORK" ]; then
      rm -f -- "${WORK:?}/lab.pcap" "${WORK:?}/again.pcap" "${WORK:?}/truncated.pcap" "${WORK:?}/badmagic.pcap" "${WORK:?}/loop.pcap"
      rm -rf -- "${WORK:?}" && echo "removed the temporary directory"
    fi ;;
  *) echo "WORK is not a mktemp path; not removing anything" >&2 ;;
esac
umask "$OLD_UMASK"
unset WORK SERVER_PID TD_PID OLD_UMASK
```

Expected output:

```text
# Capture reading sheet

- [ ] Where was this captured (host, interface), by whom, with whose approval, and with what filter and snap length?
removed the temporary directory
```

If you see something else: an empty first line from `head` means the `EOF` line was indented in the paste. In a new shell `WORK` is empty and the guard removes nothing, so delete the directory printed in exercise 1 by hand, after checking what it holds.

## Common mistakes

- Reading relative sequence numbers against absolute ones from another tool or capture point. Use `-S`, or stay in the relative style for the whole analysis.
- Quoting a time without the zone. Use `-tt`, or `TZ=UTC`, in anything someone else will read.
- Calling a repeated sequence range a packet drop. It is a resend. Whether the segment or the acknowledgement was lost depends on a capture at the other end.
- Reading a reset as a crash. It is a closed port, a missing connection state or a middlebox, and the place in the flow says which one to ask about.
- Pairing DNS replies to queries by position in the file. Match by ID and by the port pair.
- Taking fixture timings as latency, or a few hundred microseconds as a network property.
- Cutting a capture short with a small snap length and then trying to read a DNS answer or a header option from the missing bytes.
- Attaching a capture to a ticket, a chat or an email. Paste the few relevant lines and keep the file private.
- Scrubbing a real capture and sharing it as training material. Build a fixture from documentation values instead.
- Opening an untrusted capture in a graphical analyser on a workstation that holds credentials.

## Check your understanding

1. Why does the reply to a SYN with `seq 1000` carry `ack 1001`, and what would you suspect if it carried `ack 1000`?
2. A capture on the client shows the same `seq 2001:2019` twice, 250 ms apart. What can you conclude, and what do you need to conclude more?
3. `[R.]` follows a `[S]` at once, with `ack` one more than the SYN's `seq`. Which causes fit, and which fact narrows them?
4. Why does a DNS reader pair responses with queries by ID and ports, and which part of the answer packet is the `0xc00c`?
5. Two colleagues read one file and quote times five hours apart. What is the likely cause, and what is the fix?
6. Name two reasons not to attach a real capture to a ticket, and one reason a synthetic fixture is safer.

> [!question]- Answers
>
> 1. A SYN uses up one sequence number, so the next byte expected is `1001`. An `ack` of `1000` would mean the SYN was not counted: suspect a hand-built or buggy packet, or a capture that missed or mixed up packets.
> 2. That the sender sent the segment twice. It was resent because no acknowledgement arrived in time, but the capture cannot say whether the first copy or its acknowledgement was lost. A capture at the receiver shows whether both copies arrived.
> 3. A closed port, a host with no connection state, or a middlebox that injects a reset. Its position (in answer to the first SYN, with no handshake) rules out a connection that dropped midway. Which of the remaining causes it is depends on the owner of the far end and on what changed.
> 4. A busy resolver interleaves many exchanges, so position proves nothing. The ID and the port pair identify one exchange. `0xc00c` is a compression pointer to offset 12, the start of the question name, so the answer's owner name repeats `www.example.com` without writing it again.
> 5. The file was read in two local time zones. Use `-tt` for epoch seconds, or set `TZ=UTC`, and state the zone beside any quoted time.
> 6. A real capture can carry tokens, names, personal data and internal addresses, and a ticket is readable by a wider group than the incident, with history that may keep deleted attachments. A fixture holds only documentation addresses and names, so sharing it exposes nothing.

## Next steps

This is an optional Going deeper lesson of Stage 11. Previous optional lesson: [[learn/making-an-slo-report-from-raw-request-logs|Career 45: From raw request logs to an SLO report with the Python standard library]]. Next optional lesson: [[learn/sql-for-operators-with-sqlite|Career 47: SQL for operators with SQLite: inventory, incidents and drift]].

Senior reading: [[learn/load-balancers-firewalls-and-network-troubleshooting|Networking 05]] for the capture-safety rules and the layer-by-layer method, [[runbooks/kubernetes-packet-capture]] for capturing inside a cluster, [[learn/troubleshooting-method|Incidents 01]] for turning a reading into a testable hypothesis and [[learn/strace-and-lsof-for-operators|Career 36]] for the matching view from inside a process. Try the same exercise with a second fixture of your own that adds a three-second gap before a handshake completes, and decide what the packets prove about it.

## Sources

- tcpdump man page (https://www.tcpdump.org/manpages/tcpdump.1.html): `-r`, `-n`, `-nn`, `-tt`, `-ttt`, `-S`, `-v`, `-e`, `-c`, `-s` and the filter syntax.
- pcap-savefile(5) (https://www.tcpdump.org/manpages/pcap-savefile.5.html): the global header, the record header, the magic numbers and link types.
- RFC 9293, Transmission Control Protocol (https://www.rfc-editor.org/rfc/rfc9293): sequence numbers, the SYN and FIN rules, and resets for a closed port.
- RFC 1035, Domain Names, Implementation and Specification (https://www.rfc-editor.org/rfc/rfc1035): the message header, names as labels and compression pointers.
- RFC 6891, Extension Mechanisms for DNS (https://www.rfc-editor.org/rfc/rfc6891): why a DNS answer over UDP is limited to 512 bytes unless EDNS is in use.
- RFC 6298, Computing TCP's Retransmission Timer (https://www.rfc-editor.org/rfc/rfc6298): the retransmission timer rules.
- RFC 5737, IPv4 Address Blocks Reserved for Documentation (https://www.rfc-editor.org/rfc/rfc5737), RFC 2606, Reserved Top Level DNS Names (https://www.rfc-editor.org/rfc/rfc2606) and RFC 6761, Special-Use Domain Names (https://www.rfc-editor.org/rfc/rfc6761): the address and name ranges used by the fixture.
- Wireshark display filter reference (https://www.wireshark.org/docs/dfref/): `tcp.analysis.*` and `dns` fields.

The sources were not re-checked on 2026-12-03.

## Related

- [[learn/network-layers-tcp-and-udp]]
- [[learn/load-balancers-firewalls-and-network-troubleshooting]]
- [[learn/a-dns-and-tls-casebook-with-dig-curl-and-openssl]]
- [[learn/dns-resolution]]
