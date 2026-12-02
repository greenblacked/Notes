---
title: Patching Compute Engine VM fleets and Shielded VM settings
description: Run a staged OS patch cycle for long-lived Compute Engine VMs with VM Manager, decide between patching in place and rebuilding, and use Shielded VM options.
type: pattern
tags:
  - patterns
  - gcp
  - linux
  - security
  - terraform
created: 2026-12-02
modified: 2026-12-02
draft: false
aliases:
  - gce-patch-cycle
---

Images built with Packer or Chef decide what a VM starts with; they do not patch it afterwards. A VM that runs for months needs a patch cycle: a schedule per environment, a reboot policy, a staged rollout, and a check that the VM is healthy afterwards. This note covers that cycle for Compute Engine, and the Shielded VM options to set when you create the instances. GKE node patching is a separate topic: the node pool upgrade process is in [[gke-cluster-upgrade]].

> [!info] Scope and verification
> Written for Linux VMs on Compute Engine managed with Terraform, using VM Manager's OS patch management (the OS Config service). Service, flag and field names were written from documentation knowledge and were not run against a project, and the note is not marked `verified`. Names, flags, prerequisites and pricing of VM Manager change; check the current Compute Engine and VM Manager documentation and `gcloud compute os-config --help` before applying anything. Windows VMs have their own patch settings and are not covered.

## Decide: patch in place or replace

| Approach                 | Use when                                                                                   | Cost                                                                                            |
| ------------------------ | ------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------- |
| Replace from a new image | The VM is stateless, in a managed instance group, and built from an image                  | Needs an image pipeline; no drift; the default in [[0040-golden-base-images-owned-by-platform]] |
| Patch in place           | The VM is stateful or a pet (a database host, a licence server, a build agent with caches) | Needs a schedule, reboots and a health check; drift remains possible                            |

Prefer replacement wherever the workload allows it, and use the patch cycle below for the rest. Do not run both on the same VM without a plan: an in-place patch on an instance that a group will recreate from an old template is lost at the next recreation. The migration path away from converged hosts is in [[chef-to-immutable-images-migration]].

## Prerequisites

- The OS Config API enabled in the project, and the VM Manager agent running on each VM. Many Google-provided images ship the agent; the VM also needs the metadata key that enables it, and the service account or IAM settings the documentation lists. Check the current page on setting up VM Manager.
- Labels on every VM that say which environment and patch group it belongs to, following [[gcp-resource-naming-and-labels-standard]]. The patch deployment selects VMs by label.
- A change window agreed in [[change-freezes-and-maintenance-windows]], and an owner for each patch group.

```bash title="variables"
PROJECT=example-project            # change: your project ID
ZONE=europe-west1-b                # change: a zone with VMs of the group
gcloud config set project "$PROJECT"
gcloud services enable osconfig.googleapis.com
```

## Shielded VM options for new instances

Shielded VM adds boot integrity features on supported images: Secure Boot, a virtual TPM and integrity monitoring. Set them at creation time; changing them later usually needs the VM stopped, and Secure Boot only works with images whose boot chain is signed. Check that your image family supports Shielded VM before you enforce it.

```hcl title="main.tf"
terraform {
  required_version = ">= 1.5"
  required_providers {
    google = {
      source  = "hashicorp/google"
      version = ">= 6.0, < 7.0" # change: the major version you have tested; this note assumes 6.x
    }
  }
}

variable "project_id" {
  type        = string
  description = "Project that owns the instances."
}

variable "environment" {
  type        = string
  description = "Environment label, also the patch group."
  validation {
    condition     = contains(["dev", "stage", "prod"], var.environment)
    error_message = "environment must be dev, stage or prod."
  }
}

resource "google_compute_instance" "app" {
  project      = var.project_id
  name         = "app-${var.environment}-1"
  zone         = "europe-west1-b"
  machine_type = "e2-standard-2"

  labels = {
    environment = var.environment
    patch-group = var.environment
  }

  boot_disk {
    initialize_params {
      image = "projects/debian-cloud/global/images/family/debian-12" # change: your golden image
    }
  }

  network_interface {
    network = "default" # change: your VPC
  }

  shielded_instance_config {
    enable_secure_boot          = true
    enable_vtpm                 = true
    enable_integrity_monitoring = true
  }

  metadata = {
    enable-osconfig = "TRUE"
    enable-oslogin  = "TRUE" # see 0056
  }

  # Least privilege: attach a dedicated service account in real use
  service_account {
    email  = "app-vm@${var.project_id}.iam.gserviceaccount.com" # change: your service account
    scopes = ["cloud-platform"]
  }
}
```

