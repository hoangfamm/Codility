import { endOfMonth, endOfWeek, endOfYear, format, startOfMonth, startOfWeek, startOfYear, subMonths, subWeeks, subYears } from "date-fns";
import { z } from "zod";
import { nowInSaigon } from "@/lib/dates";
import { sql } from "@/lib/db";
import { asArray } from "@/lib/json";
import { errorMessage, json } from "@/lib/http";
import { requireSession } from "@/lib/session";
import type { EntryAnalysisRow } from "@/lib/types";

const schema = z.object({
  range: z.enum(["week", "month", "year"]).default("week"),
});

function rangeBounds(range: "week" | "month" | "year") {
  const now = nowInSaigon();
  if (range === "week") {
    const start = startOfWeek(now, { weekStartsOn: 1 });
    const end = endOfWeek(now, { weekStartsOn: 1 });
    const prevStart = startOfWeek(subWeeks(now, 1), { weekStartsOn: 1 });
    const prevEnd = endOfWeek(subWeeks(now, 1), { weekStartsOn: 1 });
    return { start, end, prevStart, prevEnd, label: "Tuần này", prevLabel: "Tuần trước" };
  }
  if (range === "month") {
    const start = startOfMonth(now);
    const end = endOfMonth(now);
    const prev = subMonths(now, 1);
    return {
      start,
      end,
      prevStart: startOfMonth(prev),
      prevEnd: endOfMonth(prev),
      label: "Tháng này",
      prevLabel: "Tháng trước",
    };
  }
  const start = startOfYear(now);
  const end = endOfYear(now);
  const prev = subYears(now, 1);
  return {
    start,
    end,
    prevStart: startOfYear(prev),
    prevEnd: endOfYear(prev),
    label: "Năm nay",
    prevLabel: "Năm trước",
  };
}

async function collectStats(userId: string, from: Date, to: Date) {
  const fromStr = format(from, "yyyy-MM-dd");
  const toStr = format(to, "yyyy-MM-dd");

  const entries = await sql<{ id: string; day_date: string }>(
    `select e.id, d.day_date::text as day_date
     from journal_entries e
     join journal_days d on d.id = e.day_id
     where e.user_id = $1 and e.status = 'published'
       and d.day_date >= $2::date and d.day_date <= $3::date`,
    [userId, fromStr, toStr],
  );

  const analyses = await sql<EntryAnalysisRow>(
    `select a.* from entry_analyses a
     join journal_entries e on e.id = a.entry_id
     join journal_days d on d.id = e.day_id
     where a.user_id = $1 and e.status = 'published'
       and d.day_date >= $2::date and d.day_date <= $3::date`,
    [userId, fromStr, toStr],
  );

  const todos = await sql<{ completed: boolean; total: number }>(
    `select completed, count(*)::int as total from todos
     where user_id = $1 and due_date >= $2::date and due_date <= $3::date
     group by completed`,
    [userId, fromStr, toStr],
  );

  let calories = 0;
  let spend = 0;
  const foods: string[] = [];
  const moods: Record<string, number> = {};
  const health: string[] = [];
  let giftCount = 0;
  const insights: string[] = [];

  for (const a of analyses) {
    for (const f of asArray<{ name: string; calories: number | null }>(a.foods)) {
      foods.push(f.name);
      calories += Number(f.calories || 0);
    }
    for (const e of asArray<{ amount: number | null }>(a.expenses)) {
      spend += Number(e.amount || 0);
    }
    giftCount += asArray(a.gifts).length;
    for (const m of asArray<string>(a.moods)) {
      moods[m] = (moods[m] || 0) + 1;
    }
    for (const h of asArray<{ activity: string }>(a.health)) {
      health.push(h.activity);
    }
    if (a.insight) insights.push(a.insight);
  }

  const foodFreq: Record<string, number> = {};
  foods.forEach((f) => {
    const key = f.toLowerCase();
    foodFreq[key] = (foodFreq[key] || 0) + 1;
  });
  const topFoods = Object.entries(foodFreq)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([name, count]) => ({ name, count }));

  const topMoods = Object.entries(moods)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([name, count]) => ({ name, count }));

  const completed = todos.find((t) => t.completed)?.total || 0;
  const open = todos.find((t) => !t.completed)?.total || 0;

  return {
    entryCount: entries.length,
    dayCount: new Set(entries.map((e) => String(e.day_date).slice(0, 10))).size,
    calories,
    spend,
    giftCount,
    topFoods,
    topMoods,
    healthCount: health.length,
    todosCompleted: completed,
    todosOpen: open,
    sampleInsight: insights[0] || null,
  };
}

export async function GET(req: Request) {
  try {
    const session = await requireSession();
    const url = new URL(req.url);
    const { range } = schema.parse({
      range: url.searchParams.get("range") || "week",
    });
    const bounds = rangeBounds(range);
    const current = await collectStats(session.id, bounds.start, bounds.end);
    const previous = await collectStats(
      session.id,
      bounds.prevStart,
      bounds.prevEnd,
    );

    const deltas = {
      entryCount: current.entryCount - previous.entryCount,
      calories: current.calories - previous.calories,
      spend: current.spend - previous.spend,
      giftCount: current.giftCount - previous.giftCount,
      healthCount: current.healthCount - previous.healthCount,
      todosCompleted: current.todosCompleted - previous.todosCompleted,
    };

    const highlights: string[] = [];
    if (current.entryCount === 0) {
      highlights.push("Chưa có bài đăng trong kỳ này — một dòng ngắn cũng đủ bắt đầu.");
    } else {
      highlights.push(
        `${bounds.label} bạn đã viết ${current.entryCount} lần trên ${current.dayCount} ngày.`,
      );
      if (current.topFoods[0]) {
        highlights.push(
          `Món/thức uống xuất hiện nhiều: ${current.topFoods[0].name}.`,
        );
      }
      if (current.giftCount) {
        highlights.push(`Có ${current.giftCount} món quà được ghi nhận.`);
      }
      if (current.healthCount) {
        highlights.push(`Sức khỏe/gym được nhắc ${current.healthCount} lần.`);
      }
      if (deltas.entryCount > 0) {
        highlights.push(
          `Viết nhiều hơn ${bounds.prevLabel.toLowerCase()} ${deltas.entryCount} lần.`,
        );
      } else if (deltas.entryCount < 0) {
        highlights.push(
          `Ít hơn ${bounds.prevLabel.toLowerCase()} ${Math.abs(deltas.entryCount)} lần — không sao, nhịp nào cũng được.`,
        );
      }
    }

    return json({
      range,
      label: bounds.label,
      prevLabel: bounds.prevLabel,
      from: format(bounds.start, "yyyy-MM-dd"),
      to: format(bounds.end, "yyyy-MM-dd"),
      current,
      previous,
      deltas,
      highlights,
    });
  } catch (error) {
    return errorMessage(error);
  }
}
