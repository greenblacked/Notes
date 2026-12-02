---
title: Helm chart signing and provenance verification
description: Choose between Helm provenance files and cosign signatures on OCI chart digests, sign in CI with Cloud KMS or a keyless identity, verify before a chart version reaches Argo CD, and separate a chart upgrade from a rendered-manifest change.
type: pattern
tags:
  - patterns
  - helm
  - supply-chain
  - security
  - ci-cd
created: 2026-12-02
modified: 2026-12-02
draft: false
---

This pattern answers one question for Helm charts: did a pipeline and an identity I trust produce exactly these chart bytes? Image signing is covered in [[patterns/image-signing-and-admission-verification]], and SBOMs and build provenance in [[compliance/sbom-generation-and-storage]] and [[compliance/slsa-build-provenance]]; none of them covers the chart, which is a separate artifact that decides what gets rendered and applied. [[learn/helm-chart-authoring-schema-dependencies-and-tests]] defers the topic. It is written for senior DevOps engineers who publish in-house charts as OCI artifacts ([[adr/0008-helm-charts-as-oci-artifacts]]) and deploy them with Argo CD ([[adr/0062-helm-charts-rendered-by-argo-cd]]).

> [!info] Scope and sources
> Written against the Helm provenance documentation ([helm.sh](https://helm.sh/docs/topics/provenance/)), the Helm OCI registry documentation, cosign from the Sigstore project ([sigstore.dev](https://sigstore.dev)), and Google Cloud KMS and Artifact Registry. Examples assume GitLab CI, an OCI repository in Artifact Registry, and a Cloud KMS asymmetric signing key.

> [!note] Not verified
> The claims below were written from documentation knowledge and were not checked against a running system or the current docs. Not verified: the exact `helm` flags and their behaviour on OCI charts (`--sign`, `--key`, `--keyring`, `--verify`, `--prov`), whether `helm push` uploads a provenance file, whether Helm accepts a digest in an `oci://` reference, the cosign flags and the `gcpkms://` key reference format, and the state of chart signature verification in Argo CD. Check the Helm, cosign and Argo CD documentation for the versions you run before you rely on any of it.

## What a signature proves, and what it does not

A chart signature binds an identity to the chart package: its `Chart.yaml`, templates, default values and bundled subcharts, as packaged. It proves who built it and that it was not changed afterwards. It does not prove:

- that the rendered manifests are safe. The same signed chart renders different manifests with different values; the values come from Git and need their own review ([[patterns/conftest-policy-gate-for-manifests]]);
- that the chart's dependencies or the images it references are trustworthy. The images are verified separately at admission ([[patterns/image-signing-and-admission-verification]]);
- that the version is current or that nobody downgraded to an older, vulnerable signed version. Pin the version in Git and review changes to it.

As with images, bind the signature to a **digest**, not to a tag. A chart version is meant to be immutable ([[learn/helm-chart-authoring-schema-dependencies-and-tests]]), but a registry will let a writer overwrite a tag unless you forbid it.

## Two ways to sign

| Concern                | Helm provenance (`.prov` file)                               | cosign on the OCI digest                                 |
| ---------------------- | ------------------------------------------------------------ | -------------------------------------------------------- |
| What is signed         | The chart package, via a PGP-signed file with its SHA-256    | The OCI manifest digest of the pushed chart              |
| Key type               | OpenPGP key and a legacy keyring file                        | Cloud KMS key, or a keyless CI identity                  |
| Verified by            | `helm verify`, `helm install --verify`, `helm pull --verify` | `cosign verify` (and policy tools that call it)          |
| Natural fit            | Classic chart repositories (`index.yaml`, `.tgz`, `.prov`)   | Charts pushed with `helm push` to an OCI registry        |
| Key management in CI   | A PGP secret key to protect, rotate and distribute           | KMS IAM, or no key at all with a short-lived certificate |
| Same tooling as images | No                                                           | Yes: same identity policy, same Cloud KMS, same cosign   |

For this platform the charts are OCI artifacts, and the images are already signed with cosign. Use **cosign on the digest** for charts, so one identity model and one verification tool cover both. Use Helm provenance only when you must publish to a classic chart repository or when a consumer's tooling expects `helm install --verify`. Do not do both without a reason: two signatures with two trust roots double the key handling.

## Signing with Helm provenance (classic repositories)

Helm signs with an OpenPGP key and reads a legacy keyring file. Create the key on a trusted machine or in a hardware token, not on a shared runner.

```bash
set -euo pipefail

CHART_DIR="charts/web" # change: the chart directory
KEY_NAME="Platform Charts <platform-charts@example.com>" # change: the user ID of the PGP key
KEYRING="${HOME}/.gnupg/secring.gpg" # change: a keyring in the legacy format Helm reads

# Produces web-0.2.1.tgz and web-0.2.1.tgz.prov next to it
helm package "$CHART_DIR" --sign --key "$KEY_NAME" --keyring "$KEYRING" --destination dist/

# A consumer verifies against the PUBLIC key, never the secret keyring
helm verify dist/web-0.2.1.tgz --keyring "${HOME}/.gnupg/pubring.gpg"
helm install web dist/web-0.2.1.tgz --verify --keyring "${HOME}/.gnupg/pubring.gpg" --dry-run
```

Publish the `.tgz` and the `.prov` together; a chart without its `.prov` cannot be verified. Hand consumers the public key through a channel they already trust (the platform repository, not the chart repository that may be compromised). The secret key in CI is a long-lived credential: keep it in a secret manager, give it to the signing job only, and plan its rotation ([[patterns/secret-rotation-without-downtime]]). Whether a PGP key can be held in Cloud KMS for Helm is not covered here.

Whether provenance data is stored for OCI charts and verified for them by `helm install --verify` depends on the Helm version; check the OCI section of the Helm documentation before choosing this path for OCI.

## Signing OCI charts with cosign (recommended here)

Push the chart, capture the digest the registry reports, and sign that digest. Reference the key through your KMS; the key lives in Cloud KMS and the CI identity only has the signing permission ([[patterns/cloud-kms-key-management]], [[architecture/iam-groups-and-ci-workload-identity-federation]]).

```yaml title=".gitlab-ci.yml"
publish-chart:
  stage: publish
  image: registry.example.com/ci-tools/helm-supply-chain:1.0.0@sha256:<digest> # change: your internal image with helm, cosign, crane, gcloud and bash; fill in the digest of the exact build you tested (the tag alone can move)
  rules:
    - if: $CI_COMMIT_TAG =~ /^web-chart-v\d+\.\d+\.\d+$/
  variables:
    CHART_DIR: charts/web
    CHART_REPO: oci://europe-west1-docker.pkg.dev/example-platform/helm # change: your Artifact Registry OCI repository
    WIF_PROVIDER: projects/123456789/locations/global/workloadIdentityPools/gitlab/providers/gitlab # change: the full resource name of your pool provider
    WIF_SERVICE_ACCOUNT: chart-publisher@example-platform.iam.gserviceaccount.com # change: the service account that may write charts and sign with the KMS key
    SIGNING_KEY: gcpkms://projects/example-platform/locations/europe-west1/keyRings/charts/cryptoKeys/chart-signer # change: your KMS key; without a version it uses the primary version
  id_tokens:
    GCP_ID_TOKEN:
      aud: https://iam.googleapis.com/projects/123456789/locations/global/workloadIdentityPools/gitlab/providers/gitlab # change: the audience of your Workload Identity Pool provider
  script:
    - set -euo pipefail # needs bash; if the image's shell is sh or dash, run the script through bash explicitly
    # Authenticate with Workload Identity Federation: no key file. Build the credential config from the ID token.
    - echo "$GCP_ID_TOKEN" > "$CI_PROJECT_DIR/.gcp-id-token"
    - gcloud iam workload-identity-pools create-cred-config "$WIF_PROVIDER" --service-account="$WIF_SERVICE_ACCOUNT" --credential-source-file="$CI_PROJECT_DIR/.gcp-id-token" --output-file="$CI_PROJECT_DIR/.gcp-cred.json"
    - export GOOGLE_APPLICATION_CREDENTIALS="$CI_PROJECT_DIR/.gcp-cred.json"
    - gcloud auth login --cred-file="$GOOGLE_APPLICATION_CREDENTIALS" --quiet
    - gcloud auth print-access-token | helm registry login -u oauth2accesstoken --password-stdin europe-west1-docker.pkg.dev
    - gcloud auth print-access-token | crane auth login -u oauth2accesstoken --password-stdin europe-west1-docker.pkg.dev
    - helm lint "$CHART_DIR" --strict
    - helm package "$CHART_DIR" --destination dist/
    - CHART_FILE="$(ls dist/*.tgz)"
    - helm push "$CHART_FILE" "$CHART_REPO" 2>&1 | tee push.log
    - CHART_NAME="$(helm show chart "$CHART_FILE" | sed -n 's/^name: //p')"
    - CHART_VERSION="$(helm show chart "$CHART_FILE" | sed -n 's/^version: //p')"
    - REF="${CHART_REPO#oci://}/${CHART_NAME}"
    # Take the digest from what helm push reported, not from a tag another writer could move
    - DIGEST="$(sed -n 's/^Digest: //p' push.log)"
    - test -n "$DIGEST" # fail if helm push printed no digest
    # Cross-check against the registry; a mismatch means the tag moved after the push
    - test "$(crane digest "${REF}:${CHART_VERSION}")" = "$DIGEST"
    - cosign sign --yes --key "$SIGNING_KEY" "${REF}@${DIGEST}"
    - echo "${REF}@${DIGEST}" | tee chart-ref.txt
  artifacts:
    paths:
      - chart-ref.txt
    expire_in: 90 days
```

Notes on this job:

- The `id_tokens` block and the `gcloud iam workload-identity-pools create-cred-config` step are how the job authenticates without a key file; the audience, provider and service account values are yours and the exact flags are not verified, so check the GitLab and Google Cloud Workload Identity Federation documentation for your versions. The same access token logs Helm and crane in to Artifact Registry. The runner's identity needs permission to write to the repository and to use the KMS key for signing, and nothing else.
- Protect the tag pattern, so only maintainers can create a release tag that triggers signing ([[standards/branching-and-merge-standard]]).
- Set the repository to reject overwriting an existing version where Artifact Registry supports it (check the immutable-tags setting in its documentation), so a signed version cannot be replaced.
- `--yes` stops cosign v2 from asking for confirmation before the transparency log upload, which would stall a non-interactive job; adding it is a decision to accept that upload, so read the next point first. `cosign sign` may upload an entry to the public Rekor transparency log by default, even with a KMS key; chart names can be private. The same decision and flags as in [[patterns/image-signing-and-admission-verification]] apply; take them from there and from the cosign documentation for your version.
- For a keyless signature from GitLab CI, use `id_tokens` and the certificate-identity policy from the image note. The caveat there about which OIDC issuers public Sigstore accepts applies to charts too.

## Verifying

Verify at two points: in CI, before a chart version can be proposed for deployment, and where the chart is fetched. Verification is a gate in the pipeline of the repository that pins the version, so the check runs when the pin changes.

```bash
set -euo pipefail

REF="europe-west1-docker.pkg.dev/example-platform/helm/web" # change: the chart repository path, no oci:// prefix
VERSION="0.2.1"                                              # change: the version pinned in Git
PUBLIC_KEY="gcpkms://projects/example-platform/locations/europe-west1/keyRings/charts/cryptoKeys/chart-signer" # change: same key as signing; verification needs only the public part

DIGEST="$(crane digest "${REF}:${VERSION}")"

# 1. The signature on this exact digest is valid for the trusted key
cosign verify --key "$PUBLIC_KEY" "${REF}@${DIGEST}" > /dev/null

# 2. Pull the chart, and re-check that the tag still resolves to the same digest
helm pull "oci://${REF}" --version "$VERSION" --destination dist/
test "$(crane digest "${REF}:${VERSION}")" = "$DIGEST"

echo "verified ${REF}@${DIGEST}"
```

Step 2 is a best-effort guard against a tag moved between the check and the pull. The strong form is to pull by digest, which removes the tag from the trust path. Whether `helm pull` and `helm install` accept `oci://...@sha256:...` depends on the version; if yours does not, fetch the chart by digest with a tool that does (such as `crane pull` or `oras pull`) and install from the local file. Not verified; check the Helm OCI documentation.

### Where this fits with Argo CD

Argo CD renders the chart from the OCI repository using the `repoURL`, `chart` and `targetRevision` of the Application ([[adr/0062-helm-charts-rendered-by-argo-cd]]). Whether Argo CD verifies a chart signature itself is not verified here; the signature verification in its documentation covers Git commits (GnuPG), not Helm charts, as far as the author knows, and that should be re-checked for the version in use. Plan for no verification inside Argo CD and put the gate where the pin lives:

1. The merge request that changes `targetRevision` (a version bump, often from Renovate, [[patterns/automated-dependency-updates]]) runs the verification job above for the new version, and the merge is blocked on failure.
2. Pin by version in the Application and keep the digest in the merge request evidence (`chart-ref.txt`). Treat a changed digest for an unchanged version as an incident.
3. The repository credential Argo CD uses to pull charts is read-only and scoped to the charts repository ([[patterns/hardening-argo-cd-as-a-deployment-control-plane]]), so a compromised Application cannot push a chart.
4. Admission verifies the images the rendered manifests use; the chart gate does not replace it.

### A chart upgrade versus a rendered-manifest change

The two show up in different places and need different checks:

| Change                                  | What changes in Git                 | What the verifier proves                   | What still needs a reviewer                               |
| --------------------------------------- | ----------------------------------- | ------------------------------------------ | --------------------------------------------------------- |
| Chart version bump (`0.2.1` to `0.3.0`) | `targetRevision` in the Application | The new chart is signed by the trusted key | The rendered diff between the two versions, release notes |
| Values change, same chart version       | A values file                       | Nothing new: the chart is the same         | The rendered diff, the policy gate                        |
| Chart re-pushed under the same version  | Nothing in Git                      | The digest changed, so the check fails     | Treat as an incident; fix forward with a new version      |

For every bump, render both versions with the environment's values and compare, so a signed chart that adds a privileged container, a new `ClusterRole` or an extra egress is seen before it is deployed:

```bash
set -euo pipefail

REF="oci://europe-west1-docker.pkg.dev/example-platform/helm/web" # change
VALUES="envs/prod/web-values.yaml"                                # change

helm template web "$REF" --version "0.2.1" -f "$VALUES" > before.yaml
helm template web "$REF" --version "0.3.0" -f "$VALUES" > after.yaml
diff -u before.yaml after.yaml || true
```

Feed `after.yaml` to the same policy gate that the manifests pass ([[patterns/conftest-policy-gate-for-manifests]]) and to the chart's own CI gates ([[patterns/helm-chart-ci-quality-gates]]).

## Rollout

1. Start by signing only; verify in a non-blocking CI job and read the failures for a sprint. Keep the key and identity policy small: one signing identity per chart repository.
2. Make the verification job required on the merge requests that change chart pins in the lowest environment, then in production.
3. Backfill: sign the versions currently deployed (by digest) so the first verification does not fail on existing charts. Record which were signed after the fact.
4. Document the break-glass step: a reviewed exception that skips verification for one version, with an owner and an expiry, like the image policy.

## Verify

1. A chart pushed and signed by the pipeline verifies: `cosign verify --key ... REF@DIGEST` exits 0.
2. A chart pushed from a laptop (same version path, no signature) fails the same command, and the merge request job fails.
3. A chart signed with a different key fails verification.
4. After a version bump, the render diff is attached to the merge request and the policy gate ran on it.
5. The signing job's identity cannot sign with any other key, and a developer account cannot use the key at all: check with `gcloud kms keys get-iam-policy` and Cloud Audit Logs ([[patterns/gcp-audit-logs-siem]]).

## Troubleshooting

- **`cosign verify` reports no signatures.** The signature was made on a different digest (for example the digest of a single platform's artifact or of a tag you re-pushed), or the signing job did not run. Compare the `crane digest` of the version with the digest in `chart-ref.txt`.
- **Permission denied on the KMS key.** The CI identity lacks the signing role on that key version, or you reference a disabled version. Check the key's IAM and its version state ([[patterns/cloud-kms-key-management]]).
- **`helm verify` fails with a keyring error.** Helm reads a legacy keyring format; a modern GnuPG keybox file is not accepted. Export the public key into a keyring file in the legacy format and pass it with `--keyring`. Not verified for the current Helm version.
- **`helm verify` fails with a hash mismatch.** The `.tgz` and `.prov` do not belong together, or the chart was repackaged (a different file timestamp or content). Re-fetch both from the same repository and compare.
- **The digest changes between runs for the same version.** The chart is not immutable. Stop, find who pushed, and publish the next version.

## Rollback

Verification is a gate, so rolling it back means relaxing the gate, not touching charts. Make the job `allow_failure: true` or remove it from the required checks to unblock merges, and say so in the change record. Deployed releases are unaffected, because verification happens before the merge. If a signed chart version is bad, do not re-push it; pin the previous version in Git and sync ([[runbooks/helm-release-rollback]]). To retire a signing key, add the new key to the verifiers first, sign new versions with it, then remove the old key after the last chart signed with it is out of use.

## Pitfalls

- **Verifying a tag.** A check that resolves a tag at verification time and pulls by tag later can be fooled by a moved tag; keep the digest in the loop.
- **One key for everything.** Use separate keys (or identities) for charts and images so that losing one does not allow both.
- **Signing in a job that runs untrusted merge request code.** Only protected tags or the default branch may reach the signing step.
- **Assuming a signed chart is a reviewed chart.** The signature says who built it, not that anyone read the diff.
- **Forgetting subcharts.** Dependencies are packaged into the chart; vendor them from a pinned source and check them in the chart's own CI ([[patterns/helm-library-and-umbrella-charts]]).

## Related

- [[patterns/image-signing-and-admission-verification]]: the same identity model for images.
- [[patterns/helm-chart-ci-quality-gates]]: the checks a chart passes before it is signed.
- [[adr/0008-helm-charts-as-oci-artifacts]]: why charts are OCI artifacts.
- [[compliance/slsa-build-provenance]]: build provenance for the same pipelines.
- [[patterns/hardening-argo-cd-as-a-deployment-control-plane]]: credential scope for the Argo CD side.
