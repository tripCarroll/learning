---
title: Anatomy of a call
course: learn-jev
order: 2
summary: One request has a model, a state, and named questions. Every question sees that same state. The answer comes back under the name you chose.
minutes: 20
check:
  - prompt: Which fields does the published OpenAPI schema require on POST /v1/systemone?
    choices:
      - prompt, temperature, and max_tokens.
      - model, state, and questions.
      - instructions, criteria, and a question id only.
    answer: 1
    why: >-
      The System One schema lists model, state, and questions as required.
      The SDKs may omit model and then send jev-latest, which is their default.
      A raw HTTP call in the docs always includes model.
  - prompt: What does every question in one request evaluate?
    choices:
      - Its own private copy of a different document.
      - The same state, independently of the other questions.
      - The previous question's answer, as hidden context.
    answer: 1
    why: >-
      The state and primitives pages say every question sees the same state
      and is evaluated independently. One answer is not hidden context for
      the next. If a later question truly depends on an earlier answer, the
      docs say to make a second request.
  - prompt: A question key such as refund_requested is used for what?
    choices:
      - It is the sentence the model judges.
      - It is how your code finds that answer in the response. The docs say it is not sent to the model.
      - It replaces instructions, so a short key is enough.
    answer: 1
    why: >-
      The primitives page says question ids are for your code and are not sent
      to the model. Write the full question in instructions. The Choice and
      Score pages repeat that the id is not sent, and that the answer is
      returned under that same id.
sources:
  - title: System One API
    url: https://docs.typesafe.ai/api/system-one
    note: >-
      POST /v1/systemone. The schema requires model, state, and questions, and
      describes the answers and usage fields.
  - title: State
    url: https://docs.typesafe.ai/concepts/state
    note: >-
      State is a string, object, or array. Every question in the request sees
      that same state. Audio and video are not accepted.
  - title: Primitives
    url: https://docs.typesafe.ai/primitives
    note: >-
      Question ids are for your code and are not sent to the model. Questions
      in one request are independent. A real dependency means a second request.
  - title: Models
    url: https://docs.typesafe.ai/models
    note: >-
      jev-latest, context limits, the long-context header, and the published
      input-token price. Output tokens are free on this page.
  - title: Quick start
    url: https://docs.typesafe.ai/introduction/quickstart
    note: >-
      The HTTP call includes model. The SDK examples omit it and use the
      client default.
---

## Concept

A Jev call is small. The [HTTP API](https://docs.typesafe.ai/api/system-one) is:

```http
POST https://api.typesafe.ai/v1/systemone
Authorization: Bearer <API_KEY>
Content-Type: application/json
```

The published schema requires three body fields:

- `model`. A model id or an alias. `jev-latest` is the alias the docs use for the current stable release. As of the models page, that alias points at `jev-1.14.0`. The response's own `model` field is the versioned id that actually answered, which can differ from the alias you sent.
- `state`. The content to judge. A string, a JSON object, or an array. The [state page](https://docs.typesafe.ai/concepts/state) says to think of it as the packet you would hand a panel of experts. Audio and video are not accepted. Images are a separate, opt-in path and not the focus of this lesson.
- `questions`. A map with at least one entry. The key is a name you choose. The value is a question object with a `type` and, depending on the type, `instructions` and `criteria`.

The response has `model`, `answers`, and `usage`. `answers` is a map with the same keys you sent. `usage` reports `input_tokens` and `output_tokens`. The models page says you pay per input token and output tokens are free. The listed price for Jev 1.14 and Jev 1.13 is $42 per billion input tokens, which is $0.042 per million. Recheck that page before you budget anything. This course did not verify whether that price is promotional.

Questions in one request are independent. Adding another question does not change the others' results, and the primitives page says adding questions barely changes response time. You pay the extra input tokens for the extra questions. There is no separate cap on how many questions you may send. The request still has to fit two context limits: per-request (state plus all questions) and per-question (state plus any one question). On current Jev those defaults are 64k and 32k tokens. Long context is off unless you send `TypeSafe-Danger-Zone-Long-Context: true`, which raises both to 262k and, the models page says, is slower and less accurate.

If a second judgment needs the first answer before you even know what to ask, that is a second request. Otherwise ask together and ignore the answers you do not need. TypeSafe calls the "ask it even if you might not use it" habit speculative fan-out.

The SDKs hide the HTTP shape. They still send this endpoint. Python's `system_one` and JavaScript's `systemOne` both default the model to `jev-latest` when you omit it. The raw schema does not make `model` optional, so a curl call should include it.

## Example

A state can be one string. It can also be the ticket, the order, and the policy together, which is what you want when the judgment compares them. This object is one state:

```json
{
  "ticket": {
    "subject": "Duplicate charge",
    "messages": [
      {"from": "customer", "text": "I was charged twice for order A-104. Please refund the duplicate."}
    ]
  },
  "order": {
    "id": "A-104",
    "charges": [
      {"amount_usd": 49, "status": "captured"},
      {"amount_usd": 49, "status": "captured"}
    ]
  },
  "refund_policy": "Duplicate charges are eligible for a refund."
}
```

Two questions about that state. The keys are for you. The instructions are for the model, and they point at fields with backtick paths, which is the documented way to name a part of a structured state:

```json
{
  "model": "jev-latest",
  "state": {"ticket": {"messages": [{"text": "I was charged twice for order A-104."}]}},
  "questions": {
    "refund_requested": {
      "type": "noul",
      "instructions": "Does `ticket.messages[0].text` request a refund?"
    },
    "team": {
      "type": "choice",
      "instructions": "Which team should handle `ticket.messages[0].text`?",
      "criteria": {
        "billing": "Charges, invoices, payment problems",
        "shipping": "Delivery status, delays, lost packages"
      }
    }
  }
}
```

The state above is shortened so the shape is visible. In a real call you would send the full object once, not a second copy inside each question.

A response puts each answer under the same key. This skeleton is the shape, not a recorded Jev output:

```json
{
  "model": "jev-1.14.0",
  "answers": {
    "refund_requested": {"type": "noul", "noul": 0.0},
    "team": {
      "type": "choice",
      "choice": "billing",
      "confidence": 0.0,
      "probabilities": {"billing": 0.0, "shipping": 0.0}
    }
  },
  "usage": {"input_tokens": 0, "output_tokens": 0}
}
```

The zeros are placeholders so this page does not invent a probability. Lesson 4 uses numbers that the docs actually published, and labels them as such.

`usage.output_tokens` is still reported. "Output tokens are free" is a price claim from the models page, not a claim that the field is absent.

## Exercise

Take this support note and write the request body, not the code yet.

> "Where is order A-104? It was supposed to arrive Tuesday. I was also charged twice."

Include `model`, `state`, and two questions:

1. A Noul whose instructions ask whether the customer mentions a delivery problem. Point the instructions at the message if you put the message in a named field.
2. A Choice named `topic` with two options you describe in words: a delivery problem, and a billing problem.

Then answer, in a sentence: if you also wanted to know whether the billing issue is a duplicate charge only when the topic is billing, do you put that third question in this request or in a later one?

<details>
<summary>After you try</summary>

Put the message in `state`, not only inside the instructions. Both questions belong in this request. They can be judged from the note alone.

The third question can also go in this request. You already have the text. The primitives page says to ask speculative questions together and let the code ignore the ones it does not need. A second request is for when you cannot build the next question until you have the first answer, for example because you must fetch another record.

Your option names can differ. The descriptions have to say when each option applies. The key `topic` will not be shown to the model.

</details>
