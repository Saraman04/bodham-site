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

The example deliberately uses `aws_s3_bucket_acl`: the earlier draft used `acl = "public-read"` inline on `aws_s3_bucket`, an argument deprecated in AWS provider v4.x. That is precisely the error class the vendor-doc check exists to catch before print.

**Vendor-doc check (required before any print run):**
For each card, a script verifies the vulnerable and fixed snippets against the current provider documentation (AWS, Azure, GCP Terraform providers). The script parses the provider schema and flags any argument, resource, or attribute that is deprecated, removed, or changed in the last two minor versions. Cards that fail this check are revised or dropped.

**Workflow (offline design review, 30–45 min):**
1. Lay out only cards whose resource type appears in the architecture (no object storage → skip C-06…C-10).
2. Per card: read the predicate, compare the example pair to the proposed architecture or IaC excerpt, tick Pass/Fail/N/A, fill scope rows, initial.
3. Photograph the annotated deck; attach to the PR or audit folder.
4. Later, scan the QR codes to run the same rules in CI against the real repo; paper verdicts and machine verdicts can then be diffed (tested below).

## Parts

| Part | Description | Spec / Source |
|------|-------------|---------------|
| Card stock | 20 unique cards, poker size | 63.5 × 88.9 mm, 300 gsm matte, rounded corners, full-color front, blank back |
| Print run | Prototype deck (1 set) | Local print shop or online (e.g., MakePlayingCards, ~$15/set for 1) |
| Card generator | Python script that reads `cards.yaml` and emits print-ready PDF | Jinja2 + WeasyPrint; outputs 300 DPI PDF with bleed |
| Predicate checker | Python script that parses each card's vulnerable/fixed snippets and runs the Rego predicate against both | Uses `opa eval`; expects vulnerable → true, fixed → false |
| Vendor-doc verifier | Python script that fetches Terraform provider schemas (AWS, Azure, GCP) and validates every resource/argument/attribute in snippets | Provider schema JSON from `terraform providers schema -json`; flags deprecations in last 2 minor versions |
| Rego rule repo | Public GitHub repo with 20 `.rego` files, one per card, tagged commits for QR permalinks | `github.com/configspec/rules` (to be created) |
| Severity worksheet | Spreadsheet documenting prevalence × blast radius × exploitability for each card | Google Sheets / CSV; each factor 1–5, geometric mean → 1–5, all marked [est] |
| Inter-rater test kit | 3 anonymized architecture docs (Terraform), 3 raters, score sheet | PDF + CSV template for kappa calculation |
| Audit photo template | Standard naming convention for photographed decks | `configspec-<project>-<date>-<reviewer>.jpg` |

## How to test it

**1. Card generator + predicate checker (buildable first part, < 50 lines each)**
- Input: `cards.yaml` with 20 entries (id, predicate, vulnerable_snippet, fixed_snippet, severity, domain).
- Generator output: `deck.pdf` (20 pages, front/back).
- Checker output: PASS/FAIL per card (vulnerable snippet satisfies predicate, fixed snippet does not).
- Acceptance: all 20 cards PASS.

**2. Vendor-doc verifier**
- Input: same `cards.yaml` snippets.
- Output: list of deprecated/removed/changed provider elements per card.
- Acceptance: zero flags for all 20 cards before any print run.

**3. Inter-rater agreement (kappa) — answers "Unknown: inter-rater agreement"**
- Recruit 3 engineers familiar with Terraform.
- Give each the same 3 architecture docs (1 AWS, 1 Azure, 1 GCP, ~200 lines each) and the full deck.
- Each rater independently: selects applicable cards, ticks Pass/Fail/N/A, fills scope rows.
- Compute Fleiss' κ across raters per card and overall.
- **Threshold:** κ ≥ 0.6 (substantial agreement) for the deck to be usable. If κ < 0.6, revise predicate wording or examples.

**4. Paper-to-CI diff**
- After a design review, photograph the annotated deck.
- Run the 20 Rego rules via OPA against the actual repo.
- Compare paper verdicts vs. machine verdicts per card.
- Metric: % concordance. Target ≥ 90%.

**5. Coverage probe (answers "Unknown: top-20 covers >80% of real incidents")**
- Collect 50 public postmortems / incident reports with root-cause misconfigurations (e.g., from Cloud Incident Reports dataset, AWS/Azure/GCP security bulletins).
- Map each root cause to the closest card (or "none").
- Report: % of incidents covered by at least one card. Target ≥ 80%.

## Risks and limits

