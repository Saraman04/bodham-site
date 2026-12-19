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

| Part | Qty | Spec | Source / notes |
|------|-----|------|----------------|
| Cards | 20 | 63.5 × 88.9 mm, 300 gsm matte, color both sides, rounded corners | Print-on-demand (MakePlayingCards, BoardGamesMaker, or local shop); ~$0.10–0.20/card at 100 decks — quotes to confirm |
| Tuck box | 1 | Same stock, holds 20 cards | ~$1.50/box at 100 — quote to confirm |
| QR permalinks | 20 | GitHub commit-hash URLs to Rego rules in `configspec/rules` | Repo must exist before print; rules frozen at tagged commit |
| Severity worksheet | 1 | CSV: pattern_id, prevalence_score, blast_radius, exploitability, severity, source, confidence | Published alongside deck; all [est] until sourced |

## How to test it

**Test 1: Vendor-doc check (automated, pass/fail per card)**
- Input: 20 card snippets (vulnerable + fixed), provider versions pinned in `versions.tf`.
- Script: parse provider schema (`terraform providers schema -json`), walk each snippet's AST, flag deprecated/removed arguments.
- Pass: zero flags across all 20 cards.
- Run: in CI on every commit to `configspec/cards`; blocks print-ready tag.

**Test 2: Inter-rater agreement (primary validation)**
- Recruit: 6 engineers (3 cloud, 3 general backend), none author of the deck.
- Material: 3 architecture packets (AWS, Azure, GCP), each 2–3 pages of IaC + diagram, each containing 8–10 seeded violations from the 20 patterns.
- Procedure: each engineer independently reviews all 3 packets using the deck, fills scope + verdict per card.
- Measure: Fleiss' κ across 6 raters × 20 cards × 3 packets. Target: κ ≥ 0.6 (substantial).
- Secondary: per-card κ to find ambiguous cards; any card with κ < 0.4 is revised or dropped.
- Cost: ~$1,200 (6 engineers × 2 hrs × $100/hr) + packet prep.

**Test 3: Paper-to-CI diff (end-to-end)**
- Take the 3 packets from Test 2. Run the 20 Rego rules via OPA against the same IaC.
- Compare: for each (packet, card) where paper verdict = Fail, machine must also flag; where paper = Pass, machine must not flag.
- Measure: false-negative rate (paper Pass, machine Fail) and false-positive rate (paper Fail, machine Pass). Target: both < 10%.
- If false-negative > 10%, the card's predicate or example is misleading — revise.

**Test 4: Print proof (physical)**
- Order 1 deck from chosen POD vendor.
- Verify: card dimensions ±0.5 mm, QR scans on iOS/Android, text legible at 6 pt (back), matte finish doesn't smear with ballpoint pen.
- Cost: ~$25 for single proof.

## Risks and limits

- **Coverage unknown:** The top-20 patterns may not cover >80% of real incidents across AWS/Azure/GCP. No incident-frequency source exists to validate coverage (Open question 1).
- **Severities are estimates:** All 20 severity scores are [est] until a countable source (e.g., cloud provider incident transparency report, insurer claim dataset) is pinned (Open question 2).
- **Provider drift:** Terraform provider arguments change; a printed deck becomes stale. Mitigation: vendor-doc check in CI, versioned reprints annually, QR points to commit-hash (not branch).
- **Scope creep:** Teams may treat the deck as a complete checklist. The card format forces explicit scope rows, but cannot prevent "we checked all cards" theater. Mitigation: include a "Not in scope" card in the box.
- **No data-flow patterns:** By design, the deck excludes patterns needing data flow (e.g., "IAM role assumed by compromised workload"). This is a limit, not a bug — but users must know it.
- **Physical artifact loss:** Paper can be lost, damaged, or not photographed. No digital backup is mandated by the workflow.
- **Single-cloud bias:** Draft list leans AWS (14/20 cards use AWS terminology). Azure/GCP mappings need explicit review before print.

## Open questions

1. **Coverage:** Does the top-20 list cover >80% of real cloud misconfiguration incidents across AWS/Azure/GCP? No countable source found yet. Candidate: Cloud Security Alliance incident dataset (if public), or insurer claim data (e.g., Coalition, At-Bay).
2. **Severity sourcing:** What countable source can replace [est] for all 20 severity scores? Need: ranked frequency × impact per pattern. Candidate: MITRE ATT&CK for Cloud matrix frequency tags, or CSPM vendor anonymized aggregate (if shareable).
3. **Inter-rater κ:** Will 6 engineers achieve κ ≥ 0.6 on the 3-packet test? If not, which cards are ambiguous and need rewrite?
4. **Cross-cloud mapping:** For each AWS-centric card, what is the exact Azure/GCP resource and argument? Need a 3-column mapping table before print.
5. **Print run size:** At what deck quantity does per-unit cost drop below $3/deck (cards + box)? Quotes needed at 50, 100, 250, 500.
6. **Maintenance cadence:** Annual reprint? Quarterly rule commit? Who owns the vendor-doc check when providers update?

## What makes it new

- **Offline-first design review artifact:** Existing tools (checklists, CSPM, policy-as-code) require live access or a repo. This deck works on a whiteboard with printed architecture diagrams before any code is merged.
- **Predicate + example + scope + verdict on one card:** Forces the reviewer to name the account, region, and resource type for each pattern — eliminating "we checked storage" vagueness.
- **Paper-to-CI traceability:** QR codes link to frozen Rego rules; photographed verdicts can be diffed against machine runs. No other deck does this.
- **Vendor-doc gate:** Automated check against provider schema before print catches deprecated arguments (e.g., `aws_s3_bucket.acl` vs `aws_s3_bucket_acl`). No checklist or card game does this.
- **Restricted to regex-decidable patterns:** Explicitly excludes data-flow patterns, aligning with what small static analyzers catch reliably (arXiv 1805.09040). This is a deliberate scope limit, not an omission.

## Viability

**Who it helps:**
- Security engineers running threat-model/design reviews who need a tangible, scoped artifact.
- Compliance teams needing auditable evidence that specific patterns were reviewed per account/region.
- Consultants doing offline assessments where client cloud credentials are not available.
- Teams adopting policy-as-code who want a physical "contract" before automating.

**What it takes to build:**
1. Finalize 20 cards with vendor-doc check passing (2–3 weeks part-time).
2. Write 20 Rego rules, freeze at tagged commit, publish QR permalinks (1 week).
3. Build vendor-doc check script (parse provider schema, walk snippet AST) (1 week).
4. Prepare 3 architecture packets for inter-rater test (1 week).
5. Recruit 6 engineers, run Test 2, analyze κ (2 weeks).
6. Revise ambiguous cards, re-run if needed (1 week).
7. Order print proof, verify physical quality (1 week).
8. Publish severity worksheet with [est] labels and source column (ongoing).

**Rough cost (first 100 decks):**
- Engineer time (tests 1–3): ~$3,000 (part-time, 6 weeks).
- Inter-rater study: ~$1,200.
- Print proof + 100 decks: ~$25 + ($0.15 × 20 × 100) + ($1.50 × 100) = ~$475.
- Total: ~$4,700.

**Easiest first test:**
Run the vendor-doc check script on the current 20 snippets against pinned provider versions (AWS 4.67, Azure 3.0, GCP 4.80). If any card fails, fix the snippet. This is a pure software test, costs $0, runs in CI, and catches the class of error that made the C-06 example wrong in the previous draft. Do this before any human study or print spend.