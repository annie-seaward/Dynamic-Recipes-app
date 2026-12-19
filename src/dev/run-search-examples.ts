import { mealTypes, tagGroups } from "../data/filters";
import { searchExamples } from "./search-examples";
import {
  askAllModels,
  filtersFromAnswers,
  getDefaultScores,
  getModels,
  scoreOptions,
} from "../scripts/decide-filters";

// Dev only. Run `await runSearchExamples()` in the Chrome console after one
// normal search has downloaded the models. Each score shows as
// "label score xlift", highest lift first.
export function installSearchExamples() {
  (window as any).runSearchExamples = async () =>
    runSearchExamples(await getModels());
}

async function runSearchExamples(models: any[]) {
  let passed = 0;
  const failedQueries: string[] = [];
  const defaults = await getDefaultScores(models);
  const show = (answers: any, questionId: string, labels: string[]) =>
    scoreOptions(answers, defaults, questionId, labels)
      .sort((a, b) => b.lift - a.lift)
      .map((s) => `${s.label} ${s.score.toFixed(2)} x${s.lift.toFixed(1)}`)
      .join(", ");

  for (const { query, meal, tags, alsoOk = [] } of searchExamples) {
    const okMeals = Array.isArray(meal) ? meal : [meal];
    const answers = await askAllModels(models, query);
    const actual = filtersFromAnswers(query, answers, defaults);

    const missing = tags.filter((tag) => !actual.tags.includes(tag));
    const extra = actual.tags.filter(
      (tag) => !tags.includes(tag) && !alsoOk.includes(tag),
    );
    const mealOk = okMeals.includes(actual.meal);
    const ok = mealOk && missing.length === 0 && extra.length === 0;
    if (ok) passed++;
    else failedQueries.push(query);

    const lines = [`${ok ? "PASS" : "FAIL"} "${query}"`];
    lines.push(
      `  meal: ${actual.meal || "any"}${mealOk ? "" : ` (wanted ${okMeals.map((m) => m || "any").join(" or ")})`}  ${show(answers, "meal", mealTypes.map((m) => m.value).filter(Boolean))}`,
    );
    if (missing.length) lines.push(`  missing: ${missing.join(", ")}`);
    lines.push(`  ticked: ${actual.tags.join(", ") || "nothing"}`);
    if (extra.length) lines.push(`  extra: ${extra.join(", ")}`);
    for (const group of tagGroups) {
      if (group.pickBy === "words") continue;
      lines.push(`  ${group.name}: ${show(answers, group.name, group.tags.map((t) => t.value))}`);
    }
    console.log(lines.join("\n"));
  }

  console.log(
    `${passed}/${searchExamples.length} examples passed` +
      (failedQueries.length ? `\nFailed:\n  ${failedQueries.join("\n  ")}` : ""),
  );
}

