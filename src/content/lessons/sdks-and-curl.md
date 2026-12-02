---
title: Python, JavaScript, and curl
course: learn-jev
order: 6
summary: The same request from typesafe-sdk, @typesafe-ai/sdk, and curl. Both SDKs read TYPESAFE_API_KEY. The key in these snippets is a placeholder.
minutes: 22
check:
  - prompt: How do the official clients get the API key?
    choices:
      - Both read the TYPESAFE_API_KEY environment variable when you do not pass a key.
      - Python reads TYPESAFE_API_KEY. JavaScript reads OPENAI_API_KEY.
      - You must paste the key into system_one on every call. The environment is ignored.
    answer: 0
    why: >-
      The Python SDK's API_KEY_ENV is TYPESAFE_API_KEY, and TypeSafeClient's
      api_key parameter falls back to it. The JavaScript client's ENV.apiKey
      is also TYPESAFE_API_KEY, used when the apiKey option is omitted.
      Explicit options win over the environment.
  - prompt: Which packages do the docs tell you to install?
    choices:
      - pip install jev and npm install jev.
      - pip install typesafe-sdk and npm install @typesafe-ai/sdk.
      - Both languages use the package @typesafe-ai/sdk.
    answer: 1
    why: >-
      Python imports from typesafe_sdk after installing typesafe-sdk. The
      quick start requires Python 3.10 or later. JavaScript imports from
      @typesafe-ai/sdk and requires Node.js 22 or newer. Running TypeScript
      directly, the quick start says, wants Node.js 22.18 or later.
  - prompt: "On a raw HTTP call, what is different from the SDK defaults?"
    choices:
      - You can skip model. The API always assumes jev-latest.
      - The schema requires model, state, and questions. The SDKs fill in jev-latest when you omit the model.
      - curl uses a different host and a different path.
    answer: 1
    why: >-
      OpenAPI marks model, state, and questions required. Python's system_one
      and the JavaScript client default the model to jev-latest, which the
      constants pages both name. The URL in the quick start is
      POST https://api.typesafe.ai/v1/systemone with Authorization Bearer.
sources:
  - title: Quick start
    url: https://docs.typesafe.ai/introduction/quickstart
    note: >-
      Install lines, Python 3.10, Node 22, the curl request, and the
      your-api-key placeholder. TypeScript-direct wants Node 22.18.
  - title: Python SDK
    url: https://docs.typesafe.ai/sdk/python
    note: >-
      Package typesafe-sdk. The quick start reads nouls, choices, and scores
      on the response.
  - title: Python constants
    url: https://docs.typesafe.ai/sdk/python/api/constants
    note: >-
      TYPESAFE_API_KEY, default model jev-latest, default base URL, and the
      10 second default timeout.
  - title: Synchronous Python client
    url: https://docs.typesafe.ai/sdk/python/api/clients/sync
    note: >-
      Keyword-only constructor. api_key falls back to the environment. Raw
      question dicts are accepted.
  - title: JavaScript SDK
    url: https://docs.typesafe.ai/sdk/javascript
    note: >-
      Package @typesafe-ai/sdk. systemOne, and answers read from response.answers.
  - title: JavaScript environment names
    url: https://docs.typesafe.ai/sdk/javascript/api/variables/ENV
    note: >-
      ENV.apiKey is TYPESAFE_API_KEY. The default model name is jev-latest.
  - title: TypeSafeClient options
    url: https://docs.typesafe.ai/sdk/javascript/api/interfaces/TypeSafeClientConfig
    note: >-
      apiKey overrides the environment. dangerouslyAllowBrowser defaults to
      false. Timeout defaults to 10000 milliseconds.
  - title: System One API
    url: https://docs.typesafe.ai/api/system-one
    note: >-
      The HTTP schema requires model, state, and questions. Bearer auth is
      described on the API pages.
  - title: API keys
    url: https://console.typesafe.ai/keys
    note: >-
      Opens a TypeSafe sign-in page. This is where the docs say to create a key.
  - title: Playground
    url: https://console.typesafe.ai/playground
    note: >-
      Opens a TypeSafe sign-in page. The quick start uses the Playground to try
      a state before writing code.
---

## Concept

