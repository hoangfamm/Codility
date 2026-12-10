import OpenAI from "openai";
import { todayDateString } from "@/lib/dates";
import { emptyAnalysis } from "@/lib/json";
import type { AnalysisPayload } from "@/lib/types";

const SYSTEM = `Bạn là trợ lý nhật ký tiếng Việt, tinh tế và cụ thể — không máy móc.

Trả về JSON thuần (không markdown) theo schema:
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

Quy tắc bắt buộc:
- Tách từng món ăn/đồ uống riêng; name ngắn gọn (vd: "Americano đào 0 đường", "bún ức gà").
- Nếu người viết ghi rõ số calo (vd "200 calo"), dùng đúng số đó và estimated=false.
- Chỉ ước lượng khi không có số; ước lượng hợp lý theo món (không mặc định cùng một số cho mọi món).
- Không bịa chi tiêu nếu không nhắc tiền/giá. Không tạo expense amount=0.
- Không tạo field "người liên quan" riêng; tên người chỉ trong gift.from hoặc note.
- Todos: tách việc rõ ràng, dueDate theo Asia/Saigon khi nói "ngày mai"/hạn cụ thể.
- moods: chỉ khi văn bản gợi cảm xúc thật; tránh mặc định "bình yên" nếu không có cơ sở.
- insight: 1 câu ngắn, nói đúng chi tiết trong bài (món, quà, việc), ấm áp, không generic.
- Chỉ trả JSON.`;

const FOOD_CAL_HINTS: Array<{ re: RegExp; cal: number }> = [
  { re: /americano|cà\s*phê|cafe|espresso/i, cal: 15 },
  { re: /matcha/i, cal: 120 },
  { re: /trà\s*sữa|milk\s*tea/i, cal: 280 },
  { re: /bún|miến|phở|hủ\s*tiếu/i, cal: 350 },
  { re: /ức\s*gà|chicken\s*breast/i, cal: 220 },
  { re: /cơm/i, cal: 400 },
  { re: /bánh\s*giò|bánh\s*mì|bánh\s*dày/i, cal: 280 },
  { re: /salad|rau/i, cal: 150 },
  { re: /trứng/i, cal: 90 },
  { re: /sữa\s*chua|yogurt/i, cal: 120 },
];

function estimateCalories(name: string): number {
  for (const hint of FOOD_CAL_HINTS) {
    if (hint.re.test(name)) return hint.cal;
  }
  return 180;
}

function extractNearbyCalories(text: string, index: number): number | null {
  const window = text.slice(Math.max(0, index - 30), index + 90);
  const m = window.match(/(\d{2,4})\s*(?:calo|kcal|cal)\b/i);
  return m ? Number(m[1]) : null;
}

