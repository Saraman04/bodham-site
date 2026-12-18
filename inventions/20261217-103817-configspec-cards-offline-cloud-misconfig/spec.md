## The problem

Cloud misconfigurations in identity, storage, network, and logging cause the majority of security incidents. Existing scanners (CSPM tools, cloud-native analyzers) require live cloud credentials, network access, and produce machine-only output (JSON/CSV) that teams rarely review together. Design reviews happen offline — on whiteboards, in architecture docs, during threat-modeling sessions — but there is no portable, tangible artifact that lets engineers explicitly check each high-impact misconfiguration pattern against a proposed architecture, record scope (which accounts, regions, resource types), and leave a signed paper trail for auditors.

## How it works

A deck of 20 standard poker-size cards (63.5 × 88.9 mm, 300 gsm matte cardstock). Each card specifies **one** high-impact misconfiguration pattern:

- **Formal predicate** — a single-line logic statement (e.g., `storage_bucket(public_read=True)`).
- **Hand-checkable example** — a minimal Terraform/HCL or JSON snippet showing the vulnerable pattern and the fixed pattern side by side (≤15 lines total).
- **Severity score** — 1–5 derived from incident frequency × blast radius, sourced from a named dataset (see Open questions).
- **QR code** — links to the machine-readable Rego/OPA rule in a public GitHub repo (one rule per card, versioned).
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
| Cards | 20 | 63.5×88.9 mm, 300 gsm matte, full-color both sides, rounded corners | Print-on-demand (e.g., MakePlayingCards, BoardGamesMaker) or local print shop; ~$0.12/card at 100 decks |
| Tuck box | 1 | Same stock, matte laminate, holds 20 cards | Included in print run |
| Rule repo | 1 | GitHub public repo, 20 `.rego` files + `catalog.json` (maps card ID → rule, severity, CWE, MITRE ATT&CK) | Maintained by project; CI tests each rule against positive/negative fixtures |
| Reference sheet | 1 | A5 card (148×210 mm), same stock, lists all 20 predicates, severity, QR index | Printed with deck |
| Fixture set | 20 pairs | Minimal Terraform/HCL (vulnerable + fixed) per card, stored in repo under `fixtures/` | Used for CI validation and card examples |

**Card content template (front)**

CARD-07: Storage bucket allows public READ
Predicate: storage_bucket(acl="public-read")
Severity: 4/5  [source: Verizon DBIR 2023, n=1,412 storage incidents]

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
[QR code → github.com/configspec/rules/blob/main/CARD-07.rego]


**Back**: blank for notes, or print the Rego rule (≈25 lines) in 6 pt monospace.

## How to test it

1. **Inter-rater agreement study** (primary validation)
   - Recruit 6 cloud engineers (3 senior, 3 mid-level).
   - Give each the same 3 architecture diagrams (AWS, Azure, GCP; each uses ~8 of the 20 cards).
   - Each engineer independently reviews all 3 diagrams with the deck, fills scope + Pass/Fail.
   - Compute Fleiss' κ across 6 raters × 3 diagrams × ~8 cards = 144 decisions.
   - Target: κ ≥ 0.75 (substantial agreement). If κ < 0.6, rewrite predicates/examples.

2. **Coverage spot-check**
   - Sample 200 real incidents from Verizon DBIR 2023 + Cloud Security Alliance incident reports (2022–2024).
   - Map each incident to the closest card predicate (manual, by 2 analysts).
   - Report % covered by top-20 cards. Target: >80% (but treat as hypothesis, not claim).

3. **CI rule correctness**
   - Each Rego rule must pass: 1 positive fixture (triggers violation), 1 negative fixture (clean).
   - Run `opa test` in GitHub Actions on every push.

4. **Usability timing**
   - Measure review time for 3 architectures (target: ≤45 min for 8-card subset).

## Risks and limits

| Risk | Likelihood | Impact | Mitigation |
|------|------------|--------|------------|
| Top-20 cards miss critical cloud-provider-specific patterns (e.g., Azure AD conditional access gaps) | High | Missed findings | Version the deck annually; publish "expansion packs" per provider; Open question 1 tracks this |
| Severity scores lack transparent source → teams distrust weighting | Medium | Low adoption | Publish the scoring worksheet (incident count × blast radius × exploitability) with citations; mark "[est]" where estimated |
| QR codes rot (repo moves, GitHub changes) | Low | Broken links | Use permalinks (github.com/owner/repo/blob/<commit-hash>/...); archive rules in Internet Archive |
| Teams treat deck as checklist theater (tick all Pass without looking) | Medium | False confidence | Require initials + date per card; photo audit trail; pair with CI gate that runs the same Rego rules |
| Physical deck lost / not brought to review | Low | No artifact | Print-on-demand is cheap; keep PDF master for emergency reprint; digital PDF version with fillable fields as backup |
| Inter-rater agreement low (κ < 0.6) → predicates ambiguous | Medium | Tool unusable | Pilot with 3 engineers before full print run; iterate predicate wording until κ ≥ 0.75 |

