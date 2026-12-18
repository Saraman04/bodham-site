# ConfigSpec Cards: Offline Cloud Misconfiguration Audit Deck

## The problem

Cloud security failures are dominated by how customers configure cloud services, not by the providers. Two named sources, each labeled for what it is:

- Gartner's widely quoted prediction that "through 2025, 99% of cloud security failures will be the customer's fault" (Gartner, 2020). A vendor prediction, not incident data.
- The US NSA names misconfiguration as the most prevalent cloud vulnerability (Top Ten Cloud Security Mitigation Strategies, Cybersecurity Information Sheet, Jan 2023). Government guidance, also not incident counts.

No source I could read provides a ranked frequency list of which configuration errors cause the most incidents; the sources I read (arXiv 2107.12566; IJCATR 1307.1009) identify the recurring categories — identity policies, storage permissions, network controls, logging settings — without frequencies. So this spec makes no frequency claim, and every severity weight is marked [est] until a countable source is pinned (Open question 2).

Existing scanners (CSPM tools, Checkov, Prowler, KICS) need live cloud credentials or a repo, and emit machine-only JSON/CSV that teams rarely read together. Design reviews happen offline — whiteboards, architecture docs, threat-model sessions — where these patterns are decided before any code exists. No tangible artifact today forces explicit scope (accounts, regions, resource types), records a Pass/Fail per pattern, and leaves a paper trail an auditor can photograph and file.

## How it works

A deck of 20 poker-size cards (63.5 × 88.9 mm, 300 gsm matte, rounded corners). Each card specifies exactly one misconfiguration pattern:

- **Formal predicate** — one line, e.g. bucket_acl(acl="public-read").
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

The example deliberately uses aws_s3_bucket_acl: the earlier draft used `acl = "public-read"` inline on aws_s3_bucket, an argument deprecated in AWS provider v4.x. That is precisely the error class the vendor-doc check exists to catch before print.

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
| Reference sheet | 1 | A5: all 20 predicates, severities, QR index, doc-check dates | ~$0.50/sheet at 100 — quote to confirm |
| Rule repo | 1 | Public GitHub repo: 20 .rego files; catalog.json (card ID → rule, severity, CWE, scanner cross-anchor); fixtures/ (vulnerable + fixed per card); docs/vendor_check.md; docs/sources.md; study/ (seeded diagrams, rating CSV template, pre-registered analysis plan) | Free |
| CI | 1 job | opa test; terraform validate against pinned provider versions; tflint; Checkov/KICS on vulnerable fixtures with a rule-ID assertion | GitHub Actions free tier |

## How to test it

### 1. Vendor documentation check — gate before any printing
For each card, one row in docs/vendor_check.md: provider documentation URL + section; the exact quote confirming every attribute name and value used on the card; date accessed; checker initials; plus the cross-anchor — the rule ID in at least one established scanner (Checkov, KICS, or Prowler) that fires on the card's vulnerable fixture. CI enforces the machine half: terraform validate passes on both fixtures (pinned providers), and the vulnerable fixture triggers the anchored scanner rule, printing its rule ID. No row → no print. Worked example of what this catches: the deprecated inline `acl` on C-06 above.

