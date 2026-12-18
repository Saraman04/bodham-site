## The problem

Cloud misconfigurations in identity, storage, network, and logging are leading causes of security incidents (Verizon DBIR 2023; Cloud Security Alliance 2022–2024 reports). Existing scanners (CSPM tools, cloud-native analyzers) require live cloud credentials and network access, and produce machine-only output (JSON/CSV) that teams rarely review together. Design reviews happen offline — on whiteboards, in architecture docs, during threat-modeling sessions — but there is no portable, tangible artifact that lets engineers explicitly check each high-impact misconfiguration pattern against a proposed architecture, record scope (which accounts, regions, resource types), and leave a signed paper trail for auditors.

## How it works

A deck of 20 standard poker-size cards (63.5 × 88.9 mm, 300 gsm matte cardstock). Each card specifies **one** high-impact misconfiguration pattern:

- **Formal predicate** — a single-line logic statement (e.g., `storage_bucket(public_read=True)`).
- **Hand-checkable example** — a minimal Terraform/HCL or JSON snippet showing the vulnerable pattern and the fixed pattern side by side (≤15 lines total).
- **Severity score** — 1–5 derived from incident frequency × blast radius, sourced from a named dataset (see Open questions). Mark "[est]" where estimated.
- **QR code** — links to the machine-readable Rego/OPA rule in a public GitHub repo (one rule per card, versioned with commit-hash permalinks).
- **Scope checkboxes** — printed rows: Account IDs _____, Regions _____, Resource types _____, Reviewed by _____, Date _____.
- **Pass/Fail tick boxes** — ☐ Pass  ☐ Fail  ☐ N/A.

**Workflow** (offline design review, 30–45 min):
1. Team lays out only cards matching their architecture (e.g., if no S3, skip storage cards).
2. For each card, they read the predicate, compare the example snippet to their IaC, tick Pass/Fail/N/A, fill scope boxes, initial.
3. Photograph the annotated deck (phone camera) → attach to PR / audit folder.
4. Optional: scan QR codes later to run the Rego rules against the actual IaC repo in CI.

## Parts

| Part | Qty | Spec | Source / Notes |
|------|-----|------|----------------|
| Cards | 20 | 63.5×88.9 mm, 300 gsm matte, full-color both sides, rounded corners | Print-on-demand (e.g., MakePlayingCards, BoardGamesMaker) or local print shop; ~$0.12/card at 100 decks = $240 for cards |
| Tuck box | 1 | Same stock, matte laminate, holds 20 cards | Included in print run; ~$1.50/box at 100 = $150 |
| Rule repo | 1 | GitHub public repo, 20 `.rego` files + `catalog.json` (maps card ID → rule, severity, CWE, MITRE ATT&CK) | Maintained by project; CI tests each rule against positive/negative fixtures |
| Reference sheet | 1 | A5 card (148×210 mm), same stock, lists all 20 predicates, severity, QR index | Printed with deck; ~$0.50/sheet at 100 = $50 |
| Fixture set | 20 pairs | Minimal Terraform/HCL (vulnerable + fixed) per card, stored in repo under `fixtures/` | Used for CI validation and card examples |

**Card content template (front)**


CARD-07: Storage bucket allows public READ
Predicate: storage_bucket(acl="public-read")
Severity: 4/5  [source: Verizon DBIR 2023, storage incidents n=1,412 [est]]

Vulnerable (Terraform):
  resource "aws_s3_bucket" "bad" {
    acl = "public-read"
  }
Fixed:
  resource "aws_s3_bucket" "good" {
    acl = "private"
  }

☐ Pass  ☐ Fail  ☐ N/A
Account: _______  Region: _______  Type: _______
Reviewed: ___________  Date: _______
[QR code → github.com/configspec/rules/blob/<commit-hash>/CARD-07.rego]


**Back**: blank for notes, or print the Rego rule (≈25 lines) in 6 pt monospace.

## How to test it

### 1. Pilot inter-rater agreement study (prerequisite for full print run)
- Recruit 3 cloud engineers (mixed seniority).
- Give each the same 2 architecture diagrams (AWS + Azure; each uses ~10 of the 20 cards).
- Each engineer independently reviews both diagrams with the deck, fills scope + Pass/Fail.
- Compute Fleiss' κ across 3 raters × 2 diagrams × ~10 cards = 60 decisions.
- **Gate**: If κ < 0.6, rewrite predicates/examples and repeat pilot. Do not proceed to full print run until pilot κ ≥ 0.6.

