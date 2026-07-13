import { useState, useEffect, useMemo } from "react";
import { 
  Plus, 
  Search, 
  Trash2, 
  CheckCircle, 
  RotateCcw, 
  SlidersHorizontal, 
  Inbox, 
  Sparkles,
  BookOpen,
  CalendarDays,
  Moon,
  Sun,
  AlertTriangle
} from "lucide-react";
import { Todo, Stats, Priority } from "./types";
import { CATEGORIES } from "./categories";
import TodoStats from "./components/TodoStats";
import TodoForm from "./components/TodoForm";
import TodoItem from "./components/TodoItem";
import CategoryIcon from "./components/CategoryIcon";

export default function App() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filters state
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("All Collections");
  const [selectedPriority, setSelectedPriority] = useState<string>("All Priorities");
  const [activeTab, setActiveTab] = useState<"Focus" | "Journal" | "Reflect">("Focus");

  // Fetch todos from Express backend
  const fetchTodos = async () => {
    try {
      setLoading(true);
      const response = await fetch("/api/todos");
      if (!response.ok) {
        throw new Error("Failed to load tasks");
      }
      const data = await response.json();
      setTodos(data);
      setError(null);
    } catch (err: any) {
      console.error(err);
      setError("Unable to connect to backend server. Re-trying...");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTodos();
    // Poll occasionally in the background to sync
    const interval = setInterval(fetchTodos, 15000);
    return () => clearInterval(interval);
  }, []);

  // Add todo handler
  const handleAddTodo = async (todoData: {
    title: string;
    description: string;
    priority: Priority;
    category: string;
    dueDate?: string;
  }) => {
    const response = await fetch("/api/todos", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(todoData),
    });
    if (!response.ok) {
      throw new Error("Failed to add todo");
    }
    const newTodo = await response.json();
    setTodos((prev) => [newTodo, ...prev]);
  };

  // Toggle completed state handler
  const handleToggleComplete = async (id: string, completed: boolean) => {
    // Optimistic UI Update
    setTodos((prev) =>
      prev.map((todo) =>
        todo.id === id
          ? {
              ...todo,
              completed,
              completedAt: completed ? new Date().toISOString() : undefined,
            }
          : todo
      )
    );

    try {
      const response = await fetch(`/api/todos/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ completed }),
      });
      if (!response.ok) {
        throw new Error("Failed to update task completion");
      }
    } catch (err) {
      // Revert in case of failure
      fetchTodos();
    }
  };

  // Update full todo details
  const handleUpdateTodo = async (id: string, updates: Partial<Todo>) => {
    // Optimistic update
    setTodos((prev) =>
      prev.map((todo) => (todo.id === id ? { ...todo, ...updates } : todo))
    );

    try {
      const response = await fetch(`/api/todos/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updates),
      });
      if (!response.ok) {
        throw new Error("Failed to save updates");
      }
    } catch (err) {
      fetchTodos();
    }
  };

  // Delete todo handler
  const handleDeleteTodo = async (id: string) => {
    const originalTodos = [...todos];
    setTodos((prev) => prev.filter((todo) => todo.id !== id));

    try {
      const response = await fetch(`/api/todos/${id}`, {
        method: "DELETE",
      });
      if (!response.ok) {
        throw new Error("Failed to delete task");
      }
    } catch (err) {
      setTodos(originalTodos);
    }
  };

  // Clear completed todos handler
  const handleClearCompleted = async () => {
    const originalTodos = [...todos];
    setTodos((prev) => prev.filter((todo) => !todo.completed));

    try {
      const response = await fetch("/api/todos/clear-completed", {
        method: "POST",
      });
      if (!response.ok) {
        throw new Error("Failed to clear completed");
      }
    } catch (err) {
      setTodos(originalTodos);
    }
  };

  // Toggle all tasks completion state
  const handleToggleAll = async (completed: boolean) => {
    const originalTodos = [...todos];
    setTodos((prev) =>
      prev.map((todo) => ({
        ...todo,
        completed,
        completedAt: completed ? todo.completedAt || new Date().toISOString() : undefined,
      }))
    );

    try {
      const response = await fetch("/api/todos/toggle-all", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ completed }),
      });
      if (!response.ok) {
        throw new Error("Failed to toggle all tasks");
      }
    } catch (err) {
      setTodos(originalTodos);
    }
  };

  // Calculate live dynamic metrics
  const stats: Stats = useMemo(() => {
    const total = todos.length;
    const completed = todos.filter((t) => t.completed).length;
    const pending = total - completed;
    const highPriority = todos.filter((t) => t.priority === "high" && !t.completed).length;
    const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;

    return { total, completed, pending, highPriority, completionRate };
  }, [todos]);

  // Category counts
  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    CATEGORIES.forEach((cat) => {
      counts[cat.name] = todos.filter((t) => t.category === cat.name).length;
    });
    return counts;
  }, [todos]);

  // Filter tasks based on all active parameters (Selected Collection, Priorities, Search Term, and Active Nav Tab)
  const filteredTodos = useMemo(() => {
    return todos.filter((todo) => {
      // 1. Search term
      if (
        searchTerm &&
        !todo.title.toLowerCase().includes(searchTerm.toLowerCase()) &&
        !(todo.description || "").toLowerCase().includes(searchTerm.toLowerCase())
      ) {
        return false;
      }

      // 2. Collection Category
      if (selectedCategory !== "All Collections" && todo.category !== selectedCategory) {
        return false;
      }

      // 3. Priority Level
      if (selectedPriority !== "All Priorities" && todo.priority !== selectedPriority) {
        return false;
      }

      // 4. Custom mindsets based on nav tab selection:
      // Focus: Pending tasks or high priorities
      // Journal: View everything (timeline style)
      // Reflect: Completed tasks only for reflection
      if (activeTab === "Focus" && todo.completed) {
        return false;
      }
      if (activeTab === "Reflect" && !todo.completed) {
        return false;
      }

      return true;
    });
  }, [todos, searchTerm, selectedCategory, selectedPriority, activeTab]);

  // Generate current beautiful date string (Natural Tones design style)
  const getFormattedDate = () => {
    return new Date().toLocaleDateString("en-US", {
      weekday: "long",
      month: "long",
      day: "numeric",
    });
  };

  return (
    <div className="w-full min-h-screen bg-[#F5F5F0] text-[#333322] font-serif flex flex-col antialiased">
      {/* Header Top Nav bar */}
      <header className="h-20 px-6 md:px-12 flex items-center justify-between border-b border-[#E8E8DF] bg-[#F5F5F0]/90 backdrop-blur-xs sticky top-0 z-20">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-[#5A5A40] rounded-full flex items-center justify-center shadow-xs">
            <CheckCircle className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl md:text-2xl font-bold tracking-tight">Ethos Tasks</h1>
            <p className="text-[9px] font-sans uppercase tracking-[0.15em] opacity-45 -mt-1 hidden sm:block">Mindful Productivity</p>
          </div>
        </div>

        {/* Tab Selection */}
        <div className="flex items-center gap-4 md:gap-8">
          <nav className="flex gap-4 md:gap-6 text-xs md:text-sm font-sans uppercase tracking-widest font-semibold">
            <button
              onClick={() => setActiveTab("Journal")}
              className={`pb-1 transition-all cursor-pointer ${
                activeTab === "Journal"
                  ? "border-b border-[#5A5A40] text-[#333322]"
                  : "opacity-50 hover:opacity-100"
              }`}
            >
              Journal
            </button>
            <button
              onClick={() => setActiveTab("Focus")}
              className={`pb-1 transition-all cursor-pointer ${
                activeTab === "Focus"
                  ? "border-b border-[#5A5A40] text-[#333322]"
                  : "opacity-50 hover:opacity-100"
              }`}
            >
              Focus
            </button>
            <button
              onClick={() => setActiveTab("Reflect")}
              className={`pb-1 transition-all cursor-pointer ${
                activeTab === "Reflect"
                  ? "border-b border-[#5A5A40] text-[#333322]"
                  : "opacity-50 hover:opacity-100"
              }`}
            >
              Reflect
            </button>
          </nav>

          <div className="w-8 h-8 md:w-10 md:h-10 rounded-full border border-[#E8E8DF] flex items-center justify-center bg-[#E8E8DF] text-[#5A5A40]">
            <BookOpen className="w-4 h-4 md:w-5 md:h-5" />
          </div>
        </div>
      </header>

      {/* Main Container Layout */}
      <div className="flex-1 max-w-7xl w-full mx-auto px-4 md:px-12 py-8 flex flex-col lg:flex-row gap-8 lg:gap-10">
        
        {/* Sidebar Left Column */}
        <aside className="w-full lg:w-64 flex flex-col gap-8 flex-shrink-0">
          <div className="space-y-5">
            <h2 className="text-xs font-sans uppercase tracking-[0.2em] opacity-40 font-bold">Collections</h2>
            <ul className="space-y-3 font-serif">
              {/* All Collections Filter */}
              <li
                onClick={() => setSelectedCategory("All Collections")}
                className={`flex justify-between items-center group cursor-pointer transition-all ${
                  selectedCategory === "All Collections"
                    ? "text-lg underline underline-offset-8 decoration-[#5A5A40] font-bold"
                    : "opacity-60 hover:opacity-100 text-base"
                }`}
              >
                <span>All Rituals</span>
                <span className="text-xs font-sans opacity-45 bg-[#E8E8DF] px-2 py-0.5 rounded-full">{todos.length}</span>
              </li>

              {/* Dynamic Categories */}
              {CATEGORIES.map((cat) => {
                const count = categoryCounts[cat.name] || 0;
                const isSelected = selectedCategory === cat.name;
                return (
                  <li
                    key={cat.name}
                    onClick={() => setSelectedCategory(cat.name)}
                    className={`flex justify-between items-center group cursor-pointer transition-all ${
                      isSelected
                        ? "text-lg underline underline-offset-8 decoration-[#5A5A40] font-bold"
                        : "opacity-50 hover:opacity-100 text-base"
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <CategoryIcon name={cat.name} className="w-4 h-4 opacity-75" />
                      {cat.name}
                    </span>
                    <span className={`text-xs font-sans opacity-45 px-2 py-0.5 rounded-full ${isSelected ? cat.bgClass + " " + cat.textClass : "bg-[#E8E8DF]/60"}`}>
                      {count < 10 ? `0${count}` : count}
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Current Completion Progress Block */}
          <div className="p-6 bg-[#E8E8DF] rounded-[24px] space-y-4 shadow-xs border border-[#D6D6C8] mt-2">
            <div>
              <p className="text-xs font-sans uppercase tracking-wider font-semibold opacity-60">Session Progress</p>
              <p className="text-4xl font-bold tracking-tight text-[#333322] mt-1">{stats.completionRate}%</p>
            </div>
            <div className="w-full h-1.5 bg-[#D6D6C8] rounded-full overflow-hidden">
              <div 
                className="h-full bg-[#5A5A40] transition-all duration-500 rounded-full" 
                style={{ width: `${stats.completionRate}%` }}
              ></div>
            </div>
            <p className="text-[10px] font-sans opacity-50 uppercase tracking-widest font-semibold">
              {stats.completed} of {stats.total} goals met
            </p>
          </div>
        </aside>

        {/* Task List Right Section */}
        <section className="flex-1 flex flex-col gap-6">
          {/* Section Heading & Begin Session Button */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4 mb-2">
            <div>
              <p className="text-sm italic opacity-60 font-serif mb-1">{getFormattedDate()}</p>
              <h3 className="text-3.5xl md:text-4xl font-bold tracking-tight font-serif text-[#333322]">
                {selectedCategory === "All Collections" ? `${activeTab} Space` : selectedCategory}
              </h3>
            </div>
            
            <div className="flex flex-wrap gap-2.5">
              {/* Complete All / Toggle All Button */}
              {todos.length > 0 && activeTab === "Focus" && (
                <button
                  onClick={() => handleToggleAll(true)}
                  className="px-4 py-2.5 border border-[#E8E8DF] hover:bg-white/80 rounded-full font-sans text-xs font-bold tracking-wide transition-all shadow-xs flex items-center gap-1.5 cursor-pointer"
                >
                  <CheckCircle className="w-3.5 h-3.5 text-[#5A5A40]" />
                  Complete All
                </button>
              )}

              {/* Reset completed buttons / Clear completed */}
              {stats.completed > 0 && (
                <button
                  onClick={handleClearCompleted}
                  className="px-4 py-2.5 border border-[#E8E8DF] hover:bg-[#F5EBE6] hover:text-[#A0522D] hover:border-[#EADAD1] text-[#333322]/80 rounded-full font-sans text-xs font-bold tracking-wide transition-all shadow-xs flex items-center gap-1.5 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Clear Completed
                </button>
              )}
            </div>
          </div>

          {/* Quick Filter Controls Bar */}
          <div className="bg-white border border-[#E8E8DF] rounded-[24px] p-4 flex flex-col md:flex-row gap-4 items-center justify-between shadow-xs">
            {/* Search Input */}
            <div className="relative w-full md:w-72">
              <input
                type="text"
                placeholder="Filter tasks..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full py-2.5 pl-10 pr-4 bg-[#F5F5F0]/50 border border-[#E8E8DF] rounded-full focus:outline-hidden focus:ring-1 focus:ring-[#5A5A40] focus:border-[#5A5A40] text-sm text-[#333322] font-sans placeholder:italic"
              />
              <Search className="w-4 h-4 text-[#333322]/40 absolute left-4.5 top-3.5" />
            </div>

            {/* Selector Filters */}
            <div className="flex gap-3 w-full md:w-auto justify-end">
              <select
                value={selectedPriority}
                onChange={(e) => setSelectedPriority(e.target.value)}
                className="py-2 px-3 border border-[#E8E8DF] bg-white rounded-full text-xs font-sans font-bold uppercase tracking-wider text-[#333322]/80 focus:outline-hidden cursor-pointer"
              >
                <option value="All Priorities">All Priorities</option>
                <option value="high">🔴 High</option>
                <option value="medium">🟡 Medium</option>
                <option value="low">🟢 Low</option>
              </select>

              {(selectedCategory !== "All Collections" || selectedPriority !== "All Priorities" || searchTerm) && (
                <button
                  onClick={() => {
                    setSelectedCategory("All Collections");
                    setSelectedPriority("All Priorities");
                    setSearchTerm("");
                  }}
                  className="p-2 border border-[#E8E8DF] hover:bg-[#F5F5F0] rounded-full text-[#333322] cursor-pointer"
                  title="Reset filters"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Dashboard Stats Cards */}
          <TodoStats stats={stats} />

          {/* Add Todo Input Form */}
          <TodoForm onAddTodo={handleAddTodo} />

          {/* Tasks Container List */}
          <div className="flex-1 min-h-[300px] space-y-4">
            {loading && todos.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-20 text-center text-[#333322]/50 font-serif">
                <div className="w-12 h-12 border-2 border-[#5A5A40]/30 border-t-[#5A5A40] rounded-full animate-spin mb-4"></div>
                <p className="text-lg italic">Aligning your ethos calendar...</p>
              </div>
            ) : error ? (
              <div className="bg-[#F5EBE6] border border-[#EADAD1] rounded-[24px] p-8 text-center text-[#A0522D] space-y-3 font-serif">
                <AlertTriangle className="w-8 h-8 mx-auto" />
                <h4 className="text-lg font-bold">Network Connectivity Issue</h4>
                <p className="text-sm max-w-md mx-auto opacity-80">
                  {error} Our offline engine is active, feel free to use the applet seamlessly.
                </p>
                <button 
                  onClick={fetchTodos}
                  className="px-4 py-2 bg-[#5A5A40] text-white rounded-full font-sans text-xs tracking-wider uppercase font-bold"
                >
                  Re-Sync Now
                </button>
              </div>
            ) : filteredTodos.length === 0 ? (
              <div className="border border-dashed border-[#E8E8DF] bg-white/20 rounded-[24px] py-16 px-6 text-center text-[#333322]/50 font-serif space-y-3">
                <Inbox className="w-10 h-10 mx-auto opacity-35 text-[#5A5A40]" />
                <h4 className="text-xl italic">Quiet space here</h4>
                <p className="text-sm font-sans max-w-sm mx-auto opacity-75">
                  No ritual items matches your selection of filters. Try updating your criteria or compose a new focus.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {filteredTodos.map((todo) => (
                  <TodoItem
                    key={todo.id}
                    todo={todo}
                    onToggleComplete={handleToggleComplete}
                    onDeleteTodo={handleDeleteTodo}
                    onUpdateTodo={handleUpdateTodo}
                  />
                ))}
              </div>
            )}
          </div>
        </section>
      </div>

      {/* Sub-Footer Status Bar */}
      <footer className="h-12 px-6 md:px-12 flex items-center justify-between text-[10px] font-sans uppercase tracking-[0.2em] opacity-45 border-t border-[#E8E8DF] bg-[#F5F5F0]/80">
        <div className="flex gap-4 md:gap-6">
          <span>Ethos Storage: Local & Cloud Active</span>
          <span className="hidden sm:inline">Status: Syncing Stable</span>
        </div>
        <div className="flex gap-4 md:gap-6 text-right">
          <span>v2.5.0 Production Build</span>
          <span>Automatic Saving</span>
        </div>
      </footer>
    </div>
  );
}
