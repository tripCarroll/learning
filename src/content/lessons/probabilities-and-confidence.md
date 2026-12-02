---
title: Probabilities, confidence, and the branch
course: learn-jev
order: 4
summary: The probability says how likely an outcome is. Confidence says how concentrated the distribution is. Your threshold decides who acts.
minutes: 22
check:
  - prompt: On a Choice or a Score, what is confidence?
    choices:
      - A second opinion from another model.
      - A number from 0 to 1 computed from how the probabilities are spread. 1 means all of the probability is on one outcome.
      - The same thing as the score, renamed.
    answer: 1
    why: >-
      The Confidence page says confidence collapses the shape of the
      distribution. It is 1 when all the probability sits on one outcome and
      0 when the probability is spread evenly. Noul answers do not include
      the field. The probability itself is the uncertainty.
  - prompt: For a Noul, what does TypeSafe suggest as a starting band?
    choices:
      - Above 0.7 is yes, below 0.3 is no, and the middle goes to its own path.
      - Round anything at or above 0.5 to yes. The middle is not useful.
      - Ignore noul and wait for a confidence field.
    answer: 0
    why: >-
      Both the Noul page and the Confidence page call 0.7 and 0.3 a good
      starting point, and they say the band between them should have its own
      outcome instead of being forced to one side. They also say to move the
      numbers based on the cost of being wrong, and to test them on your data.
  - prompt: You are about to approve a transfer from a Choice answer. What does the docs' example threshold?
    choices:
      - Only the option's name. A chosen option is safe to run.
      - The probability of the chosen option, with a higher bar for the dangerous action than for a read.
      - Confidence alone, because it does not depend on how many options you defined.
    answer: 1
    why: >-
      The Confidence page's transfer example reads probabilities[choice].
      Below 0.67 it routes to a human. A balance check can proceed above that.
      Approving a transfer waits for a probability above 0.93 in that example.
      The same page notes that a confidence of 0.5 is a different top
      probability for 2 options than for 10, so confidence is not automatically
      the right gate for a Choice.
sources:
  - title: Confidence
    url: https://docs.typesafe.ai/confidence
    note: >-
      The Choice confidence formula, the 0.67 and 0.93 example, and when to
      threshold a probability instead of confidence. Noul has no confidence field.
  - title: Noul
    url: https://docs.typesafe.ai/primitives/noul
    note: >-
      Starting band of 0.7 for yes and 0.3 for no, with the middle given its
      own path. Move the numbers based on the cost of being wrong.
  - title: Score
    url: https://docs.typesafe.ai/primitives/score
    note: >-
      Score is the probability-weighted mean of the level numbers. The 1.48
      example is a split, not a clear level.
  - title: Routing by confidence
    url: https://docs.typesafe.ai/patterns/confidence-routing
    note: >-
      Pattern page for using confidence as a second axis on a Score, including
      the example that holds reports under 0.5.
---

## Concept

Every Choice and every Score comes back with a full distribution. `choice` or `score` is a summary. The distribution is the actual answer, and it is how the model is allowed to say it is unsure.

`confidence` is a statistic TypeSafe computes from that distribution so you have one 0-to-1 number without inventing a formula on day one. It is not a second measurement. For a Choice with `n` options, if `p_max` is the probability of the selected option, the published formula is:

```text
confidence = (p_max - 1/n) / (1 - 1/n)
```

An even split is 0. All of the mass on one option is 1. Only the top probability counts, so the docs' pair `(0.6, 0.3, 0.1)` and `(0.6, 0.2, 0.2)` both have confidence 0.4. A confidence of 0.5 is a top probability of 0.75 with two options, about 0.67 with three, and 0.55 with ten. The same confidence is not the same risk.

That is why the [Confidence page](https://docs.typesafe.ai/confidence) says: for a Choice, put the threshold on the probability of the option you are about to act on. For a Noul, threshold `noul` itself. For a Score, confidence is useful when you need to know whether the distribution is too spread out to act at all, because a score can hide a split. Probability on a neighboring level lowers Score confidence less than the same probability on a distant level. The page gives the formula. You do not need to reimplement it to use the field. You do need `probabilities` when a single number would hide the split you care about.

A useful shape, from that same page, is three paths:

- High: the code acts.
- Middle: confirm, flag, or gather more.
- Low: do not act. A person, or a different system, takes it.

Where the lines sit depends on the cost of being wrong. The page's own note: start conservative, test with your data, and do not treat their sample cutoffs as universal. Their Choice example uses 0.67 as "wrong at least one time in three, so a person should see it," and 0.93 before an irreversible transfer. Their Noul starting points are 0.7 and 0.3.

The [routing-by-confidence](https://docs.typesafe.ai/patterns/confidence-routing) pattern uses the Score case: if `severity.confidence < 0.5`, a person reads the report; otherwise the code routes on `severity.score`. An answer split between neighbors can still pass that check. If one level is the one that triggers the action, threshold that level's probability instead.

None of these cutoffs are a property of the model. They are a property of your product. The model reports a distribution. You decide what is safe to automate.

## Example

This is the structure of the Confidence page's example, with the threshold values they published. The probabilities below are a fixture for reading the branch, not a recorded Jev response.

```python
action = response.answers["action"]
p = action.probabilities[action.choice]

if p < 0.67:
    route_to_human(user_message)
elif action.choice == "check_balance":
    show_balance(account_id)
elif action.choice == "approve_transfer":
    if p > 0.93:
        confirm_then_execute(account_id)
    else:
        ask_user_to_confirm(account_id)
```

Walk two fixtures through it.

Fixture A: `choice` is `check_balance`, probability `0.9`. `0.9` is not below `0.67`, and the action is the low-stakes one, so the code shows the balance.

Fixture B: `choice` is `approve_transfer`, probability `0.8`. That clears `0.67` and fails `0.93`, so the code asks the user to confirm. The label alone would have approved a transfer. The probability is what stopped it.

A Noul uses the number directly. The Noul page's sketch:

```python
YES = 0.7
NO = 0.3

if NO < wants_human < YES:
    send_to_review(message)
elif wants_human >= YES:
    route_to_agent(message)
else:
    route_to_bot(message)
```

A value of `0.26` is a no, under that starting band. A value of `0.5` is not a sneaky yes. It is the middle path.

For the Score arithmetic you already saw: probabilities `0`, `0.52`, `0.48` produce score `1.48`. The Confidence page computes that answer's confidence as about `0.28`, because the mass is split between neighboring levels. A rule that only checks `score > 1.2` would treat a near-tie like a clear "closer to severe." Reading `confidence` or the two probabilities stops that.

## Exercise

You have a Choice with options `ship`, `hold`, and `refund`. Write the branch for this fixture. It is a fixture, not a live response.

```json
{
  "choice": "refund",
  "confidence": 0.55,
  "probabilities": {"ship": 0.2, "hold": 0.1, "refund": 0.7}
}
```

Use the docs' starting idea: below `0.67` on the chosen option, a person decides. At or above `0.67`, `ship` and `hold` can run, but `refund` runs only above `0.9`. Say which path this fixture takes, and say what `confidence` is doing here that the probability is not.

<details>
<summary>After you try</summary>

The chosen option's probability is `0.7`, which is above `0.67` and below `0.9`. The path is "ask before refunding," not "refund" and not "human, we have no idea."

With three options, confidence `0.55` is a transform of the top probability. It does not add a second fact. The Confidence page's table is the reminder: the same confidence means a different top probability when the option count changes. Threshold the `0.7`.

</details>
