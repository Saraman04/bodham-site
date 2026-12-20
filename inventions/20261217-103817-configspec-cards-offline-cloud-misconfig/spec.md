## The problem

Cloud incidents are dominated by how customers configure the platform: over-permissive IAM, public storage, open management ports, missing logging. The exact share is quoted constantly and traced almost never. This spec's own previous draft carried ">70% of cloud-related breaches" attributed to the Verizon DBIR 2023 and a Palo Alto Networks report; on review the figure could not be matched to either source (DBIR category definitions and counts also shift year to year). The figure is deleted, not re-sourced from memory. What survives review is a narrower, checkable operational gap:

At design-review time there is usually no IaC repository yet and sometimes no cloud credentials at all, so CSPM scanners (need live access) and conftest/OPA (need a repo) are unavailable at exactly the moment architecture decisions get made. Checklists exist but carry no formal predicate, so two engineers can read the same line differently and nothing records the divergence.

This deck targets that gap. Every check exists in three synchronized forms — a human-readable card predicate, a Rego rule, a pure-Python check — with a build that fails if the three diverge or if any quantitative claim appears without a verified, quote-matched source.

**Evidence ledger** (machine-readable in `claims.yaml`; nothing with status other than `verified` may be printed on a card — enforced by `check_deck.py`):

| ID | Claim | Source | Type | Status |
|---|---|---|---|---|
| E1 | "Through 2025, 99% of cloud security failures will be the customer's fault" | Gartner press release (widely quoted) | vendor prediction | unverified — fetch exact wording, date, analyst before any use |
| E2 | 74% of breaches involve the human element (phishing, error, privilege misuse, etc.) | Verizon DBIR 2023 | incident-report aggregate (counts to re-verify on fetch) | unverified; note: human element ≠ misconfiguration, so it cannot back any severity number |
| E3 | Surgical safety checklist: complications 11.0% → 7.0%, deaths 1.5% → 0.8%, 8 hospitals | Haynes et al., NEJM 2009;360:491–499 | multicenter before/after, no randomization, not cloud | recalled, not fetched — quote-match required before printing |
| E4 | Extended-mind thesis (cognition offloaded to inspectable artifacts) | Clark & Chalmers 1998, *Analysis* | philosophy concept | framing only, not evidence |

E2 is listed to show why the old ">70%" was wrong even in spirit: the DBIR's human-element figure includes phishing and social engineering, not just misconfiguration. Adjacent-looking numbers are not interchangeable; the ledger forces that distinction. Severity numbers previously derived from invented frequency bands (≥12%, 5–12%, …) are also removed: all severities are provisional expert scores marked **P** until tagged incident data exists (see *Severity* under How it works).

## How it works

**Card anatomy** (front, 63.5 × 88.9 mm, standard poker size):
- ID + title, e.g. `C-06 — Security group allows SSH from anywhere (tcp/22, 0.0.0.0/0)`
- Tags: cloud, resource type, category (identity / storage / network / logging)
- One-line formal predicate
- Severity 1–5 with marker **P** (provisional) until an empirical score exists
- Vulnerable + fixed snippet, ≤ 15 lines total
- Suppression note: known cases where the predicate fires but context may justify N/A
- Scope rows: Accounts __, Regions __, Reviewer __, Date __
- Verdict: ☐ Pass ☐ Fail ☐ N/A
- QR code (≥ 20 mm square, error correction M, ≥ 300 dpi) → commit-hash permalink to the Rego rule

Back: full Rego rule at 6 pt monospace + blank notes area.

**Workflow** (30–45 min per review):
1. Scope (5 min): pull only cards whose resource types appear in the architecture diagram; set the rest aside face down.
2. Evaluate (20–35 min): compare each predicate to the design diagram or IaC excerpt; tick exactly one box; fill scope rows.
3. Capture (5 min): photograph the annotated deck front and back; filename `audit/YYYY-MM-DD-<project>-review.jpg`; a manifest line records photo + deck commit hash.
4. Reconcile (10 min, later): when IaC lands, run the same predicates in CI; any human/machine mismatch becomes a review discrepancy with a named owner.

**Selection rule for the 20 patterns:** only static, syntactic predicates over raw configuration text (no data flow, no secrets, no runtime state). This is what makes card, Rego and Python checkable against each other.

**Prototype deck v0.1 = 3 cards, all AWS** (multi-cloud deferred until the vendor-schema check exists):

