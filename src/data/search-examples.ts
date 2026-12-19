import type { FilterSelection } from "../scripts/decision-model-types";

export interface SearchExample {
  query: string;
  expected: FilterSelection;
}

export const searchExamples: SearchExample[] = [
  {
    query: "something warm for a weeknight dinner",
    expected: { meal: "dinner", tags: ["weeknight", "comfort"] },
  },
  {
    query: "a fresh breakfast option",
    expected: { meal: "breakfast", tags: ["fresh"] },
  },
  {
    query: "ideas for vegetarian lunches",
    expected: { meal: "lunch", tags: ["vegetarian", "fresh"] },
  },
  {
    query: "one-pot dinner options to feed the whole family including the kids",
    expected: { meal: "dinner", tags: ["one-pot", "kid-friendly"] },
  },
  {
    query: "a weekday dinner option for a fussy, gluten-free eatter",
    expected: { meal: "dinner", tags: ["weeknight", "gluten-free", "kid-friendly"] },
  },
];
