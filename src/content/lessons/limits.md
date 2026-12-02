---
title: What a law does not cover
course: bend-laws
order: 8
summary: A checked law covers the equation you wrote. The README's game, the pure cancel function, the unproved checker, and a fixed 2.0.32 verdict bug are the limits to keep in view.
minutes: 22
check:
  - prompt: In the official README's game story, what did the law say, and what did the agent do?
    choices:
      - The law said walls never move. The agent moved a wall and the proof failed.
      - The law said winning is impossible. The README says the agent added a wall, and that it could instead have moved the flag or made the room kill you.
      - The law said the renderer is pixel-perfect. The proof checks the JavaScript drawing code.
    answer: 1
    why: >-
      That is the README's account of the demo. The law that is printed is
      you_cant_win. It does not mention walls. The README says breaking that
      law is what the compiler rejects.
  - prompt: What did the job laws checked in this course talk about?
    choices:
      - A pure cancel function on four constructors. They do not mention a worker, a database, or a duration.
      - A live network call that was executed here.
      - The GPU scheduler.
    answer: 0
    why: >-
      The files that were run are equations on State. The unofficial
      specification page says those requirements say nothing about a remote
      worker, a database write, or how long cancellation takes. No such claim
      was added here.
  - prompt: What happened on Bend 2.0.32 in GitHub issue 2168, and what did the maintainer say about a later version?
    choices:
      - --verdict printed ALL PROOFS CHECK for a file with a definition of type Empty. The maintainer said that hole was fixed in 2.0.35. This course did not re-run that file.
      - The issue shows 2.0.40 still accepts that file. This course reproduced it.
      - The issue is about a slow lexer, not a proof.
    answer: 0
    why: >-
      Issue 2168 is the report. Nicolas Abril's comment says it was a real
      hole in 2.0.32, fixed by a change that shipped in 2.0.35, and that
      current main prints SOME PROOFS FAIL for that file under --verdict.
      The 102-line reproducer was not run here.
sources:
  - title: README
    url: https://github.com/bendlang/bend/blob/v2.0.40/README.md
    note: >-
      Official limits. The game story, the 99% AI-written compiler, the
      unproved checker, and the unproved translation into the kernel.
  - title: GUIDE.md
    url: https://github.com/bendlang/bend/blob/v2.0.40/guide/GUIDE.md
    note: >-
      --verdict uses a small kernel with a Lean proof. The translation the
      kernel reads has no proof. ALL PROOFS CHECK is about the laws you wrote.
  - title: How do I specify a Bend program with laws?
    url: https://bend2.dev/learn/types-as-specifications/
    note: >-
      Unofficial page. The job laws are a pure state transition and say
      nothing about a remote worker, a database write, or duration.
    thirdParty: true
  - title: How do I get an AI agent to write Bend?
    url: https://bend2.dev/notes/ai-agents-bend/
    note: >-
      Unofficial page. The checker says nothing about speed. It accepts a
      sequential program as readily as a balanced fork.
    thirdParty: true
  - title: Bend 2 vs Lean
    url: https://bend2.dev/notes/bend2-vs-lean/
    note: >-
      Unofficial comparison. The default checker is unproved. --verdict
      rechecks with a kernel, and the elaboration into that kernel is unproved.
    thirdParty: true
  - title: "Issue 2168"
    url: https://github.com/bendlang/bend/issues/2168
    note: >-
      Official report. On 2.0.32, --verdict printed ALL PROOFS CHECK for a
      definition of type Empty. The maintainer said the hole was fixed in 2.0.35.
---

## Concept

A law protects the statement you wrote. The official README's demo is the clearest published case. The law is `you_cant_win`: replaying any list of moves from the start never yields a won board. The README says that without the law, a "make the board wrap around" change was merged with the laws broken, and that with the law the agent had to retry until winning was still impossible. In that account the agent added a wall. The README also says it could have moved the flag or made the room kill you. The printed law does not mention walls, flags, or room safety. Those are different sentences. This course did not run the game.

The job files that were run are narrower still. They are equations about `cancel` on four constructors. The unofficial specification page says those requirements describe a pure state transition and say nothing about whether a remote worker stops, whether a database write succeeds, or how long cancellation takes. That matches the files: there is no `IO` in them. The README's limitations list says laws are proved about Bend's semantics, and that backends can still differ, with `F32` `NaN` given as an example.

Speed is a different gap. The unofficial agents page says the checker accepts a slow program as readily as a balanced fork, and that only the parallel call `a b = f(x) g(y)` runs on more than one core. The README lists balanced calls as a requirement for parallelism, separate from the proof section. No benchmark was run for this course.

The compiler's own status is in the README limitations, not in a blog:

- The compiler, not the kernel, is 99% AI-written and not yet fully audited.
- The checker has no proof and may have bugs. `--verdict` uses a proved kernel.
- `--verdict` checks the translated terms. The parser and the translation into the kernel are not proved.
- The guide says the same thing about the translation: it has no proof, so read it to confirm a law.

`bend PROOF.bend --verdict` on the job proofs exited 1 here. The message was that the kernel did not build because `lean` was not on `PATH`, and that `--verdict` needs Lean v4.34.0. That is an environment limit, not a failed proof and not a passed kernel check.

[Issue 2168](https://github.com/bendlang/bend/issues/2168) is a published case of a verdict that was too willing. On Bend 2.0.32 the reporter's `bend falsehood.bend --verdict` printed `ALL PROOFS CHECK` for a file whose last definition had type `Empty`. Nicolas Abril replied that this was a real hole, already fixed by a change that shipped in v2.0.35, and that on current main the same file prints `SOME PROOFS FAIL` under `--verdict`. He also wrote that `--check-only` can still accept the uninstantiated file, and that a definition which calls it is rejected. Victor Taelin's later comment says the bounty applies to the latest version and that this report came after the patch. The 102-line file was not run here. Do not describe 2.0.40 as still printing `ALL PROOFS CHECK` on that input.

## Example

Three statements, three different strengths. Only the first was checked locally.

```text
law cancel_idempotent:
  for state: Job.State
  {Job.cancel(Job.cancel(state)) == Job.cancel(state) : Job.State}
```

Checked, Bend 2.0.40, no-op `cancel`: `ALL PROOFS CHECK`. The law holds. The function does not cancel.

```text
law you_cant_win:
  for moves: List<Game.Move>
  board = Game.replay(Game.start(), moves)
  {Game.is_won(board) == False{} : Bool}
```

Copied from the README. Not run here. The README's story says an agent can add a wall and still satisfy this equation.

```text
bend PROOF.bend --verdict
```

Run here on the proved job file. Result: exit 1, Lean was missing. Not a kernel approval.

## Exercise

For each sentence, say whether it is something the four job laws can state. The laws are the ones Bend checked in lesson 4.

1. Canceling twice equals canceling once.
2. The worker process has exited within one second.
3. A queued job becomes `Cancelled{}`.
4. The proof checker has no bugs.

<details>
<summary>After you try</summary>

1. Yes. `cancel_idempotent` says that, and the no-op satisfies it.
2. No. Nothing in the checked files mentions a process or a duration. The unofficial page says the laws do not cover that.
3. Yes. `cancels_queued` says that. The no-op failed it.
4. No. The README says the checker has no proof and may have bugs. Issue 2168 is one published hole in 2.0.32's `--verdict`, later reported fixed. A law about `cancel` does not audit the compiler.

</details>
