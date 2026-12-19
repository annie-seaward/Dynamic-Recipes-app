// Example searches and what they should pick. `meal` lists every acceptable
// meal (ANY = no meal picked). Every value in `tags` must be ticked; values in
// `alsoOk` may be ticked or not. Any other ticked tag counts as a mistake.

export const ANY = "";

export interface SearchExample {
  query: string;
  meal: string | string[];
  tags: string[];
  alsoOk?: string[];
}

export const searchExamples: SearchExample[] = [
  {
    query: "something warm for a weeknight dinner",
    meal: "dinner",
    tags: ["weeknight", "comfort"],
  },
  {
    query: "a fresh breakfast option",
    meal: "breakfast",
    tags: ["fresh"],
  },
  {
    query: "ideas for vegetarian lunches",
    meal: "lunch",
    tags: ["vegetarian"],
    alsoOk: ["fresh"],
  },
  {
    query: "one-pot dinner options to feed the whole family including the kids",
    meal: "dinner",
    tags: ["one-pot", "kid-friendly"],
  },
  {
    query: "a weekday dinner option for a fussy, gluten-free eatter",
    meal: "dinner",
    tags: ["weeknight", "gluten-free", "kid-friendly"],
  },
  {
    query: "a quick midweek pasta dish ready in under 30 minutes",
    meal: [ANY, "dinner"],
    tags: ["quick-cook", "weeknight"],
  },
  {
    query: "something light and summery for an outdoor lunch",
    meal: "lunch",
    tags: ["fresh"],
    alsoOk: ["healthy"],
  },
  {
    query: "a comforting Sunday roast alternative for two",
    meal: [ANY, "dinner", "lunch"],
    tags: ["comfort"],
    alsoOk: ["one-pot"],
  },
  {
    query: "high-protein breakfast ideas for after a morning workout",
    meal: "breakfast",
    tags: ["healthy"],
  },
  {
    query: "a dairy-free dessert to bring to a dinner party",
    meal: "dessert",
    tags: ["dairy-free", "crowd-pleaser"],
  },
  {
    query: "budget-friendly batch-cooking meals for the week ahead",
    meal: ANY,
    tags: ["make-ahead"],
    alsoOk: ["pantry-staples", "weeknight"],
  },
  {
    query: "a cosy soup for a cold, rainy evening",
    meal: [ANY, "dinner"],
    tags: ["comfort"],
    alsoOk: ["one-pot"],
  },
  {
    query: "packed lunch ideas for school that won't go soggy",
    meal: "lunch",
    tags: ["kid-friendly"],
    alsoOk: ["make-ahead", "fresh"],
  },
  {
    query: "an impressive starter for a special anniversary dinner",
    meal: "dinner",
    tags: [],
    alsoOk: ["crowd-pleaser"],
  },
  {
    query: "a vegan curry that even meat-eaters will enjoy",
    meal: [ANY, "dinner"],
    tags: ["vegan"],
    alsoOk: ["crowd-pleaser", "spicy", "vegetarian", "one-pot"],
  },
  {
    query: "a healthy snack for the kids after school",
    meal: "snack",
    tags: ["healthy", "kid-friendly"],
  },
  {
    query: "something hearty using leftover roast chicken",
    meal: [ANY, "dinner"],
    tags: ["comfort"],
  },
  {
    query: "a low-effort Friday night fakeaway",
    meal: [ANY, "dinner"],
    tags: ["weeknight"],
    alsoOk: ["quick-cook", "comfort", "spicy", "crowd-pleaser"],
  },
  {
    query: "a nut-free birthday cake for a children's party",
    meal: "dessert",
    tags: ["kid-friendly"],
    alsoOk: ["crowd-pleaser"],
  },
  {
    query: "a make-ahead brunch for a group of eight",
    meal: "breakfast",
    tags: ["make-ahead", "crowd-pleaser"],
  },
  {
    query: "a quick dinner using only store-cupboard ingredients",
    meal: "dinner",
    tags: ["quick-cook"],
    alsoOk: ["pantry-staples", "weeknight"],
  },
  {
    query: "a light, low-carb supper that's still filling",
    meal: "dinner",
    tags: ["low-carb"],
    alsoOk: ["fresh", "healthy"],
  },
  {
    query: "a slow-cooker meal to come home to after a long day",
    meal: [ANY, "dinner"],
    tags: ["one-pot"],
    alsoOk: ["weeknight", "make-ahead", "comfort"],
  },
  {
    query: "a festive side dish to go with Christmas dinner",
    meal: [ANY, "dinner", "snack"],
    tags: [],
    alsoOk: ["crowd-pleaser", "comfort", "one-pot"],
  },
  {
    query: "a simple dinner for a beginner cook living alone",
    meal: "dinner",
    tags: [],
    alsoOk: ["quick-cook", "weeknight"],
  },
  {
    query: "a picnic-friendly dish that travels well",
    meal: [ANY, "lunch", "snack"],
    tags: [],
    alsoOk: ["make-ahead", "fresh", "crowd-pleaser"],
  },
  {
    query: "a meat-free Monday meal that's packed with vegetables",
    meal: [ANY, "dinner"],
    tags: ["vegetarian"],
    alsoOk: ["healthy", "weeknight"],
  },
  {
    query: "a warming porridge alternative for chilly mornings",
    meal: "breakfast",
    tags: ["comfort"],
    alsoOk: ["one-pot"],
  },
  {
    query: "a crowd-pleasing barbecue side that isn't potato salad",
    meal: [ANY, "snack", "lunch", "dinner"],
    tags: ["crowd-pleaser"],
    alsoOk: ["fresh"],
  },
  {
    query: "a soft, easy-to-eat meal for someone recovering from dental work",
    meal: ANY,
    tags: [],
    alsoOk: ["comfort"],
  },
  {
    query: "a dinner for a toddler who refuses anything green",
    meal: "dinner",
    tags: ["kid-friendly"],
  },
  {
    query: "a gluten-free and dairy-free tea-time treat",
    meal: [ANY, "snack", "dessert"],
    tags: ["gluten-free", "dairy-free"],
  },
  {
    query: "a 15-minute lunch I can make between meetings",
    meal: "lunch",
    tags: ["quick-cook"],
    alsoOk: ["weeknight", "fresh"],
  },
  {
    query: "a seasonal autumn bake using squash or root vegetables",
    meal: [ANY, "dinner"],
    tags: [],
    alsoOk: ["comfort", "vegetarian", "healthy"],
  },
  {
    query: "a romantic dinner for two that doesn't leave a mountain of washing-up",
    meal: "dinner",
    tags: ["one-pot"],
  },
];
