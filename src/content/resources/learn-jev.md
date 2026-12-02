---
course: learn-jev
items:
  - title: Introduction
    kind: article
    by: TypeSafe
    url: https://docs.typesafe.ai/introduction
    note: Why Jev returns typed decisions instead of text, and why a broad question should be split.
  - title: Quick start
    kind: article
    by: TypeSafe
    url: https://docs.typesafe.ai/introduction/quickstart
    note: The official first call in Python, JavaScript, TypeScript, and curl. Example numbers there can change between releases.
  - title: Primitives
    kind: article
    by: TypeSafe
    url: https://docs.typesafe.ai/primitives
    note: How to choose Choice, Score, or Noul, and how to ask several questions in one request.
  - title: Choice
    kind: article
    by: TypeSafe
    url: https://docs.typesafe.ai/primitives/choice
    note: Option names and descriptions are sent to the model. The question id is not.
  - title: Score
    kind: article
    by: TypeSafe
    url: https://docs.typesafe.ai/primitives/score
    note: Levels, the weighted-average score, and why a number scale with no descriptions falls apart.
  - title: Noul
    kind: article
    by: TypeSafe
    url: https://docs.typesafe.ai/primitives/noul
    note: The yes probability, the 0.3 and 0.7 starting band, and why 0.5 is not a medium score.
  - title: Confidence
    kind: article
    by: TypeSafe
    url: https://docs.typesafe.ai/confidence
    note: How confidence is computed, and when to threshold a probability instead.
  - title: State
    kind: article
    by: TypeSafe
    url: https://docs.typesafe.ai/concepts/state
    note: What you are allowed to put in state, and why related records belong in one object.
  - title: How to build with TypeSafe
    kind: article
    by: TypeSafe
    url: https://docs.typesafe.ai/concepts/how-to-build-with-system-one
    note: Keep the workflow in code. Use structure in instructions when part of the question is data.
  - title: Models
    kind: article
    by: TypeSafe
    url: https://docs.typesafe.ai/models
    note: Model ids, the jev-latest alias, published prices, context limits, and where rate limits live.
  - title: Request rules and errors
    kind: article
    by: TypeSafe
    url: https://docs.typesafe.ai/api/errors
    note: Body limits and the HTTP statuses, including 401, 422, 429, and 529.
  - title: System One API
    kind: tool
    by: TypeSafe
    url: https://docs.typesafe.ai/api/system-one
    note: The POST /v1/systemone reference. model, state, and questions are required in the schema.
  - title: Python SDK
    kind: tool
    by: TypeSafe
    url: https://docs.typesafe.ai/sdk/python
    note: typesafe-sdk. Reads TYPESAFE_API_KEY. Python 3.10 or later.
  - title: JavaScript SDK
    kind: tool
    by: TypeSafe
    url: https://docs.typesafe.ai/sdk/javascript
    note: "@typesafe-ai/sdk. Reads TYPESAFE_API_KEY. Node.js 22 or later."
  - title: API keys
    kind: tool
    by: TypeSafe
    url: https://console.typesafe.ai/keys
    note: Where the docs say to create a key. Do not paste a real key into a lesson or a repo.
  - title: Playground
    kind: tool
    by: TypeSafe
    url: https://console.typesafe.ai/playground
    note: Try a state and a few questions in the browser before you write the client.
  - title: Who can manage API keys
    kind: article
    by: TypeSafe Help Center
    url: https://help.typesafe.ai/articles/8310295754-who-can-create-and-manage-api-keys
    note: Keys belong to the organization, do not expire, and are not revoked automatically when someone leaves.
---

Official TypeSafe pages only. Third-party writeups about Jev disagree with each other often enough that this shelf does not use them. If a price, limit, or access rule is not on one of these pages, the lesson says it is unpublished rather than filling it in.
