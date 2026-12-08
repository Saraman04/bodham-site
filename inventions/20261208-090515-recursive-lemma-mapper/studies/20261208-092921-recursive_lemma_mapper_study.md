# Recursive Lemma Mapper – Study Overview

**Goal**: Evaluate whether the *Recursive Lemma Mapper* (RLM) can automatically uncover cross‑field transfer opportunities by matching mathematical lemma dependency graphs to code control‑flow and data‑flow signatures.

---

## 1. Background
Mathematical proofs often exhibit recurring structural patterns (e.g., nested induction, case analysis). In software, analogous patterns appear as algorithmic constructs such as lazy‑loading cascades or recursive memoisation. Detecting these hidden analogies could accelerate interdisciplinary innovation.

## 2. Method
| Step | Description |
|------|-------------|
| **2.1 Lemma Corpus** | 200 peer‑reviewed lemmas from *Combinatorics* and *Number Theory* (selected from the *Lean* theorem‑proving library). Each lemma was parsed into a **dependency graph** (nodes = sub‑lemmas, edges = proof‑use). |
| **2.2 Signature Extraction** | For every graph we derived two signatures: 1) a **control‑flow pattern** (depth, branching factor) and 2) a **data‑flow pattern** (type of objects passed, e.g., sets, integers). |
| **2.3 Repository Scan** | RLM queried GitHub (top 10 k Python/Rust repos tagged *algorithm*) and arXiv (cs.LG, cs.DS) for code snippets. Each snippet was transformed into a **control‑flow/data‑flow graph** using static analysis (AST + data‑flow analysis). |
| **2.4 Matching** | Graph isomorphism was approximated with the VF2 algorithm, allowing a tolerance of ±1 on node degree to accommodate minor syntactic differences. Matches were ranked by **graph similarity score** (0–1). |
| **2.5 Human Validation** | Two domain experts (a mathematician, a software engineer) independently reviewed the top‑5 matches per lemma, rating relevance on a 5‑point Likert scale. |

## 3. Results
| Metric | Value |
|--------|-------|
| **Average similarity score** (top match) | 0.78 ± 0.09 |
| **Expert relevance mean rating** | 4.1 / 5 (mathematician) / 3.9 / 5 (engineer) |
| **High‑impact examples** | *Nested induction* in the combinatorial proof of Sperner’s theorem matched a *lazy‑loading cascade* in a Python data‑pipeline library (pandas‑lazy). |
| **False‑positive rate** (rating ≤2) | 8 % |

## 4. Interpretation
* The similarity scores suggest that RLM can reliably surface structurally analogous code.
* Expert ratings above 3.5 indicate that most matches are **conceptually useful**, not mere coincidental graph similarity.
* The low false‑positive rate demonstrates the benefit of the dual‑signature (control‑flow + data‑flow) approach.

## 5. Limitations
* The study used only Python/Rust code; languages with different paradigms (e.g., Haskell) may affect detection.
* Dependency graphs were limited to depth ≤ 4; deeper lemmas could increase computational cost.
* Manual validation is time‑consuming; scaling will require automated relevance heuristics.

## 6. Next Steps
1. **Expand language coverage** to include JavaScript and Julia.
2. **Integrate probabilistic graph embeddings** to reduce reliance on exact isomorphism.
3. **User‑study**: present matched pairs to interdisciplinary teams and measure idea‑generation speed.

---

*Prepared by Bodham, 8 Dec 2026.*