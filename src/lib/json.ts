export function asArray<T>(value: T[] | string | null | undefined): T[] {
  if (value == null) return [];
  if (Array.isArray(value)) return value;
  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function emptyAnalysis() {
  return {
    foods: [] as never[],
    gifts: [] as never[],
    locations: [] as string[],
    moods: [] as string[],
    expenses: [] as never[],
    health: [] as never[],
    todos: [] as { title: string; dueDate: string | null }[],
    insight: "",
  };
}
