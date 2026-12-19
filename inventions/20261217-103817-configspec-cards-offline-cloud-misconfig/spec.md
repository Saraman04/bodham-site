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
| C-13 | Network | Ingress 0.0.0/0 on database port (3306/5432/1433) |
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

The example deliberately uses `aws_s3_bucket_acl`: the earlier draft used `acl = "public-read"` inline on `aws_s3_bucket`, an argument deprecated in AWS provider v4.x. That is precisely the error class the vendor-doc check exists to catch before print.

**Vendor-doc check (required before any print run):**
For each card, a script verifies the vulnerable and fixed snippets against the current provider documentation (AWS, Azure, GCP Terraform providers). The script parses the provider schema and flags any argument, resource, or attribute that is deprecated, removed, or changed in the last two minor versions. Cards that fail this check are revised or dropped.

**Workflow (offline design review, 30–45 min):**
1. Lay out only cards whose resource type appears in the architecture (no object storage → skip C-06…C-10).
2. Per card: read the predicate, compare the example pair to the proposed architecture or IaC excerpt, tick Pass/Fail/N/A, fill scope rows, initial.
3. Photograph the annotated deck; attach to the PR or audit folder.
4. Later, scan the QR codes to run the same rules in CI against the real repo; paper verdicts and machine verdicts can then be diffed (tested below).

## Parts

| Part | Spec | Source / Notes |
|------|------|----------------|
| Cards | 20 × poker-size (63.5 × 88.9 mm), 300 gsm matte, rounded corners, full-color front, blank back | PrintNinja / MPC / local short-run; ~$0.45/card at 100 decks |
| Box | Two-piece rigid box, matte, fits 20 cards + 1 instruction card | ~$1.20/box at 100 |
| Instruction card | Same stock, double-sided: workflow + severity legend + QR to repo | Included in print run |
| QR codes | 10 mm × 10 mm, error correction M, commit-hash permalinks (github.com/configspec/rules/blob/<sha>/C-XX.rego) | Generated at build time |
| Rego rules | One .rego per card, OPA 0.65+, unit-tested with 3 positive / 3 negative fixtures each | Public repo, MIT license |
| Vendor-doc check script | Python 3.11+, uses `terraform-providers schema -json` for AWS/Azure/GCP; exits non-zero on deprecated/removed args | CI gate, runs on every push |
| Severity worksheet | Google Sheet / CSV: columns Pattern, Prevalence (1-5), BlastRadius (1-5), Exploitability (1-5), Score, Source, Confidence | Published alongside deck |
| Test harness | `test_plan.md` with 10 synthetic architectures (Terraform), expected Pass/Fail per card, Cohen's κ target ≥0.8 | See "How to test it" |

## How to test it

**1. Vendor-doc gate (automated, every push)**
- Input: 20 card snippets (vuln + fixed) + provider versions pinned in `versions.tf`.
- Step: `python scripts/vendor_doc_check.py --cards-dir cards/ --providers aws@5.40.0,azurerm@3.80.0,google@5.10.0`.
- Output: PASS/FAIL per card; FAIL blocks release.

**2. Inter-rater agreement (primary validation)**
- Recruit 6 engineers (3 cloud, 3 security), each reviews the same 10 synthetic architectures (Terraform, ~200 lines each) using the deck.
- Each architecture exercises 8–12 cards; expected verdicts pre-recorded by author.
- Compute Cohen's κ pairwise, then Fleiss' κ across all 6 raters.
- Success criterion: Fleiss' κ ≥ 0.8 (substantial agreement). If κ < 0.6, rewrite the predicate/example on low-agreement cards and retest.
- Time: 2 hours per rater; total ~12 engineer-hours.

**3. Paper-to-CI diff (secondary validation)**
- After offline review, raters push the same Terraform to a test repo; GitHub Action runs OPA with the 20 Rego rules.
- Compare paper verdicts vs machine verdicts per card per architecture.
- Target: ≥95% concordance. Discrepancies feed back into card wording.

**4. Coverage probe (exploratory)**
- Map the 20 patterns to the CSA CCM v4.0 controls and MITRE ATT&CK Cloud matrix techniques.
- Report: % of CCM controls covered, % of ATT&CK techniques with at least one matching card.
- No pass/fail; informs next card-set edition.

## Risks and limits

| Risk | Likelihood | Impact | Mitigation |
|------|------------|--------|------------|
| Top-20 patterns miss >20% of real incidents | Medium | High | Open question 1; coverage probe; edition 2 adds cards |
| Low inter-rater agreement (κ < 0.6) | Medium | High | Pilot with 3 raters before full run; rewrite ambiguous cards |
| Provider deprecation breaks snippets between print runs | High | Medium | Vendor-doc check in CI; version pinning; QR points to commit, not branch |
| Teams treat deck as complete checklist | Medium | Medium | Instruction card states "covers pattern-matching class only; not a substitute for CSPM" |
| QR codes rot if repo moves | Low | Low | Permalinks use commit hash; archive.org backup of repo at release |
| Physical deck lost / not used | Medium | Low | Low cost per deck (~$10); digital PDF fallback for remote teams |

