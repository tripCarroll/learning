---
title: Writing questions the model can actually use
course: learn-jev
order: 5
summary: Instructions carry the question. Criteria describe the buckets. The question key is for your code, and the model never sees it.
minutes: 20
check:
  - prompt: The question key is refund_requested. What does the model see?
    choices:
      - The key, the instructions, and the criteria.
      - The instructions and, for a Choice, the option names and their descriptions. Not the question key.
      - Only the key. Instructions are optional comments.
    answer: 1
    why: >-
      The primitives page says question ids are for your code and are not sent
      to the model, so the full question has to be in instructions. The Choice
      page adds that option names and descriptions are both sent. A Score is
      different again: the model gets the level descriptions, not the level
      numbers.
  - prompt: Which Score levels match the Score page's advice?
    choices:
      - 'The strings "1", "2", and "3", with instructions that say to rate from 1 to 3.'
      - 'The words "low", "medium", and "high".'
      - 'Situations such as "cosmetic, no impact", "broken, but a workaround exists", and "blocking, no workaround".'
    answer: 2
    why: >-
      The Score page says to describe situations, not degrees. It shows a
      numeric scale on a misaligned-button report scoring 0.55 at confidence
      0.33, and the same report on descriptive levels scoring 0.0 at confidence
      1.0. Those figures are the page's recorded example, not a promise for
      every report. "Worse than the previous level" fails for the same reason:
      each level is judged on its own.
  - prompt: You want one judgment that depends on severity, frustration, and how useful the report is. What do the docs say to do?
    choices:
      - One Score whose description mentions all three, so the model weighs them.
      - One question per factor, then weights in your code. Changing a weight does not require a new prompt.
      - A single Noul, because a probability is easier than three scores.
    answer: 1
    why: >-
      The primitives and Score pages call this composite scoring. Ask each
      factor separately, normalize scores that use different scale lengths,
      and combine them with weights you own. A Noul of 0.5 would not mean
      "medium" on those factors.
sources:
  - title: Primitives
    url: https://docs.typesafe.ai/primitives
    note: >-
      Question ids are not sent to the model. Write the full question in
      instructions. Backtick paths name a field in a structured state.
  - title: Choice
    url: https://docs.typesafe.ai/primitives/choice
    note: >-
      Option names and their descriptions are both sent. Descriptions should
      separate options that are easy to confuse.
  - title: Score
    url: https://docs.typesafe.ai/primitives/score
    note: >-
      The model sees level descriptions, not level numbers or neighbors.
      Describes situations, and the published numeric-scale comparison.
  - title: Noul
    url: https://docs.typesafe.ai/primitives/noul
    note: >-
      Ask one yes/no condition, phrase it so a high value means yes, and use
      criteria when the boundary is subtle.
  - title: How to build with TypeSafe
    url: https://docs.typesafe.ai/concepts/how-to-build-with-system-one
    note: >-
      Put values that come from your code in their own fields instead of
      splicing them into one sentence.
  - title: System One API
    url: https://docs.typesafe.ai/api/system-one
    note: >-
      A Choice with no description is interpreted by its name alone. Score
      criteria are an ordered list.
---

## Concept

A question has two audiences, and the docs keep them apart.