function heuristicParse(content: string, dayDate: string): AnalysisPayload {
  const base = emptyAnalysis();
  const text = content.trim();
  if (!text) return base;

  const foods: AnalysisPayload["foods"] = [];
  const seenFood = new Set<string>();

  const explicitFoods =
    text.matchAll(
      /(?:uống|ăn|ăn\s*trưa|ăn\s*sáng|ăn\s*tối)\s+(?:khoảng\s+)?(?:một\s+)?(?:ly|cái|tô|phần|đĩa)?\s*([^,.!?\n]{3,70})/gi,
    );

  for (const match of explicitFoods) {
    let raw = (match[1] || "").replace(/\s+/g, " ").trim();
    raw = raw
      .replace(/\s+(?:và|với)\s+(?:uống|ăn).*$/i, "")
      .replace(/\s+tầm\s+\d+\s*calo.*$/i, "")
      .replace(/\s+khoảng\s+\d+\s*calo.*$/i, "")
      .replace(/\s+\d+\s*calo.*$/i, "")
      .replace(/\s+0\s*đường.*$/i, (s) => s)
      .trim();
    if (raw.length < 2) continue;
    const key = raw.toLowerCase();
    if (seenFood.has(key)) continue;
    seenFood.add(key);

    const stated = extractNearbyCalories(text, match.index ?? 0);
    const calories = stated ?? estimateCalories(raw);
    foods.push({
      name: raw,
      calories,
      estimated: stated == null,
      note: stated == null ? "Ước lượng theo loại món" : undefined,
    });
  }

  // Lone drink keywords if missed
  for (const drink of text.matchAll(/\b(americano[^,.!?\n]{0,40}|matcha[^,.!?\n]{0,30}|cà\s*phê[^,.!?\n]{0,30})\b/gi)) {
    const name = drink[1].replace(/\s+/g, " ").trim();
    const key = name.toLowerCase();
    if (seenFood.has(key)) continue;
    seenFood.add(key);
    const stated = extractNearbyCalories(text, drink.index ?? 0);
    foods.push({
      name,
      calories: stated ?? estimateCalories(name),
      estimated: stated == null,
    });
  }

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
  if (/gym|tập\s*gym|chạy bộ|yoga|đi bộ|workout/i.test(text)) {
    const act = text.match(/(tập\s*gym|chạy bộ|yoga|đi bộ|workout)/i)?.[1];
    health.push({
      activity: act || "Vận động",
      note: /ngày mai|mai/i.test(text) ? "Kế hoạch" : "Đã nhắc trong nhật ký",
    });
  }

  const todos: AnalysisPayload["todos"] = [];
  if (/ngày mai|mai cần|cần làm|chiều mai|sáng mai/i.test(text)) {
    const tomorrow = new Date(`${dayDate}T12:00:00`);
    tomorrow.setDate(tomorrow.getDate() + 1);
    const due = tomorrow.toISOString().slice(0, 10);
    const planLine =
      text
        .split(/[.!?\n]/)
        .map((s) => s.trim())
        .find((s) => /ngày mai|mai cần|cần làm|chiều mai|sáng mai/i.test(s)) ||
      "";
    const cleaned = planLine
      .replace(
        /^.*?(?:ngày mai|chiều mai|sáng mai|mai)\s*(?:tôi\s*)?(?:cần\s*)?(?:làm\s*)?/i,
        "",
      )
      .replace(/^(?:một số việc như là|như là|là|đi)\s*/i, "")
      .trim();
    const chunks = cleaned
      .split(/\s*(?:,| và |&)\s*/i)
      .map((s) => s.replace(/\b(?:nữa|nhé|thôi)\b/gi, "").trim())
      .filter((s) => s.length > 2);
    chunks.slice(0, 6).forEach((title) => todos.push({ title, dueDate: due }));
  }

  const moods: string[] = [];
  if (/vui|hạnh phúc|thích|phấn khích/i.test(text)) moods.push("vui");
  if (/mệt|buồn|stress|áp lực/i.test(text)) moods.push("mệt");
  if (/biết ơn|cảm ơn|ấm áp|dễ chịu/i.test(text)) moods.push("ấm áp");

  const expenses: AnalysisPayload["expenses"] = [];
  const money = text.match(/(\d[\d.,]*)\s*(k|nghìn|đ|vnd|đồng)/i);
  if (money) {
    let amount = Number(money[1].replace(/[.,]/g, ""));
    if (/k|nghìn/i.test(money[2])) amount *= 1000;
    if (amount > 0) {
      expenses.push({
        item: "Chi tiêu ghi trong nhật ký",
        amount,
        currency: "VND",
        estimated: false,
      });
    }
  }

  const bits: string[] = [];
  if (foods[0]) bits.push(foods[0].name);
  if (gifts[0]) bits.push(`quà ${gifts[0].item}`);
  if (todos[0]) bits.push(`việc "${todos[0].title}"`);
  const insight = bits.length
    ? `Hôm nay nổi lên ${bits.slice(0, 2).join(" và ")} — giữ nhịp viết giúp bạn nhìn rõ ngày của mình hơn.`
    : "Cảm ơn bạn đã viết. Cứ để dòng chữ tự nhiên, hệ thống sẽ gom ý dần.";

  return {
    foods,
    gifts,
    locations: [],
    moods,
    expenses,
    health,
    todos,
    insight,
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
    expenses: Array.isArray(payload.expenses)
      ? payload.expenses.filter((e) => e && (e.amount == null || e.amount > 0))
      : base.expenses,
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
      temperature: 0.4,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: SYSTEM },
        {
          role: "user",
          content: `Ngày nhật ký: ${dayDate} (Asia/Saigon)\nNội dung:\n${params.content}`,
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