**Hard limits:**
- Only catches configuration-text patterns decidable without data flow (no cross-resource logic, no runtime state).
- No claim about incident coverage until Open question 1 is answered.
- Severity scores are estimates [est] until sourced.
- Does not replace CSPM scanners; supplements design review.

## Open questions

1. **Incident coverage**: Do the top-20 patterns cover >80% of real cloud incidents across AWS/Azure/GCP? Need a countable incident dataset (e.g., Verizon DBIR cloud subset, CSA incident reports, cloud provider transparency reports) with root-cause tags mapped to our patterns. No such mapped dataset found yet.

2. **Severity sourcing**: The severity worksheet (prevalence × blast radius × exploitability) currently has all cells [est]. Need at least one dimension anchored to data: e.g., prevalence from a labeled incident set, or blast radius from CSPM finding frequency across 1000+ accounts (Prowler/Checkov aggregate reports).

3. **Kappa arithmetic**: For 6 raters × 10 architectures × 20 cards = 1200 ratings, what is the minimum detectable κ with 80% power at α=0.05? Need to compute before full study; pilot with 3 raters × 5 architectures will estimate variance.

4. **Cross-cloud mapping**: C-06 uses AWS `aws_s3_bucket_acl`. Azure equivalent is `storage_container` with `public_access_type = "blob"` or `"container"`. GCP is `storage_bucket_iam_member` with `role="roles/storage.objectViewer"` and `member="allUsers"`. Do we print three examples per card (one per cloud) or one canonical + QR to cloud-specific Rego? Current lean: one canonical (AWS) + QR links to three .rego files.

5. **Print run size**: Break-even at ~50 decks ($450 print + $200 script dev). First run: 100 decks for conference handout + 20 for pilot raters.

## What makes it new

| Dimension | Existing | ConfigSpec Cards |
|-----------|----------|------------------|
| Artifact | Checklist (PDF/Confluence), card game (training), CSPM (machine-only) | Signed, scoped, photographed paper deck — audit trail by default |
| Scope enforcement | Implicit / missing | Explicit scope rows per card (account, region, resource type, reviewer, date) |
| Predicate form | Natural language / Rego only | One-line formal predicate + hand-checkable example + machine rule (QR) |
| Vendor drift | Silent breakage | CI gate parses provider schema; flags deprecated args before print |
| Validation | None published | Inter-rater κ protocol + paper-vs-CI diff built into spec |
| Portability | Cloud-specific tools | Pattern class (regex/parsable) is cloud-agnostic; Rego per cloud |

The novelty is the **triple binding**: predicate ↔ example ↔ machine rule, with **scope rows** that force the reviewer to name the boundary, and a **vendor-doc gate** that prevents the deck from rotting as providers change. The κ protocol makes the deck's reliability measurable, not asserted.

## Viability

**Who it helps:**
- Security engineers running threat-model / design reviews (offline, 30–45 min).
- Compliance teams needing photographed evidence of configuration review.
- Platform teams onboarding new services: deck defines the "must-check" patterns before Terraform merges.

**What it takes to build:**
1. Finalize 20 predicates + examples (2 days).
2. Write 20 Rego rules + 6 fixtures each (3 days).
3. Build vendor-doc check script (2 days).
4. Design card layout (InDesign / Affinity Publisher), generate QR codes (1 day).
5. Print pilot run: 20 decks (~$200) for κ study (1 week turnaround).
6. Run κ study with 6 engineers (2 weeks scheduling + 12 engineer-hours).
7. Revise low-κ cards, print 100 decks (~$450).

**Rough cost:**
- Dev time: ~8 days engineering + 1 day design = ~$12k internal.
- Print pilot (20 decks): $200.
- Print v1 (100 decks): $450.
- κ study incentives: 6 × $150 = $900.
- Total to v1 release: ~$13.5k.

**Easiest first test (this week):**
- Pick 3 cards (C-06, C-11, C-15).
- Write Rego + 3 pos / 3 neg fixtures each.
- Run vendor-doc check against current AWS provider.
- Hand-draw the 3 cards on index cards, run a 15-min review with 2 colleagues on a known Terraform module.
- Time: 4 hours. If predicates are unambiguous and examples compile, proceed to full set.

This is defensive security that lives on paper: no live credentials, no runtime, no hardware — just configuration text, a predicate, and a pen.