### 2. Full inter-rater agreement study (validation)
- Recruit 6 cloud engineers (3 senior, 3 mid-level).
- Give each the same 3 architecture diagrams (AWS, Azure, GCP; each uses ~8 of the 20 cards).
- Each engineer independently reviews all 3 diagrams with the deck, fills scope + Pass/Fail.
- Compute Fleiss' κ across 6 raters × 3 diagrams × ~8 cards = 144 decisions.
- Target: κ ≥ 0.75 (substantial agreement). Report 95% CI.

### 3. Coverage spot-check
- Sample 200 real incidents from Verizon DBIR 2023 (public summary tables) + Cloud Security Alliance incident reports (2022–2024, public summaries).
- Map each incident to the closest card predicate (manual, by 2 analysts, resolve disagreements).
- Report % covered by top-20 cards. Treat as hypothesis, not claim.

### 4. CI rule correctness
- Each Rego rule must pass: 1 positive fixture (triggers violation), 1 negative fixture (clean).
- Run `opa test` in GitHub Actions on every push.

### 5. Usability timing
- Measure review time for 3 architectures (target: ≤45 min for 8-card subset).

## Risks and limits

| Risk | Likelihood | Impact | Mitigation |
|------|------------|--------|------------|
| Top-20 cards miss critical cloud-provider-specific patterns (e.g., Azure AD conditional access gaps) | High | Missed findings | Version the deck annually; publish "expansion packs" per provider; Open question 1 tracks this |
| Severity scores lack transparent source → teams distrust weighting | Medium | Low adoption | Publish the scoring worksheet (incident count × blast radius × exploitability) with citations; mark "[est]" where estimated |
| QR codes rot (repo moves, GitHub changes) | Low | Broken links | Use permalinks (github.com/owner/repo/blob/<commit-hash>/...); archive rules in Internet Archive |
| Teams treat deck as checklist theater (tick all Pass without looking) | Medium | False confidence | Require initials + date per card; photo audit trail; pair with CI gate that runs the same Rego rules |
| Physical deck lost / not brought to review | Low | No artifact | Print-on-demand is cheap; keep PDF master for emergency reprint; digital PDF version with fillable fields as backup |
| Inter-rater agreement low (κ < 0.6) → predicates ambiguous | Medium | Tool unusable | Pilot with 3 engineers before full print run; iterate predicate wording until κ ≥ 0.6 |

## Open questions

1. **Coverage**: Do the top-20 patterns cover >80% of real cloud incidents across AWS/Azure/GCP? (Answer via coverage spot-check above.)
2. **Inter-rater reliability at scale**: Will κ hold with 6 raters across 3 cloud providers? (Answer via full study.)
3. **Severity calibration**: Do the 1–5 scores match how teams actually prioritize fixes? (Follow-up: survey 10 teams after 3 months of use.)
4. **Adoption friction**: Does the 30–45 min review fit into existing design-review cadences, or does it add a new meeting?

## What makes it new

- **Tangible audit artifact**: Paper deck + photo = signed, dated, scoped evidence for auditors. No CSPM tool produces this.
- **Offline-first**: Works in air-gapped design reviews, no cloud credentials needed.
- **Predicate + example + rule in one**: Each card binds a human-readable logic statement, a side-by-side code snippet, and a machine-executable Rego rule (via QR).
- **Scope forced on the card**: Account IDs, regions, resource types, reviewer, date — printed checkboxes make scope explicit, not implicit.
- **Versioned rule linkage**: QR codes point to commit-hash permalinks, not mutable branches.

## Viability

**Who it helps**: Cloud platform teams, security engineers, compliance teams in orgs that do offline design reviews (threat modeling, architecture review boards, pre-deployment gates). Especially useful where auditors require evidence of manual review.

**What it takes to build**:
1. Curate 20 predicates from incident data (Verizon DBIR, CSA, CISA alerts) — 2 weeks.
2. Write 20 Rego rules + 20 fixture pairs (vuln/fixed) — 2 weeks.
3. Design card layout (front/back), reference sheet — 1 week.
4. Pilot inter-rater study (3 engineers, 2 diagrams) — 1 week.
5. Iterate predicates until pilot κ ≥ 0.6 — 1–2 weeks.
6. Print 100 decks (cards + tuck box + reference sheet) — $440 materials + ~$100 shipping = ~$540.
7. Publish rule repo, CI, PDF master — 1 week.

**Rough cost**: ~$540 for 100 decks (print-on-demand) + ~$0 for repo hosting + ~8 person-weeks engineering time.

**Easiest first test**: Build 5 cards (top 5 predicates), write 5 Rego rules + fixtures, run pilot with 3 engineers on 1 architecture diagram (15 decisions). If κ ≥ 0.6, proceed. If not, rewrite. Cost: ~$0 (PDF print at office), 1 week.