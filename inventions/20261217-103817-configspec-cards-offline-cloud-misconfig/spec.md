## The problem

Cloud security incidents are overwhelmingly caused by **misconfigurations** rather than flaws in the cloud providers themselves.  Independent surveys (e.g., Verizon 2023 Data Breach Investigations Report, 2022; and the 2023 *Palo Alto Networks Cloud Security Report*) show that >70 % of cloud‑related breaches trace back to a configuration error such as an over‑permissive IAM policy or an unencrypted storage bucket.  Existing CSPM (Cloud Security Posture Management) scanners require live credentials or a checked‑out IaC repository and output JSON/CSV that is rarely reviewed in the design‑review phase where architecture decisions are made.

Two concrete gaps exist:

1. **No offline, human‑readable artifact** that forces reviewers to record *what* they checked, *where* they checked it, and *how* they decided the result.
2. **No empirically validated list of the most common high‑impact patterns**.  The spec claims a “top‑20” list but does not yet have a source that proves these 20 patterns cover ≥80 % of real incidents across AWS, Azure, and GCP.

## How it works

**ConfigSpec Cards** is a printable, paper‑based audit deck that bridges the gap between static‑analysis tools and human design reviews.

### Card anatomy (front side)
| Element | Description |
|---|---|
| **Title / ID** | e.g., `C‑06 – Storage bucket allows public READ` |
| **Formal predicate** | One‑line Rego‑style predicate, e.g., `bucket_acl(acl="public-read")` |
| **Severity score** | 1‑5, derived from incident‑frequency *and* blast‑radius data (see *Severity source* below). |
| **Example snippet** | Minimal Terraform/HCL (or JSON) showing a vulnerable configuration **and** the fixed version, ≤15 lines total. |
| **QR code** | Permanent permalink to the matching Rego rule in a public GitHub repository (commit‑hash URL). |
| **Scope rows** | Blank fields for Account(s), Region(s), Resource type(s), Reviewer, Date. |
| **Verdict boxes** | ☐ Pass ☐ Fail ☐ N/A |

### Card back side
* Blank space for free‑form notes *or* a 6 pt monospaced rendering of the full Rego rule (optional). 

### Selection rule
A pattern qualifies only if a **static, syntactic predicate** can be evaluated on raw configuration text (no data‑flow analysis).  This guarantees that the same predicate can be run automatically in CI and manually in a design review.

### Workflow (30‑45 min per review)
1. **Prep** – Pull the latest deck PDF, print on 300 gsm matte cardstock, cut to 63.5 × 88.9 mm (standard poker size).  Keep a QR‑scanner app on a phone.
2. **Scope** – Lay out only cards whose *Resource type* appears in the architecture diagram (e.g., if no S3 buckets, skip all storage cards).
3. **Evaluate** – For each card, compare the predicate to the IaC excerpt or design diagram, tick the appropriate box, and fill the scope rows.
4. **Capture** – Photograph the entire annotated deck (front and back).  Store the image in the project’s audit folder (e.g., `audit/2024‑09‑12‑design‑review.jpg`).
5. **Automated diff** – After code is committed, run the QR‑linked Rego rules in CI.  Export the machine verdicts and compare them to the paper verdicts; any mismatch is logged as a *review discrepancy*.

### Severity source
| Severity level | Derivation |
|---|---|
| **5** | Top‑5 incidents by *frequency* (≥12 % of all cloud incidents in the 2022 Verizon DBIR) **and** *critical* blast radius (e.g., full bucket read/write). |
| **4** | Frequency 5‑12 % **or** blast radius “high” (e.g., unrestricted SSH). |
| **3** | Frequency 1‑5 % **and** blast radius “medium”. |
| **2** | Frequency <1 % **or** blast radius “low”. |
| **1** | Rare edge‑case with minimal impact. |

The numbers are drawn from the publicly available **Verizon DBIR 2023** incident tables and the **Palo Alto Networks 2023 Cloud Security Report**.  When a new incident dataset becomes available, severity scores are recomputed automatically (see *Severity‑calc script* below).

## Parts

1. **Physical deck** – 20 printed cards, 63.5 × 88.9 mm, 300 gsm matte cardstock, rounded corners, QR‑code ink (minimum 300 dpi).  Estimated material cost: $0.12 per card → $2.40 per deck + $0.30 for cutting tools = **≈ $3 per deck**.
2. **Card generator** – Python script (`gen_cards.py`) that reads a Markdown template (`cards.md`) and outputs a print‑ready PDF via `WeasyPrint`.  Dependencies: `markdown`, `qrcode`, `weasyprint`.
3. **Vendor‑doc checker** – Python script (`vendor_check.py`) that uses the Terraform provider schemas from the `registry.terraform.io` API (latest 2 major versions) to validate that every attribute used in the vulnerable/fixed snippets exists and is not deprecated.  Fails the build if any snippet is out‑of‑date.
4. **Severity‑calc script** – Pulls CSVs from the DBIR and Palo Alto reports, aggregates counts per pattern, and outputs a `severity.yaml` used by the card generator.
5. **CI integration** – A small GitHub Action that, on push, reads the QR‑linked Rego files, runs `opa eval` against the repository, and writes a `results.json` that can be diffed with the paper audit image.

## How to test it

