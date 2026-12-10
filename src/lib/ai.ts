import OpenAI from "openai";
import { todayDateString } from "@/lib/dates";
import { emptyAnalysis } from "@/lib/json";
import type { AnalysisPayload } from "@/lib/types";

const SYSTEM = `Bạn là trợ lý nhật ký tiếng Việt. Phân tích nội dung nhật ký và trả về JSON thuần (không markdown) với schema:
{
  "foods": [{"name": string, "calories": number|null, "estimated": boolean, "note"?: string}],
  "gifts": [{"item": string, "from"?: string, "note"?: string}],
  "locations": string[],
  "moods": string[],
  "expenses": [{"item": string, "amount": number|null, "currency": "VND", "estimated": boolean, "note"?: string}],
  "health": [{"activity": string, "note"?: string}],
  "todos": [{"title": string, "dueDate": "YYYY-MM-DD"|null}],
  "insight": string
}
Quy tắc:
- Không tạo field "người liên quan" riêng; tên người chỉ nằm trong gift.from hoặc note nếu cần.
- Nếu calo/tiền không được nêu rõ, hãy ước lượng hợp lý và estimated=true.
- Việc ngày mai/sắp tới đưa vào todos với dueDate phù hợp (timezone Asia/Saigon).
- insight: 1-2 câu ngắn, ấm áp, tiếng Việt.
- Chỉ trả JSON.`;

function heuristicParse(content: string, dayDate: string): AnalysisPayload {
  const base = emptyAnalysis();
  const text = content.trim();
  if (!text) return base;

  const foods: AnalysisPayload["foods"] = [];
  const foodMatch = text.match(
    /(?:uống|ăn)\s+(?:một\s+)?(?:ly|cái|phần|tô|đĩa)?\s*([^.!?\n]{3,80}?)(?=\s+(?:được|do|tặng|,|\.|$))|(matcha|cà phê|cafe|trà sữa|phở|bún|miến[^.!?\n]{0,40}|cơm[^.!?\n]{0,30})/gi,
  );
  const seenFood = new Set<string>();
  foodMatch?.forEach((m) => {
    const name = m.replace(/\s+/g, " ").trim();
    const key = name.toLowerCase();
    if (seenFood.has(key) || key === "bánh") return;
    seenFood.add(key);
    const calo = text.match(
      new RegExp(
        `${name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}[^\\d]{0,40}(\\d+)\\s*(calo|kcal|cal)`,
        "i",
      ),
    ) || name.match(/(\d+)\s*(calo|kcal|cal)/i);
    foods.push({
      name,
      calories: calo ? Number(calo[1]) : 250,
      estimated: !calo,
    });
  });

  const gifts: AnalysisPayload["gifts"] = [];
  const giftFromPerson =
    /([A-ZÀ-Ỵ][\wÀ-ỹ]*(?:\s+(?:và|&|,)\s+[A-ZÀ-Ỵ][\wÀ-ỹ]*)*)\s+tặng\s+(?:tôi|mình)\s+([^.!?\n]+)/gi;
  let g: RegExpExecArray | null;
  while ((g = giftFromPerson.exec(text))) {
    gifts.push({ item: g[2].trim(), from: g[1].trim() });
  }
  const giftPassive =
    /(?:được|do)\s+([A-ZÀ-Ỵ][\wÀ-ỹ]*(?:\s+(?:và|&|,)\s+[A-ZÀ-Ỵ][\wÀ-ỹ]*)*)\s+tặng/gi;
  while ((g = giftPassive.exec(text))) {
    const around = text.slice(Math.max(0, g.index - 80), g.index + g[0].length);
    const item =
      around.match(
        /(?:uống|ăn|nhận)\s+(?:một\s+)?(?:ly|cái|phần)?\s*([^,.!?\n]+?)\s+(?:được|do)/i,
      )?.[1] || "Quà được tặng";
    gifts.push({ item: item.trim(), from: g[1].trim() });
  }

  const health: AnalysisPayload["health"] = [];
  if (/gym|tập\s*gym|chạy bộ|yoga|đi bộ/i.test(text)) {
    health.push({ activity: "Vận động / gym", note: "Phát hiện trong nhật ký" });
  }

  const todos: AnalysisPayload["todos"] = [];
  if (/ngày mai|mai cần|cần làm/i.test(text)) {
    const tomorrow = new Date(`${dayDate}T12:00:00`);
    tomorrow.setDate(tomorrow.getDate() + 1);
    const due = tomorrow.toISOString().slice(0, 10);
    const planLine =
      text
        .split(/[.!?\n]/)
        .map((s) => s.trim())
        .find((s) => /ngày mai|mai cần|cần làm/i.test(s)) || "";
    const cleaned = planLine
      .replace(/^.*?(?:ngày mai|mai)\s*(?:tôi\s*)?(?:cần\s*)?(?:làm\s*)?/i, "")
      .replace(/^(?:một số việc như là|như là|là)\s*/i, "")
      .trim();
    const chunks = cleaned
      .split(/\s*(?:,| và |&)\s*/i)
      .map((s) => s.replace(/\b(?:nữa|nhé|thôi)\b/gi, "").trim())
      .filter((s) => s.length > 2);
    chunks.slice(0, 6).forEach((title) => todos.push({ title, dueDate: due }));
    if (!chunks.length) {
      todos.push({ title: "Việc đã ghi trong nhật ký", dueDate: due });
    }
  }

  const moods: string[] = [];
  if (/vui|hạnh phúc|thích/i.test(text)) moods.push("vui");
  if (/mệt|buồn|stress/i.test(text)) moods.push("mệt");
  if (!moods.length && text.length > 20) moods.push("bình yên");

  const expenses: AnalysisPayload["expenses"] = [];
  const money = text.match(/(\d[\d.,]*)\s*(k|nghìn|đ|vnd|đồng)/i);
  if (money) {
    let amount = Number(money[1].replace(/[.,]/g, ""));
    if (/k|nghìn/i.test(money[2])) amount *= 1000;
    expenses.push({
      item: "Chi tiêu ghi trong nhật ký",
      amount,
      currency: "VND",
      estimated: false,
    });
  }

  return {
    foods,
    gifts,
    locations: [],
    moods,
    expenses,
    health,
    todos,
    insight:
      foods.length || gifts.length || todos.length
        ? "Một ngày có dấu vết nhỏ đáng nhớ — giữ nhịp viết sẽ giúp bạn thấy rõ hơn những điều tử tế quanh mình."
        : "Cảm ơn bạn đã viết. Cứ để dòng chữ chảy tự nhiên, hệ thống sẽ gom ý dần.",
  };
}

