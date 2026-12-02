---
title: Keys, errors, thresholds, and a person
course: learn-jev
order: 8
summary: Keep the key out of the client, let the SDK retry the failures it knows, pin a model when you have tuned a threshold, and send the unsure cases to a person.
minutes: 22
check:
  - prompt: Where should a production server read the API key from?
    choices:
      - A TYPESAFE_API_KEY environment variable, or a secret store that supplies it. Not from source, and not from a browser bundle.
      - The JavaScript default, which is safe to ship in a frontend with dangerouslyAllowBrowser left on.
      - A query parameter on POST /v1/systemone. The docs prefer that to a header.
    answer: 0
    why: >-
      Both SDKs read TYPESAFE_API_KEY. The JavaScript client defaults
      dangerouslyAllowBrowser to false because turning it on exposes the key
      to page users. The HTTP docs say to send the key as Authorization Bearer.
      They do not describe a query-parameter key.
  - prompt: A request comes back 429. What do the docs say is going on?
    choices:
      - The question types were mixed, which is invalid.
      - The organization exceeded its rate limit. Limits are per organization, shown in the console, and are not published as one global number.
      - 'The model alias jev-latest was retired, and 429 means "pick a new model."'
    answer: 1
    why: >-
      The models page says rate limits are per organization, measured in tokens
      per second and requests per second, and that a request over either limit
      returns 429. The numeric limits are in the developer console. This course
      did not find a single public limit to copy. The SDKs retry 429 by default.
  - prompt: You tuned a 0.9 refund threshold against one Jev release. What should you send as model?
    choices:
      - jev-latest, so you always get the newest answers without retesting.
      - The versioned id you tuned against, such as jev-1.14.0, and switch when you are ready.
      - Omit model. Production calls must not name a model.
    answer: 1
    why: >-
      The models page says an alias moves when a release ships, so answers can
      change with no code change. If thresholds were tuned on one version, send
      that version's id. Log the response model field, which is the id that
      actually answered.
sources:
  - title: Request rules and errors
    url: https://docs.typesafe.ai/api/errors
    note: >-
      Status codes 400, 401, 413, 415, 422, 429, and 529, the 32 MiB body limit,
      and retrying 429 and 529 with backoff.
  - title: Models
    url: https://docs.typesafe.ai/models
    note: >-
      Per-organization rate limits, the published token price, pinning a model
      id, and the statement that Jev is not trained on customer requests.
  - title: Python exceptions
    url: https://docs.typesafe.ai/sdk/python/api/exceptions
    note: >-
      Typed errors, including authentication (401), validation (422), rate
      limit (429), and a 403 permission-denied type the errors table does not list.
  - title: Python retries
    url: https://docs.typesafe.ai/sdk/python/api/retries
    note: >-
      Default of 2 retries, statuses 408, 429, and 500 through 599, and the
      30 second retry budget.
  - title: JavaScript retry policy
    url: https://docs.typesafe.ai/sdk/javascript/api/interfaces/RetryPolicy
    note: >-
      Same default statuses and two retries. Server retry delays are capped by
      maxRetryAfterMs, default 60000.
  - title: TypeSafeClient options
    url: https://docs.typesafe.ai/sdk/javascript/api/interfaces/TypeSafeClientConfig
    note: >-
      dangerouslyAllowBrowser defaults to false because it exposes the API key
      to page users.
  - title: Synchronous Python client
    url: https://docs.typesafe.ai/sdk/python/api/clients/sync
    note: >-
      api_key falls back to TYPESAFE_API_KEY. Empty keys and non-ASCII keys
      are rejected.
  - title: Who can create and manage API keys
    url: https://help.typesafe.ai/articles/8310295754-who-can-create-and-manage-api-keys
    note: >-
      TypeSafe Help Center. Keys belong to the organization, do not expire, and
      are not revoked when their creator leaves.
  - title: What an invalid API key error means
    url: https://help.typesafe.ai/articles/1407982589-what-does-an-invalid-api-key-error-mean
    note: >-
      TypeSafe Help Center. A 401 means the Bearer key is missing or invalid.
  - title: Legal
    url: https://docs.typesafe.ai/legal
    note: >-
      Links the DPA, customer agreement, and privacy policy, and says zero data
      retention is offered for enterprise customers.
---

## Concept

The call you wrote in the last lesson is the product logic. Production is everything around it: the secret, the failures, the threshold you are willing to automate, and the path for everything else.