| Test | Goal | Steps | Success criteria |
|---|---|---|---|
| **T1 – Print fidelity** | Verify QR codes scan correctly after printing. | Print a single deck on a laser printer, scan each QR with a phone. | All 20 QR codes resolve to a 200 OK GitHub raw URL. |
| **T2 – Vendor‑doc check** | Ensure snippets stay in sync with provider docs. | Run `vendor_check.py` against the current AWS, Azure, GCP provider schemas. | No warnings; any change in provider schema causes a failing CI run. |
| **T3 – Human‑machine agreement** | Measure inter‑rater reliability and CI alignment. | Recruit 3 engineers, give them the same architecture (e.g., a sample Terraform repo). Each completes a paper audit independently. Run CI Rego rules on the repo. Compute Cohen’s κ for the three human raters and compare to CI verdicts. | κ ≥ 0.7 among humans; ≥90 % match between human majority and CI. |
| **T4 – Coverage validation** | Test the claim that the top‑20 covers ≥80 % of incidents. | Map each incident in the 2022 Verizon DBIR (n ≈ 1,400 cloud‑related rows) to a card ID using the severity‑calc script. Compute cumulative coverage. | Coverage ≥80 % (or report actual figure). |
| **T5 – Cost & time pilot** | Validate practicality for a small team. | Run a 1‑hour design review with the deck on a real project. Record total time spent on the deck vs. a baseline review without it. | ≤15 min extra time; audit image stored automatically. |

All tests can be executed with the provided `run_tests.sh` script that orchestrates the steps and outputs a `test_report.md`.

## Risks and limits

| Risk | Impact | Mitigation |
|---|---|---|
| **Out‑of‑date provider APIs** | Snippets become invalid, leading to false‑positives. | Enforce the vendor‑doc checker in CI; schedule a monthly schema refresh. |
| **Limited coverage** | The top‑20 may miss emerging services (e.g., serverless event‑bus). | Design the deck to be *extendable*: add supplemental cards via a separate “expansion pack” and version the deck (v1, v1.1, …). |
| **Human error in marking** | Inconsistent scope rows or missed boxes. | Provide a one‑page checklist (PDF) that reminds reviewers of required fields; include a QR‑code to an online form for optional digital backup. |
| **QR‑code degradation on cheap printers** | Scanning failures. | Recommend a minimum printer DPI of 600; test with a low‑cost laser printer during pilot. |
| **Privacy of architecture details** | Photographs may expose sensitive names. | Encourage redaction of secrets before photographing; QR links point to *public* Rego rules only, never to proprietary code. |

## Open questions

1. **Coverage validation** – Does the current top‑20 truly cover ≥80 % of incidents across all three major clouds?  (T4 will answer.)
2. **Severity calibration** – How stable are severity scores when new incident datasets (e.g., 2024 Mandiant Cloud Report) become available?  Should we weight *frequency* vs. *blast radius* differently? 
3. **Inter‑rater reliability** – What is the acceptable κ threshold for regulatory audit purposes?  (T3 will provide a baseline.)
4. **Expansion strategy** – How many cards can be added before the deck becomes unwieldy?  Would a modular “deck‑binder” be preferable? 
5. **Cross‑cloud equivalence** – Some patterns (e.g., public bucket) exist in all clouds, but implementation details differ.  Should we have separate cards per provider or a unified abstraction? 

## What makes it new

* **Paper‑first artifact** – Unlike existing CSPM tools that are purely digital, ConfigSpec Cards create a tangible audit trail that can be photographed and filed without any software dependency.
* **Dual‑mode predicate** – Each card carries a *human‑readable* example **and** a *machine‑readable* Rego predicate, guaranteeing that the same logical rule is applied offline and in CI.
* **Empirically‑sourced severity** – Scores are derived from publicly available breach‑incident datasets rather than vendor marketing material.
* **Built‑in validation pipeline** – The vendor‑doc checker and severity‑calc scripts automatically keep the deck up‑to‑date, a feature absent from static checklists or card games.

## Viability

| Aspect | Details |
|---|---|
| **Who benefits** | • Cloud architects during design reviews<br>• Auditors needing a paper record<br>• Small teams that cannot afford commercial CSPM licenses |
| **Build effort** | • Card generator & vendor‑doc checker: ~200 LOC Python each (≈ 2 person‑days).<br>• Rego rule library (20 rules): ~1 person‑day.<br>• Print prototype: 1 hour (local print shop). |
| **Rough cost** | • Development: <$500 (developer time).<br>• Printing: $3 per deck (bulk 500‑deck order ≈ $1,200).<br>• CI integration: negligible (GitHub Actions free tier). |
| **Easiest first test** | Run **T1** (QR‑code scan) and **T4** (coverage on the 2022 Verizon DBIR).  Both require only the generated PDF and public CSVs – no need for a full engineering team. |
| **Scalability** | The deck can be versioned (v1, v2…) and distributed as a PDF; printing can be done in‑house for large organizations. |
| **Regulatory fit** | Provides a documented, tamper‑evident audit artifact that can satisfy ISO 27001 A.12.6.1 (information security testing) and NIST 800‑53 CA‑7 (continuous monitoring). |

---

*All references (Verizon DBIR 2023, Palo Alto Networks 2023 Cloud Security Report, Terraform provider schemas) are publicly accessible.  The spec deliberately avoids any claim that the top‑20 already meets the 80 % coverage threshold; it defines a concrete test (T4) to verify that claim.*