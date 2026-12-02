---
title: Review law changes before the proof
course: bend-laws
order: 7
summary: The official line is to run bend PROOF.bend before committing. The unofficial note adds a separate review of LAWS.bend, because deleting a law makes the remaining proof pass.
minutes: 16
check:
  - prompt: What does the official README tell an agent to run before committing?
    choices:
      - bend PROOF.bend
      - bend --verdict only, and skip PROOF.bend.
      - Nothing. Laws are checked in production by the runtime.
    answer: 0
    why: >-
      The AGENTS.md snippet in the README says to run bend PROOF.bend before
      committing. This environment did not get a successful --verdict, because
      Lean v4.34.0 was not installed.
  - prompt: Why does the unofficial specification page say to review LAWS.bend separately from the implementation?
    choices:
      - Because the compiler merges those diffs into one file.
      - Because an agent that deletes a requirement can make the remaining proofs pass without meeting the original request.
      - Because LAWS.bend cannot change after the first commit. The file is immutable.
    answer: 1
    why: >-
      That is the page's sentence. The local no-op check is the same fact in
      miniature: drop the three strong laws, keep idempotence, and ALL PROOFS
      CHECK.
  - prompt: Was a GitHub Actions workflow for Bend added or run for this lesson?
    choices:
      - Yes. This site's Pages workflow now runs bend PROOF.bend.
      - No. The lesson states the command and the review rule. It does not invent a workflow file that was not run.
      - Yes. bend itself commits to GitHub when proofs pass.
    answer: 1
    why: >-
      The official text says to run the command before committing. The
      unofficial page says to require it in CI. No Bend CI workflow was added
      or executed here, and this site's Pages workflow was left unchanged.
sources:
  - title: README
    url: https://github.com/bendlang/bend/blob/v2.0.40/README.md
    note: >-
      Official instruction to run bend PROOF.bend before committing, and to
      ask the agent to formalize rules in LAWS.bend.
  - title: GUIDE.md
    url: https://github.com/bendlang/bend/blob/v2.0.40/guide/GUIDE.md
    note: >-
      bend PROOF.bend is the gate. SOME PROOFS FAIL while a law is open or
      false. ALL PROOFS CHECK once every law holds.
  - title: How do I specify a Bend program with laws?
    url: https://bend2.dev/learn/types-as-specifications/
    note: >-
      Unofficial page. Require the proof command in CI, and review LAWS.bend
      separately from implementation changes.
    thirdParty: true
  - title: How do I get an AI agent to write Bend?
    url: https://bend2.dev/notes/ai-agents-bend/
    note: >-
      Unofficial page. Read the law diff before the implementation, then run
      the proof command yourself or in CI.
    thirdParty: true
---

## Concept

The official README tells the agent to run `bend PROOF.bend` before committing. The guide says that command is the gate: `SOME PROOFS FAIL` while any law is open or false, and `ALL PROOFS CHECK` once every law holds.

The unofficial specification page adds two review habits the README does not spell out as CI steps. Require that proof command in CI as well as in the agent's instructions. Review changes to `LAWS.bend` separately from implementation changes. An agent that deletes a requirement can make the remaining proofs pass without satisfying the original request.

This lesson does not add a workflow file. None was run. The Pages workflow for this site was not changed. What was run is the pair of proof checks that show why a law diff matters.

## Example

Two directories, same no-op `cancel`, Bend 2.0.40.

Laws present: only `cancel_idempotent`.

```text
bend PROOF.bend
# ALL PROOFS CHECK
```

Laws present: `cancel_idempotent`, `cancels_queued`, `cancels_running`, and `preserves_finished`.

```text
bend PROOF.bend
# SOME PROOFS FAIL
# expected : Job.Queued{}
# observed : Job.Cancelled{}
# Location: Laws.cancels_queued
```

The implementation did not change between those runs. The law file did. A review that looks only at the green check accepts the first directory. A review that reads the law diff sees that three requirements are gone.

A practical order, combining the official command with the unofficial review note:

1. Read the diff of `LAWS.bend` before the diff of the implementation.
2. Reject a diff that deletes or weakens an accepted law.
3. Run `bend PROOF.bend` yourself. `ALL PROOFS CHECK` is about the laws that remain.
4. If you want the Lean kernel as well, the guide describes `bend PROOF.bend --verdict`. On this machine that command stopped because Lean v4.34.0 was not installed. Do not treat a missing kernel as a passed verdict.

## Exercise

A pull request contains two commits. Commit A deletes `cancels_queued`, `cancels_running`, and `preserves_finished`. Commit B changes `cancel` to return its input. The PR description says `bend PROOF.bend` prints `ALL PROOFS CHECK`.

Say which commit you would review first, and whether the green check answers the original four-law spec.

<details>
<summary>After you try</summary>

Review commit A first. It is the law diff. The green check matches the weaker file, which is the run in this lesson. It does not answer the four-law spec. The second run failed on `cancels_queued` for that no-op.

</details>
