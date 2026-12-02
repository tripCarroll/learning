---
title: Replace this title
course: learn-jev
order: 99
summary: One sentence on what the reader will be able to do after the lesson.
minutes: 15
check:
  - prompt: Ask something the lesson actually answered.
    choices:
      - A wrong but plausible answer.
      - The answer the lesson argued for.
      - Another wrong answer.
    answer: 1
    why: >-
      Say why that choice matches the lesson, in a sentence or two.
      Name the source if the fact could be confused with a guess.
  - prompt: A second question, still about this lesson.
    choices:
      - Wrong.
      - Also wrong.
      - Right.
    answer: 2
    why: The reason a reader should believe this, including what you could not verify.
sources:
  - title: Title of the page you opened
    url: https://docs.typesafe.ai/primitives
    note: >-
      Which claim in this lesson that page supports. Link the specific page,
      not a site homepage, and only after you have opened it.
  - title: A page that is not from the topic's own publisher
    url: https://example.com/article
    note: Say what it adds that the official page does not.
    thirdParty: true
---

## Concept

Explain one idea. Link the official page it comes from. If a number is not in the docs, say it is not published. Do not invent an example model output. Use a fixture and label it as a fixture, or quote a response the docs published and name the model version.

## Example

Show the smallest real request, response, or program that makes the idea concrete.

```json
{
  "model": "jev-latest",
  "state": "Replace with a short example.",
  "questions": {
    "example": {
      "type": "noul",
      "instructions": "Replace with a yes/no question."
    }
  }
}
```

## Exercise

Give the reader one thing to do away from this page: rewrite a question, trace a fixture, or review a bad call. Put a worked comparison in a details block so they can try first.

<details>
<summary>After you try</summary>

The comparison. Mark anything that is a fixture rather than a recorded API response.

</details>