**The key.** Both clients read `TYPESAFE_API_KEY`. Python also accepts `api_key=` and rejects an empty key, internal whitespace, control characters, and non-ASCII characters. Prefer the environment. The JavaScript option `apiKey` overrides the variable. The [help center](https://help.typesafe.ai/articles/8310295754-who-can-create-and-manage-api-keys) says keys belong to the organization, do not expire, cannot be limited to a permission or a spend cap per key, and are not revoked automatically when the person who created them leaves. An admin has to deactivate the old key. A key also cannot be created while the organization has no available credits. That article is the source for those operational facts. The docs pages do not restate all of them.

Do not ship the key to a browser. `dangerouslyAllowBrowser` defaults to false for that reason. A server, a script, or a background job should hold it.

A 401 means the key is missing or invalid. The [errors page](https://docs.typesafe.ai/api/errors) says to check the `Authorization` header. The help center's note on 401 adds: confirm the key belongs to the organization you think it does, and create a new key if you are unsure.

**Errors worth recognizing.** From the errors page:

| Status | Meaning |
| --- | --- |
| 400 | The body breaks a request rule, including a request longer than the context length (`max_tokens_exceeded`). |
| 401 | Missing or invalid API key. |
| 413 | Body over 32 MiB. |
| 415 | Bad or stacked `Content-Encoding`. |
| 422 | Validation failed. The body names the field. |
| 429 | Over the organization's rate limit. |
| 529 | TypeSafe is overloaded. |

The Python SDK also documents a 403 permission-denied exception. The errors table above does not list 403. If you handle status codes yourself, treat 403 as "the SDK knows this status" rather than as a case the errors page explained.

**Retries.** You usually should not write them. Both SDKs retry by default: up to 2 retries after the first attempt, on 408, 429, and 500 through 599 (which includes the documented 529), plus connection and timeout failures. They honor `Retry-After`. Python's default backoff starts at 0.5 seconds and caps at 5, with a 30 second total retry budget. JavaScript's defaults match those delays in milliseconds, and it will not wait on a server delay longer than 60 seconds (`maxRetryAfterMs`). Pass `RetryPolicy(max_retries=0)` in Python, or the equivalent retry override in JavaScript, when a call must not be repeated. A 422 will not become valid by retrying. Fix the question.

**Thresholds and a person.** Automate the cases where the cost of a wrong action is low, or where the probability clears a bar you have tested. Everything in the middle band goes to a person, or to a slower system. The Confidence page's three paths are the design: act, proceed carefully, or do not act. Revisit the numbers when reviewers are flooded or when bad routes get through. The Noul page says the same thing in those words: narrow the gap between your no and yes if reviewers see too many, widen it if wrong routes get through.

**Pin the model when the numbers matter.** `jev-latest` is correct while you are learning. Once a threshold was chosen against a release, send that release's id, such as `jev-1.14.0`, and log `response.model`. `GET /v1/models` lists the aliases your account can send. Versioned ids are accepted even when they do not appear in that list, according to the models page.

**What this course is not claiming.** No public numeric rate limit. No statement that the $42 per billion input tokens price is permanent. The models page lists that price for Jev 1.14 and Jev 1.13, says output tokens are free, and says higher limits exist on custom and enterprise plans. The marketing site asks whether prices are temporary. This course did not find the answer on the docs pages, so it does not guess. Jev is not trained on customer requests, per the models page, which points at the [legal](https://docs.typesafe.ai/legal) documents for the DPA, the privacy policy, and zero data retention for enterprise. Read those before you promise a customer a retention story.

## Example

A thin wrapper that keeps the secret out of the call site, logs the model that answered, and turns the two failures you will actually see while learning into messages you can act on.

```python
import os
from typesafe_sdk import TypeSafeAuthenticationError, TypeSafeClient, TypeSafeUnprocessableEntityError

def client() -> TypeSafeClient:
    if not os.environ.get("TYPESAFE_API_KEY"):
        raise RuntimeError("Set TYPESAFE_API_KEY. Do not hardcode a key.")
    # Pin this once a threshold has been tuned. jev-latest is the learning default.
    return TypeSafeClient(model=os.environ.get("TYPESAFE_DEFAULT_MODEL", "jev-latest"))


def ask(state, questions):
    with client() as api:
        try:
            response = api.system_one(state=state, questions=questions)
        except TypeSafeAuthenticationError as exc:
            raise RuntimeError(f"401 from TypeSafe, request {exc.request_id}") from exc
        except TypeSafeUnprocessableEntityError as exc:
            raise RuntimeError(f"422 validation: {exc.body}") from exc
    print(f"answered by {response.model}")
    return response
```

The 429 path is absent on purpose. The default retry policy already backs off. Catching `TypeSafeRateLimitError` is for when you want to tell a user to wait after those retries are exhausted, not for the first 429.

The human path stays in the triager from the previous lesson. Production does not delete it. If you remove the hold band to "make the demo always route," you have removed the only signal the docs say to trust when the model is unsure.

## Exercise

Review this deployment note the way you would review a pull request. List what you would block, and what you would ask the author to measure before they raise the refund bar from `0.7` to `0.51`.

```text
- Frontend calls systemOne with dangerouslyAllowBrowser and the key in the bundle.
- model is jev-latest. We tuned the 0.9 refund cutoff last month.
- On 422 we retry five more times.
- If noul is at least 0.51 we issue the refund. No review queue.
- Rate limit is 60 requests per minute, so we don't need to read the console.
```

<details>
<summary>After you try</summary>

Block the browser key. `dangerouslyAllowBrowser` exists to allow that, and the client docs say it exposes the key to page users.

Block `jev-latest` if the 0.9 cutoff was tuned on a specific release. Send that version id until you retest.

Do not retry 422. The body failed validation. The SDK does not retry it by default. Five more tries will fail the same way.

Do not drop the middle band. `0.51` is barely above a coin flip, and the Noul page's starting yes is `0.7`, with the middle going to a person. Moving the bar is allowed. Doing it with no review queue, and no count of how often a refund at `0.51` was wrong, is the thing to ask them to measure.

The "60 per minute" line is not from the docs. Limits are per organization, in the console, in tokens per second and requests per second. Ask them to read the console instead of shipping a number this course could not verify.

</details>
