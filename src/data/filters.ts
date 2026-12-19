// Filter definitions shared by the sidebar (renders them) and the search
// (asks the on-device model which ones fit). Descriptions help the model.

export interface FilterOption {
  value: string;
  label: string;
  description: string;
}

export interface TagGroup {
  name: string;
  legend: string;
  /** Hard needs (like diet): the search ticks these more readily and without a cap. */
  strict?: boolean;
  tags: FilterOption[];
}

// Radio group. An empty value means any meal.
export const mealTypes: FilterOption[] = [
  { value: '', label: 'All', description: 'No particular meal or time of day' },
  { value: 'breakfast', label: 'Breakfast', description: 'Morning food, brunch' },
  { value: 'lunch', label: 'Lunch', description: 'Midday meal, light bite, packed lunch' },
  { value: 'dinner', label: 'Dinner', description: 'Evening meal, main course, supper' },
  { value: 'snack', label: 'Snack', description: 'Nibbles, sides, something small between meals' },
  { value: 'dessert', label: 'Dessert', description: 'Sweet treat, pudding, cake, baking' },
];

// Checkbox groups. A recipe must have every ticked tag to show.
export const tagGroups: TagGroup[] = [
  {
    name: 'diet',
    legend: 'Dietary requirements',
    strict: true,
    tags: [
      { value: 'vegetarian', label: 'Vegetarian', description: 'No meat or fish; veggie' },
      { value: 'vegan', label: 'Vegan', description: 'Plant-based, no animal products at all' },
      { value: 'gluten-free', label: 'Gluten free', description: 'No wheat, barley or rye; coeliac safe' },
      { value: 'dairy-free', label: 'Dairy free', description: 'No milk, cheese, butter or cream; lactose free' },
      { value: 'low-carb', label: 'Low carb', description: 'Little bread, pasta, rice or potato; keto' },
    ],
  },
  {
    name: 'effort',
    legend: 'Time and effort',
    tags: [
      { value: 'quick-cook', label: 'Quick cook', description: 'Fast, ready in about 20 minutes, in a hurry' },
      { value: 'weeknight', label: 'Weeknight', description: 'Easy, low effort after work on a busy day; a Monday to Friday evening, school night' },
      { value: 'one-pot', label: 'One pot', description: 'Cooked in a single pan or tray, little washing up' },
      { value: 'make-ahead', label: 'Make ahead', description: 'Batch cook, meal prep, freezes or keeps well' },
      { value: 'pantry-staples', label: 'Pantry staples', description: 'Cupboard ingredients, tins, nothing fresh to buy' },
    ],
  },
  {
    name: 'mood',
    legend: 'Occasion and mood',
    tags: [
      { value: 'comfort', label: 'Comfort', description: 'Warm, hearty, cosy food for a cold night' },
      { value: 'fresh', label: 'Fresh', description: 'Light, zingy, summery, salads' },
      { value: 'healthy', label: 'Healthy', description: 'Nutritious, natural, good for you' },
      { value: 'spicy', label: 'Spicy', description: 'Hot, chilli, fiery' },
      { value: 'crowd-pleaser', label: 'Crowd pleaser', description: 'For guests, parties or feeding a group' },
      { value: 'kid-friendly', label: 'Kid friendly', description: 'For children, kids, the family, fussy eaters' },
    ],
  },
];