The key, `refund_requested` or `bug_severity`, is for your code. The [primitives page](https://docs.typesafe.ai/primitives) says it is not sent to the model. The tip is blunt: write the complete question in `instructions` even when the key looks self-explanatory. If the key says "urgent" and the instructions say "Is this about billing?", the model answers the instructions.

What the model does see depends on the type:

- Instructions, always, when you send them. A string is enough for most questions. An object or array is for when you want a question field plus data, examples, or a value your code filled in. The [how to build](https://docs.typesafe.ai/concepts/how-to-build-with-system-one) page says to put database values in their own field instead of splicing them into a sentence.
- Choice criteria: the option name and the description. A null description means the name alone has to carry the distinction. Write descriptions that separate neighbors. "Billing" and "payments" with no descriptions will blur.
- Score criteria: the descriptions only. The Score page says the model does not see a level's number or its neighbors. Numbers written inside the descriptions do not create the scale. The scale exists because you ordered the array, and the score is computed afterward from the probabilities.
- Noul criteria, optional: a `true` description and a `false` description. Use them when the boundary is subtle. The instruction is enough for a sharp yes/no.

Ask one thing. "Is the customer angry and asking for a refund?" makes the probability mean less, because two conditions are glued together. Two Nouls, combined with `and` in your code, keep each number interpretable.

Point at the part of a structured state you mean. The documented syntax is a backtick path: ``Does `ticket.messages[0].text` request a refund?`` The model is told which field to judge instead of averaging the whole JSON object.

For a Score, describe situations. "Broken feature, but a workaround exists" gives the model something to match. "Moderately severe" does not. Keep one dimension per Score. "Punctual and experienced" is two questions. If the top of the scale has a rare case you must treat differently, give it a level of its own. Otherwise "abusive" and "very angry" can both sit at the top and look the same.

The Score page also says to test wording against known examples. Higher confidence does not, by itself, mean the description got better. An example that does not look like your real inputs can leave the distribution almost unchanged. Their comparison on one Safari bug report: plain strings scored `1.48` at confidence `0.28`; a matching example concentrated the answer to `1.04` at confidence `0.94`; an unrelated example stayed near the plain-string result. That is one published comparison. Copy the method, not the expectation that your data will move the same way.

When the judgment is a weighted sum of several factors, the weights belong in code. The Score page normalizes each score by dividing by `len(criteria) - 1`, so a 4-level scale and a 3-level scale both sit on 0 to 1 before you weight them. Change a coefficient when the ranking disagrees with your team. Do not rewrite the question to smuggle the weight into English.

## Example

A weak Choice and a stronger one. The weak one hopes the key and the option names are enough:

```json
{
  "dept": {
    "type": "choice",
    "instructions": "Classify",
    "criteria": {"billing": null, "technical": null, "sales": null}
  }
}
```

`dept` never reaches the model. "Classify" does not say classify what, or into what kind of decision. Null descriptions leave the names to do all the work. That is legal. The API says a choice without a description is interpreted by its name alone. It is a poor fit when the names are close.

```json
{
  "department": {
    "type": "choice",
    "instructions": "Which team should handle `ticket.messages[0].text`?",
    "criteria": {
      "billing": "Charges, invoices, refunds, or payment problems",
      "technical": "Bugs, outages, or integration failures",
      "sales": "Pricing, plans, or a question asked before buying"
    }
  }
}
```

The instructions name the field. Each description says what belongs in the bucket, in words a new teammate could apply. The key `department` is still only how you will read `answers.department` later.

A Noul that inverts the meaning:

```json
{"clean": {"type": "noul", "instructions": "Is the message free of personal data?"}}
```

A high `noul` now means "yes, it is free of personal data." The next person to write `if answer.noul > 0.7: redact()` has it backwards. Ask the thing you want to detect.

## Exercise

Rewrite this question. The state is a JSON object with `message` and `policy`.

```json
{
  "bad": {
    "type": "score",
    "instructions": "How bad, from 0 to 2, worse than the previous level",
    "criteria": ["0", "1", "2"]
  }
}
```

Produce one Score about severity and one Noul about whether the policy text supports a refund. The Noul should point at both fields. Then write one sentence on why the key `bad` was not doing any work.

<details>
<summary>After you try</summary>

Something in this shape is enough:

```json
{
  "severity": {
    "type": "score",
    "instructions": "How severe is the problem described in `message`?",
    "criteria": [
      "Cosmetic; they can finish the job",
      "The feature fails, and they named a workaround",
      "They cannot finish the job, and no workaround is stated"
    ]
  },
  "policy_supports_refund": {
    "type": "noul",
    "instructions": "Does `policy` support a refund for what `message` describes?"
  }
}
```

`bad` was never sent. The model only had "How bad..." and the strings `"0"`, `"1"`, and `"2"`. The Score page's numeric example is the same failure: nothing to match the state against.

</details>
