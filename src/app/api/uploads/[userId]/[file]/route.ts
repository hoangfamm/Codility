import { readFile } from "node:fs/promises";
import path from "node:path";
import { errorMessage, json } from "@/lib/http";
import { requireSession } from "@/lib/session";

export async function GET(
  _req: Request,
  ctx: { params: Promise<{ userId: string; file: string }> },
) {
  try {
    const session = await requireSession();
    const { userId, file } = await ctx.params;
    if (session.id !== userId) {
      return json({ error: "Forbidden" }, 403);
    }
    if (file.includes("..") || file.includes("/") || file.includes("\\")) {
      return json({ error: "Invalid path" }, 400);
    }

    const full = path.join(process.cwd(), "uploads", userId, file);
    const data = await readFile(full);
    const ext = file.split(".").pop()?.toLowerCase();
    const type =
      ext === "png"
        ? "image/png"
        : ext === "webp"
          ? "image/webp"
          : ext === "gif"
            ? "image/gif"
            : "image/jpeg";

    return new Response(data, {
      headers: {
        "Content-Type": type,
        "Cache-Control": "private, max-age=3600",
      },
    });
  } catch (error) {
    return errorMessage(error, "Không tìm thấy ảnh");
  }
}
