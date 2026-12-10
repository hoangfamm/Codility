export type FoodItem = {
  name: string;
  calories: number | null;
  estimated: boolean;
  note?: string;
};

export type GiftItem = {
  item: string;
  from?: string;
  note?: string;
};

export type ExpenseItem = {
  item: string;
  amount: number | null;
  currency: string;
  estimated: boolean;
  note?: string;
};

export type HealthItem = {
  activity: string;
  note?: string;
};

export type AnalysisPayload = {
  foods: FoodItem[];
  gifts: GiftItem[];
  locations: string[];
  moods: string[];
  expenses: ExpenseItem[];
  health: HealthItem[];
  todos: { title: string; dueDate: string | null }[];
  insight: string;
};

export type UserRow = {
  id: string;
  email: string;
  password_hash: string;
  email_verified: boolean;
  ai_enabled: boolean;
  display_name: string | null;
  created_at: string;
  updated_at: string;
};

export type JournalDayRow = {
  id: string;
  user_id: string;
  day_date: string;
  title: string;
  created_at: string;
  updated_at: string;
};

export type JournalEntryRow = {
  id: string;
  day_id: string;
  user_id: string;
  content: string;
  status: "draft" | "published";
  sort_order: number;
  published_at: string | null;
  created_at: string;
  updated_at: string;
};

export type EntryAnalysisRow = {
  id: string;
  entry_id: string;
  user_id: string;
  foods: FoodItem[] | string;
  gifts: GiftItem[] | string;
  locations: string[] | string;
  moods: string[] | string;
  expenses: ExpenseItem[] | string;
  health: HealthItem[] | string;
  insight: string;
  raw_model: string | null;
  created_at: string;
  updated_at: string;
};

export type TodoRow = {
  id: string;
  user_id: string;
  entry_id: string | null;
  title: string;
  due_date: string | null;
  completed: boolean;
  completed_at: string | null;
  created_at: string;
  updated_at: string;
};

export type EntryImageRow = {
  id: string;
  entry_id: string;
  user_id: string;
  file_name: string;
  mime_type: string;
  size_bytes: number;
  storage_path: string;
  created_at: string;
};
