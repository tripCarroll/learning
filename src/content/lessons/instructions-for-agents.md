---
title: Tell the agent to write laws first
course: bend-laws
order: 6
summary: The official instruction is four lines. The longer unofficial prompt stops for your review and forbids weakening a law so a proof will pass.
minutes: 18
check:
  - prompt: What does the official AGENTS.md snippet say to run before committing?
    choices:
      - bend PROOF.bend
      - bend guide shaders, and nothing else.
      - A Bend 1 command, run-cu.
    answer: 0
    why: >-
      The README and bend-lang.com print the same four lines. One of them is
      run bend PROOF.bend before committing. Another is run bend guide to
      learn Bend.
  - prompt: The official guide and the unofficial agents page disagree about who drafts LAWS.bend. What does each say?
    choices:
      - Both say the agent owns the file after the first commit.
      - The guide says the human writes it and the AI does not touch it. The unofficial prompt lets the agent draft it, then wait for review, and never weaken an accepted law.
      - The guide says laws are optional comments.
    answer: 1
    why: >-
      Those are the two texts. This course treats the guide as the rule for
      the file you accept, and the unofficial prompt as a way to get a draft
      in front of that review.
  - prompt: What did a proof with ?TODO in one case print on Bend 2.0.40?
    choices:
      - ALL PROOFS CHECK, with a warning.
      - "SOME PROOFS FAIL and Error: 1 TODO found."
      - The compiler filled the hole.
    answer: 1
    why: >-
      The guide says ?TODO leaves a goal open. A proof file with ?TODO on
      Finished{} was checked here and printed that error. Exit status was 1.
sources:
  - title: README
    url: https://github.com/bendlang/bend/blob/v2.0.40/README.md
    note: >-
      Official four-line AGENTS.md snippet: bend guide, LAWS.bend, bend
      PROOF.bend before committing, and parallelize when you want speed.
  - title: Bend
    url: https://bend-lang.com
    note: >-
      Official site. The same four lines.
  - title: GUIDE.md
    url: https://github.com/bendlang/bend/blob/v2.0.40/guide/GUIDE.md
    note: >-
      The human writes LAWS.bend and the AI does not touch it. ?TODO leaves a
      goal open. ?name prints the goal.
  - title: How do I get an AI agent to write Bend?
    url: https://bend2.dev/notes/ai-agents-bend/
    note: >-
      Unofficial prompt. Write the laws before the code, wait for review, and
      never delete or weaken an accepted law or SPEC.bend def to pass a proof.
    thirdParty: true
  - title: Unfinished proofs
    url: https://bend2.dev/learn/holes/
    note: >-
      Unofficial page for ?TODO and named holes. The one-TODO run in this
      lesson matches its SOME PROOFS FAIL line.
    thirdParty: true
---

## Concept

The official getting-started text is short. Put this in `AGENTS.md`:

```text
When using Bend:
- run `bend guide` to learn it
- use `LAWS.bend` to keep important rules
- run `bend PROOF.bend` before committing
- parallelize the code whenever possible
```

That is the whole official agent instruction in the README. It does not include the long prompt below.

`bend guide` is stricter about ownership than a draft-and-review workflow. It says the human writes `LAWS.bend` and the AI does not touch it. The AI writes the implementation and `PROOF.bend`.

The unofficial page [How do I get an AI agent to write Bend?](https://bend2.dev/notes/ai-agents-bend/) gives agents a longer prompt. The part this course uses, copied from that page, is:

```text
Write the laws before the code. State each requirement I describe below as a law in LAWS.bend, put any def the laws use that is not part of the program in SPEC.bend, show me the diff of both files, and wait for my review before proving anything. An accepted law or SPEC.bend def is never deleted or weakened to make a proof pass. Then implement the behavior, prove every law in PROOF.bend, and run `bend PROOF.bend` before claiming the requirements hold.
```

Read it next to the guide, not instead of the guide. The prompt lets the agent draft the law, then stops. After you accept the draft, the guide's rule applies: that file is yours, and the agent does not weaken it so a proof will pass. The previous lesson is why. Deleting `cancels_queued` makes a no-op look proved.

The guide says `?TODO` leaves a goal open and `?name` prints the goal. An open hole is a failed check, not a successful proof with a note.

## Example

The four-law proof from lesson 4 was copied, and the `Finished{}` case was replaced with `?TODO`. Nothing else changed. Bend 2.0.40 printed:

```text
bend PROOF.bend
# SOME PROOFS FAIL
# Error: 1 TODO found.
# The code is incomplete, and not a valid proof yet.
```

Exit status 1. The guide's description of `?TODO` matches that output. The unofficial holes page describes the same `SOME PROOFS FAIL` line for a one-hole file. Filling the hole with `{==}` is what the published proof does, and that is the file that printed `ALL PROOFS CHECK`.

Do not replace a failing `{==}` by deleting the law. The types-as-specifications page says the same thing in its closing paragraph: if a proof is unfinished, leave a hole and report the open requirement.

## Exercise

An agent message says: "I could not prove `cancels_running`, so I removed that law. `bend PROOF.bend` now prints `ALL PROOFS CHECK`."

Write the reply you would send. It should say what the official guide says about who owns `LAWS.bend`, and what the agent should leave in the proof instead of deleting the law.

<details>
<summary>After you try</summary>

The guide says the human writes `LAWS.bend` and the AI does not touch it. The unofficial prompt says an accepted law is never deleted or weakened to make a proof pass. The reply is: restore `cancels_running`, leave `?TODO` or a named hole on the case you cannot close, and report `SOME PROOFS FAIL`. A green check after a deleted law is the weak-law failure from the previous lesson.

</details>
