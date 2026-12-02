---
title: Install Bend and read the guide
course: bend-laws
order: 2
summary: The official installer puts bend on your PATH. bend guide is the language reference the agent is supposed to read before it writes.
minutes: 14
check:
  - prompt: What did the official installer used here report?
    choices:
      - bend 1.0, the HVM compiler.
      - bend 2.0.40, installed under ~/.bend, with a PATH line to add.
      - A message that Bend 2 is not released yet.
    answer: 1
    why: >-
      The installer from bend-lang.com downloaded the v2.0.40 Linux archive
      and printed that Bend is installed at ~/.bend. bend version then printed
      bend 2.0.40.
  - prompt: What does the official guide say to run before writing Bend?
    choices:
      - The agent should read bend guide. The getting-started text says the same in four lines for AGENTS.md.
      - The agent should read only the Bend 1 CUDA docs.
      - The agent should skip the guide and invent syntax that looks like Python.
    answer: 0
    why: >-
      The README's AGENTS.md snippet says to run bend guide to learn Bend.
      The installed guide is the language reference, including the law section
      this course quotes.
  - prompt: What does the installer say it sends once a day?
    choices:
      - Your source files, so Bend can check them in the cloud.
      - Its version, OS, and CPU type, asking whether a newer release exists. BEND_NO_TELEMETRY=1 turns that off.
      - Nothing. The binary never makes a network call.
    answer: 1
    why: >-
      The installer printed that once a day bend asks bend-lang.com for the
      latest version, sending only its version, OS, and CPU type, and that
      BEND_NO_TELEMETRY=1 turns that off.
sources:
  - title: Install script
    url: https://bend-lang.com/install.sh
    note: >-
      Official installer. It downloads a release archive, checks a sha256, and
      unpacks bend under ~/.bend. This course ran that script.
  - title: Bend
    url: https://bend-lang.com
    note: >-
      Official getting-started page. The install line and the four AGENTS.md
      lines live here.
  - title: README
    url: https://github.com/bendlang/bend/blob/v2.0.40/README.md
    note: >-
      Same install line and the same AGENTS.md snippet. It also says the
      installed bend ignores a project's bunfig.toml and .env.
  - title: GUIDE.md
    url: https://github.com/bendlang/bend/blob/v2.0.40/guide/GUIDE.md
    note: >-
      The guide file for the tag that was installed. bend guide prints it.
  - title: Install from source
    url: https://bend2.dev/notes/install-bend2-from-source/
    note: >-
      Unofficial install notes, including the warning that bun bend2/main.ts
      reads a project's bunfig.toml. The installed bend does not.
    thirdParty: true
---

## Concept

The official install line, from [bend-lang.com](https://bend-lang.com) and the [README](https://github.com/bendlang/bend/blob/v2.0.40/README.md), is:

```text
curl -fsSL https://bend-lang.com/install.sh | sh
```

The script that ran here downloaded `bend-2.0.40-linux-x64.tar.gz` from the GitHub release, checked it, and unpacked `bend` to `~/.bend`. It printed:

```text
Bend is installed at ~/.bend. Run bend guide to get started.
Add it to your PATH: export PATH="$HOME/.bend/bin:$PATH"
```

It also printed that once a day `bend` asks bend-lang.com for the latest version, sending only its version, OS, and CPU type, and that `BEND_NO_TELEMETRY=1` turns that off. After `export PATH="$HOME/.bend/bin:$PATH"`, `bend version` printed `bend 2.0.40`.

`bend guide` printed the language guide. The law section is the one later lessons quote: a person writes `LAWS.bend`, an agent writes `PROOF.bend`, and `bend PROOF.bend` is the gate. The README says the installed `bend` ignores a project's `bunfig.toml` and `.env`, while `bun bend2/main.ts` from a checkout reads them. Check code you did not write with the installed `bend`.

The getting-started text tells you to put this in `AGENTS.md`:

```text
When using Bend:
- run `bend guide` to learn it
- use `LAWS.bend` to keep important rules
- run `bend PROOF.bend` before committing
- parallelize the code whenever possible
```

That is the official short instruction. A longer prompt lives on an unofficial page and is the subject of lesson 6. Do not paste Bend 1 syntax into a Bend 2 file. The README says those programs do not carry over.

## Example

These are the commands that were run here, and the version line they produced.

```text
export PATH="$HOME/.bend/bin:$PATH"
export BEND_NO_TELEMETRY=1
bend version
# bend 2.0.40
```

`bend guide` is long. The part to read before an agent writes a spec is the section that starts "A law states a fact that must hold." It defines `LAWS.bend`, `PROOF.bend`, `ALL PROOFS CHECK`, `SOME PROOFS FAIL`, `?TODO`, and the rule that `bend` refuses a `PROOF.bend` sitting beside a `LAWS.bend` that it does not import. Lesson 3 checks that refusal.

## Exercise

On a machine where you can install software, run the installer, put `~/.bend/bin` on your `PATH`, and run `bend version` and `bend guide`. Write down three things in a scratch file:

1. The version line.
2. The sentence in the guide that says who writes `LAWS.bend`.
3. Whether you set `BEND_NO_TELEMETRY`.

If you cannot install it, use the transcript in this lesson and say that your note is from this page, not from your own compiler.

<details>
<summary>After you try</summary>

The run for this course was `bend 2.0.40`. The guide says the human writes `LAWS.bend` and the AI does not touch it. Telemetry was turned off for the later checks with `BEND_NO_TELEMETRY=1`.

</details>