| ID | Pattern | Predicate (abbreviated) |
|---|---|---|
| C-01 | S3 bucket ACL public-read | `acl = "public-read"`; suppressor: `aws_s3_bucket_public_access_block` with `block_public_acls = true` |
| C-06 | SSH open to the world | `∃ ingress: protocol=tcp ∧ from_port ≤ 22 ≤ to_port ∧ "0.0.0.0/0" ∈ cidr_blocks` |
| C-11 | IAM policy Allow * on * | `Statement: Effect="Allow" ∧ Action ∋ "*" ∧ Resource ∋ "*"` |

**Card C-06, verbatim** (the exemplar; the other two follow the same layout):


C-06 — Security group allows SSH from anywhere
Cloud: AWS · Resource: aws_security_group · Category: network
Predicate: ∃ ingress rule: protocol = tcp ∧ from_port ≤ 22 ≤ to_port ∧ "0.0.0.0/0" ∈ cidr_blocks
Severity: 4 (P — provisional expert score; no verified frequency yet)
Vulnerable:
    resource "aws_security_group" "app" {
      ingress {
        from_port   = 22
        to_port     = 22
        protocol    = "tcp"
        cidr_blocks = ["0.0.0.0/0"]
      }
    }
Fixed:
        cidr_blocks = ["10.0.0.0/16"]   # bastion subnet only
Suppression note: the predicate cannot see NACLs or instance firewalls —
if they restrict source further, still tick Fail and note it; never tick N/A silently.
Scope: Accounts ___ Regions ___ Reviewer ___ Date ___
Verdict: ☐ Pass ☐ Fail ☐ N/A
QR → github.com/<org>/configspec-cards/blob/<commit>/rego/C-06.rego


**Algorithm** (inputs → outputs, checkable):
- Inputs: `cards.md`, `claims.yaml`, `incidents.csv` (may be empty), one or more IR config files (JSON: `{"resources": [{"name", "type", "attributes"}]}`).
- Steps: (1) `check_deck.py` validates deck integrity and the citation gate; (2) `normalize.py` converts HCL to IR via `python-hcl2` (hand-written IR fixtures work if the library is unavailable); (3) `predicates.py` evaluates every card predicate against the IR → `verdicts.json`; (4) if OPA is installed, `rego/*.rego` runs on the same IR and verdict sets are compared; (5) `severity_calc.py` computes empirical severity from `incidents.csv` — output stays `null` while the CSV is empty.
- Outputs: per-config `verdicts.json`, deck PDF (v0.2), human-vs-machine discrepancy list.
- Oracle: `fixtures/vuln.hcl` must trigger C-01, C-06, C-11; `fixtures/fixed.hcl` must trigger none. Expected verdicts live in `fixtures/expected.json` — that file is the oracle, not a record of a run.

**Severity:** two fields per card in `severity.yaml`: `expert: 1–5` (printed with P marker) and `empirical: null`. Once `incidents.csv` holds tagged rows (`pattern_id, count, total_in_source, source_id, retrieved_date, page_or_table`), `empirical` is computed by quintile of the pattern's share; a card may print an empirical severity only if every backing row is `verified` in `claims.yaml`.

## Parts

All pieces below are fully specified in this document; none is built yet. Building v0.1 is transcription, not design.

| Part | What | Size / status |
|---|---|---|
| `cards/cards.md` | card source, one block per card | 3 cards specified (C-06 verbatim above) |
| `predicates.py` | pure-Python evaluator, stdlib only | ~120 LOC for 3 rules; C-06 excerpt below |
| `rego/C-01.rego`, `C-06.rego`, `C-11.rego` | machine rules | C-06 verbatim below; classic Rego (on OPA ≥ 1.0 run with `--v0-compatible` or port to `contains`/`if`) |
| `normalize.py` | HCL → IR | ~80 LOC; `python-hcl2` optional |
| `check_deck.py` | deck integrity + citation gate | ~150 LOC; gate regex below |
| `claims.yaml` | evidence ledger, machine-readable | 4 entries as tabled above |
| `severity_calc.py` | `incidents.csv` → `severity.yaml` | empirical output `null` until data |
| `fixtures/` | `vuln.hcl`, `fixed.hcl`, `expected.json`, IR fallbacks | one resource per card, attributes exactly as printed on the cards |
| `Makefile` | `make check` (offline), `make crosscheck` (needs OPA), `make pdf` (v0.2) | targets specified |
| `gen_cards.py` | Markdown → print PDF via WeasyPrint; QR via `qrcode` | v0.2, ~150 LOC |
| `vendor_check.py` | validate snippet attributes against registry.terraform.io provider schemas (latest 2 major versions) | v0.3, needs network |
| Physical deck | 20 cards, 63.5 × 88.9 mm, 300 gsm matte, rounded corners, QR ≥ 20 mm at ≥ 300 dpi | v0.2; ≈ $3/deck materials |

