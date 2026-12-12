export const initialHabits = {
  Breathe: true,
  Read: true,
  "Drink water": true,
  Walk: false,
  Journal: false,
  "In bed by 11": false,
};
export type Habits = typeof initialHabits;
export function isHabit(name: string | undefined): name is keyof Habits {
  return name !== undefined && Object.hasOwn(initialHabits, name);
}
export const tabs = ["Today", "Streaks", "Focus", "Insights"];
