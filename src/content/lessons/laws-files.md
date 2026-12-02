---
title: LAWS.bend and PROOF.bend
course: bend-laws
order: 3
summary: The human owns the laws. The agent owns the proofs. bend PROOF.bend prints ALL PROOFS CHECK only when every law holds.
minutes: 18
check:
  - prompt: Who does the official guide say writes LAWS.bend?
    choices:
      - The agent, and the human only reviews the proof.
      - The human. The AI does not touch that file.
      - Either, as long as the filenames are LAWS.bend and PROOF.bend. The filenames are reserved by the type checker.
    answer: 1
    why: >-
      bend guide says LAWS.bend states the laws and the human writes it, and
      the AI does not touch it. PROOF.bend is what the AI writes. The guide
      also says the language convention is those filenames, and that bend
      refuses a PROOF.bend beside a LAWS.bend it does not import.
  - prompt: What did bend LAWS.bend print on the four job laws, before any proof file supplied them?
    choices:
      - ALL PROOFS CHECK, because a law is true until a counterexample appears.
      - "SOME PROOFS FAIL, then Error: 4 TODOs found, exit status 1."
      - A syntax error, because a law cannot live in its own file.
    answer: 1
    why: >-
      That command was run here on Bend 2.0.40 against the four laws from the
      types-as-specifications page. Open laws are reported as TODOs.
  - prompt: A PROOF.bend sat next to LAWS.bend and did not import it. What did bend print?
    choices:
      - ALL PROOFS CHECK, because there was nothing to prove.
      - "Error: PROOF.bend must import ./LAWS.bend"
      - It compiled the program and skipped the laws.
    answer: 1
    why: >-
      bend guide says bend refuses that file. The command run here printed
      exactly that error and exited 1.
sources:
  - title: GUIDE.md
    url: https://github.com/bendlang/bend/blob/v2.0.40/guide/GUIDE.md
    note: >-
      Official guide. Human-owned LAWS.bend, agent-owned PROOF.bend, the two
      verdict lines, and the import rule.
  - title: How do I specify a Bend program with laws?
    url: https://bend2.dev/learn/types-as-specifications/
    note: >-
      Unofficial page that splits job.bend, LAWS.bend, and PROOF.bend. Its
      expected lines match the Bend 2.0.40 run in this lesson.
    thirdParty: true
  - title: Unfinished proofs
    url: https://bend2.dev/learn/holes/
    note: >-
      Unofficial page. A law with no def is an open claim, and ?TODO leaves a
      goal open. SOME PROOFS FAIL until the proof is filled.
    thirdParty: true
---

## Concept

`bend guide` gives the project layout as a convention, not as a new keyword:

`LAWS.bend` imports the code and states the laws. Each law is an open claim. The human writes this file. The AI does not touch it.

`PROOF.bend` imports `LAWS.bend` and proves each law with a definition of the same name. The guide's example is `law sorted` proved by `def Laws.sorted`. The AI writes this file, along with the code.

`bend PROOF.bend` is the gate. It prints `SOME PROOFS FAIL` while any law is open or false, and `ALL PROOFS CHECK` once every law holds. A `PROOF.bend` that sits beside a `LAWS.bend` and does not import it is refused.

The guide also says `?TODO` leaves a goal open, and a law with no definition is an open claim. `{==}` closes an equality whose two sides compute to the same term.

Those sentences were checked against the installed 2.0.40 guide, then against three commands in the next section. The file split itself comes from the unofficial [types-as-specifications](https://bend2.dev/learn/types-as-specifications/) page, which says the language does not reserve the filenames, while `bend` still refuses a `PROOF.bend` that ignores a neighboring `LAWS.bend`. The run agrees.

## Example

The four laws are the ones in the next lesson. With only `job.bend` and `LAWS.bend` present, Bend 2.0.40 printed:

```text
bend LAWS.bend
# SOME PROOFS FAIL
# Error: 4 TODOs found.
# The code is incomplete, and not a valid proof yet.
# exit status 1
```

With `PROOF.bend` importing `./LAWS.bend` and proving all four, the same compiler printed:

```text
bend PROOF.bend
# ALL PROOFS CHECK
# Use --verdict for mathematical validity.
# exit status 0
```

A `PROOF.bend` next to those laws that defined `main` and did not import `./LAWS.bend` printed:

```text
SOME PROOFS FAIL
Error: PROOF.bend must import ./LAWS.bend
```

`bend PROOF.bend --verdict` did not check the proofs. Lean is not installed in this environment, and Bend exited 1 with: the kernel did not build because `lean` was not on `PATH`; `--verdict` needs Lean v4.34.0. The guide says that second check uses a small kernel with a Lean proof, and that the translation into the kernel has no proof. This lesson did not get a kernel verdict.

## Exercise

Without running anything, say what each command should print, using only the three outcomes above. Then, if you have Bend 2.0.40, run them on the files from the next lesson.

1. `bend LAWS.bend` when the four laws have no proofs.
2. `bend PROOF.bend` when the proofs are the four `{==}` definitions from the next lesson.
3. `bend PROOF.bend` when that file does not import `./LAWS.bend`.

<details>
<summary>After you try</summary>

1. `SOME PROOFS FAIL` and `Error: 4 TODOs found.`
2. `ALL PROOFS CHECK`
3. `Error: PROOF.bend must import ./LAWS.bend`

Those three lines are what Bend 2.0.40 printed here. A different version can change a diagnostic. Record `bend version` beside your own output.

</details>
