## The problem

Cloud security failures are dominated by how customers configure cloud services, not by the providers. Two named sources, each labeled for what it is:

- Gartner's widely quoted prediction that "through 2025, 99% of cloud security failures will be the customer's fault" (Gartner, 2020). A vendor prediction, not incident data.
- The US NSA names misconfiguration as the most prevalent cloud vulnerability (Top Ten Cloud Security Mitigation Strategies, Cybersecurity Information Sheet, Jan 2023). Government guidance, also not incident counts.

No source I could read provides a ranked frequency list of which configuration errors cause the most incidents; the sources I read (arXiv 2107.12566; IJCATR 1307.1009) identify the recurring categories — identity policies, storage permissions, network controls, logging settings — without frequencies. So this spec makes no frequency claim, and every severity weight is marked [est] until a countable source is pinned (Open question 2).

Existing scanners (CSPM tools, Checkov, Prowler, KICS) need live cloud credentials or a repo, and emit machine-only JSON/CSV that teams rarely read together. Design reviews happen offline — whiteboards, architecture docs, threat-model sessions — where these patterns are decided before any code exists. No tangible artifact today forces explicit scope (accounts, regions, resource types), records a Pass/Fail per pattern, and leaves a paper trail an auditor can photograph and file.

## How it works

A deck of 20 poker-size cards (63.5 × 88.9 mm, 300 gsm matte, rounded corners). Each card specifies exactly one misconfiguration pattern:

- **Formal predicate** — one line, e.g. `bucket_acl(acl="public-read")`.
- **Hand-checkable example** — minimal Terraform/HCL or JSON, vulnerable and fixed side by side, ≤15 lines total.
- **Severity** — 1–5 from the published worksheet (prevalence × blast radius × exploitability), marked [est] until sourced.
- **QR code** — commit-hash permalink to the matching Rego rule in a public repo.
- **Scope rows** — Account(s) ____, Region(s) ____, Resource type(s) ____, Reviewed by ____, Date ____.
- **Verdict boxes** — ☐ Pass ☐ Fail ☐ N/A.

**Card selection rule:** a pattern qualifies only if it is decidable from configuration text alone by parsing or regex — a single predicate, no data flow. This ports a static-analysis finding into design review: small analyzers catch pattern-matching defects reliably (hard-coded credentials, wildcard grants, open ports, disabled flags — arXiv 1805.09040), and the deck restricts itself to the configuration analog of exactly that class.

**Draft card list (v0; no card prints until it passes the vendor-doc check below):**

| ID | Domain | Pattern |
|----|--------|---------|
| C-01 | Identity | IAM policy allows all actions on all resources (Action = *, Resource = *) |
| C-02 | Identity | Trust policy allows any principal (Principal = *) |
| C-03 | Identity | Hard-coded credential in IaC |
| C-04 | Identity | Admin/privileged access without MFA |
| C-05 | Identity | Workload identity granted owner/admin role |
| C-06 | Storage | Bucket allows public READ |
| C-07 | Storage | Bucket allows public WRITE |
| C-08 | Storage | Storage/database not encrypted at rest |
| C-09 | Storage | Snapshot/AMI/image shared publicly |
| C-10 | Storage | Storage access logging/diagnostics disabled |
| C-11 | Network | Ingress 0.0.0.0/0 TCP 22 |
| C-12 | Network | Ingress 0.0.0.0/0 TCP 3389 |
| C-13 | Network | Ingress 0.0.0.0/0 on database port (3306/5432/1433) |
| C-14 | Network | VM/database endpoint public, no firewall |
| C-15 | Logging | Control-plane audit trail disabled or single-region |
| C-16 | Logging | Network flow logs disabled |
| C-17 | Logging | Log retention < 90 days / not immutable |
| C-18 | Logging | Threat detection disabled (GuardDuty/Defender/SCC) |
| C-19 | Backup | Database backup / point-in-time recovery disabled |
| C-20 | Secrets | Plaintext secret in an IaC env block |

**Worked card front (C-06):**

C-06  STORAGE BUCKET ALLOWS PUBLIC READ
Predicate: bucket_acl(acl="public-read")
Severity: 4/5 [est — worksheet v0; see Open question 2]

