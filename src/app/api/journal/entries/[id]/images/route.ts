import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { v4 as uuid } from "uuid";
import { sql } from "@/lib/db";
import { errorMessage, json } from "@/lib/http";
import { getEntryForUser, listImages, serializeDayBundle } from "@/lib/journal";
import { requireSession } from "@/lib/session";
import { sqlOne } from "@/lib/db";
import type { JournalDayRow } from "@/lib/types";

const MAX_IMAGES = 20;
const MAX_BYTES = 10 * 1024 * 1024;

export async function POST(
  req: Request,
  ctx: { params: Promise<{ id: string }> },
) {
  try {
    const session = await requireSession();
    const { id } = await ctx.params;
    const entry = await getEntryForUser(id, session.id);
    if (!entry) return json({ error: "Không tìm thấy bài viết" }, 404);

    const existing = await listImages(id);
    if (existing.length >= MAX_IMAGES) {
      return json({ error: `Tối đa ${MAX_IMAGES} ảnh mỗi lần viết` }, 400);
    }

    const form = await req.formData();
    const file = form.get("file");
    if (!(file instanceof File)) {
      return json({ error: "Thiếu file ảnh" }, 400);
    }
    if (!file.type.startsWith("image/")) {
      return json({ error: "Chỉ chấp nhận ảnh" }, 400);
    }
    if (file.size > MAX_BYTES) {
      return json({ error: "Mỗi ảnh tối đa 10MB" }, 400);
    }

    const ext = file.name.split(".").pop()?.toLowerCase() || "jpg";
    const fileName = `${uuid()}.${ext}`;
    const dir = path.join(process.cwd(), "uploads", session.id);
    await mkdir(dir, { recursive: true });
    const storagePath = path.join(dir, fileName);
    const buffer = Buffer.from(await file.arrayBuffer());
    await writeFile(storagePath, buffer);

    const publicPath = `/api/uploads/${session.id}/${fileName}`;
    await sql(
      `insert into entry_images
        (id, entry_id, user_id, file_name, mime_type, size_bytes, storage_path)
       values ($1,$2,$3,$4,$5,$6,$7)`,
      [
        uuid(),
        id,
        session.id,
        file.name,
        file.type,
        file.size,
        publicPath,
      ],
    );

    const day = await sqlOne<JournalDayRow>(
      `select * from journal_days where id = $1`,
      [entry.day_id],
    );
    return json({
      ok: true,
      bundle: day ? await serializeDayBundle(day) : null,
    });
  } catch (error) {
    return errorMessage(error);
  }
}