Access to the VM goes through OS Login and IAP, as decided in [[0056-vm-access-through-os-login-and-iap]]; recovery from a lockout is in [[gce-vm-ssh-access-recovery]]. The equivalent `gcloud` flags are `--shielded-secure-boot`, `--shielded-vtpm` and `--shielded-integrity-monitoring`; confirm them with `gcloud compute instances create --help`.

Pair the instance setting with an organisation policy that requires Shielded VM images, if your organisation uses them; see [[gcp-organization-policy-guardrails]].

## Patch deployments by environment

A patch deployment is a recurring schedule with an instance filter, a patch configuration and a rollout policy. Create one per environment, offset in time: dev first, stage a few days later, prod after that. A problem found in dev then holds back the later groups.

```yaml title="patch-prod.yaml"
instanceFilter:
  groupLabels:
    - labels:
        patch-group: prod
patchConfig:
  rebootConfig: DEFAULT
  apt:
    type: DIST
rollout:
  mode: ZONE_BY_ZONE
  disruptionBudget:
    percentage: 10
recurringSchedule:
  timeZone:
    id: Europe/Kyiv
  timeOfDay:
    hours: 2
    minutes: 0
  frequency: WEEKLY
  weekly:
    dayOfWeek: THURSDAY
duration: 7200s
```

```bash
gcloud compute os-config patch-deployments create patch-prod --file=patch-prod.yaml
gcloud compute os-config patch-deployments describe patch-prod
```

Notes on the file:

