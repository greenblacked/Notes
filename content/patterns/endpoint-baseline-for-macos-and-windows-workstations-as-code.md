---
title: Endpoint baseline for macOS and Windows workstations as code
description: Define one workstation baseline (MDM, disk encryption with key escrow, firewall, screen lock, updates, EDR), check it with read-only scripts and keep audit evidence.
type: pattern
tags:
  - patterns
  - security
  - compliance
created: 2026-12-02
modified: 2026-12-02
draft: false
aliases:
  - workstation-baseline
---

Engineers' laptops hold cloud credentials, kubeconfigs, SSH keys and source code, so they are part of the production attack surface even though no workload runs on them. This note describes a small baseline for macOS and Windows workstations: the settings are declared in the MDM (mobile device management) tool, a read-only check script on each platform reports the real state, and the reports go to the evidence store used for audits. It is the workstation counterpart of [[linux-host-hardening-with-chef-and-inspec]].

> [!warning] Not legal or audit advice
> This is general engineering guidance. Your auditor, assessor or legal counsel decides what satisfies a control or a legal obligation; check control wording against the current edition of the framework.

> [!info] Scope and sources
> Written for Apple silicon and Intel Macs on a currently supported macOS, and Windows 11 Pro, Enterprise or Education with a TPM. Windows 10 reached end of support on 14 October 2025 (check Microsoft's lifecycle page); keep any remaining Windows 10 device in the exception register, or on paid Extended Security Updates, until it is replaced. The settings come from Apple's Platform Deployment guide and Microsoft's documentation for BitLocker, Windows Firewall and Microsoft Defender. The MDM product is deliberately not named: Jamf, Kandji, Intune, Workspace ONE and others expose the same settings under different names.

> [!note] Not verified
> The commands below were written from documentation knowledge and were not run on a managed Mac or Windows machine. Command output formats, MDM payload names and the PowerShell cmdlet properties can change between OS releases, and which settings an MDM supports depends on the product and licence. Check each item against the current Apple and Microsoft documentation, and run the scripts on one test machine of each OS before you rely on them.

## Baseline

Keep the list short enough that every item can be checked automatically. Anything that cannot be checked is a policy, not a control.

| Area            | Requirement                                                                          | Why                                                          |
| --------------- | ------------------------------------------------------------------------------------ | ------------------------------------------------------------ |
| Ownership       | Device is enrolled in the MDM and assigned to a named user                           | Without enrolment nothing below can be enforced or evidenced |
| Disk encryption | FileVault (macOS) or BitLocker (Windows) on the system volume                        | A lost laptop is not a data breach                           |
| Recovery key    | Escrowed in the MDM or the directory, readable only by a small named group           | Without escrow, a forgotten password means a wiped device    |
| Firewall        | Host firewall on; inbound connections blocked by default                             | Laptops sit on hotel and café networks                       |
| Screen lock     | Password required after a short idle time (for example 5 to 10 minutes)              | Limits walk-up access to an open session                     |
| Updates         | Security updates installed within the window in [[vulnerability-management-slas]]    | Browsers and the OS are the usual way in                     |
| Malware and EDR | The endpoint agent your security team chose is installed, running and reporting      | Gives detection and a way to isolate a device                |
| Boot integrity  | Gatekeeper and System Integrity Protection on (macOS); Secure Boot and TPM (Windows) | Keeps unsigned or tampered code from loading early           |
| Local admin     | Daily account is a standard user; admin rights are time-boxed through the MDM        | A stolen session cannot reconfigure the machine              |

Which of these is mandatory for which data is decided in [[data-classification-and-handling-standard]]: a device that reaches restricted data needs all of them, a guest device needs none and gets no access.

## Declare the baseline in the MDM

Do the configuration in the MDM and keep it in Git as far as the product allows. Most MDM products offer an API, a Terraform provider or a configuration-as-code import; check what yours supports (and who maintains it) before you pick the workflow, and do not hand-edit settings in a console that has no change history.

The settings to declare on each platform:

| Setting     | macOS (configuration profile or declarative management)                                         | Windows (policy, CSP or Group Policy)                                     |
| ----------- | ----------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------- |
| Encryption  | FileVault enforced, with the recovery key escrowed to the MDM                                   | BitLocker on the OS drive, with the key backed up to the directory or MDM |
| Firewall    | Application firewall on, stealth mode optional                                                  | Windows Defender Firewall on for the domain, private and public profiles  |
| Screen lock | Password after sleep or screen saver with a short delay                                         | Machine inactivity limit and password on resume                           |
| Updates     | Software update policy with a deferral limit and an enforced install date                       | Update rings with a deadline and a forced restart window                  |
| Agents      | EDR and management agent installed, with the privacy and system extension approvals pre-granted | EDR installed, with tamper protection on where the product supports it    |

Two points save the most pain. Pre-approve the EDR's system extension and full-disk-access prompts on macOS in the same profile set as the install, or users will click through them inconsistently. And enable the MDM's escrow before you turn encryption on: a Mac or a Windows device that encrypts first and escrows later may have no recoverable key to escrow.

Roll the baseline out in rings: the IT team's own devices, then a volunteer group, then everyone, with a week between rings. Treat it as a production change and use [[production-change-checklist]] for the last ring.

## Read-only check scripts

The scripts report state and change nothing, so they are safe to run from the MDM on a schedule. Each prints one JSON object on one line, which the MDM or a log shipper can collect.

```bash title="endpoint-check-macos.sh"
#!/usr/bin/env bash
# Report the workstation baseline state on macOS. Read-only.
set -Eeuo pipefail

if [ "${1:-}" = "--help" ]; then
  echo "Usage: sudo $0   (prints one JSON line; needs root for fdesetup and socketfilterfw)"
  exit 0
fi

# Capture each command's output first, so a failing probe gives "false" instead of aborting the script.
flag() { if grep -q "$1" <<<"$2"; then echo true; else echo false; fi; }

filevault=$(flag "FileVault is On" "$(fdesetup status 2>&1 || true)")
firewall=$(flag "enabled" "$(/usr/libexec/ApplicationFirewall/socketfilterfw --getglobalstate 2>&1 || true)")
gatekeeper=$(flag "assessments enabled" "$(spctl --status 2>&1 || true)")
sip=$(flag "System Integrity Protection status: enabled" "$(csrutil status 2>&1 || true)")
mdm=$(flag "MDM enrollment: Yes" "$(profiles status -type enrollment 2>&1 || true)")
pending=$(softwareupdate --list 2>&1 | grep -c "^\* " || true)

# Escape backslash and double quote so an unusual computer name cannot break the JSON; fall back if scutil fails.
host=$(scutil --get ComputerName 2>/dev/null || hostname -s 2>/dev/null || echo unknown)
host=${host//\\/\\\\}
host=${host//\"/\\\"}

printf '{"host":"%s","os":"macOS %s","time_utc":"%s","filevault":%s,"firewall":%s,"gatekeeper":%s,"sip":%s,"mdm_enrolled":%s,"pending_updates":%s}\n' \
  "$host" "$(sw_vers -productVersion)" "$(date -u +%Y-%m-%dT%H:%M:%SZ)" \
  "$filevault" "$firewall" "$gatekeeper" "$sip" "$mdm" "$pending"
```

```powershell title="endpoint-check-windows.ps1"
# Report the workstation baseline state on Windows. Read-only. Run elevated (Windows PowerShell 5.1 or PowerShell 7).
Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'

function Try-Get([scriptblock]$Block) {
    try { & $Block } catch { $null }
}

$bitlocker = Try-Get { Get-BitLockerVolume -MountPoint $env:SystemDrive }
$firewall  = Try-Get { Get-NetFirewallProfile }
$defender  = Try-Get { Get-MpComputerStatus }
$tpm       = Try-Get { Get-Tpm }
$secureBoot = Try-Get { Confirm-SecureBootUEFI }

$report = [ordered]@{
    host                = $env:COMPUTERNAME
    os                  = (Get-CimInstance Win32_OperatingSystem).Caption
    time_utc            = (Get-Date).ToUniversalTime().ToString('yyyy-MM-ddTHH:mm:ssZ')
    bitlocker_on        = [bool]($bitlocker -and $bitlocker.ProtectionStatus -eq 'On')
    firewall_all_on     = [bool]($firewall -and -not ($firewall | Where-Object { [string]$_.Enabled -ne 'True' }))
    defender_realtime   = [bool]($defender -and $defender.RealTimeProtectionEnabled)
    tpm_ready           = [bool]($tpm -and $tpm.TpmReady)
    secure_boot         = [bool]$secureBoot
}
$report | ConvertTo-Json -Compress
```

Notes on the scripts:

- `pending_updates` counts lines that start with `* ` in `softwareupdate --list`; Apple does not document that output as a stable interface, so treat the number as a hint and compare it with the MDM's own update status.
- `defender_realtime` is meaningful only when Microsoft Defender is your endpoint agent. If a third-party EDR replaces it, check that product's own status interface instead and drop the field.
- A `false` can also mean the probe failed (for example without elevation). Run the scripts as root or administrator, and treat a missing field or a script error as non-compliant until proven otherwise.
- On Windows, `Confirm-SecureBootUEFI` throws on a legacy BIOS machine; the helper turns that into `false`.

## Compliance state as evidence

Run the scripts from the MDM on a schedule (daily is a reasonable start), ship the one-line JSON to your log pipeline, and keep a monthly export per device group with the date and the script's Git commit. An auditor asking "show me that laptops are encrypted" then gets a dated list and the script that produced it, not a screenshot. The collection and retention rules are in [[audit-evidence-collection-and-retention]].

Decide in advance what happens to a failing device, and write it down:

- **Grace period.** A device that fails a check has a fixed number of days (for example 7) to recover.
- **Access consequence.** After the grace period, conditional access in your identity provider blocks the device from the corporate apps and the cloud console. For cloud access that follows the person, see the quarterly reviews in [[access-reviews-gcp-and-gke]].
- **Exceptions.** A device that cannot meet an item (an old Mac that cannot take the current OS) goes in the exception register with an owner and an expiry date, as for vulnerabilities.

## How the Linux hardening pattern maps

| Linux baseline ([[linux-host-hardening-with-chef-and-inspec]]) | Workstation equivalent                                       |
| -------------------------------------------------------------- | ------------------------------------------------------------ |
| Chef converge on a schedule                                    | MDM profiles and policies re-applied by the device           |
| InSpec profile as the test                                     | The check scripts above, run on a schedule                   |
| `auditd` records security events                               | The EDR agent and the OS's own logs, shipped to the SIEM     |
| SSH key-only login                                             | Hardware-backed keys or SSO with a phishing-resistant factor |
| Test on one host, then rings                                   | Rings of devices, as described above                         |

Linux laptops used by engineers go through the Linux pattern, not this one.

## Verify

On a test Mac, as an administrator:

```bash
sudo fdesetup status
/usr/libexec/ApplicationFirewall/socketfilterfw --getglobalstate
spctl --status
csrutil status
sudo profiles status -type enrollment
sudo bash endpoint-check-macos.sh
```

Expected: `FileVault is On.`, a firewall that reports it is enabled, `assessments enabled`, SIP enabled, an enrolled MDM, and one JSON line with every flag `true`.

On a test Windows machine, in an elevated PowerShell:

```powershell
Get-BitLockerVolume -MountPoint $env:SystemDrive | Format-List ProtectionStatus, VolumeStatus, EncryptionMethod
Get-NetFirewallProfile | Format-Table Name, Enabled
Get-Tpm | Format-List TpmPresent, TpmReady
Confirm-SecureBootUEFI
.\endpoint-check-windows.ps1
```

Expected: `ProtectionStatus : On`, three firewall profiles enabled, a ready TPM, `True` for Secure Boot, and one JSON line with every flag `true`. Then confirm in the MDM console that the device shows as compliant and that its recovery key is visible to the escrow group.

## Rollback

- **A profile or policy breaks something** (a firewall rule blocks the VPN client, a forced restart hits a meeting): move the device group back to the previous profile version in the MDM, or remove the new policy from the ring, and let devices check in. Keep the previous version until the new one has been in the last ring for a week.
- **A device cannot boot after encryption or a Secure Boot change:** use the escrowed recovery key. Test the retrieval path on a spare device before the rollout, and record who is allowed to retrieve keys and how that access is logged.
- **A forced update breaks a tool:** pause the update ring, raise the exception, and fix the tool; do not turn the update policy off for everyone.
- **A check script reports wrongly:** disable the schedule, fix the script in Git, test it on one device per OS and re-enable it. An untrusted check is worse than none, because auditors may rely on it.

## Troubleshooting

| Symptom                                              | Likely cause and fix                                                                                                                                 |
| ---------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| Device never appears in the MDM                      | Not enrolled through the automated route, or the enrolment token expired. Re-enrol following the MDM vendor's documentation, then re-run the script. |
| FileVault is on but no key is escrowed               | Encryption was enabled before the escrow profile arrived. Rotate the key through the MDM so a new one is escrowed.                                   |
| BitLocker `ProtectionStatus` is `Off` after enabling | Encryption is in progress, or protection is suspended after an update. Check `VolumeStatus` and resume protection with `Resume-BitLocker`.           |
| The script returns `false` for everything            | Not run as root or administrator, or the cmdlet or command is missing on that OS version. Run it by hand and read the error.                         |
| Firewall check passes but the VPN client is blocked  | A per-application rule is missing in the profile. Add an allow rule for the client in the baseline, test on one device, then roll out.               |
| Many devices fail the update check on one day        | A new OS release is pending and the deferral window ended. Check the update ring settings, not each device.                                          |

## Pitfalls

- **Escrow after encryption.** Set up escrow first, and test a key retrieval before relying on it.
- **A baseline nobody can check.** Every row in the table needs a script or an MDM report; remove the rows that have none.
- **Shared admin accounts.** A shared local admin password defeats the point; use per-device or time-boxed elevation.
- **Treating BYOD like company devices.** Personal devices usually cannot be fully managed; give them a smaller set of access (browser-only, no source checkout) instead of a weaker baseline.
- **Skipping the user.** A new baseline is a support burden for a week; announce the date, the reason and the helpdesk path before the first ring.

## Related

- [[linux-host-hardening-with-chef-and-inspec]]: the Linux baseline this note mirrors.
- [[data-classification-and-handling-standard]]: which data needs which device state.
- [[access-reviews-gcp-and-gke]]: the access side of the same people.
- [[audit-evidence-collection-and-retention]]: where the reports are kept.
- [[vulnerability-management-slas]]: the patch windows the update policy follows.
- [[production-change-checklist]]: the rollout rings for the final group.

## Sources

- Apple, Platform Deployment: [https://support.apple.com/guide/deployment/welcome/web](https://support.apple.com/guide/deployment/welcome/web). Check the current pages on FileVault management, configuration profiles and software update management.
- Microsoft Learn: BitLocker overview, Windows Defender Firewall, and Microsoft Defender Antivirus documentation at [https://learn.microsoft.com/](https://learn.microsoft.com/). Check the cmdlet references for `Get-BitLockerVolume`, `Get-NetFirewallProfile`, `Get-MpComputerStatus`, `Get-Tpm` and `Confirm-SecureBootUEFI`.
- Your MDM vendor's documentation for escrow, update rings and compliance reporting.