## Open questions

1. **Coverage**: Do the top-20 patterns cover >80% of real cloud incidents across AWS/Azure/GCP? (Named as unknown in the invention brief. Answer via coverage spot-check above.)
2. **Inter-rater agreement**: What is Fleiss' κ when different engineers apply the same card to the same architecture? (Named as unknown. Answer via inter-rater study above.)
3. **Severity source**: Which incident dataset(s) provide frequency × blast radius for each pattern? Candidates: Verizon DBIR (annual), Cloud Security Alliance Incident Reports, AWS/Azure/GCP security bulletins, MITRE ATT&CK cloud matrix. Need to pick one, document the scoring formula, and cite per card.
4. **Card granularity**: Should "storage bucket public READ" and "storage bucket public WRITE" be separate cards or one? (Affects deck size and κ.)
5. **Cross-cloud mapping**: One predicate per card, but Terraform example is AWS-only. Add Azure Bicep / GCP Deployment Manager / Pulumi snippets? (Increases card clutter.)
6. **Update cadence**: How often to re-print? Cloud APIs change quarterly. Propose: annual "vYYYY" edition; QR rules update continuously; PDF always current.

## What makes it new

| Existing thing | Gap | ConfigSpec Cards difference |
|----------------|-----|----------------------------|
| Cloud security posture checklists (PDF/Confluence) | Passive, no formal predicate, no machine-readable rule, no scope fields, no paper artifact | Each card = executable predicate + scope checkboxes + QR to Rego; photo = signed audit trail |
| OPA/Rego policy libraries (e.g., `terraform-aws-compliance`, `cloud-custodian`) | Machine-only; require CI/cloud access; no design-review affordance | Cards bring rules into offline human review; same rules run later in CI |
| Cybersecurity card games (e.g., "Elevation of Privilege", "Control-Alt-Hack") | Teaching/threat-modeling games; not tied to specific IaC patterns or audit | Not a game — a review tool with one-to-one mapping to enforceable Rego rules |
| Compliance frameworks (CIS Benchmarks, NIST 800-53) | Hundreds of controls; not curated for top incident patterns; no portable deck | 20 cards = curated high-impact set; each card fits in hand; review takes ≤45 min |

**Cross-field insight**: The deck format borrows from cognitive psychology — **externalizing working memory** (cards as physical tokens reduce load), **forcing explicit scope** (checkboxes counter omission bias), and **leaving a trace** (photo = commitment device). The predicate format borrows from formal methods (pre/post conditions). The QR-to-Rego link bridges paper and machine verification without requiring either to be present during review.

## Viability

**Who it helps**
- Platform/security teams doing pre-deploy design reviews (offline, air-gapped, or just whiteboard sessions).
- Auditors needing evidence that specific misconfiguration patterns were considered (photo + initials + date).
- Consultants running cloud security assessments for clients without cloud access.
- Teams adopting policy-as-code who want a human-readable, portable artifact.

**What it takes to build**
1. **Curate 20 predicates** — map top incident patterns to formal predicates (2 weeks, 1 security engineer + 1 cloud architect).
2. **Write 20 Rego rules + fixtures** — 1 rule per predicate, positive/negative Terraform fixtures (3 weeks, 1 engineer).
3. **Design card layout** — front/back in Figma/InDesign; generate QR codes from rule URLs (1 week, designer).
4. **Print pilot run** — 50 decks via print-on-demand (~$6/deck = $300) (1 week).
5. **Run inter-rater study** — recruit 6 engineers, 3 architectures, compute κ (2 weeks).
6. **Iterate predicates/layout** based on κ < 0.75 (1–2 weeks).
7. **Publish v1.0** — GitHub repo + print-on-demand listing + PDF master.

**Rough cost (first edition, 100 decks)**
| Item | Cost |
|------|------|
| Design (freelance, 10 hrs @ $75) | $750 |
| Print-on-demand (100 decks × 20 cards + box @ $0.12/card + $0.80/box) | $320 |
| Rule development (engineer, 40 hrs @ $100) | $4,000 |
| Inter-rater study (6 engineers × 3 hrs @ $100 + facilitator) | $2,100 |
| Misc (QR hosting, domain, GitHub) | $50 |
| **Total** | **~$7,220** |

**Easiest first test (week 1–2, <$500)**
1. Pick **5 candidate predicates** from known high-impact patterns (e.g., S3 public read, IAM wildcard principal, security group 0.0.0.0/0:22, CloudTrail disabled, public snapshot).
2. Write 5 Rego rules + fixtures (1 day).
3. Design 5 cards in Google Slides / Figma (half-day).
4. Print 5 cards on cardstock at local print shop (~$15).
5. Run **mini inter-rater** with 3 colleagues on 1 architecture diagram (1 hour).
6. Compute κ by hand (Excel). If κ ≥ 0.75 on 5 cards → proceed to full 20. If not, rewrite predicates.

This test validates the core hypothesis: **engineers can agree on predicate application** — before investing in full deck, rule repo, and print run.