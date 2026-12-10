"use client";

import { useEffect, useState } from "react";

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
    <div className="space-y-5">
      <header className="animate-rise">
        <h1 className="font-display text-4xl text-ink">Việc cần làm</h1>
        <p className="mt-2 text-[var(--ink-soft)]">
          Nhắc email lúc 9:00 sáng (Asia/Saigon) cho việc hôm nay và quá hạn.
        </p>
      </header>

      <form
        onSubmit={addTodo}
        className="glass-panel animate-rise grid gap-3 rounded-3xl p-4 sm:grid-cols-[1fr_auto_auto]"
      >
        <input
          className="input-field"
          placeholder="Việc mới…"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
        />
        <input
          type="date"
          className="input-field"
          value={dueDate}
          onChange={(e) => setDueDate(e.target.value)}
        />
        <button className="btn btn-primary" type="submit">
          Thêm
        </button>
      </form>

      {loading ? (
        <p className="text-[var(--ink-soft)]">Đang tải…</p>
      ) : (
        <ul className="space-y-2">
          {todos.map((todo) => (
            <li
              key={todo.id}
              className="glass-panel flex items-start justify-between gap-3 rounded-2xl px-4 py-3"
            >
              <label className="flex flex-1 cursor-pointer items-start gap-3">
                <input
                  type="checkbox"
                  className="mt-1"
                  checked={todo.completed}
                  onChange={() => void toggle(todo)}
                />
                <span>
                  <span
                    className={`block ${todo.completed ? "line-through opacity-55" : ""}`}
                  >
                    {todo.title}
                  </span>
                  <span className="text-xs text-[var(--ink-soft)]">
                    {todo.due_date
                      ? `Hạn: ${String(todo.due_date).slice(0, 10)}`
                      : "Không hạn"}
                  </span>
                </span>
              </label>
              <button
                type="button"
                className="text-xs text-[var(--danger)]"
                onClick={() => void remove(todo.id)}
              >
                Xóa
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
