// Turns a free-text request into sidebar filter selections using Chrome's
// on-device Decisions API (window.DecisionModel). No DOM work happens here.
//
// Chrome allows at most 16 questions per model, and we have 17 filters, so we
// build one model per filter group and ask them all in parallel.

import { mealTypes, tagGroups } from "../data/filters";

type Availability =
  | "unavailable"
  | "downloadable"
  | "downloading"
  | "available";

interface DecisionOption {
  label: string;
  description?: string;
}

interface DecisionQuestion {
  id: string;
  type: "boolean" | "choice";
  prompt: string;
  options?: DecisionOption[];
}

interface DecisionSchema {
  expectedInputs?: { type: "text"; languages?: string[] }[];
  questions: DecisionQuestion[];
}

interface DecisionResult {
  label: string;
  confidence: number;
  probabilities: Record<string, number>;
}

interface DownloadProgressEvent extends Event {
  loaded: number;
}

interface DecisionModelInstance {
  decide(input: string): Promise<Record<string, DecisionResult>>;
}

declare global {
  interface Window {
    DecisionModel?: {
      availability(schema?: DecisionSchema): Promise<Availability>;
      create(
        schema: DecisionSchema & { monitor?: (monitor: EventTarget) => void },
      ): Promise<DecisionModelInstance>;
    };
  }
}

// Strict groups (hard needs like diet) have a lower bar and no cap. Other
// groups may tick at most MAX_TAGS_PER_SOFT_GROUP tags (the most likely ones).
const STRICT_TAG_THRESHOLD = 0.6;
const SOFT_TAG_THRESHOLD = 0.7;
const MAX_TAGS_PER_SOFT_GROUP = 3;
const MEAL_MIN_CONFIDENCE = 0.6;
const ANY_MEAL = "any";

const expectedInputs: DecisionSchema["expectedInputs"] = [
  { type: "text", languages: ["en"] },
];

const mealSchema: DecisionSchema = {
  expectedInputs,
  questions: [
    {
      id: "meal",
      type: "choice",
      prompt: `Which meal does the person explicitly name? Answer "${ANY_MEAL}" unless they clearly say which meal it is for.`,
      options: mealTypes.map(({ value, description }) => ({
        label: value || ANY_MEAL,
        description,
      })),
    },
  ],
};

const tagSchemas: DecisionSchema[] = tagGroups.map(({ strict, tags }) => ({
  expectedInputs,
  questions: tags.map(({ value, label, description }) => ({
    id: value,
    type: "boolean",
    prompt: strict
      ? `Does the person want a recipe that is ${label.toLowerCase()} (${description})?`
      : `Does what the person says point to a recipe that is ${label.toLowerCase()} (${description})? Answer true if they ask for it or clearly describe it; answer false if such a recipe would merely suit them.`,
  })),
}));

const schemas = [mealSchema, ...tagSchemas];

/**
 * Whether search can run. Chrome exposes window.DecisionModel when the
 * #decisions-api flag is on. availability() returns "unavailable" when the
 * on-device AI setting is off or the device can't run the model.
 * "downloadable" and "downloading" still count as ready: Chrome fetches the
 * model on first use.
 */
export async function isDecisionsApiReady(): Promise<boolean> {
  if (!window.DecisionModel) return false;
  try {
    return (await window.DecisionModel.availability()) !== "unavailable";
  } catch (error) {
    // The API exists, so the flag is on.
    console.warn("DecisionModel.availability() failed", error);
    return true;
  }
}

let modelsPromise: Promise<DecisionModelInstance[]> | undefined;

/**
 * Create (once) and return a model per schema. Call this straight from a user
 * gesture: Chrome only starts the model download with transient activation.
 * onProgress receives 0–1 while the model downloads, and is never called if
 * the model is already on the device.
 */
export function getModels(
  onProgress?: (loaded: number) => void,
): Promise<DecisionModelInstance[]> {
  if (modelsPromise) return modelsPromise;

  const api = window.DecisionModel;
  if (!api)
    return Promise.reject(
      new Error("The Decisions API is not available in this browser."),
    );

  // Only models that need downloading fire downloadprogress, so average just
  // those. Already-downloaded models never report and never call onProgress.
  const progress = new Map<number, number>();

  modelsPromise = Promise.all(
    schemas.map((schema, index) =>
      api.create({
        ...schema,
        monitor(monitor) {
          monitor.addEventListener("downloadprogress", (event) => {
            progress.set(index, (event as DownloadProgressEvent).loaded);
            let sum = 0;
            for (const value of progress.values()) sum += value;
            onProgress?.(sum / progress.size);
          });
        },
      }),
    ),
  );

  // Let the next search retry if creation fails.
  modelsPromise.catch(() => (modelsPromise = undefined));

  return modelsPromise;
}

export interface FilterSelection {
  /** Meal type value, or '' for any meal. */
  meal: string;
  /** Checkbox tag values to tick. */
  tags: string[];
}

/** Ask every model about the query and collect the filters that fit. */
export async function decideFilters(
  models: DecisionModelInstance[],
  query: string,
): Promise<FilterSelection> {
  const results = await Promise.all(models.map((model) => model.decide(query)));
  const answers: Record<string, DecisionResult> = Object.assign({}, ...results);

  if (import.meta.env.DEV)
    console.debug("DecisionModel answers", query, answers);

  const mealAnswer = answers.meal;
  const meal =
    mealAnswer &&
    mealAnswer.label !== ANY_MEAL &&
    mealAnswer.confidence >= MEAL_MIN_CONFIDENCE
      ? mealAnswer.label
      : "";

  const tags = tagGroups.flatMap(({ strict, tags }) => {
    const threshold = strict ? STRICT_TAG_THRESHOLD : SOFT_TAG_THRESHOLD;
    const picked = tags
      .map(({ value }) => ({
        value,
        p: answers[value]?.probabilities.true ?? 0,
      }))
      .filter(({ p }) => p >= threshold)
      .sort((a, b) => b.p - a.p);
    const kept = strict
      ? picked
      : picked.slice(0, MAX_TAGS_PER_SOFT_GROUP);
    return kept.map(({ value }) => value);
  });

  return { meal, tags };
}
