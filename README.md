# Kitchen Sense

A small recipe browser where you describe what you fancy in your own words, and an AI model running in your browser picks the matching filters.

**Live demo: [dynamic-recipes-app.vercel.app](https://dynamic-recipes-app.vercel.app/)**

![Kitchen Sense: recipe cards with a filter sidebar on the left and the "What do you fancy?" search box at the bottom](docs/screenshot.png)

> [!NOTE]
> This is a demo, not a real recipe site. The recipes are made up. The app exists to try out Chrome's experimental on-device **Decisions API** in a real interface.

## What it shows off

You type something like *"Something warm and veggie for a cold night"*. The app asks Chrome's built-in model which of the sidebar filters fit the request, ticks them, and the recipe list narrows as though you had clicked them yourself. The model picks up wishes you only imply: "warm" ticks Comfort, and "feed the kids" ticks Kid friendly.

- **On-device AI.** The model runs locally in Chrome (`window.DecisionModel`). There's no server, no API key, and the query never leaves the browser.
- **Structured answers, not generated text.** The meal and each filter group become a multiple-choice question, with a description of each option to guide the model. The app reads back the probabilities and applies thresholds, so the result is always a valid set of filters and never made-up text.
- **Working within the API's limits.** Chrome allows at most 16 questions per model, so the app builds one model per filter group and asks them all in parallel ([src/scripts/decide-filters.ts](src/scripts/decide-filters.ts)).
- **Correcting the model's favourite answers.** The model leans towards some options whatever you type. So on the first search it also answers a few queries that ask for nothing, and the app judges each option by how far it beats that default score. See [Tuning search](#tuning-search).
- **Words where a guess would hurt.** Dietary requirements are only ticked when the search names them (*vegan*, *plant-based*, *coeliac*…). A wrongly guessed diet tag would hide recipes the person can eat, so the model isn't asked about diet.
- **Handling the rough edges.** The app checks whether the API is available and explains how to turn it on if it isn't. It shows download progress the first time Chrome fetches the model, and turns API errors into messages people can act on.

The filters still work by hand. The AI search is a layer on top, not a replacement.

## Trying it

You need desktop Chrome with the Decisions API turned on:

1. Open `chrome://flags/#decisions-api`, set it to **Enabled**, and relaunch Chrome.
2. Check that on-device AI is turned on in `chrome://settings/ai`.
3. Open the [live demo](https://dynamic-recipes-app.vercel.app/) and search. Chrome may download the model on the first search, which can take a while.

In any other browser you can still use the filters, and the bottom bar shows these setup steps.

## Running locally

Built with [Astro](https://astro.build) and [Diamond UI](https://www.npmjs.com/package/@etchteam/diamond-ui). Requires Node 22.23.4 or newer.

| Command           | Action                                        |
| :---------------- | :-------------------------------------------- |
| `npm install`     | Install dependencies                          |
| `npm run dev`     | Start the dev server at `localhost:4321`      |
| `npm run build`   | Build the site to `./dist/`                   |
| `npm run preview` | Preview the build locally                     |
| `npm run check`   | Type-check with `astro check` (runs in CI)    |

## Tuning search

The thresholds live in [src/data/search-settings.ts](src/data/search-settings.ts), and the option descriptions the model reads live in [src/data/filters.ts](src/data/filters.ts). Small changes to either can shift results in unexpected places, so check them against the example searches before and after.

The examples are in [src/dev/search-examples.ts](src/dev/search-examples.ts). Each one lists the meals it accepts, the tags it must tick (`tags`), and tags that are fine either way (`alsoOk`). Any other ticked tag counts as a mistake.

They need Chrome's on-device model, so they can't run in CI. To run them:

1. Start the dev server with `npm run dev` and open it in Chrome with the Decisions API turned on.
2. Do one search, so Chrome downloads the model.
3. In the DevTools console, run `await runSearchExamples()`.

Each example prints PASS or FAIL, the filters it ticked, and every option's score as `label score xlift`. The lift is how many times its default score the option got. An option is ticked when it reaches the group's `minimumScore` and `minimumLift`, or when its score is near certain (`certainScore`).

The runner is only loaded by the dev server, so none of it ends up in the production build.

## Project structure

```text
src/
├── content/recipes/       Recipes as Markdown files (content collection)
├── data/
│   ├── filters.ts         Filter definitions, with descriptions the model reads and diet words
│   └── search-settings.ts Thresholds for ticking filters
├── scripts/
│   └── decide-filters.ts  Turns a free-text query into filters with the Decisions API
├── dev/                   Example searches and a console runner for tuning (dev server only)
├── components/            Sidebar, recipe cards, search and setup panels
└── pages/index.astro      The single page
```
