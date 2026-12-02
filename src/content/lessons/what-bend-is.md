---
title: What Bend 2 is, and why a law
course: bend-laws
order: 1
summary: Bend 2 is a language for stating what must stay true, then making an agent prove it. A prompt is not a law.
minutes: 16
check:
  - prompt: What does the official guide say a law is for?
    choices:
      - A comment the agent may ignore once the code compiles.
      - A fact a person states, which a paired definition must prove.
      - A runtime test that only runs the examples you listed.
    answer: 1
    why: >-
      bend guide says a law states a fact that must hold and must be proven
      inside a paired def. It calls laws an ambiguity-free way for a person
      to state a spec an AI implements.
  - prompt: Does a Bend 1 program carry over to Bend 2?
    choices:
      - Yes. Bend 2 is a new runtime for the same HVM programs.
      - The README says Bend 1 programs and HVM do not carry over.
      - Only the GPU half carries over.
    answer: 1
    why: >-
      The limitations section of the GitHub README says Bend 2 is a new
      language and that Bend 1 programs and HVM do not carry over.
  - prompt: Which site does bend2.dev say is the official one?
    choices:
      - bend2.dev itself.
      - bend-lang.com.
      - The old HVM documentation.
    answer: 1
    why: >-
      bend2.dev's own pages say the site is an unofficial reference and name
      bend-lang.com as the official website. This course still uses bend2.dev,
      and marks those pages third-party.
sources:
  - title: Bend
    url: https://bend-lang.com
    note: >-
      Official site. Laws are how a person states an intent the compiler
      checks, and LAWS.bend is where those laws go.
  - title: README
    url: https://github.com/bendlang/bend/blob/v2.0.40/README.md
    note: >-
      Official repository text for v2.0.40. Laws, proofs, the winning-is-impossible
      story, and the line that Bend 1 and HVM do not carry over.
  - title: Language guide
    url: https://github.com/bendlang/bend/blob/v2.0.40/guide/GUIDE.md
    note: >-
      The file bend guide prints. A law is a fact proved by a paired def, and
      the guide's picture is a human spec with an AI implementation.
  - title: What is Bend 2?
    url: https://bend2.dev/notes/what-is-bend2/
    note: >-
      Unofficial companion. A law is an equation, and a same-named def is the
      proof. This site says it is not the official one.
    thirdParty: true
  - title: Is Bend 2 released?
    url: https://bend2.dev/notes/bend2-release-date/
    note: >-
      Unofficial page. It says Bend 2 has been public since 2026-09-17 and
      that bend-lang.com is the official website.
    thirdParty: true
---

## Concept

The [official site](https://bend-lang.com) describes Bend as a language for telling an agent what you want without relying on a vague prompt. A law is a statement the compiler will not accept until a proof inhabits it. The [README](https://github.com/bendlang/bend/blob/v2.0.40/README.md) puts it in one line: `LAWS.bend` is `AGENTS.md` backed by proof.

`bend guide`, the same text as [GUIDE.md](https://github.com/bendlang/bend/blob/v2.0.40/guide/GUIDE.md) in the v2.0.40 tag, says a law states a fact that must hold and must be proved by a paired definition. It then says the point of that feature is an ambiguity-free spec:

> instead of writing a natural language prompt such as "implement a function that sorts a list", users can write precise laws like "implement a function F such that, for every list of numbers, `F(list)` returns the same numbers in ascending order".

The same section says the human writes `LAWS.bend` and the AI does not touch it. The AI writes the code and `PROOF.bend`. That split is the whole course.

Two boundaries belong in the first lesson, because the names are easy to mix up.

Bend 2 is not Bend 1. The README's limitations list says Bend 1 programs and HVM do not carry over. Examples from the old language are a different syntax and a different runtime.

[bend2.dev](https://bend2.dev) is not the official site. Its own index says it is an unofficial reference and not affiliated with Higher Order Company, and its release note names [bend-lang.com](https://bend-lang.com) as the official website. This course uses bend2.dev for worked examples that the official README does not spell out file by file, and every such page is marked third-party. A search of `bend guide` and of the README line about Bend 1 did not find the words Higher Order Company, so the course does not state that affiliation as a documented fact.

The guide also says that once a law is written, models are "guaranteed" bug-free code because Bend demands a proof. The README, in the same repository, says the checker has no proof and may have bugs. Lesson 8 stays with that limitation. The design goal and the published limit are both in the official text.

## Example

The official site's short law, in the form the README prints for the game demo:

```text
# LAWS.bend
law you_cant_win:
  for moves: List<Game.Move>
  board = Game.replay(Game.start(), moves)
  {Game.is_won(board) == False{} : Bool}
```

Read it as a spec, not as a program you run today. For every list of moves, replaying them from the start never produces a won board. The README's matching proof file is a definition named `Laws.you_cant_win`, written by the agent. This lesson does not claim that snippet was executed here. The job-cancellation files in later lessons were.

A prompt such as "make the board wrap around" is not this law. The README's story of that prompt is in the last lesson: the law says winning is impossible, and it does not say the board stays visually the same.

## Exercise

Label each request `law`, `prompt`, or `outside a Bend law`. Use the guide's split: a law is a fact about values the checker can see. One sentence each.

1. "For every list of numbers, the sort returns those same numbers in ascending order."
2. "Make the board wrap around."
3. "The page should feel fast on a phone."
4. "Canceling a finished job leaves it finished."

<details>
<summary>After you try</summary>

1. Law. This is the guide's own example of a precise spec.
2. Prompt. It asks for a feature. It does not say what must remain true.
3. Outside a Bend law, unless you first write a fact about values. The unofficial agents note, used in a later lesson, says the checker accepts a slow program. This lesson does not treat speed as a law.
4. Law, once you name the type and the function. Lesson 4 writes that kind of equation for a job state.

</details>
