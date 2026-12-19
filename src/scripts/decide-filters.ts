import {
  mealTypes,
  tagGroups,
  type FilterOption,
  type TagGroup,
} from "../data/filters";
import { mealSettings, tagGroupSettings } from "../data/search-settings";
import type { FilterSelection } from "./decision-model-types";

// --- Helper ---

function average(numbers: number[]) {
  if (numbers.length === 0) return 0;
  let total = 0;
  for (const n of numbers) total += n;
  return total / numbers.length;
}

// --- Checking the browser supports search ---

export async function isDecisionsApiReady() {
  if (!window.DecisionModel) return false;

  try {
    const availability = await window.DecisionModel.availability();
    return availability !== "unavailable";
  } catch (error) {
    console.warn("DecisionModel.availability() failed", error);
    return true;
  }
}

// --- Constants and Questions ---

const ANY_MEAL = "any";
const NO_MEAL_PICKED = "";

const englishText = [{ type: "text", languages: ["en"] }];

function mealQuestion() {
  return `Which meal does the person explicitly name? Answer "${ANY_MEAL}" unless they clearly say which meal it is for.`;
}

function tagQuestion(tag: FilterOption) {
  const wording = tag.phrase ?? tag.label.toLowerCase();
  return `Does the person ask for a recipe that is ${wording} (${tag.description})?`;
}

// --- Building the model schemas ---

function buildMealSchema() {
  const options = mealTypes.map((meal) => ({
    label: meal.value || ANY_MEAL,
    description: meal.description,
  }));

  return {
    expectedInputs: englishText,
    questions: [{ id: "meal", type: "choice", prompt: mealQuestion(), options }],
  };
}

function buildTagGroupSchema(group: TagGroup) {
  const questions = group.tags.map((tag) => ({
    id: tag.value,
    type: "boolean",
    prompt: tagQuestion(tag),
  }));

  return { expectedInputs: englishText, questions };
}

const schemas = [buildMealSchema(), ...tagGroups.map(buildTagGroupSchema)];

// --- Creating the models ---

let modelsPromise: Promise<any[]> | undefined;

// Call from a user click: Chrome only downloads the model during a user gesture.
export function getModels(onProgress?: (loaded: number) => void) {
  if (modelsPromise) return modelsPromise;

  const api = window.DecisionModel;
  if (!api) {
    return Promise.reject(
      new Error("The Decisions API is not available in this browser."),
    );
  }

  const progressByModel = new Map();

  modelsPromise = Promise.all(
    schemas.map((schema, index) =>
      api.create({
        ...schema,
        monitor(monitor: any) {
          monitor.addEventListener("downloadprogress", (event: any) => {
            progressByModel.set(index, event.loaded);
            onProgress?.(average([...progressByModel.values()]));
          });
        },
      }),
    ),
  );

  modelsPromise.catch(() => {
    modelsPromise = undefined;
  });

  return modelsPromise;
}

// --- Running a search ---

export async function decideFilters(
  models: any[],
  query: string,
): Promise<FilterSelection> {
  const answers = await askAllModels(models, query);

  const meal = pickMeal(answers.meal);
  const tags = tagGroups.flatMap((group) => pickTagsForGroup(group, answers));

  return { meal, tags };
}

async function askAllModels(models: any[], query: string) {
  const answersPerModel = await Promise.all(
    models.map((model) => model.decide(query)),
  );

  const answers: any = {};
  for (const modelAnswers of answersPerModel) {
    Object.assign(answers, modelAnswers);
  }
  return answers;
}

// --- Picking the meal ---

function pickMeal(answer: any) {
  if (!answer) return NO_MEAL_PICKED;
  if (answer.label === ANY_MEAL) return NO_MEAL_PICKED;

  const probabilities: number[] = Object.values(answer.probabilities);
  probabilities.sort((a, b) => b - a);
  const best = probabilities[0] ?? 0;
  const secondBest = probabilities[1] ?? 0;

  if (best - secondBest < mealSettings.mustBeatSecondPlaceBy) {
    return NO_MEAL_PICKED;
  }
  return answer.label;
}

// --- Picking the tags ---

function pickTagsForGroup(group: TagGroup, answers: any) {
  const settings = tagGroupSettings[group.name];
  if (!settings) {
    throw new Error(`No search settings for tag group "${group.name}"`);
  }

  const scores = group.tags.map((tag) => ({
    tag: tag.value,
    score: answers[tag.value]?.probabilities.true ?? 0,
  }));
  const groupAverage = average(scores.map((s) => s.score));

  const highEnough = scores.filter((s) => s.score >= settings.minimumScore);
  const standOut = highEnough.filter(
    (s) => s.score - groupAverage >= settings.mustBeatGroupAverageBy,
  );
  standOut.sort((a, b) => b.score - a.score);
  const best = standOut.slice(0, settings.maximumTicked);
  const pickedTags = best.map((s) => s.tag);

  if (import.meta.env.DEV) {
    console.groupCollapsed(
      `Search: ${group.name} (average ${groupAverage.toFixed(2)})`,
    );
    console.table(
      scores.map((s) => ({
        tag: s.tag,
        score: Number(s.score.toFixed(2)),
        picked: pickedTags.includes(s.tag),
      })),
    );
    console.groupEnd();
  }

  return pickedTags;
}
