---
title: What Jev is, and when not to use it
course: learn-jev
order: 1
summary: Jev returns typed decisions and probabilities. A chat model returns text. Pick the one whose output your code can actually use.
minutes: 18
check:
  - prompt: What does a Jev call give your code that a chat completion does not?
    choices:
      - A paragraph you then parse into a decision.
      - Typed answers, plus probabilities, and confidence on some question types.
      - A private copy of the model fine-tuned on your last request.
    answer: 1
    why: >-
      TypeSafe's introduction says Jev evaluates typed questions against a state
      and returns structured results directly, with no text generation and no
      parsing. Some question types also return confidence. The models page says
      Jev is not fine-tuned per customer and is not trained on customer requests.
  - prompt: Which job does TypeSafe say a System One model does not do?
    choices:
      - Choose from a list you defined.
      - Write a reply, produce code, or explain its reasoning.
      - Return a probability you can threshold.
    answer: 1
    why: >-
      The System One page says these models do not write replies, produce code,
      or generate explanations of their reasoning. Those jobs still belong to a
      chat model. Jev is for a fast judgment your code will consume.
  - prompt: The docs say Jev's probabilities are calibrated. What does that guarantee?
    choices:
      - Every individual answer is correct.
      - Nothing about one answer. Calibration is measured across groups of predictions.
      - The same input always returns the same probability, forever.
    answer: 1
    why: >-
      The System One page says probabilities are optimized against outcomes to
      reflect uncertainty, measured across groups of predictions, and that this
      does not guarantee an individual answer is correct. The models page also
      warns that the jev-latest alias can move to a new release, so answers can
      change without a code change.
sources:
  - title: Introduction
    url: https://docs.typesafe.ai/introduction
    note: >-
      Jev evaluates typed questions and returns structured results, with no
      text generation and no parsing. Broad questions should be split.
  - title: System One
    url: https://docs.typesafe.ai/concepts/system-one
    note: >-
      System One models do not write replies, produce code, or explain their
      reasoning. Calibration is measured across groups of predictions.
  - title: Primitives
    url: https://docs.typesafe.ai/primitives
    note: >-
      A question should be one fast judgment. Box is listed with Choice, Score,
      and Noul.
  - title: Models
    url: https://docs.typesafe.ai/models
    note: >-
      Jev is not fine-tuned per customer and is not trained on customer
      requests. The jev-latest alias can move to a new release.
  - title: TypeSafe homepage
    url: https://typesafe.ai
    note: >-
      TypeSafe's own marketing site. It calls Jev the first public System One
      model. It is not the API reference.
  - title: Who can create and manage API keys
    url: https://help.typesafe.ai/articles/8310295754-who-can-create-and-manage-api-keys
    note: >-
      TypeSafe Help Center. A key cannot be created while the organization has
      no available credits.
  - title: API keys
    url: https://console.typesafe.ai/keys
    note: >-
      Opens a TypeSafe sign-in page. The docs link here to create a key.
---

## Concept

Large language models are built to produce text a person reads. TypeSafe's [introduction](https://docs.typesafe.ai/introduction) describes the mismatch that creates: if your program needs a judgment, you end up coercing a text generator into a structured decision, then parsing the text back into something code can trust.

[Jev](https://docs.typesafe.ai/concepts/system-one) is TypeSafe's flagship model and the first System One model. A System One model understands natural language, and images, but it returns typed decisions and probabilities rather than generated text. You define the possible answers. The model does not invent a new option in prose.

The name is from Kahneman's fast, intuitive "System 1," as the docs note. The practical meaning is narrower: each question should be a judgment a knowledgeable person could make in a few seconds given the right context. "Does this message convey urgency?" fits. "Analyze this message and determine the best course of action" does not. That second one needs a slow chain of reasons. The [primitives page](https://docs.typesafe.ai/primitives) says to break it into small questions and combine the answers in your code.

Use Jev when your code will branch, sort, or route on the answer. Use a chat model when you need a reply, an explanation, or generated code. The System One page is explicit that Jev does not write replies, produce code, or explain its reasoning.

Two limits are easy to miss:

- Calibration is about groups of predictions, not a promise that this one answer is right. The docs say the probabilities are optimized to reflect uncertainty. They also say that does not guarantee an individual answer.
- Jev is not a private fine-tune. The [models page](https://docs.typesafe.ai/models) says the same weights serve every account, customer content goes in the `state` of a request, and Jev is not trained on customer requests or responses. Domain rules go in `instructions` and `criteria`, not in a training job.

There is a fourth question type, Box, for locating something in an image. This course teaches the three text types: Choice, Score, and Noul. Box is named here so the list is not shorter than the docs.

## Example

Four jobs. Only two of them are Jev-shaped.

| Job | Tool | Why |
| --- | --- | --- |
| Draft the email back to the customer | Chat model | Jev does not write replies. |
| Probability that the message requests a refund | Jev, Noul | A yes/no probability your code can threshold. |
| Explain, in a paragraph, why the policy applies | Chat model | Jev does not generate an explanation of its reasoning. |
| Pick `billing`, `technical`, or `sales`, and hold the case when unsure | Jev, Choice | The options are yours. Confidence tells the code when not to act. |

The last row is the whole product in one line. The answer is constrained to options you supplied, and the uncertainty is a number instead of a hedge buried in a sentence.

TypeSafe's marketing site calls Jev its first public System One model. The docs tell you to create a key in the [console](https://console.typesafe.ai/keys). This course does not claim a waitlist, a free tier, or a signup step the docs do not describe. The [help center](https://help.typesafe.ai/articles/8310295754-who-can-create-and-manage-api-keys) says a key cannot be created while the organization has no available credits. That is the closest published note on access.

## Exercise

Label each task `Jev` or `chat`, and write one sentence that names the output your code needs. Do it before you open the note.

1. Turn a support message into a short apology.
2. Decide whether a resume mentions distributed systems, as a number from 0 to 1.
3. Score bug severity on three levels you wrote, then page someone only when the score is high and the distribution is not split.
4. Produce a patch that fixes the bug.

<details>
<summary>After you try</summary>

1. Chat. The output is prose for a person.
2. Jev, a Noul. The output is a probability.
3. Jev, a Score, plus a threshold in your code. The Confidence page is this pattern.
4. Chat, or you. The System One page says these models do not produce code.

</details>

The point of the exercise is the output shape, not the brand. If you cannot name a typed field your `if` will read, you do not want Jev for that step.
