import { v4 as uuid } from "uuid";
import { journalTitleForDate, toDateString } from "@/lib/dates";
import { sql, sqlOne } from "@/lib/db";
import { asArray } from "@/lib/json";
import type {
  AnalysisPayload,
  EntryAnalysisRow,
  EntryImageRow,
  JournalDayRow,
  JournalEntryRow,
  TodoRow,
} from "@/lib/types";

export async function getOrCreateDay(userId: string, dayDate: string) {
  const existing = await sqlOne<JournalDayRow>(
    `select * from journal_days where user_id = $1 and day_date = $2`,
    [userId, dayDate],
  );
  if (existing) return existing;

  const id = uuid();
  const title = journalTitleForDate(dayDate);
  await sql(
    `insert into journal_days (id, user_id, day_date, title)
     values ($1, $2, $3, $4)`,
    [id, userId, dayDate, title],
  );
  return (await sqlOne<JournalDayRow>(
    `select * from journal_days where id = $1`,
    [id],
  ))!;
}

export async function listEntriesForDay(dayId: string) {
  return sql<JournalEntryRow>(
    `select * from journal_entries
     where day_id = $1
     order by sort_order asc, created_at asc`,
    [dayId],
  );
}

export async function getEntryForUser(entryId: string, userId: string) {
  return sqlOne<JournalEntryRow>(
    `select * from journal_entries where id = $1 and user_id = $2`,
    [entryId, userId],
  );
}

export async function getAnalysis(entryId: string) {
  const row = await sqlOne<EntryAnalysisRow>(
    `select * from entry_analyses where entry_id = $1`,
    [entryId],
  );
  if (!row) return null;
  return {
    ...row,
    foods: asArray(row.foods),
    gifts: asArray(row.gifts),
    locations: asArray(row.locations),
    moods: asArray(row.moods),
    expenses: asArray(row.expenses),
    health: asArray(row.health),
    raw_model: row.raw_model,
  };
}

export async function listImages(entryId: string) {
  return sql<EntryImageRow>(
    `select * from entry_images where entry_id = $1 order by created_at asc`,
    [entryId],
  );
}

export async function upsertAnalysis(
  entryId: string,
  userId: string,
  analysis: AnalysisPayload,
  model: string,
) {
  const existing = await sqlOne<{ id: string }>(
    `select id from entry_analyses where entry_id = $1`,
    [entryId],
  );
  const payload = [
    JSON.stringify(analysis.foods),
    JSON.stringify(analysis.gifts),
    JSON.stringify(analysis.locations),
    JSON.stringify(analysis.moods),
    JSON.stringify(analysis.expenses),
    JSON.stringify(analysis.health),
    analysis.insight,
    model,
  ];

  if (existing) {
    await sql(
      `update entry_analyses set
        foods = $1::jsonb, gifts = $2::jsonb, locations = $3::jsonb,
        moods = $4::jsonb, expenses = $5::jsonb, health = $6::jsonb,
        insight = $7, raw_model = $8, updated_at = NOW()
       where entry_id = $9`,
      [...payload, entryId],
    );
  } else {
    await sql(
      `insert into entry_analyses
        (id, entry_id, user_id, foods, gifts, locations, moods, expenses, health, insight, raw_model)
       values ($1,$2,$3,$4::jsonb,$5::jsonb,$6::jsonb,$7::jsonb,$8::jsonb,$9::jsonb,$10,$11)`,
      [uuid(), entryId, userId, ...payload],
    );
  }
}

export async function syncTodosFromAnalysis(
  userId: string,
  entryId: string,
  todos: AnalysisPayload["todos"],
) {
  // Replace incomplete todos previously created from this entry.
  await sql(
    `delete from todos where user_id = $1 and entry_id = $2 and completed = false`,
    [userId, entryId],
  );
  for (const todo of todos) {
    if (!todo.title?.trim()) continue;
    await sql(
      `insert into todos (id, user_id, entry_id, title, due_date)
       values ($1,$2,$3,$4,$5)`,
      [uuid(), userId, entryId, todo.title.trim(), todo.dueDate],
    );
  }
}

export async function serializeDayBundle(day: JournalDayRow) {
  const entries = await listEntriesForDay(day.id);
  const detailed = [];
  for (const entry of entries) {
    detailed.push({
      ...entry,
      analysis: await getAnalysis(entry.id),
      images: await listImages(entry.id),
    });
  }
  return {
    day: { ...day, day_date: toDateString(day.day_date) },
    entries: detailed,
  };
}

export async function listTodos(userId: string) {
  return sql<TodoRow>(
    `select * from todos where user_id = $1
     order by completed asc, due_date asc nulls last, created_at desc`,
    [userId],
  );
}
