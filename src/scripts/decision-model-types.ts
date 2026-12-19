declare global {
  interface Window {
    DecisionModel?: any;
  }
}

export interface FilterSelection {
  meal: string;
  tags: string[];
}
