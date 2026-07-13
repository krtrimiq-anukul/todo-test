import React, { useState } from "react";
import { Plus, Calendar, AlertTriangle, ChevronDown, ChevronUp } from "lucide-react";
import { CATEGORIES } from "../categories";
import CategoryIcon from "./CategoryIcon";
import { Priority } from "../types";

interface TodoFormProps {
  onAddTodo: (todoData: {
    title: string;
    description: string;
    priority: Priority;
    category: string;
    dueDate?: string;
  }) => Promise<void>;
}

export default function TodoForm({ onAddTodo }: TodoFormProps) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState<Priority>("medium");
  const [category, setCategory] = useState("Personal");
  const [dueDate, setDueDate] = useState("");
  const [showOptions, setShowOptions] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError("Task title is required");
      return;
    }

    try {
      setIsSubmitting(true);
      setError("");
      await onAddTodo({
        title: title.trim(),
        description: description.trim(),
        priority,
        category,
        dueDate: dueDate || undefined,
      });

      // Reset state
      setTitle("");
      setDescription("");
      setPriority("medium");
      setCategory("Personal");
      setDueDate("");
      setShowOptions(false);
    } catch (err) {
      setError("Failed to create task. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form 
      id="todo-form" 
      onSubmit={handleSubmit} 
      className="bg-white border border-[#E8E8DF] rounded-[24px] p-6 shadow-xs mb-8 transition-all duration-300 hover:border-[#D6D6C8]"
    >
      <div className="flex gap-3">
        <div className="relative flex-1">
          <input
            id="todo-input-title"
            type="text"
            placeholder="Capture a thought or task..."
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              if (error) setError("");
            }}
            disabled={isSubmitting}
            className="w-full px-5 py-4 bg-[#F5F5F0]/60 border border-[#E8E8DF] rounded-[32px] focus:outline-hidden focus:ring-1 focus:ring-[#5A5A40] focus:border-[#5A5A40] text-[#333322] placeholder:italic placeholder:text-[#333322]/40 transition-all font-serif text-lg"
          />
          {error && (
            <p className="text-[#A0522D] text-xs mt-2 ml-3 font-sans font-semibold flex items-center gap-1.5" id="form-error">
              <AlertTriangle className="w-3.5 h-3.5" />
              {error}
            </p>
          )}
        </div>

        <button
          id="btn-toggle-options"
          type="button"
          onClick={() => setShowOptions(!showOptions)}
          className="px-4 py-4 border border-[#E8E8DF] rounded-full hover:bg-[#F5F5F0] text-[#5A5A40] transition-colors cursor-pointer"
          title="More options"
        >
          {showOptions ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
        </button>

        <button
          id="btn-submit-todo"
          type="submit"
          disabled={isSubmitting || !title.trim()}
          className="px-6 py-4 bg-[#5A5A40] hover:bg-[#4E4E37] disabled:bg-[#D6D6C8] disabled:text-[#333322]/40 text-white rounded-full font-sans text-sm tracking-wide shadow-md shadow-[#5a5a4022] transition-all flex items-center gap-2 cursor-pointer disabled:cursor-not-allowed font-medium"
        >
          <Plus className="w-4 h-4 stroke-[2.5]" />
          <span className="hidden sm:inline">Add Task</span>
        </button>
      </div>

      {/* Advanced Options Drawer */}
      {showOptions && (
        <div className="mt-6 pt-6 border-t border-[#E8E8DF] grid grid-cols-1 md:grid-cols-2 gap-6" id="form-advanced-options">
          {/* Left Column: Description */}
          <div className="space-y-2">
            <label className="text-xs font-sans font-semibold text-[#333322]/60 uppercase tracking-widest">
              Description / Notes
            </label>
            <textarea
              placeholder="Add details about this task..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              disabled={isSubmitting}
              rows={5}
              className="w-full px-4 py-3 bg-[#F5F5F0]/60 border border-[#E8E8DF] rounded-[16px] focus:outline-hidden focus:ring-1 focus:ring-[#5A5A40] focus:border-[#5A5A40] text-[#333322] placeholder:italic placeholder:text-[#333322]/40 transition-all text-sm font-sans resize-none"
            />
          </div>

          {/* Right Column: Priority, Category, Due Date */}
          <div className="space-y-5">
            {/* Category Select */}
            <div className="space-y-2">
              <label className="text-xs font-sans font-semibold text-[#333322]/60 uppercase tracking-widest">
                Category Group
              </label>
              <div className="grid grid-cols-3 gap-2">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat.name}
                    type="button"
                    onClick={() => setCategory(cat.name)}
                    className={`flex items-center justify-center gap-1.5 py-2.5 px-3 border rounded-[16px] text-xs font-sans font-semibold transition-all cursor-pointer ${
                      category === cat.name
                        ? `${cat.bgClass} ${cat.textClass} ${cat.borderClass} ring-1 ring-[#5A5A40]`
                        : "border-[#E8E8DF] hover:bg-[#F5F5F0] text-[#333322]/70"
                    }`}
                  >
                    <CategoryIcon name={cat.name} className="w-3.5 h-3.5" />
                    <span>{cat.name}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Priority Select */}
            <div className="space-y-2">
              <label className="text-xs font-sans font-semibold text-[#333322]/60 uppercase tracking-widest">
                Priority Level
              </label>
              <div className="grid grid-cols-3 gap-2">
                {(["low", "medium", "high"] as Priority[]).map((p) => {
                  const activeClasses = {
                    low: "bg-[#EDF4ED] text-[#406B40] border-[#D6E6D6] ring-1 ring-[#406B40]",
                    medium: "bg-[#FDF6E2] text-[#B58900] border-[#F5E6C4] ring-1 ring-[#B58900]",
                    high: "bg-[#F5EBE6] text-[#A0522D] border-[#EADAD1] ring-1 ring-[#A0522D]",
                  };
                  return (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setPriority(p)}
                      className={`py-2.5 px-3 border rounded-[16px] text-xs font-sans font-semibold uppercase tracking-widest transition-all cursor-pointer text-center ${
                        priority === p
                          ? activeClasses[p]
                          : "border-[#E8E8DF] hover:bg-[#F5F5F0] text-[#333322]/70"
                      }`}
                    >
                      {p}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Due Date Select */}
            <div className="space-y-2">
              <label className="text-xs font-sans font-semibold text-[#333322]/60 uppercase tracking-widest flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-[#5A5A40]" />
                Target Due Date
              </label>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                disabled={isSubmitting}
                className="w-full px-4 py-2.5 bg-[#F5F5F0]/60 border border-[#E8E8DF] rounded-[16px] focus:outline-hidden focus:ring-1 focus:ring-[#5A5A40] focus:border-[#5A5A40] text-[#333322] font-sans text-sm transition-all"
              />
            </div>
          </div>
        </div>
      )}
    </form>
  );
}
