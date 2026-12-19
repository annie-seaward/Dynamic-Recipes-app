export interface FilterOption {
  value: string;
  label: string;
  description: string;
  words?: string[];
}

export interface TagGroup {
  name: string;
  legend: string;
  pickBy: 'words' | 'model';
  tags: FilterOption[];
}

export const mealTypes: FilterOption[] = [
  { value: '', label: 'All', description: 'No particular meal or time of day' },
  { value: 'breakfast', label: 'Breakfast', description: 'Morning food, brunch' },
  { value: 'lunch', label: 'Lunch', description: 'Midday meal, light bite, packed lunch' },
  { value: 'dinner', label: 'Dinner', description: 'Evening meal, main course, supper' },
  { value: 'snack', label: 'Snack', description: 'Nibbles, sides, something small between meals' },
  { value: 'dessert', label: 'Dessert', description: 'Sweet treat, pudding, cake, baking' },
];

export const tagGroups: TagGroup[] = [
  {
    name: 'diet',
    legend: 'Dietary requirements',
    pickBy: 'words',
    tags: [
      { value: 'vegetarian', label: 'Vegetarian', description: 'No meat or fish; veggie', words: ['vegetarian', 'veggie', 'meat-free', 'meatless', 'no meat'] },
      { value: 'vegan', label: 'Vegan', description: 'Plant-based, no animal products at all', words: ['vegan', 'plant-based'] },
      { value: 'gluten-free', label: 'Gluten free', description: 'No wheat, barley or rye; coeliac safe', words: ['gluten-free', 'no gluten', 'coeliac', 'celiac', 'wheat-free'] },
      { value: 'dairy-free', label: 'Dairy free', description: 'No milk, cheese, butter or cream; lactose free', words: ['dairy-free', 'no dairy', 'lactose-free', 'lactose intolerant', 'milk-free'] },
      { value: 'low-carb', label: 'Low carb', description: 'Little bread, pasta, rice or potato; keto', words: ['low-carb', 'keto', 'no carbs', 'carb-free'] },
    ],
  },
  {
    name: 'effort',
    legend: 'Time and effort',
    pickBy: 'model',
    tags: [
      { value: 'quick-cook', label: 'Quick cook', description: 'Something quick and fast, ready in about 20 minutes, in a hurry' },
      { value: 'weeknight', label: 'Weeknight', description: 'Easy, low effort after work on a busy day; a weekday or Monday to Friday evening, school night' },
      { value: 'one-pot', label: 'One pot', description: 'One-pot or one-pan, cooked in a single pan or tray, little washing up' },
      { value: 'make-ahead', label: 'Make ahead', description: 'Batch cook, meal prep, freezes or keeps well' },
      { value: 'pantry-staples', label: 'Pantry staples', description: 'Cupboard ingredients, tins, nothing fresh to buy' },
    ],
  },
  {
    name: 'mood',
    legend: 'Occasion and mood',
    pickBy: 'model',
    tags: [
      { value: 'comfort', label: 'Comfort', description: 'Warm, hearty, cosy food for a cold night' },
      { value: 'fresh', label: 'Fresh', description: 'Light, zingy, zesty, summery, fruit, salads' },
      { value: 'healthy', label: 'Healthy', description: 'Nutritious, natural, good for you' },
      { value: 'spicy', label: 'Spicy', description: 'Hot, chilli, fiery' },
      { value: 'crowd-pleaser', label: 'Crowd pleaser', description: 'For guests, parties, entertaining or a big crowd' },
      { value: 'kid-friendly', label: 'Kid friendly', description: 'For children, kids, the whole family, fussy eaters' },
    ],
  },
];
