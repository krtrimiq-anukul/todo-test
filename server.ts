import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";

const PORT = 3000;
const DATA_DIR = path.join(process.cwd(), "data");
const DATA_FILE = path.join(DATA_DIR, "todos.json");

// Ensure data directory and file exist
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}
if (!fs.existsSync(DATA_FILE)) {
  fs.writeFileSync(DATA_FILE, JSON.stringify([], null, 2), "utf8");
}

interface Todo {
  id: string;
  title: string;
  description?: string;
  completed: boolean;
  priority: "low" | "medium" | "high";
  category: string;
  dueDate?: string;
  createdAt: string;
  completedAt?: string;
}

// Read todos helper
function readTodos(): Todo[] {
  try {
    const data = fs.readFileSync(DATA_FILE, "utf8");
    return JSON.parse(data);
  } catch (err) {
    console.error("Error reading todos file:", err);
    return [];
  }
}

// Write todos helper
function writeTodos(todos: Todo[]): void {
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify(todos, null, 2), "utf8");
  } catch (err) {
    console.error("Error writing todos file:", err);
  }
}

async function startServer() {
  const app = express();

  // Middleware
  app.use(express.json());

  // API Routes
  // 1. Get all todos
  app.get("/api/todos", (req, res) => {
    try {
      const todos = readTodos();
      res.json(todos);
    } catch (error) {
      res.status(500).json({ error: "Failed to read todos" });
    }
  });

  // 2. Add a new todo
  app.post("/api/todos", (req, res) => {
    try {
      const { title, description, priority, category, dueDate } = req.body;
      
      if (!title || typeof title !== "string" || !title.trim()) {
        res.status(400).json({ error: "Title is required" });
        return;
      }

      const todos = readTodos();
      const newTodo: Todo = {
        id: Date.now().toString(36) + Math.random().toString(36).substr(2, 5),
        title: title.trim(),
        description: typeof description === "string" ? description.trim() : "",
        completed: false,
        priority: ["low", "medium", "high"].includes(priority) ? priority : "medium",
        category: typeof category === "string" && category.trim() ? category.trim() : "Personal",
        dueDate: dueDate || undefined,
        createdAt: new Date().toISOString(),
      };

      todos.unshift(newTodo); // Add to the top
      writeTodos(todos);
      res.status(201).json(newTodo);
    } catch (error) {
      res.status(500).json({ error: "Failed to create todo" });
    }
  });

  // 3. Update an existing todo (toggle completion, update text, priority, etc.)
  app.put("/api/todos/:id", (req, res) => {
    try {
      const { id } = req.params;
      const updates = req.body;
      const todos = readTodos();
      const index = todos.findIndex((t) => t.id === id);

      if (index === -1) {
        res.status(404).json({ error: "Todo not found" });
        return;
      }

      const existing = todos[index];
      
      // If completed state is being changed, record completion timestamp
      let completedAt = existing.completedAt;
      if (updates.completed !== undefined && updates.completed !== existing.completed) {
        completedAt = updates.completed ? new Date().toISOString() : undefined;
      }

      const updatedTodo: Todo = {
        ...existing,
        ...updates,
        completedAt,
      };

      todos[index] = updatedTodo;
      writeTodos(todos);
      res.json(updatedTodo);
    } catch (error) {
      res.status(500).json({ error: "Failed to update todo" });
    }
  });

  // 4. Delete a todo
  app.delete("/api/todos/:id", (req, res) => {
    try {
      const { id } = req.params;
      const todos = readTodos();
      const filtered = todos.filter((t) => t.id !== id);

      if (todos.length === filtered.length) {
        res.status(404).json({ error: "Todo not found" });
        return;
      }

      writeTodos(filtered);
      res.json({ success: true, id });
    } catch (error) {
      res.status(500).json({ error: "Failed to delete todo" });
    }
  });

  // 5. Clear completed todos
  app.post("/api/todos/clear-completed", (req, res) => {
    try {
      const todos = readTodos();
      const activeTodos = todos.filter((t) => !t.completed);
      writeTodos(activeTodos);
      res.json({ success: true, count: todos.length - activeTodos.length });
    } catch (error) {
      res.status(500).json({ error: "Failed to clear completed todos" });
    }
  });

  // 6. Toggle all todos (complete/incomplete)
  app.post("/api/todos/toggle-all", (req, res) => {
    try {
      const { completed } = req.body;
      const todos = readTodos();
      const updated = todos.map((t) => ({
        ...t,
        completed,
        completedAt: completed ? (t.completedAt || new Date().toISOString()) : undefined,
      }));
      writeTodos(updated);
      res.json({ success: true, count: updated.length });
    } catch (error) {
      res.status(500).json({ error: "Failed to toggle all todos" });
    }
  });

  // Vite Integration & Static Serving
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
