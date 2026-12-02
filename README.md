# Practice

A small static site for Trip's lessons. The first course is **Learn Jev**, TypeSafe's decision API. Another topic is a new Markdown file, not a code change.

The site is [Astro](https://astro.build). Pages are prebuilt. Lesson text lives in `src/content`. Progress (completed lessons and quiz answers) is stored in the browser with `localStorage`. Nothing is sent to an account.

## Run it locally

You need Node.js 22 or newer.

```bash
npm install
npm run dev
```

Open the URL Astro prints, usually `http://localhost:4321/`.

```bash
npm run build    # writes the site to dist/
npm run preview  # serves that build
npm run check    # typecheck
```

A local build uses the site root `/`. The GitHub Pages workflow sets the base path to `/learning`, because this repository is a project site. To reproduce that base locally:

```bash
GITHUB_ACTIONS=true npm run build
GITHUB_ACTIONS=true npm run preview
```

Then open `http://localhost:4321/learning/`.

## How the content is organized

| Path | What it is |
| --- | --- |
| `src/content/courses/<id>.md` | A course. The filename is the id. |
| `src/content/lessons/<id>.md` | A lesson. `course` must match a course id. `order` sets the sequence. |
| `src/content/resources/<id>.md` | Curated links for one course. |
| `templates/` | Copy these when you add a course, a lesson, or a resource list. |

The build checks that every lesson names a real course, that `order` is unique inside a course, that each lesson has `## Concept`, `## Example`, and `## Exercise`, that each quiz `answer` is a valid choice index, and that `sources` contains at least one `title`, `url`, and `note`.

## Add a lesson

1. Copy `templates/lesson.md` to `src/content/lessons/your-lesson-name.md`. The filename becomes the URL: `/courses/<course-id>/your-lesson-name/`.
2. Set `course` to the course id (the course filename without `.md`).
3. Set `order` to where it belongs. Orders in one course must be unique.
4. Keep the three sections. The quiz lives in front matter so the page can mark an answer. `answer` is the index of the right choice, starting at 0.
5. Add a `sources` list. Each item needs `title`, `url`, and `note`. The lesson page renders these under Sources. Use the specific page that backs a claim. Set `thirdParty: true` when the page is not from that topic's own publisher, and the card will say so. Only list a URL you have opened.

```md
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

Explain one idea. Link the source. If a number is not in the source, say it is not published. Do not invent an example model output. Use a fixture and label it, or quote a response the source published and name the version.

## Example

Show the smallest real request, response, or program that makes the idea concrete.

## Exercise

Give the reader one thing to do away from this page. Put a worked comparison in a details block so they can try first.

<details>
<summary>After you try</summary>

The comparison.

</details>
```

The same file is `templates/lesson.md`.

## Add a course

1. Copy `templates/course.md` to `src/content/courses/<course-id>.md`.
2. Set `order` so the new course sits where you want it on the home page. Course orders must be unique.
3. Add lessons whose `course` field is `<course-id>`.
4. Optionally copy `templates/resources.md` to `src/content/resources/<course-id>.md` and set its `course` field to the same id.

A course with no resource file still builds. The resources page only shows courses that have one.

`kind` on a resource is `article`, `tool`, `book`, or `video`.

## Jev lessons

The seeded course follows TypeSafe's docs at [docs.typesafe.ai](https://docs.typesafe.ai). Snippets use the placeholder `your-api-key`. Do not commit a real `TYPESAFE_API_KEY`.

When a doc page does not publish a fact (a global rate limit, whether the listed token price is temporary), the lesson says so. Prefer those pages over third-party summaries. They disagree.

## Bend 2 lessons

The second course is `bend-laws`. It follows [bend-lang.com](https://bend-lang.com), the v2.0.40 README, and `bend guide`. Pages from [bend2.dev](https://bend2.dev) are used where they supply a file-by-file example, and those sources set `thirdParty: true` because that site calls itself unofficial.

Snippets that say they were checked were run with Bend 2.0.40. A snippet that was not run says so. Bend 1 and HVM are a different language, and the README says they do not carry over.

## Deploy to GitHub Pages

The workflow is `.github/workflows/deploy.yml`. It builds on pushes to `main` and deploys the `dist/` folder with GitHub's Pages actions.

One setting has to be flipped by a person with admin access, once:

1. Open the repository on GitHub.
2. Settings → Pages → Build and deployment.
3. Set Source to **GitHub Actions**.

After the first successful run, the site is at:

`https://tripcarroll.github.io/learning/`

If the repository is renamed, change `base` in `astro.config.mjs` to the new repository name and the Pages origin in `src/lib/url.ts` if the account changes. A user site (`username.github.io`) would use `base: '/'` instead of `/learning`.

## Progress

"Mark complete" and quiz choices are stored under the localStorage key `practice.v1`. The theme choice is `practice.theme`. The progress page can clear lesson and quiz data on this browser. There is no server and no account.
