---
title: A first law and its proof
course: bend-laws
order: 4
summary: The job-cancellation spec from bend2.dev, copied as published and checked with Bend 2.0.40. Idempotence is one law. It is not the whole spec.
minutes: 22
check:
  - prompt: What does cancel_idempotent require?
    choices:
      - That cancel sends every state to Cancelled{}.
      - That canceling twice equals canceling once, for every state.
      - That a finished job becomes queued.
    answer: 1
    why: >-
      The law on the types-as-specifications page is the equation
      cancel(cancel(state)) == cancel(state). The other three laws say what
      cancel does to Queued, Running, and Finished.
  - prompt: Which files were checked here, and what did bend PROOF.bend print?
    choices:
      - Only a sketch. Nothing was run.
      - job.bend, LAWS.bend, and PROOF.bend from that page. Bend 2.0.40 printed ALL PROOFS CHECK and exited 0.
      - The files failed to parse because law is not valid Bend 2.
    answer: 1
    why: >-
      The three files were saved as published on that page and checked with
      the installed 2.0.40 compiler. The proof command printed ALL PROOFS CHECK.
  - prompt: Why does that page add cancels_queued and cancels_running beside the idempotence law?
    choices:
      - Idempotence already forces a queued job to become cancelled.
      - Idempotence also holds for a function that leaves every job unchanged.
      - Those two laws are comments. The checker ignores a law with no for line.
    answer: 1
    why: >-
      The page says so, and the next lesson ran the no-op. With only the
      idempotence law, Bend 2.0.40 printed ALL PROOFS CHECK for a cancel that
      returns its input.
sources:
  - title: How do I specify a Bend program with laws?
    url: https://bend2.dev/learn/types-as-specifications/
    note: >-
      Unofficial page. The job, law, and proof files in this lesson are copied
      from it. Bend 2.0.40 checked them.
    thirdParty: true
  - title: GUIDE.md
    url: https://github.com/bendlang/bend/blob/v2.0.40/guide/GUIDE.md
    note: >-
      Official meaning of law, def, and {==}. The guide's own worked law is
      add_zero, not the job example.
  - title: Equality
    url: https://bend2.dev/learn/equality/
    note: >-
      Unofficial page with a related cancel_idempotent on an Order type that
      carries a U32. Not the file that was run here.
    thirdParty: true
---

## Concept

The official guide's worked law is `add_zero`: for every `Nat`, `Nat.add(x, 0n)` equals `x`, proved by matching `0n` and `1n+p`. That is the shape of a law. The job example below is from the unofficial [types-as-specifications](https://bend2.dev/learn/types-as-specifications/) page, which is the file-by-file spec this course was asked to use. The three files were copied as published and checked. They were not rewritten.

The program is a pure function. `cancel` maps a job state to a job state. There is no socket, clock, or database in the file.

The laws are equations:

- `cancel_idempotent` says canceling twice equals canceling once, for every state. Retrying is safe.
- `cancels_queued` and `cancels_running` say those two states become `Cancelled{}`.
- `preserves_finished` says a finished job stays finished.

The page says idempotence alone would also accept a function that leaves every job unchanged. The extra laws are what make "cancel" mean cancel. The proofs are `{==}` after `match`, which the guide defines as the close of an equality whose two sides compute to the same term.

## Example

`job.bend`, as published:

```text
import Base

type State is Data:
  Queued{}
  Running{}
  Cancelled{}
  Finished{}

def cancel(state: State) -> State:
  match state:
    case Queued{}: Cancelled{}
    case Running{}: Cancelled{}
    case Cancelled{}: Cancelled{}
    case Finished{}: Finished{}
```

`LAWS.bend`, as published:

```text
import Base
import ./job.bend as Job

# Retrying cancellation must not change its result.
law cancel_idempotent:
  for state: Job.State
  {Job.cancel(Job.cancel(state)) == Job.cancel(state) : Job.State}

# Idempotence alone would also accept a no-op implementation.
law cancels_queued:
  {Job.cancel(Job.Queued{}) == Job.Cancelled{} : Job.State}

law cancels_running:
  {Job.cancel(Job.Running{}) == Job.Cancelled{} : Job.State}

# Preserve the record of completed work.
law preserves_finished:
  {Job.cancel(Job.Finished{}) == Job.Finished{} : Job.State}
```

`PROOF.bend`, as published:

```text
import Base
import ./job.bend as Job
import ./LAWS.bend as Laws

def Laws.cancel_idempotent(state):
  match state:
    case Job.Queued{}: {==}
    case Job.Running{}: {==}
    case Job.Cancelled{}: {==}
    case Job.Finished{}: {==}

def Laws.cancels_queued():
  {==}

def Laws.cancels_running():
  {==}

def Laws.preserves_finished():
  {==}
```

Bend 2.0.40, in that directory:

```text
bend LAWS.bend
# SOME PROOFS FAIL
# Error: 4 TODOs found.
# The code is incomplete, and not a valid proof yet.

bend PROOF.bend
# ALL PROOFS CHECK
# Use --verdict for mathematical validity.
```

Exit status was 1, then 0. No `main` was required. `--verdict` was not a successful second check: Lean v4.34.0 was not installed.

## Exercise

The page's `cancel` leaves `Finished{}` finished and turns the other three constructors into `Cancelled{}`. On paper, reduce both sides of `cancel_idempotent` for `Running{}` and for `Finished{}`. Say whether `{==}` is the whole proof or only the last step, using the guide's definition of `{==}`.

<details>
<summary>After you try</summary>

`cancel(Running{})` is `Cancelled{}`, and `cancel(Cancelled{})` is `Cancelled{}`, so both sides of the equation are `Cancelled{}`. `cancel(Finished{})` is `Finished{}` either once or twice. `{==}` is the close after those sides compute to the same term. The `match` is what splits the quantified state into the four constructors. That is what the proof file does, and it is what Bend accepted.

</details>
