---
title: Choice, Score, and Noul
course: learn-jev
order: 3
summary: Pick the question type from the shape of the answer you need. Choice picks one label, Score places a point on a scale you wrote, Noul is a yes probability.
minutes: 24
check:
  - prompt: A ticket must go to billing, technical, or sales, and those labels have no order. Which type fits?
    choices:
      - Score, because there are three of them.
      - Choice, with those three names in criteria.
      - Noul, once per label, because Noul is always better.
    answer: 1
    why: >-
      The primitives page says Choice is for a known set of options with no
      order between them, and gives routing a ticket as the example. Score is
      for a position on a spectrum. Noul is one yes/no probability.
  - prompt: What does a Noul answer contain?
    choices:
      - noul, from 0 to 1, and no separate confidence field.
      - choice, probabilities, and confidence.
      - score, legend, probabilities, and confidence.
    answer: 0
    why: >-
      The Noul page says the number is the probability that the answer is yes.
      Near 1 is a strong yes, near 0 a strong no, near 0.5 uncertain. There is
      no separate confidence, because a two-outcome distribution is already
      described by that single number.
  - prompt: A Choice list might not cover the message. What do the docs recommend?
    choices:
      - Add an option named other. It is free and does not affect the other probabilities.
      - The model will refuse to answer, so you can detect a miss from an error.
      - Add a companion Noul that asks whether any option fits, and act on the Choice only when that Noul says yes.
    answer: 2
    why: >-
      A Choice always picks one option, even when nothing fits. The primitives
      page says a companion Noul worked better in TypeSafe's tests than an
      other or none-of-the-above option, because that option competes with the
      real ones for probability.
sources:
  - title: Primitives
    url: https://docs.typesafe.ai/primitives
    note: >-
      How to choose Choice, Score, or Noul, and why a companion Noul beats an
      other option in TypeSafe's tests. Choice always picks one.
  - title: Choice
    url: https://docs.typesafe.ai/primitives/choice
    note: >-
      Criteria is a map of option names to descriptions. The question id is
      not sent. Option names and descriptions are.
  - title: Score
    url: https://docs.typesafe.ai/primitives/score
    note: >-
      Ordered levels, the weighted-average score, and the published 1.48
      example. The guide says at least two levels and at most ten.
  - title: Noul
    url: https://docs.typesafe.ai/primitives/noul
    note: >-
      noul is the probability of yes, from 0 to 1, with no separate confidence.
      A value near 0.5 is uncertainty, not a medium score.
  - title: Companion Noul
    url: https://docs.typesafe.ai/patterns/companion-noul
    note: >-
      The pattern page for pairing a Choice with a Noul that asks whether any
      option fits.
  - title: System One API
    url: https://docs.typesafe.ai/api/system-one
    note: >-
      OpenAPI for the question objects, including Score minItems and the Box
      header TypeSafe-Danger-Zone-Images.
  - title: Quick start
    url: https://docs.typesafe.ai/introduction/quickstart
    note: >-
      The ticket example that mixes Choice, Score, and Noul, and the published
      jev-1.14.0 response. The page says those values can change.
  - title: JavaScript SDK
    url: https://docs.typesafe.ai/sdk/javascript
    note: >-
      Image support is marked experimental. Box examples there use jev-preview
      and the danger-zone images header.
---

## Concept

