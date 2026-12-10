import { NextResponse } from "next/server";
import { ZodError } from "zod";

export function json<T>(data: T, init?: number | ResponseInit) {
  const responseInit =
    typeof init === "number" ? { status: init } : init || undefined;
  return NextResponse.json(data, responseInit);
}

export function errorMessage(error: unknown, fallback = "Có lỗi xảy ra") {
  if (error instanceof Response) return error;
  if (error instanceof ZodError) {
    return json(
      { error: error.issues[0]?.message || "Dữ liệu không hợp lệ" },
      400,
    );
  }
  if (error instanceof Error) {
    return json({ error: error.message || fallback }, 400);
  }
  return json({ error: fallback }, 500);
}
