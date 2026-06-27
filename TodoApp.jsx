import { useState, useEffect } from "react";

// ── Header ────────────────────────────────────────────────
function Header({ total, done }) {
  const pct = total === 0 ? 0 : Math.round((done / total) * 100);
  const r = 28;
  const circ = 2 * Math.PI * r;
  const offset = circ - (pct / 100) * circ;

  return (
    <header className="bg-slate-900 text-white px-6 py-5 flex items-center justify-between rounded-t-2xl">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">My Todo List</h1>
        <p className="text-slate-400 text-sm mt-0.5">
          {total - done} task{total - done !== 1 ? "s" : ""} remaining
        </p>
      </div>
      {/* Animated progress ring – signature element */}
      <div className="relative w-16 h-16 flex items-center justify-center">
        <svg width="64" height="64" className="-rotate-90">
          <circle cx="32" cy="32" r={r} stroke="#334155" strokeWidth="5" fill="none" />
          <circle
            cx="32" cy="32" r={r}
            stroke="#6366f1"
            strokeWidth="5"
            fill="none"
            strokeDasharray={circ}
            strokeDashoffset={offset}
            strokeLinecap="round"
            style={{ transition: "stroke-dashoffset 0.4s ease" }}
          />
        </svg>
        <span className="absolute text-sm font-bold text-white">{pct}%</span>
      </div>
    </header>
  );
}

// ── TodoItem ──────────────────────────────────────────────
function TodoItem({ todo, onToggle, onDelete, onEdit }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(todo.text);

  function saveEdit() {
    const trimmed = draft.trim();
    if (trimmed) onEdit(todo.id, trimmed);
    setEditing(false);
  }

  return (
    <li className="flex items-center gap-3 px-4 py-3 border-b border-slate-100 last:border-0 group">
      {/* Checkbox / done toggle */}
      <button
        onClick={() => onToggle(todo.id)}
        aria-label={todo.done ? "Mark incomplete" : "Mark complete"}
        className={`w-5 h-5 rounded-full border-2 flex-shrink-0 flex items-center justify-center transition-colors ${
          todo.done
            ? "bg-green-500 border-green-500"
            : "border-slate-300 hover:border-indigo-400"
        }`}
      >
        {todo.done && (
          <svg className="w-3 h-3 text-white" viewBox="0 0 12 12" fill="none">
            <path d="M2 6l3 3 5-5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        )}
      </button>

      {/* Text / inline edit */}
      {editing ? (
        <input
          className="flex-1 text-sm border border-indigo-300 rounded px-2 py-1 outline-none focus:ring-2 focus:ring-indigo-400"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter") saveEdit(); if (e.key === "Escape") setEditing(false); }}
          autoFocus
        />
      ) : (
        <span
          className={`flex-1 text-sm ${
            todo.done ? "line-through text-slate-400" : "text-slate-700"
          }`}
        >
          {todo.text}
        </span>
      )}

      {/* Actions */}
      <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
        {editing ? (
          <button
            onClick={saveEdit}
            className="text-xs px-2 py-1 rounded bg-indigo-100 text-indigo-700 hover:bg-indigo-200 font-medium"
          >
            Save
          </button>
        ) : (
          <button
            onClick={() => { setDraft(todo.text); setEditing(true); }}
            aria-label="Edit"
            className="text-xs px-2 py-1 rounded bg-slate-100 text-slate-600 hover:bg-slate-200"
          >
            Edit
          </button>
        )}
        <button
          onClick={() => onDelete(todo.id)}
          aria-label="Delete"
          className="text-xs px-2 py-1 rounded bg-rose-50 text-rose-500 hover:bg-rose-100"
        >
          Delete
        </button>
      </div>
    </li>
  );
}

// ── TodoList ──────────────────────────────────────────────
function TodoList({ todos, onToggle, onDelete, onEdit }) {
  if (todos.length === 0) {
    return (
      <div className="text-center py-12 text-slate-400 text-sm">
        <p className="text-3xl mb-2">🗒️</p>
        No tasks yet — add one above!
      </div>
    );
  }
  return (
    <ul>
      {todos.map((todo) => (
        <TodoItem
          key={todo.id}
          todo={todo}
          onToggle={onToggle}
          onDelete={onDelete}
          onEdit={onEdit}
        />
      ))}
    </ul>
  );
}

// ── App (root) ────────────────────────────────────────────
let nextId = 1;

export default function App() {
  const [todos, setTodos] = useState([
    { id: nextId++, text: "Build a React Todo app", done: true },
    { id: nextId++, text: "Style with Tailwind CSS", done: false },
    { id: nextId++, text: "Add hooks: useState & useEffect", done: false },
  ]);
  const [input, setInput] = useState("");

  const done = todos.filter((t) => t.done).length;
  const total = todos.length;

  // useEffect: update page title whenever the pending count changes
  useEffect(() => {
    const pending = total - done;
    document.title = pending > 0 ? `(${pending}) Todo List` : "Todo List ✓";
  }, [total, done]);

  function addTodo() {
    const text = input.trim();
    if (!text) return;
    setTodos((prev) => [...prev, { id: nextId++, text, done: false }]);
    setInput("");
  }

  function toggleTodo(id) {
    setTodos((prev) =>
      prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t))
    );
  }

  function deleteTodo(id) {
    setTodos((prev) => prev.filter((t) => t.id !== id));
  }

  function editTodo(id, text) {
    setTodos((prev) => prev.map((t) => (t.id === id ? { ...t, text } : t)));
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 to-slate-100 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-xl overflow-hidden">
        <Header total={total} done={done} />

        {/* Input row */}
        <div className="flex gap-2 px-4 py-4 border-b border-slate-100">
          <input
            className="flex-1 text-sm border border-slate-200 rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-indigo-400 focus:border-transparent"
            placeholder="Add a new task…"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && addTodo()}
          />
          <button
            onClick={addTodo}
            className="bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold px-4 py-2 rounded-lg transition-colors"
          >
            Add
          </button>
        </div>

        {/* List */}
        <TodoList
          todos={todos}
          onToggle={toggleTodo}
          onDelete={deleteTodo}
          onEdit={editTodo}
        />

        {/* Footer counter */}
        {todos.length > 0 && (
          <div className="px-4 py-3 bg-slate-50 text-xs text-slate-400 flex justify-between rounded-b-2xl">
            <span>{done} of {total} completed</span>
            {done > 0 && (
              <button
                onClick={() => setTodos((prev) => prev.filter((t) => !t.done))}
                className="text-rose-400 hover:text-rose-600"
              >
                Clear completed
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
