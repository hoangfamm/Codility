"use client";

import { useEffect, useState } from "react";
import { AppHeader } from "@/components/AppHeader";

type Todo = {
  id: string;
  title: string;
  due_date: string | null;
  completed: boolean;
};

export default function ViecCanLamPage() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [title, setTitle] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    const res = await fetch("/api/todos");
    const data = await res.json();
    setTodos(data.todos || []);
    setLoading(false);
  }

  useEffect(() => {
    void load();
  }, []);

  async function addTodo(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/todos", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, dueDate: dueDate || null }),
    });
    const data = await res.json();
    setTodos(data.todos || []);
    setTitle("");
    setDueDate("");
  }

  async function toggle(todo: Todo) {
    const res = await fetch(`/api/todos/${todo.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ completed: !todo.completed }),
    });
    const data = await res.json();
    setTodos(data.todos || []);
  }

  async function remove(id: string) {
    const res = await fetch(`/api/todos/${id}`, { method: "DELETE" });
    const data = await res.json();
    setTodos(data.todos || []);
  }

  return (
    <div className="safe-bottom min-h-screen">
      <AppHeader title="Việc cần làm hôm nay" />
      <section className="sheet relative -mt-8 px-4 pb-8 pt-5">
        <p className="mb-4 text-sm text-[var(--ink-soft)]">
          Nhắc email lúc 9:00 sáng (Asia/Saigon) cho việc hôm nay và quá hạn.
        </p>

        <form onSubmit={addTodo} className="mb-5 space-y-2">
          <input
            className="input-field"
            placeholder="Việc mới…"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />
          <div className="grid grid-cols-[1fr_auto] gap-2">
            <input
              type="date"
              className="date-input input-field min-w-0"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
            />
            <button className="btn btn-primary px-5" type="submit">
              Thêm
            </button>
          </div>
        </form>

        {loading ? (
          <p className="text-[var(--ink-soft)]">Đang tải…</p>
        ) : (
          <ul className="space-y-3">
            {todos.map((todo, i) => (
              <li
                key={todo.id}
                className={`rounded-[22px] px-4 py-3 ${
                  [
                    "bg-[var(--pastel-blue)]",
                    "bg-[var(--pastel-green)]",
                    "bg-[var(--pastel-orange)]",
                    "bg-[var(--pastel-pink)]",
                  ][i % 4]
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <label className="flex flex-1 cursor-pointer items-start gap-3">
                    <input
                      type="checkbox"
                      className="mt-1 h-4 w-4"
                      checked={todo.completed}
                      onChange={() => void toggle(todo)}
                    />
                    <span>
                      <span
                        className={`block font-semibold ${todo.completed ? "line-through opacity-50" : ""}`}
                      >
                        {todo.title}
                      </span>
                      <span className="text-xs text-black/45">
                        {todo.due_date
                          ? `Hạn: ${String(todo.due_date).slice(0, 10)}`
                          : "Không hạn"}
                      </span>
                    </span>
                  </label>
                  <button
                    type="button"
                    className="text-xs font-semibold text-[var(--danger)]"
                    onClick={() => void remove(todo.id)}
                  >
                    Xóa
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
