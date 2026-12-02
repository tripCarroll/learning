---
title: Build a ticket triager
course: learn-jev
order: 7
summary: One request classifies a support ticket. Your code applies thresholds, routes the clear cases, and holds the rest for a person.
minutes: 26
check:
  - prompt: Why are the department, frustration, and urgency questions in one system_one call?
    choices:
      - The API allows only one question, so they have to be nested.
      - They all judge the same ticket, and questions in a request are evaluated independently. The code decides which answers to use.
      - Each question needs the previous answer as context, so one call chains them.
    answer: 1
    why: >-
      The primitives page says questions in a request see the same state,
      run independently, and do not feed each other. Putting them in one call
      is the speculative fan-out pattern. A second call is for when you cannot
      build the next question until the first answer exists.
  - prompt: The triager holds a ticket for a person when the chosen department's probability is under 0.67. Where does 0.67 come from?
    choices:
      - It is Jev's built-in reject threshold. You cannot change it.
      - It is a starting cutoff from TypeSafe's Confidence page, and the page says to test cutoffs on your own data.
      - It is the confidence field. Probability and confidence are the same number.
    answer: 1
    why: >-
      The Confidence page uses 0.67 as an example of "wrong at least one time
      in three," then says the right values depend on your domain and that you
      should start conservative and adjust. The triager copies that example
      as a starting point, not as an API default.
  - prompt: A Noul of 0.5 on refund_requested should do what in this design?
    choices:
      - Count as a yes, because it is at least half.
      - Count as a medium skill level.
      - Take the middle path and go to a person, if you are using the 0.3 and 0.7 band.
    answer: 2
    why: >-
      A Noul near 0.5 means yes and no are similarly likely. The Noul page says
      to give the band between 0.3 and 0.7 its own outcome instead of rounding
      it       onto one side. It does not mean medium anything.
sources:
  - title: Primitives
    url: https://docs.typesafe.ai/primitives
    note: >-
      Ask every question that shares a state in one request. Combine the
      answers in your code. One answer is not context for the next question.
  - title: Confidence
    url: https://docs.typesafe.ai/confidence
    note: >-
      The 0.67 example means the chosen option is wrong at least one time in
      three. Thresholds have to be tested on your own data.
  - title: Noul
    url: https://docs.typesafe.ai/primitives/noul
    note: >-
      The 0.3 and 0.7 starting band, and why a value near 0.5 is the middle
      path rather than a yes.
  - title: Models
    url: https://docs.typesafe.ai/models
    note: >-
      Pin a versioned model id after you tune a threshold. jev-latest moves,
      and the response model field is the id that answered.
  - title: Quick start
    url: https://docs.typesafe.ai/introduction/quickstart
    note: >-
      The official ticket call prints the three answers and does not branch.
      The branch in this lesson is the part your code adds.
  - title: State
    url: https://docs.typesafe.ai/concepts/state
    note: >-
      Put the ticket and the policy in one state object. Questions point at
      those fields instead of hiding the policy inside every instruction.
---

## Concept

A triager is the smallest useful Jev program. The model does not decide the business rule. It answers narrow questions about one ticket. Your function turns those answers into a route.

The design, all of it from the docs' own patterns:

1. Put the ticket text in `state`. If you have a policy or an order, put those in the same object. Do not hide them inside the instructions.
2. Ask, in one call, only questions you can judge from that state. A Choice for the team. A Score for frustration, with levels that describe situations. A Noul for "is a refund requested?" if that changes the route.
3. Read the distribution, not only the label. Hold the ticket for a person when the Choice you would act on is under a probability you chose, or when a Noul sits between your no-band and your yes-band.
4. Route the clear cases in ordinary code. Billing with a high probability goes to billing. A refund Noul under `0.3` does not start a refund.

