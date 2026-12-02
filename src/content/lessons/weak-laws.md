---
title: A law that passes and still misses the point
course: bend-laws
order: 5
summary: Idempotence holds for a cancel that changes nothing. ALL PROOFS CHECK means the written laws hold, not that the program does what you asked.
minutes: 18
check:
  - prompt: A cancel that returns its input was checked against only cancel_idempotent. What did Bend 2.0.40 print?
    choices:
      - SOME PROOFS FAIL, because a no-op is not a cancel.
      - ALL PROOFS CHECK.
      - A parse error on the word law.
    answer: 1
    why: >-
      That file was run here. The only law was the idempotence equation, and
      the no-op satisfies it. The command printed ALL PROOFS CHECK and exited 0.
  - prompt: The same no-op was then checked against the four laws from the previous lesson. Where did the proof fail?
    choices:
      - It still passed. Extra laws are ignored when one of them holds.
      - Laws.cancels_queued, with expected Queued{} and observed Cancelled{}.
      - The import of LAWS.bend was refused.
    answer: 1
    why: >-
      bend PROOF.bend printed SOME PROOFS FAIL at Laws.cancels_queued. The
      note said the left side is the expected term and the right side is the
      observed term. The no-op's left side is still Queued{}.
  - prompt: What should you ask when an agent shows you a new law?
    choices:
      - Whether the file is named LAWS.bend. The name makes the law strong.
      - For a concrete input the law rejects, and what the function does on that input.
      - Whether ALL PROOFS CHECK appeared. That sentence means the spec is complete.
    answer: 1
    why: >-
      The unofficial agents page says to ask for the counterexample a law
      rejects. The no-op run is that test for cancel_idempotent: the law does
      not reject it.
sources:
  - title: How do I specify a Bend program with laws?
    url: https://bend2.dev/learn/types-as-specifications/
    note: >-
      Unofficial page. It says idempotence alone accepts a cancel that changes
      nothing. The no-op run in this lesson checks that claim on Bend 2.0.40.
    thirdParty: true
  - title: How do I get an AI agent to write Bend?
    url: https://bend2.dev/notes/ai-agents-bend/
    note: >-
      Unofficial page. A stock-conservation law passes a transfer that moves
      nothing, and a cancellation law passes a cancel that changes nothing.
      Ask for the counterexample.
    thirdParty: true
  - title: Inventory conservation
    url: https://bend2.dev/learn/inventory-conservation/
    note: >-
      Unofficial page. It says a no-op transfer would conserve stock too, so
      that law alone does not say how much moves. That program was not run here.
    thirdParty: true
  - title: GUIDE.md
    url: https://github.com/bendlang/bend/blob/v2.0.40/guide/GUIDE.md
    note: >-
      ALL PROOFS CHECK means every law holds. It does not say the set of laws
      matches an English request.
---

## Concept

`ALL PROOFS CHECK` means every law in the file holds. It does not mean the laws say everything you meant.

The types-as-specifications page says `cancel_idempotent` makes retrying safe and also accepts a function that leaves every job unchanged. The agents page says the same thing in review language: the cancellation law passes a cancel that changes nothing, and a stock-conservation law passes a transfer that moves nothing. Both are true statements that fall short of the request. The page's review question is: what concrete case does this law reject? If the agent cannot name one, the law is too weak.

That cancellation claim was checked here. The inventory program was not run. Its page says a no-op transfer would conserve stock, and that you need a separate delivery law if "how much moved" matters. Treat that sentence as the page's claim, not as a second local run.

## Example

`job.bend` with a no-op, and a `LAWS.bend` that only states idempotence:

```text
def cancel(state: State) -> State:
  state
```

```text
law cancel_idempotent:
  for state: Job.State
  {Job.cancel(Job.cancel(state)) == Job.cancel(state) : Job.State}
```

The proof matches the four constructors and ends each case with `{==}`. Bend 2.0.40 printed:

```text
bend PROOF.bend
# ALL PROOFS CHECK
# Use --verdict for mathematical validity.
```

Exit status 0. The no-op is idempotent. The checker did what the law asked.

The same no-op against the four laws from the previous lesson failed. This is the output, not a paraphrase:

```text
SOME PROOFS FAIL
Error:
- expected : Job.Queued{}
- observed : Job.Cancelled{}
Location: Laws.cancels_queued
Note: the left side of the equality is the expected, the right side is the observed.
```

Exit status 1. `cancels_queued` is the law that names a case the no-op cannot pass. `cancel_idempotent` does not name that case.

## Exercise

You are reviewing an agent draft. The English request was "canceling a queued or running job marks it cancelled, canceling twice is the same as once, and a finished job stays finished." The agent committed only `cancel_idempotent`, and `bend PROOF.bend` printed `ALL PROOFS CHECK`.

1. Name one state the committed law does not reject for the no-op.
2. Name the law from the previous lesson that rejects the no-op on `Queued{}`.
3. Write the one-sentence review comment you would leave. Do not ask the agent to delete a law so the proof passes.

<details>
<summary>After you try</summary>

1. `Queued{}`. Also `Running{}`. The no-op returns the same state, so canceling twice equals canceling once.
2. `cancels_queued`. The local run failed there, with expected `Queued{}` and observed `Cancelled{}`.
3. A usable comment: "Idempotence holds for a function that never cancels. Add the queued, running, and finished equations, and show a state the idempotence law alone does not reject."

</details>