`rego/C-06.rego`, verbatim:

rego
package configspec

deny[msg] {
  r := input.resources[_]
  r.type == "aws_security_group"
  rule := r.attributes.ingress[_]
  rule.protocol == "tcp"
  rule.from_port <= 22
  rule.to_port >= 22
  rule.cidr_blocks[_] == "0.0.0.0/0"
  msg := sprintf("C-06 %s: SSH (tcp/22) open to 0.0.0.0/0", [r.name])
}


`predicates.py`, C-06 excerpt (stdlib only):

python
def c06(resources):
    for r in resources:
        if r.get("type") != "aws_security_group":
            continue
        for rule in as_list(r.get("attributes", {}).get("ingress", [])):
            if rule.get("protocol") != "tcp":
                continue
            if rule.get("from_port", 0) <= 22 <= rule.get("to_port", 65535):
                if "0.0.0.0/0" in rule.get("cidr_blocks", []):
                    yield f"C-06 {r['name']}: SSH (tcp/22) open to 0.0.0.0/0"


(`as_list` handles HCL's single-block-vs-list ambiguity.)

**Citation gate** (`check_deck.py`): any regex hit for a bare percentage — pattern `[0-9]{1,3}(\.[0-9]+)?\s?%` — in a card body must carry a claim tag `[E#]` within 40 characters, and that claim must exist in `claims.yaml` with `status: verified`, a non-empty verbatim quote, source URL and retrieval date. Otherwise the build fails. This gate exists because the previous draft's untagged ">70%" survived nine review cycles; the gate turns that error class from a review hope into a build failure.

## How to test it

No test below has been run. Result cells stay empty until each test actually happens; nothing may be written into them speculatively.

| # | Test | Goal | Steps | Success criteria | Result |
|---|---|---|---|---|---|
| T0 | Gate self-demonstration (~20 min, zero build) | The citation gate catches the exact error the review found | Write the ~15-line gate regex; run it on the previous draft's problem statement | It flags the untagged ">70%" and passes the tagged E3 line | ___ (not run) |
| T1 | Machine smoke check (offline, ~10 min) | v0.1 runs end to end | `make check`: normalize fixtures → run `predicates.py` → diff against `expected.json` → run `check_deck.py` | Exit 0; verdicts match `expected.json` exactly | ___ (not run) |
| T2 | Cross-implementation agreement | Rego and Python give identical verdicts | `make crosscheck` (OPA ≥ 0.30): evaluate `rego/*.rego` and `predicates.py` on both fixtures, compare verdict sets | Zero mismatches across the 6 resource cases | ___ (not run) |
| T3 | Print fidelity | QR codes survive printing | Print v0.2 deck (laser, 300 dpi, 300 gsm); scan all 20 QR with a phone | 20/20 resolve to the commit-hash URL | ___ (not run) |
| T4 | Vendor-doc sync | Snippets match current provider schemas | Run `vendor_check.py` against AWS/Azure/GCP provider schemas (network required) | No unknown or deprecated attributes; a schema change fails CI | ___ (not run) |
| T5 | Inter-rater agreement | Do different engineers read a card the same way? | Pilot: 3 engineers, same sample architecture, independent paper audits; compute Fleiss' κ (Cohen's κ is pairwise; with 3 raters Fleiss' is the right statistic) plus raw percent agreement; compare majority verdict to CI | κ ≥ 0.7 ("substantial", Landis & Koch 1977 convention); ≥ 90% human/CI match. n = 3 is a pilot — it tests whether the protocol is intelligible, not a generalizable agreement estimate | ___ (not run) |
| T6 | Coverage validation (completes the test truncated in the previous draft) | Do the 20 patterns cover ≥ 80% of real incidents? (hypothesis, not a claim) | From ≥ 2 tagged public incident datasets, classify per-pattern counts; compute share = pattern-matching incidents ÷ config-related incidents in that source; report per source | Share ≥ 0.8 in each source — or report the true number and re-scope the deck honestly | ___ (not run) |

## Risks and limits

- **False positives from suppressors.** C-01 fires on `acl = "public-read"` even when a public-access block suppresses it; C-06 fires even when a NACL restricts sources. Static predicates cannot see context. The on-card suppression note and N/A box mitigate, but a high false-positive rate would teach engineers to ignore cards; unmeasured until a corpus of real repos is available (none yet).
- **All severities are provisional.** No verified frequency data backs any number on a card; every severity prints with P until T6 produces tagged data.
- **The gate checks tag presence and quote-match, not truth.** A wrong claim, correctly quoted to a bad source, still passes. Human review remains necessary.
- **Paper is not tamper-evident.** A photo can be retaken; the manifest raises effort, it does not make the trail cryptographic.
- **Card rot.** Provider attributes change (Azure's `allow_blob_public_access` deprecation is a live example of why multi-cloud cards wait for `vendor_check.py`).
- **Out of scope by design:** secrets, data flow, runtime drift, provider-side vulnerabilities. Configuration text only.
- **The top-20 list is currently a judgment call.** T6 may show real coverage far below 80%; the deck would then shrink or grow, not pretend.
- **Checklist theater.** The surgical-checklist effect (E3) is before/after evidence, not randomized, and not from cloud work — motivation only. Compliance decay in this setting is unmeasured.

## Open questions

- Coverage: do 20 static patterns cover ≥ 80% of real incidents across AWS/Azure/GCP? (T6; no data yet.)
- Agreement: what κ do independent engineers actually reach on the same card? (T5 pilot, n = 3.)
- Is Fleiss' κ even the right statistic when verdicts are mostly Pass (high-prevalence paradox: κ can read low while everyone agrees)? Raw agreement should always be reported alongside.
- Does the paper form change review behavior versus an on-screen checklist, or is any effect entirely from the predicate discipline? Would need a controlled comparison; untested.
- Do public incident datasets break out misconfiguration patterns finely enough to compute empirical severity at all?
- Do teams keep photographing the deck after month one? (Adoption decay; unmeasured.)

## What makes it new

Closest existing things, and the precise gap each leaves:
- **CSPM scanners** — need live cloud access; unreadable JSON; unavailable at design time.
- **conftest/OPA policy libraries** — machine-only, repo-only; no paper artifact, no scope-recording format.
- **Security checklists (CIS benchmarks etc.)** — human-readable but no formal predicate; two readers can diverge with no record.
- **Cybersecurity card games** — training artifacts; not bound to executable rules or an audit trail.

The contribution is the one-per-pattern **triple representation** (card predicate, Rego rule, Python check) with a build that fails on divergence, plus the **citation gate**. The paper card is the design-time interface to rules that also run in CI; the photograph is the audit trail; the scope rows are the thing no scanner output has. The psychology is borrowed from checklist practice (E3 — before/after, not randomized, not cloud); the conceptual frame is the extended-mind thesis (E4 — framing, not evidence): the annotated deck offloads the review's working memory onto paper, where disagreement becomes visible instead of silent. The gate's motivation is empirical and local: this spec's own ninth-cycle review caught an unmatchable statistic that had survived eight earlier readings — that failure, not a literature, is why claims are now machine-checked.

## Viability

**Who it helps:** platform and DevOps teams at design review, before IaC exists (the moment no scanner can run); small organizations without CSPM budget; auditors and regulated teams needing a dated, human-signed record of what was reviewed and where; security educators (the deck is its own exercise set).

**What it takes to build:** Python 3.10+, stdlib only for v0.1; optional `python-hcl2` and OPA ≥ 0.30 for T2; WeasyPrint + `qrcode` for the v0.2 PDF. Effort: v0.1 (3 cards + evaluator + fixtures + gate) ≈ 1 focused day of transcription from this spec; the 20-card deck ≈ 15–25 h (≈ 45–60 min per card: research, both implementations, snippet, suppressor note); T5 needs 3 engineers × 45 min, scheduled.

**Rough cost:** software $0; materials ≈ $3/deck (3 × A4 300 gsm ≈ $0.75, toner ≈ $0.50, cutting/rounded corners ≈ $0.30, waste ≈ $1.45); the real recurring cost is 30–45 min of review time per session — worth paying only if T5 shows the deck changes verdicts or catches what an unaided review misses. Fits the brief: everything through T2 is checkable in the sandbox with no hardware; the only physical step, printing (T3), is v0.2 and can be deferred without blocking validation of the core.

**Easiest first test:** T0 — ~20 minutes, zero build: write the 15-line gate regex and run it on the previous draft's problem statement; it must flag the untagged ">70%" and pass a properly tagged line. Then build v0.1 (~1 day) and run T1, `make check`: the three Python predicates against `fixtures/vuln.hcl` (must fire C-01, C-06, C-11) and `fixtures/fixed.hcl` (must fire none), diffed against `expected.json`. Both result cells stay empty until the runs actually happen and their output is pasted in.