TypeSafe calls these primitives. Each one is a question plus a matching answer shape. The [overview](https://docs.typesafe.ai/primitives) tells you to pick the type whose answer your code can act on directly. A Choice of `refund`, `rebook`, or `information` maps onto three branches. A Score maps onto a threshold. A Noul maps onto an `if`.

**Choice.** One label from a map you wrote. The keys are the option names. The values describe when that option applies. A value may be `null`, and the API then says the option is interpreted by its name alone. The answer has `choice` (the option with the highest probability), `probabilities` (one number per option, summing to 1), and `confidence`. Names and descriptions are both sent to the model. The question id is not.

A Choice always selects something. If the real world has cases that match none of the options, do not stuff that into a bucket called `other`. The primitives page says that kind of bucket competes with the real options. Ask a second question, a Noul, such as "Does any of these options fit?", and ignore the Choice when the Noul is not a clear yes. That pattern is [Companion Noul](https://docs.typesafe.ai/patterns/companion-noul).

**Score.** A position on an ordered list of levels, from the low end to the high end. The Score page says you should have at least two levels, and the API accepts up to 10. The level's number is its index, starting at 0. The model sees the descriptions, not the numbers and not the neighboring levels, so "worse than the previous level" does not mean anything to it.

The answer has:

- `score`, the probability-weighted mean of the level numbers. With levels 0, 1, and 2, the score runs from 0 to 2 and may fall between two levels.
- `probabilities`, keyed by level number.
- `legend`, the level descriptions echoed back.
- `confidence`.

The published OpenAPI schema says Score `criteria` has `minItems: 1`. The Score guide says at least two, and the JavaScript client rejects a list shorter than two before the request is sent. Treat two as the minimum you will actually write. One level is not a scale.

**Noul.** The probability that a yes/no question, or a statement, is yes. The field is `noul`, from 0 to 1. Optional `criteria` can describe what `true` and `false` mean when the boundary is subtle. Phrase it so a high number means the thing you want to detect. "Does the message contain personal data?" is easier to read in code than "Is the message free of personal data?"

Noul is not a scale of the thing you asked about. The Noul page's warning is worth memorizing: a value of 0.5 means yes and no are equally likely. It does not mean "medium skill" or "medium anger." If you wanted a degree, write a Score whose levels say what each degree looks like.

**Box** exists too. It returns a rectangle in an image, and the schema says those requests must send `TypeSafe-Danger-Zone-Images: true`. Box questions need Jev 1.14. The JavaScript SDK page still calls image support experimental and shows `jev-preview` for Box. This course does not teach Box. Do not assume a text-only call needs that header.

You can mix types in one request. The quick start does exactly that with one ticket: a Choice for the team, a Score for frustration, and a Noul for urgency.

## Example

The quick start's ticket, kept here because it is the official hello world, not because you should memorize the wording:

> Our API integration started returning 500 errors on every request about 20 minutes ago, and we can't process any customer orders until this is fixed.

The three questions, in the JSON shape the Bash example sends:

```json
{
  "department": {
    "type": "choice",
    "instructions": "Which team should handle this",
    "criteria": {
      "billing": "Payment or subscription issues",
      "technical": "Bugs or integration problems",
      "sales": "Pricing or account questions"
    }
  },
  "frustration": {
    "type": "score",
    "instructions": "How frustrated the customer appears",
    "criteria": [
      "Calm, just stating facts",
      "Frustrated but civil",
      "Very angry, strong language"
    ]
  },
  "is_urgent": {
    "type": "noul",
    "instructions": "The message conveys urgency or time-sensitivity"
  }
}
```

The quick start publishes one example response and says the values can change between Jev releases. Under model `jev-1.14.0` in that write-up: `department.choice` is `"technical"` with confidence `1.0`; `frustration.score` is `0.59` with probabilities `0.41`, `0.59`, and `0.0` on levels 0, 1, and 2; `is_urgent.noul` is `0.99`. Read that as a recorded example, not as the number you will get if you run it today.

Notice what each field lets the code do. `choice` selects a branch. `score` is a position you can sort or threshold, and it is not the same thing as "the level with the highest probability" when the mass is split. `noul` is already the probability you would compare to `0.7`.

A Score is a weighted average of the level indexes. The Score page's bug-severity example makes the arithmetic explicit: probabilities `0`, `0.52`, and `0.48` give `0×0 + 1×0.52 + 2×0.48 = 1.48`. Different distributions can share a score. All of the probability on level 1, or half on 0 and half on 2, can both land on `1.0`. That is why you also read `probabilities` and `confidence`.

## Exercise

For each decision, name the type and write the `criteria` shape in a scratch file. Do not call the API.

1. Route a message to `refund`, `replacement`, or `question`.
2. How blocked is the user, from "they have a workaround" to "they cannot do the job at all"? Give three concrete levels.
3. Did they ask for a human?
4. The message might be none of `refund`, `replacement`, or `question`. How do you keep the Choice from forcing one?

<details>
<summary>After you try</summary>

1. Choice. A map of three names to descriptions. No implied order.
2. Score. An array of three descriptions, low to high. Describe situations, not the words "low" and "high".
3. Noul. Instructions that make a high value mean "yes, they asked for a human." Criteria only if "asked" is ambiguous.
4. A companion Noul in the same request, for example "Does the message match any of refund, replacement, or question?" Act on the Choice only when that Noul is a clear yes. The docs argue against an `other` option.

</details>
