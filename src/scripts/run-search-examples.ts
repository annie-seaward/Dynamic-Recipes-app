import { mealTypes, tagGroups } from "../data/filters";
import { searchExamples } from "../data/search-examples";
import {
  askAllModels,
  filtersFromAnswers,
  getDefaultScores,
  scoreOptions,
} from "./decide-filters";

// Dev only. Run `await runSearchExamples()` in the Chrome console after one
// normal search has downloaded the models. Each score shows as
// "label score xlift", highest lift first.
export async function runSearchExamples(models: any[]) {
  let passed = 0;
  const defaults = await getDefaultScores(models);
  const show = (answers: any, questionId: string, labels: string[]) =>
    scoreOptions(answers, defaults, questionId, labels)
      .sort((a, b) => b.lift - a.lift)
      .map((s) => `${s.label} ${s.score.toFixed(2)} x${s.lift.toFixed(1)}`)
      .join(", ");

  for (const { query, expected } of searchExamples) {
    const answers = await askAllModels(models, query);
    const actual = filtersFromAnswers(answers, defaults);

    const missing = expected.tags.filter((tag) => !actual.tags.includes(tag));
    const extra = actual.tags.filter((tag) => !expected.tags.includes(tag));
    const mealOk = actual.meal === expected.meal;
    const ok = mealOk && missing.length === 0 && extra.length === 0;
    if (ok) passed++;

    const lines = [`${ok ? "PASS" : "FAIL"} "${query}"`];
    lines.push(
      `  meal: ${actual.meal || "any"}${mealOk ? "" : ` (wanted ${expected.meal || "any"})`}  ${show(answers, "meal", mealTypes.map((m) => m.value).filter(Boolean))}`,
    );
    if (missing.length) lines.push(`  missing: ${missing.join(", ")}`);
    if (extra.length) lines.push(`  extra: ${extra.join(", ")}`);
    for (const group of tagGroups) {
      lines.push(`  ${group.name}: ${show(answers, group.name, group.tags.map((t) => t.value))}`);
    }
    console.log(lines.join("\n"));
  }

  console.log(`${passed}/${searchExamples.length} examples passed`);
}