Vulnerable (Terraform, AWS provider v4+):
  resource "aws_s3_bucket_acl" "bad" {
    bucket = aws_s3_bucket.data.id
    acl    = "public-read"
  }
Fixed:
  resource "aws_s3_bucket_public_access_block" "good" {
    bucket                  = aws_s3_bucket.data.id
    block_public_acls       = true
    block_public_policy     = true
    ignore_public_acls      = true
    restrict_public_buckets = true
  }

☐ Pass  ☐ Fail  ☐ N/A
Account(s): ______  Region(s): ______  Type: ______
Reviewed: ________  Date: ______
[QR → github.com/configspec/rules/blob/<commit>/C-06.rego]

Back: blank for notes, or the Rego rule in 6 pt monospace.

**Vendor-doc check (required before any print run):**
For each card, a script verifies the vulnerable and fixed snippets against the current provider documentation (AWS, Azure, GCP Terraform providers). The script parses the provider schema and flags any argument, resource, or attribute that is deprecated, removed, or changed in the last two minor versions. Cards that fail this check are revised or dropped.

**Workflow (offline design review, 30–45 min):**
1. Lay out only cards whose resource type appears in the architecture (no object storage → skip C-06…C-10).
2. Per card: read the predicate, compare the example pair to the proposed architecture or IaC excerpt, tick Pass/Fail/N/A, fill scope rows, initial.
3. Photograph the annotated deck; attach to the PR or audit folder.
4. Later, scan the QR codes to run the same rules in CI against the real repo; paper verdicts and machine verdicts can then be diffed.

## Parts

1. **The Physical Deck:** 20 cards, 63.5 × 88.9 mm, 300 gsm matte cardstock, rounded corners.
2. **The Card Generator:** A Python script that takes a Markdown template and produces print-ready PDF pages for the cards.
3. **The Vendor-Doc Checker:** A Python script using `terraform providers schema -json` to validate that the card's code snippets use current, non-deprecated attributes.
4. **The Rule Repository:** A GitHub repository containing the .rego files (Open Policy Agent) that correspond to each card's predicate.

## How to test it

1. **Inter-rater Agreement Test:** Provide the same architecture diagram and the card deck to three different engineers. Compare their Pass/Fail/NA verdicts. Calculate Cohen's Kappa to measure agreement.
2. **Paper-to-Code Sync Test:** After a manual review, run the Rego rules from the QR codes against the actual IaC repository. Verify that a "Pass" on the card matches a "Pass" in the CI output.
3. **Drift Test:** Run the Vendor-Doc Checker against the latest AWS/Azure/GCP Terraform provider releases to ensure no card contains deprecated syntax.

## Risks and limits

- **Limited Coverage:** The deck only addresses 20 specific patterns; it is not a complete security audit.
- **Static Only:** It cannot detect runtime configuration changes or complex, multi-step IAM permission chains that require data-flow analysis.
- **Maintenance:** Cloud providers change APIs frequently. Without the Vendor-Doc Checker, the deck becomes a source of misinformation.

## Open questions

1. **Coverage Gap:** Do these 20 patterns cover >80% of preventable cloud incidents? (Requires cross-referencing with incident databases).
2. **Utility:** Does the physical artifact actually improve audit compliance or just add a manual step to the workflow?
3. **Scoring:** Can we replace [est] severity with weighted scores derived from real-world breach data?

## What makes it new

It bridges the gap between *static analysis* (machine-only) and *threat modeling* (human-only) by providing a physical, tactile interface for design reviews. Unlike standard checklists, it provides ground-truth code examples and a direct, executable link to policy-as-code via QR codes.

## Viability

- **Who it helps:** Cloud architects, security engineers, and compliance auditors.
- **What it takes to build:** A single developer with Python and Terraform knowledge.
- **Rough cost:** ~$50 for a professional print run of 20-50 decks; software components are $0.
- **Easiest first test:** Create 3 prototype cards (C-01, C-06, C-11) in Markdown, print them, and conduct a manual 30-minute review session with one peer.