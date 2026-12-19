import {
  mealTypes,
  tagGroups,
  type FilterOption,
  type TagGroup,
} from "../data/filters";
import {
  liftSettings,
  mealSettings,
  tagGroupSettings,
} from "../data/search-settings";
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
const NO_TAG = "none";

const englishText = [{ type: "text", languages: ["en"] }];

function mealQuestion() {
  return `Which meal does the person name, such as breakfast, lunch, dinner, supper, a snack or dessert? Answer "${ANY_MEAL}" if they don't name a meal.`;
}

function tagGroupQuestion(group: TagGroup) {
  return `Which ${group.legend.toLowerCase()} does the person ask for? Answer "${NO_TAG}" unless they ask for one of these.`;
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
  const options = [
    ...group.tags.map((tag: FilterOption) => ({
      label: tag.value,
      description: `${tag.label}: ${tag.description}`,
    })),
    { label: NO_TAG, description: "None of these" },
  ];

  return {
    expectedInputs: englishText,
    questions: [
      { id: group.name, type: "choice", prompt: tagGroupQuestion(group), options },
    ],
  };
}

const modelTagGroups = tagGroups.filter((group) => group.pickBy === "model");
const schemas = [buildMealSchema(), ...modelTagGroups.map(buildTagGroupSchema)];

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
  const [answers, defaults] = await Promise.all([
    askAllModels(models, query),
    getDefaultScores(models),
  ]);
  return filtersFromAnswers(query, answers, defaults);
}

export function filtersFromAnswers(
  query: string,
  answers: any,
  defaults: DefaultScores,
): FilterSelection {
  const meal = pickMeal(answers, defaults);
  const tags = tagGroups.flatMap((group) =>
    group.pickBy === "words"
      ? pickTagsByWords(group, query)
      : pickTagsForGroup(group, answers, defaults),
  );

  return { meal, tags };
}

export async function askAllModels(models: any[], query: string) {
  const answersPerModel = await Promise.all(
    models.map((model) => model.decide(query)),
  );

  const answers: any = {};
  for (const modelAnswers of answersPerModel) {
    Object.assign(answers, modelAnswers);
  }
  return answers;
}

// --- Correcting for the model's favourite answers ---

// The model leans towards some options whatever the query says (for example
// low-carb and dessert). So once per session we ask it about a few queries
// that name nothing, and remember each option's default score. An option
// then counts by its "lift": how many times its default it scored.

const QUERIES_THAT_NAME_NOTHING = [
  "a recipe",
  "what should I cook?",
  "something to eat",
];

// Question id -> option label -> default score.
export type DefaultScores = Record<string, Record<string, number>>;

let defaultScoresPromise: Promise<DefaultScores> | undefined;

export function getDefaultScores(models: any[]) {
  if (defaultScoresPromise) return defaultScoresPromise;

  defaultScoresPromise = Promise.all(
    QUERIES_THAT_NAME_NOTHING.map((query) => askAllModels(models, query)),
  ).then(averageScores);

  defaultScoresPromise.catch(() => {
    defaultScoresPromise = undefined;
  });

  return defaultScoresPromise;
}

function averageScores(answersPerQuery: any[]): DefaultScores {
  const defaults: DefaultScores = {};

  for (const answers of answersPerQuery) {
    for (const [questionId, answer] of Object.entries<any>(answers)) {
      defaults[questionId] ??= {};
      for (const [label, score] of Object.entries<number>(answer.probabilities)) {
        defaults[questionId][label] =
          (defaults[questionId][label] ?? 0) + score / answersPerQuery.length;
      }
    }
  }

  return defaults;
}

export function scoreOptions(
  answers: any,
  defaults: DefaultScores,
  questionId: string,
  labels: string[],
) {
  const probabilities = answers[questionId]?.probabilities ?? {};

  return labels.map((label) => {
    const score: number = probabilities[label] ?? 0;
    const defaultScore = defaults[questionId]?.[label] ?? 0;
    const lift = score / Math.max(defaultScore, liftSettings.smallestDefault);
    return { label, score, lift };
  });
}

function isPicked(
  option: { score: number; lift: number },
  settings: { minimumScore: number; minimumLift: number },
) {
  const likely =
    option.score >= settings.minimumScore && option.lift >= settings.minimumLift;
  const certain =
    option.score >= liftSettings.certainScore &&
    option.lift >= liftSettings.certainMinimumLift;
  return likely || certain;
}

// --- Picking the meal ---

function pickMeal(answers: any, defaults: DefaultScores) {
  const meals = mealTypes.map((meal) => meal.value).filter(Boolean);
  const scores = scoreOptions(answers, defaults, "meal", meals);

  const candidates = scores.filter((s) => isPicked(s, mealSettings));
  candidates.sort((a, b) => b.lift - a.lift);

  return candidates[0]?.label ?? NO_MEAL_PICKED;
}

// --- Picking the tags ---

function pickTagsForGroup(
  group: TagGroup,
  answers: any,
  defaults: DefaultScores,
) {
  const settings = tagGroupSettings[group.name];
  if (!settings) {
    throw new Error(`No search settings for tag group "${group.name}"`);
  }

  const tags = group.tags.map((tag) => tag.value);
  const scores = scoreOptions(answers, defaults, group.name, tags);

  const candidates = scores.filter((s) => isPicked(s, settings));
  candidates.sort((a, b) => b.lift - a.lift);

  return candidates.slice(0, settings.maximumTicked).map((s) => s.label);
}

function pickTagsByWords(group: TagGroup, query: string) {
  return group.tags
    .filter((tag) => tag.words?.some((word) => wordPattern(word).test(query)))
    .map((tag) => tag.value);
}

// "gluten-free" matches "gluten-free", "gluten free" and "glutenfree".
function wordPattern(word: string) {
  const escaped = word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const flexible = escaped.replace(/[\s-]+/g, "[\\s-]?");
  return new RegExp(`\\b${flexible}\\b`, "i");
}