### 2. Pilot — feasibility screen, honestly powered
- 3 engineers; 4 seeded diagrams (AWS, Azure, GCP, one multi-cloud), ~10 applicable cards each → 40 items, 3 ratings each, ~2 h per engineer. Complete data required; a rater who cannot finish is replaced.
- Seeding: plant violations so ~35% of applicable cards are genuinely Fail, ~10% N/A, rest Pass. Reason: κ collapses under skewed prevalence — with 95/2.5/2.5 verdicts, 92% raw agreement still gives κ ≈ 0.17; with 55/35/10, 85% raw agreement gives κ ≈ 0.73. Unseeded, mostly-Pass diagrams would make κ uninterpretable.
- Gate: point estimate κ̂ ≥ 0.65 and bootstrap 95% lower bound ≥ 0.4 (2,000 resamples over items). Report Gwet's AC1 alongside (more stable under skew); κ remains the gate metric. If the gate fails, rewrite flagged predicates/examples and repeat once; two failed pilots shelve the deck.
- Stated limit: at 40 items the CI half-width is ≈ ±0.19 (planning estimate from the asymptotic formula SE ≈ √(0.4/n) at κ ≈ 0.7 with 3 raters; the pilot's own bootstrap replaces this estimate). The pilot rules out poor agreement and screens broken cards; it cannot demonstrate κ ≥ 0.6, and with ~2 items per card it cannot localize unreliability per card — that needs the full study.

### 3. Full inter-rater study — the actual demonstration
- 12 seeded diagrams × ~10 cards = 120 items, every item rated by 6 raters. Staffing: 12 engineers in two panels of 6; each panel rates 6 diagrams (~3 h per engineer). Minimum viable fallback: 6 raters, 8 diagrams, 80 items (~4 h each).
- Pre-registration: the analysis plan (κ formula, categories, gates, seeding ratios) is committed to the repo before data collection; the raw rating matrix is published as CSV.
- Target: bootstrap 95% lower bound ≥ 0.6. Planning estimates: half-width ≈ ±0.11 at 120 items (so κ̂ ≥ 0.71 demonstrates it); ≈ ±0.14 at 80 items (κ̂ ≥ 0.74).
- Report raw % agreement, per-category κ (Pass/Fail/N/A), prevalence, and per-card pairwise agreement (6 items per card; any card below 80% pairwise agreement gets a v2 rewrite).
- Correction of the previous draft: it counted "144 decisions" (6 raters × 24 items) as its sample size. κ's sample size is the number of items — 24 there, giving a CI ≈ ±0.25 wide, which is why that design could not show 0.6. This one uses 120 items.

### 4. Coverage spot-check — methodology fixed
The previous draft proposed sampling 200 incidents from Verizon DBIR summary tables; the public DBIR presents aggregate counts, not per-incident records, so per-incident mapping cannot be done from it. Instead: collect 60 public per-incident write-ups (vendor postmortems, breach-notification records, public incident reports, 2020–2025, tagged cloud misconfiguration); 2 analysts independently map each to one card or "uncovered"; publish both passes plus the resolved table. Report coverage with a binomial 95% CI (45/60 covered → 75%, CI ≈ 63–84). Hypothesis only, never a claim.

### 5. CI rule correctness
Every push: opa test (each rule fires on its positive fixture, stays silent on its negative), terraform validate, tflint, and the scanner cross-anchor assertion from test 1.

### 6. Paper-vs-machine agreement — the bridge claim
Take 10 real IaC repos. Two engineers review a printed export of each offline with the deck and record verdicts; then the deck's Rego rules and Checkov run in CI on the same repos. Report the confusion matrix (target: paper matches machine on ≥ 90% of applicable cards). Every mismatch is a predicate rewrite.

### 7. Usability timing
Stopwatch three reviews with an 8-card subset; target ≤ 45 min each.

## Risks and limits

| Risk | Likelihood | Impact | Mitigation |
|------|------------|--------|------------|
| Top-20 misses provider-specific patterns (e.g., Azure conditional-access gaps) | High | Missed findings | Annual re-versioning; per-provider expansion packs; coverage spot-check quantifies the gap |
| Severity weights are estimates | Certain until sourced | Distrust, misprioritization | Worksheet published; [est] on every unsourced number; extraction task (Open question 2) |
| Providers deprecate APIs (the inline acl case is real) | High over 12 months | Cards drift from reality | vendor_check.md re-run per provider major release; doc-check dates printed on the reference sheet |
| κ paradox under skewed prevalence | Medium | False "unreliable" verdict | Seeded diagrams (~35% Fail); AC1 reported alongside |
| Checklist theater — ticking Pass without looking | Medium | False assurance | Seeded studies measure detection of planted Fails per reviewer; initials make photographs attributable |
| QR rot | Low | Broken links | Commit-hash permalinks; rules archived to the Internet Archive |
| Small samples oversold | Medium | Credibility loss | Every κ and coverage number reported with a CI; gates set on CI lower bounds, not point estimates |
| Print costs differ from estimates | Low | Budget drift | Quotes confirmed before the print run; local print shop fallback |

## Open questions

1. Coverage: do the top-20 patterns cover >80% of real incidents across AWS/Azure/GCP? The 60-write-up spot-check measures it; today it is only a hypothesis.
2. Severity sources: can the [est] weights be pinned to a counted public dataset? Extraction task: any number printed on a card must have its exact quoted sentence and location recorded in docs/sources.md — including confirming the original wording and location of the Gartner prediction and the NSA statement; if no countable source exists, the weight stays [est] and says so.
3. Adoption: do teams photograph and file the annotated decks, and does the artifact satisfy a real auditor? Interviews 3 months after first deployment.
4. Transfer: do planted violations get caught in live, unseeded design reviews, not just seeded pilots?

## What makes it new

- One pattern, three linked forms: paper predicate ↔ hand-checkable snippet ↔ machine Rego rule, joined by QR permalink, so an offline verdict can later be diffed against the CI verdict of the same rule. Checklists (CIS Benchmarks), security card games, and OPA policy libraries each exist; to my knowledge none ships the same pattern in all three forms with a paper audit artifact.
- A security checklist treated as a measurement instrument. Mainstream checklists do not publish inter-rater reliability. This deck is validated the way psychometrics validates an instrument: seeded items, pre-registered analysis, published raw ratings, κ with CIs. It measures whether two engineers share one model of "misconfigured" — and the per-card agreement data shows exactly where their models diverge, which is the card to rewrite.
- Selection grounded in static-analysis evidence: cards are restricted to pattern-matchable predicates (no data flow), the configuration analog of what small static analyzers catch reliably (arXiv 1805.09040).

## Viability (who it helps, what it takes to build, rough cost, the easiest first test)

**Who it helps.** Platform and DevOps teams at design time, before code exists to scan; security champions reviewing a vendor's architecture offline; auditors and regulated teams who need a per-pattern paper trail with scope, verdicts, and initials.

**What it takes to build.** ~1 author-week: 20 cards, 20 Rego rules, 40 fixtures, the vendor-check table, the severity worksheet. Then 3 engineers × 2 h (pilot) and 12 engineers × 3 h (full study), recruitable from one partner company plus the open-source community. A public GitHub repo with free CI.

**Rough cost.** Software $0. Print-on-demand at 100 decks: ~$200–400 for cards + ~$150 boxes + ~$50 reference sheets (quotes to confirm; local print shop fallback). Home-print prototypes ≈ $2.

**Easiest first test (one afternoon, ~$2).** Home-print three cards (C-06, C-11, C-03). Author one seeded AWS diagram: 10 resources, 4 planted violations. Three engineers apply the three cards independently, 10 min each; compute raw agreement by hand. Disagreement over what "public read" means for a given snippet means the predicate is rewritten before anything else is built. In parallel, opa test on the first rule and terraform validate on its two fixtures run in CI in under 10 minutes; no card is called "verified" until that CI job prints its pass line and the line is quoted in docs/vendor_check.md.