function normalize(payload: Partial<AnalysisPayload>): AnalysisPayload {
  const base = emptyAnalysis();
  return {
    foods: Array.isArray(payload.foods) ? payload.foods : base.foods,
    gifts: Array.isArray(payload.gifts) ? payload.gifts : base.gifts,
    locations: Array.isArray(payload.locations)
      ? payload.locations
      : base.locations,
    moods: Array.isArray(payload.moods) ? payload.moods : base.moods,
    expenses: Array.isArray(payload.expenses) ? payload.expenses : base.expenses,
    health: Array.isArray(payload.health) ? payload.health : base.health,
    todos: Array.isArray(payload.todos) ? payload.todos : base.todos,
    insight: typeof payload.insight === "string" ? payload.insight : "",
  };
}

export async function analyzeJournalEntry(params: {
  content: string;
  dayDate: string;
  aiEnabled: boolean;
}): Promise<{ analysis: AnalysisPayload; model: string }> {
  const dayDate = params.dayDate || todayDateString();
  if (!params.aiEnabled || !params.content.trim()) {
    return {
      analysis: heuristicParse(params.content, dayDate),
      model: "heuristic",
    };
  }

  const apiKey = process.env.OPENAI_API_KEY?.trim();
  if (!apiKey) {
    return {
      analysis: heuristicParse(params.content, dayDate),
      model: "heuristic-no-key",
    };
  }

  const client = new OpenAI({ apiKey });
  const model = process.env.OPENAI_MODEL?.trim() || "gpt-4o-mini";

  try {
    const completion = await client.chat.completions.create({
      model,
      temperature: 0.2,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: SYSTEM },
        {
          role: "user",
          content: `Ngày nhật ký: ${dayDate}\nNội dung:\n${params.content}`,
        },
      ],
    });
    const raw = completion.choices[0]?.message?.content || "{}";
    const parsed = JSON.parse(raw) as Partial<AnalysisPayload>;
    return { analysis: normalize(parsed), model };
  } catch (error) {
    console.error("[ai] fallback heuristic", error);
    return {
      analysis: heuristicParse(params.content, dayDate),
      model: "heuristic-fallback",
    };
  }
}