There are three official ways to send the same body. The [quick start](https://docs.typesafe.ai/introduction/quickstart) shows all three, plus a Playground at [console.typesafe.ai/playground](https://console.typesafe.ai/playground) if you want to click before you code.

Set the key in the environment. The quick start's line is:

```bash
export TYPESAFE_API_KEY="your-api-key"
```

`your-api-key` is a placeholder from that page. Do not invent a realistic token, and do not commit a real one. Create the key at [console.typesafe.ai/keys](https://console.typesafe.ai/keys).

**Python.** Package `typesafe-sdk`, import `typesafe_sdk`. Python 3.10 or later. `TypeSafeClient` is synchronous and a context manager. `AsyncTypeSafeClient` is the async twin. The constructor is keyword-only. `api_key` and `model` fall back to `TYPESAFE_API_KEY` and `TYPESAFE_DEFAULT_MODEL`, then to `jev-latest`.

The response object has `answers`, a dict of every answer, and also `nouls`, `choices`, `scores`, and `boxes`, which are the same answers filtered by type. The primitive pages usually read `response.answers["name"]`. The SDK quick start reads `response.choices["name"]`, `response.scores["name"]`, and `response.nouls["name"]`. Both are in the SDK reference. Use `answers` when the request mixes types and you want one map. Use the filtered maps when you want the type narrowed.

**JavaScript and TypeScript.** Package `@typesafe-ai/sdk`. Node.js 22 or newer. `new TypeSafeClient()` reads `TYPESAFE_API_KEY`. Pass `{ apiKey, defaultModel }` to override. Call `client.systemOne({ state, questions, model })`. Build questions with `choice`, `score`, and `noul`. Read `response.answers.<key>`. The package ships types, and the quick start notes that a Choice's `.choice` is inferred as the union of the keys you passed.

The JavaScript client refuses to run in a browser unless you set `dangerouslyAllowBrowser: true`. The default is false because that flag exposes the key to the page. Leave it false.

**curl.** The quick start asks for curl 7.76 or later and sends the JSON body with `--data-binary`. The header is `Authorization: Bearer $TYPESAFE_API_KEY`. Include `model`.

Python's default timeout is 10 seconds per HTTP operation (`DEFAULT_TIMEOUT`). JavaScript's default timeout is 10000 milliseconds per attempt. You can override either. You do not need to, to learn the call.

## Example

The same two questions, three times. No live numbers. The prints show the fields, not a captured response.

Python:

```python
from typesafe_sdk import Choice, Noul, TypeSafeClient

ticket = "I was charged twice for order A-104. Please refund the duplicate."

with TypeSafeClient(model="jev-latest") as client:
    response = client.system_one(
        state=ticket,
        questions={
            "department": Choice(
                instructions="Which team should handle this?",
                criteria={
                    "billing": "Charges, invoices, refunds, or payment problems",
                    "technical": "Bugs, outages, or integration failures",
                },
            ),
            "refund_requested": Noul(
                instructions="Does the customer request a refund?",
            ),
        },
    )

print(response.answers["department"].choice)
print(response.answers["department"].probabilities)
print(response.answers["refund_requested"].noul)
```

JavaScript:

```javascript
import { choice, noul, TypeSafeClient } from "@typesafe-ai/sdk";

const ticket = "I was charged twice for order A-104. Please refund the duplicate.";
const client = new TypeSafeClient({ defaultModel: "jev-latest" });
const response = await client.systemOne({
  state: ticket,
  questions: {
    department: choice("Which team should handle this?", {
      billing: "Charges, invoices, refunds, or payment problems",
      technical: "Bugs, outages, or integration failures",
    }),
    refund_requested: noul("Does the customer request a refund?"),
  },
});

console.log(response.answers.department.choice);
console.log(response.answers.department.probabilities);
console.log(response.answers.refund_requested.noul);
```

curl:

```bash
: "${TYPESAFE_API_KEY:?Set TYPESAFE_API_KEY first.}"

curl --fail-with-body --silent --show-error \
  https://api.typesafe.ai/v1/systemone \
  -H "Authorization: Bearer $TYPESAFE_API_KEY" \
  -H "Content-Type: application/json" \
  --data-binary @- <<'JSON'
{
  "model": "jev-latest",
  "state": "I was charged twice for order A-104. Please refund the duplicate.",
  "questions": {
    "department": {
      "type": "choice",
      "instructions": "Which team should handle this?",
      "criteria": {
        "billing": "Charges, invoices, refunds, or payment problems",
        "technical": "Bugs, outages, or integration failures"
      }
    },
    "refund_requested": {
      "type": "noul",
      "instructions": "Does the customer request a refund?"
    }
  }
}
JSON
```

Python can also pass raw dicts instead of `Choice` and `Noul` objects. The sync client docs show that. The JSON keys stay `type`, `instructions`, and `criteria`.

If you only remember one difference: HTTP requires `model`. The clients default it. The body the server sees is the same shape.

## Exercise

Without running anything, find the three mistakes in this JavaScript.

```javascript
import { choice } from "typesafe-sdk";

const client = new TypeSafeClient({ apiKey: "your-api-key" });
const response = await client.system_one({
  state: "I was charged twice.",
  questions: {
    department: choice("Which team should handle this?", {
      billing: "Payment problems",
      technical: "Bugs",
    }),
  },
});
console.log(response.choices.department.choice);
```

The string `your-api-key` is still only a placeholder. The bug is not that it is fake. The bug is that a real key does not belong in source, and several other names are wrong.

<details>
<summary>After you try</summary>

1. The package is `@typesafe-ai/sdk`, not `typesafe-sdk`. `typesafe-sdk` is the Python package. Import `TypeSafeClient` from the same module.
2. The method is `systemOne`, not `system_one`. That snake-case name is Python.
3. JavaScript answers live on `response.answers.department.choice`. The filtered `.choices` map is the Python response object.
4. Passing `apiKey: "your-api-key"` in source is the habit to avoid even after you replace the placeholder. Export `TYPESAFE_API_KEY` and construct `new TypeSafeClient()`.

</details>