| Risk | Likelihood | Impact | Mitigation |
|------|------------|--------|------------|
| Top-20 patterns miss major incident classes | Medium | High | Coverage probe (test 5); iterate card list quarterly |
| Low inter-rater agreement (κ < 0.6) | Medium | High | Predicate wording sprint; add decision-tree notes on card back |
| Provider deprecations invalidate snippets between print runs | High | Medium | Vendor-doc verifier runs in CI weekly; auto-PR to update snippets |
| Teams skip scope rows → audit trail incomplete | Medium | Medium | Make scope rows mandatory in workflow; add "Incomplete" stamp |
| QR codes rot / repo moves | Low | Low | Use commit-hash permalinks; archive repo to Software Heritage |
| Severity weights are fictional without incident frequencies | High | Medium | All weights marked [est]; publish worksheet; invite community data |
| Cards become a compliance theater prop | Medium | Medium | Require paper-to-CI diff; track concordance over time |
| Only works for Terraform; excludes CloudFormation, Bicep, Pulumi | Medium | Medium | Add parallel example columns per card (v2); start with TF as highest share |

## Open questions

1. **Coverage:** Do the top-20 patterns cover >80% of real cloud misconfiguration incidents across AWS/Azure/GCP? (Test 5)
2. **Severity sourcing:** Is there a countable incident dataset (e.g., Verizon DBIR, cloud provider transparency reports, public postmortem corpus) that can replace [est] weights with frequencies?
3. **Inter-rater agreement:** What is Fleiss' κ when 3 engineers apply the deck to the same 3 architectures? (Test 3)
4. **Paper-to-CI concordance:** What % of paper verdicts match machine verdicts in real reviews? (Test 4)
5. **Scope creep:** Should the deck expand beyond configuration-text-decidable patterns (e.g., IAM conditions, cross-account trust chains)? Current rule: no.
6. **Multi-cloud mapping:** Are predicates 1:1 portable across AWS/Azure/GCP, or does each card need provider-specific variants?
7. **Regulatory mapping:** Can each card cite a specific control (SOC 2 CC6.1, PCI 1.2.1, NIST AC-6) for audit readiness?

## What makes it new

| Existing thing | What it lacks | ConfigSpec Cards adds |
|----------------|---------------|----------------------|
| CSPM scanners (Wiz, Datadog, etc.) | Live credentials; machine-only output; no design-review artifact | Offline, zero-credential, paper artifact with explicit scope and Pass/Fail per pattern |
| OPA/Rego policy libraries | Code-only; no forced scope, no tangible review record, no severity, no vendor-doc gate | Each rule gets a card: scope rows, severity, QR to rule, vendor-verified examples |
| Cloud security checklists (CIS, CSA) | Narrative prose; no formal predicate; no hand-checkable vulnerable/fixed pair; no photo audit trail | One predicate + one vulnerable/fixed pair per card; checkbox verdict; photographable |
| Cybersecurity card games (Elevation of Privilege, Control-Alt-Hack) | Game mechanics; fictional scenarios; not tied to actual IaC patterns | Real Terraform snippets; real Rego rules; real architecture review workflow |
| Threat modeling (STRIDE, attack trees) | Abstract; no configuration-level predicates; no paper artifact per finding | Configuration-level predicates; one card = one checkable finding; deck = review record |

**Novelty claim:** The first offline, paper-based audit deck that binds a formal predicate, a vendor-verified vulnerable/fixed example pair, a severity weight, a QR-linked machine rule, and explicit scope/verdict fields into a single poker-size card — with a mandatory vendor-doc gate before print and a measurable inter-rater agreement threshold.

## Viability

**Who it helps:**
- Security engineers running offline design reviews (threat modeling, pre-deploy gates).
- Compliance teams needing photographable evidence for SOC 2 / PCI / FedRAMP audits.
- Platform teams onboarding new services — deck becomes a shared "definition of done" for config review.
- Consultants / auditors who need a portable, zero-install review tool.

**What it takes to build (prototype, 2 weeks):**
1. `cards.yaml` with 20 entries (predicate, snippets, severity, domain) — 4 hrs.
2. Card generator (`gen_cards.py`, Jinja2 + WeasyPrint) — 8 hrs.
3. Predicate checker (`check_cards.py`, shells out to `opa eval`) — 6 hrs.
4. Vendor-doc verifier (`verify_docs.py`, parses `terraform providers schema -json`) — 12 hrs.
5. Rego rule repo (20 `.rego` files, CI to test them) — 8 hrs.
6. Severity worksheet (CSV, geometric mean formula) — 2 hrs.
7. Print 1 prototype deck locally — $15, 1 day.
8. Recruit 3 raters, run inter-rater test — 1 week calendar.

**Rough cost (prototype):**
- Engineering: ~40 hrs (internal).
- Print: $15–$30 for 1 deck.
- OPA/terraform: free.
- No cloud spend.

**Easiest first test (can run today):**
Write `cards.yaml` with 3 cards (C-01, C-06, C-11). Run `gen_cards.py` → `deck.pdf`. Run `check_cards.py` → all 3 PASS. Run `verify_docs.py` → zero flags. If all three scripts pass, the pipeline works. Then expand to 20 cards.

**Mean under 50:** The prototype pipeline (generator + checker + verifier) is ~3 Python files, each < 50 lines of core logic (excluding CLI boilerplate). The card generator emits one PDF page per card; the checker runs 20 OPA evals; the verifier cross-references 20 snippets against 3 provider schemas. All checkable, all offline, all shareable without hardware.