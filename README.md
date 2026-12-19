# Kitchen Sense

A small recipe browser where you describe what you fancy in your own words, and an AI model running in your browser picks the matching filters.

**Live demo: [dynamic-recipes-app.vercel.app](https://dynamic-recipes-app.vercel.app/)**

![Kitchen Sense: recipe cards with a filter sidebar on the left and the "What do you fancy?" search box at the bottom](docs/screenshot.png)

> [!NOTE]
> This is a demo, not a real recipe site. The recipes are made up. The app exists to try out Chrome's experimental on-device **Decisions API** in a real interface.

## What it shows off

You type something like *"Something warm and veggie for a cold night"*. The app doesn't do a keyword search. It asks Chrome's built-in model which of the sidebar filters fit the request, ticks them, and the recipe list narrows as though you had clicked them yourself.

- **On-device AI.** The model runs locally in Chrome (`window.DecisionModel`). There's no server, no API key, and the query never leaves the browser.
- **Structured answers, not generated text.** Each filter becomes a yes/no or multiple-choice question with a description to guide the model. The app reads back the probabilities and applies thresholds, so the result is always a valid set of filters and never made-up text.
- **Working within the API's limits.** Chrome allows at most 16 questions per model, so the app builds one model per filter group and asks them all in parallel ([src/scripts/decide-filters.ts](src/scripts/decide-filters.ts)).
- **Tuned behaviour.** Hard needs like dietary requirements are ticked more readily than soft preferences like mood. Soft groups are capped at three tags, so a vague request doesn't filter everything out.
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

## Project structure

```text
src/
├── content/recipes/       Recipes as Markdown files (content collection)
├── data/filters.ts        Filter definitions, with descriptions the model reads
├── scripts/
│   └── decide-filters.ts  Turns a free-text query into filters with the Decisions API
├── components/            Sidebar, recipe cards, search and setup panels
└── pages/index.astro      The single page
```