This lesson uses `0.67` and the `0.3` / `0.7` band because those numbers are published as starting points. They are not defaults of the API. If you later tune them on real tickets, pin the model id you tuned against. `jev-latest` moves when TypeSafe ships a release, and the models page says answers can change with it. The response's `model` field is what you log.

You can read and edit this function with no key. Running it needs `TYPESAFE_API_KEY`. The lesson does not include a captured live response. The exercise uses a fixture so the branch can be checked without pretending Jev returned those numbers.

## Example

```python
from typesafe_sdk import Choice, Noul, Score, TypeSafeClient

# Starting points from the Confidence and Noul pages, not API defaults.
CHOICE_FLOOR = 0.67
YES = 0.7
NO = 0.3

QUESTIONS = {
    "department": Choice(
        instructions="Which team should handle `message`?",
        criteria={
            "billing": "Charges, invoices, refunds, or payment problems",
            "technical": "Bugs, outages, or integration failures",
            "sales": "Pricing, plans, or a question asked before buying",
        },
    ),
    "frustration": Score(
        instructions="How frustrated does the customer appear in `message`?",
        criteria=[
            "Calm, just stating facts",
            "Frustrated but civil",
            "Very angry, strong language",
        ],
    ),
    "refund_requested": Noul(
        instructions="Does `message` request a refund?",
    ),
}


def triage(message: str, policy: str) -> dict:
    with TypeSafeClient(model="jev-latest") as client:
        response = client.system_one(
            state={"message": message, "policy": policy},
            questions=QUESTIONS,
        )

    department = response.answers["department"]
    frustration = response.answers["frustration"]
    refund = response.answers["refund_requested"].noul
    top = department.probabilities[department.choice]

    if top < CHOICE_FLOOR or NO < refund < YES:
        return {
            "route": "human",
            "reason": "probability in the hold band",
            "model": response.model,
        }

    route = department.choice
    if refund >= YES and route == "billing":
        route = "billing_refunds"

    return {
        "route": route,
        "frustration": frustration.score,
        "refund_requested": refund,
        "model": response.model,
    }
```

What the function refuses to do: it does not write the customer email, it does not issue the refund, and it does not treat `frustration.score` as a route. The score is there so a later rule can sort a queue. Shipping it in the return value makes that possible without another call.

`billing_refunds` is this lesson's rule, not a Jev label. Jev picked `billing` and a refund probability. The code combined them. That is the composite the primitives page describes, done with a boolean instead of a weighted sum.

The JavaScript version is the same shape: `choice`, `score`, and `noul` inside one `systemOne`, then the same comparisons on `response.answers`. The quick start's `route_ticket.js` is the smaller cousin. It prints three fields and does not branch. The branch is the part you own.

## Exercise

Add one question and one rule. The state already includes `policy`.

1. Add a Noul, key `policy_supports_refund`, whose instructions ask whether `policy` supports a refund for what `message` describes.
2. Change the return rule: a ticket only becomes `billing_refunds` when `refund_requested` is at or above `YES` and `policy_supports_refund` is at or above `YES`. If a refund was requested and the policy Noul is at or below `NO`, return `route: "human"` with a reason you can read later.
3. Walk this fixture through your new rule. These numbers were not returned by Jev. They are here so you can test the branch on paper.

```json
{
  "department": {"choice": "billing", "probabilities": {"billing": 0.92, "technical": 0.05, "sales": 0.03}},
  "refund_requested": {"noul": 0.95},
  "policy_supports_refund": {"noul": 0.22}
}
```

Say the route, and say why the department probability does not save it.

<details>
<summary>After you try</summary>

Department probability `0.92` clears `0.67`, and `0.95` clears `0.7`, so the refund looks real and the team is clear. The policy Noul is `0.22`, which is at or below `0.3`. The new rule sends that to a person. A confident department is not permission to refund against the policy. The policy question is what the code was missing.

If your instructions do not mention both `policy` and `message`, the model has to guess which field matters. Put both paths in the instructions.

</details>
