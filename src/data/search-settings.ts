interface TagGroupSettings {
  minimumScore: number;
  mustBeatGroupAverageBy: number;
  maximumTicked: number;
}

export const mealSettings = {
  mustBeatSecondPlaceBy: 0.05,
};

export const tagGroupSettings: Record<string, TagGroupSettings> = {
  diet: { minimumScore: 0.5, mustBeatGroupAverageBy: 0.05, maximumTicked: 5 },
  effort: { minimumScore: 0.7, mustBeatGroupAverageBy: 0.05, maximumTicked: 3 },
  mood: { minimumScore: 0.7, mustBeatGroupAverageBy: 0.05, maximumTicked: 3 },
};
