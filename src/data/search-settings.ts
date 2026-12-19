// Scores come from the model's pick-from-a-list answers, so each question's
// scores add up to 1. Lift is how many times its default score an option got
// (see decide-filters.ts). An option is ticked when it reaches both
// minimumScore and minimumLift, or when the model is near certain about it.

interface PickSettings {
  minimumScore: number;
  minimumLift: number;
}

interface TagGroupSettings extends PickSettings {
  maximumTicked: number;
}

export const liftSettings = {
  // Default scores below this count as this, so a tiny default can't turn
  // a tiny score into a big lift.
  smallestDefault: 0.01,
  // Options the model already leans towards (like comfort) can't reach
  // minimumLift, so a near-certain score only needs to beat its default a bit.
  certainScore: 0.9,
  certainMinimumLift: 1.2,
};

export const mealSettings: PickSettings = {
  minimumScore: 0.1,
  minimumLift: 2,
};

export const tagGroupSettings: Record<string, TagGroupSettings> = {
  diet: { minimumScore: 0.1, minimumLift: 2, maximumTicked: 3 },
  effort: { minimumScore: 0.02, minimumLift: 2, maximumTicked: 2 },
  mood: { minimumScore: 0.05, minimumLift: 2, maximumTicked: 2 },
};