- `rebootConfig: DEFAULT` lets the agent decide whether a reboot is needed; `ALWAYS` and `NEVER` are the other values. For stateful VMs choose `NEVER` and reboot in a separate, planned step, so that a restart never happens at a random point in the window.
- The `apt` block is for Debian and Ubuntu; Red Hat family VMs use `yum` (and `security: true` limits it to security updates). A deployment can hold both blocks and applies the one that matches each VM. Check the field names against the current API reference.
- `ZONE_BY_ZONE` with a `disruptionBudget` stops the rollout when too many VMs in a zone fail. This is the staged rollout inside one group.
- `duration` is the maximum time a VM may spend patching; set it above the time a typical patch run needs.
- Unattended updates inside the OS (the distribution's own automatic update service) should be off for VMs under this schedule, or the two will fight over the package lock.

Run a one-off patch job against a single VM before enabling a schedule, to see how long it takes and whether it reboots:

```bash
gcloud compute os-config patch-jobs execute \
  --instance-filter-names="zones/$ZONE/instances/app-dev-1" \
  --display-name="first-run-dev" --reboot-config=default
gcloud compute os-config patch-jobs list
```

Check the flags with `gcloud compute os-config patch-jobs execute --help`; they may differ between SDK versions.

## Hold-backs, kernels and livepatch

Some updates need care. A kernel update needs a reboot to take effect, which `NEVER` defers. Some distributions offer kernel livepatching (Ubuntu Pro livepatch, and similar services elsewhere) to apply kernel security fixes without a reboot; these are separate products with their own licences, so check the vendor and Google Cloud documentation and decide per fleet. Keep a list of packages that must not be updated automatically (a database major version, for example) and exclude them in the patch configuration (check the exclusion fields in the API reference), then patch those through a planned change.

## Logs and metrics with the Ops Agent

Install the Ops Agent so that patch failures and VM health are visible without logging in. It collects system logs and host metrics and sends them to Cloud Logging and Cloud Monitoring; the installation steps and the configuration file format are in the Google Cloud Observability documentation. Alert on the host-level symptoms that matter after a patch: the instance stopped reporting, a service down, disk space low. Use [[node-resource-pressure-triage]] for the first checks when a VM turns slow.

## Verify

After each patch window:

```bash
# Job results for the deployment
gcloud compute os-config patch-jobs list --filter="patchDeployment~patch-prod" --limit=5
gcloud compute os-config patch-jobs describe JOB_ID   # change: the job ID from the list above

# Per-VM inventory and package state (needs inventory collection enabled on the VM)
gcloud compute os-config inventories describe app-prod-1 --location "$ZONE"

# On the VM: pending reboot and kernel
gcloud compute ssh app-prod-1 --zone "$ZONE" --tunnel-through-iap \
  --command 'ls /var/run/reboot-required 2>/dev/null; uname -r; systemctl --failed --no-legend'
```

Confirm the `--filter` field and the `--location` flag with `gcloud compute os-config patch-jobs list --help`, `patch-jobs describe` and `inventories describe --help`; they may differ between SDK versions.

Expected: the job state is succeeded for every VM, no VM is stuck waiting for a reboot you did not plan, `systemctl --failed` is empty, and the application's own health check passes. Record the result against the SLA in [[vulnerability-management-slas]]: the date a fix was applied is the evidence that the window was met, and a VM that missed it goes into the exception register.

## Rollback

- **Stop the schedule.** `gcloud compute os-config patch-deployments pause patch-prod` pauses it, and `resume` restarts it; `delete` removes it. Check the subcommands with `--help`.
- **Undo a bad package update.** Install the previous version with the package manager (`apt-get install package=version`, or `dnf downgrade package`) from the VM, then pin it until a fix lands. This works only if the old version is still in the repository.
- **Stateless VM.** Do not downgrade; recreate it from the last good image or template.
- **Stateful VM.** Take a disk snapshot before every production patch window (snapshot schedules are in [[backup-architecture-gke-cloud-sql-gcs]]), and restore the disk if a patch corrupts the system.
- **VM does not boot after a kernel update.** Use the serial console and the recovery steps in [[gce-vm-ssh-access-recovery]], or boot from the snapshot.

## Troubleshooting

| Symptom                                             | Likely cause and fix                                                                                                                |
| --------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| VM is not matched by the deployment                 | The label does not match, or the agent is not running or not enabled. Check labels and the agent's status on the VM.                |
| Patch job reports no instances                      | OS Config API disabled, or the agent cannot reach the service (egress, private access). Check the API and the network path.         |
| Updates fail with a package lock error              | The distribution's unattended upgrades are running. Disable them on VMs under this schedule.                                        |
| Secure Boot VM fails to boot a custom kernel module | The module is unsigned. Sign it, or turn Secure Boot off for that VM and record the exception.                                      |
| Reboots happen in the middle of the day             | `rebootConfig` is `DEFAULT` or `ALWAYS` and the time zone is wrong. Set the zone explicitly and check the schedule with `describe`. |
| Whole zone fails after the first VM                 | The disruption budget stopped the rollout, as intended. Fix the cause before resuming.                                              |

## Pitfalls

- **Patching VMs that are rebuilt anyway.** Patching a managed instance group member in place is wasted work; update the template.
- **One schedule for every environment.** Then a bad update reaches production on the same night as dev.
- **No health check after the window.** A patch that "succeeded" can leave a service stopped.
- **Forgetting Shielded VM on templates.** New instances from an old template silently lack the options; enforce them with policy.
- **Unowned groups.** Every patch group needs a named owner who reads the result.

## Related

- [[0040-golden-base-images-owned-by-platform]]: replace rather than patch where you can.
- [[0056-vm-access-through-os-login-and-iap]]: how engineers reach these VMs.
- [[gce-vm-ssh-access-recovery]]: recovery when a patch or hardening change locks you out.
- [[vulnerability-management-slas]]: the windows the schedule has to meet.
- [[linux-services-packages-and-scheduled-jobs]]: package and service basics on the host.
- [[linux-host-hardening-with-chef-and-inspec]]: the baseline the patched VM must still pass.
- [[packer-vs-chef-for-images]]: how the image is built.

## Sources

- Google Cloud, VM Manager and OS patch management documentation (look up the current pages for setup, patch deployments and the `PatchDeployment` API reference). Not read for this note.
- Google Cloud, Shielded VM documentation (Secure Boot, vTPM, integrity monitoring and supported images). Not read for this note.
- `gcloud compute os-config --help` and `gcloud compute instances create --help` for the flags used above.
- Terraform Registry, `google_compute_instance` (the `shielded_instance_config` block); the registry also has a `google_os_config_patch_deployment` resource if you want the deployments in Terraform; check its arguments against the provider version you use.
