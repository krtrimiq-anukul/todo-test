import React, { useState } from "react";
import { 
  Check, 
  Trash2, 
  Edit3, 
  Calendar, 
  AlertTriangle, 
  X, 
  Save, 
  Clock, 
  CheckSquare 
} from "lucide-react";
import { Todo, Priority } from "../types";
import { CATEGORIES } from "../categories";
import CategoryIcon from "./CategoryIcon";
import { motion } from "motion/react";

interface TodoItemProps {
  key?: string;
  todo: Todo;
  onToggleComplete: (id: string, completed: boolean) => Promise<void>;
  onDeleteTodo: (id: string) => Promise<void>;
  onUpdateTodo: (id: string, updates: Partial<Todo>) => Promise<void>;
}

export default function TodoItem({ todo, onToggleComplete, onDeleteTodo, onUpdateTodo }: TodoItemProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(todo.title);
  const [editDescription, setEditDescription] = useState(todo.description || "");
  const [editPriority, setEditPriority] = useState<Priority>(todo.priority);
  const [editCategory, setEditCategory] = useState(todo.category);
  const [editDueDate, setEditDueDate] = useState(todo.dueDate || "");
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");

  const activeCategory = CATEGORIES.find((c) => c.name === todo.category) || CATEGORIES[0];

  // Helper to format due dates nicely
  const getDueStatus = () => {
    if (!todo.dueDate) return null;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const due = new Date(todo.dueDate);
    due.setHours(0, 0, 0, 0);
    
    const diffTime = due.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) {
      return { text: "Today", style: "text-[#B58900] bg-[#FDF6E2] border-[#F5E6C4]" };
    } else if (diffDays === 1) {
      return { text: "Tomorrow", style: "text-[#4F7385] bg-[#EBF2F5] border-[#D8E6ED]" };
    } else if (diffDays < 0) {
      return { text: `Overdue by ${Math.abs(diffDays)}d`, style: "text-[#A0522D] bg-[#F5EBE6] border-[#EADAD1] font-bold" };
    } else {
      return { text: `Due in ${diffDays}d`, style: "text-[#333322]/60 bg-[#E8E8DF]/50 border-[#E8E8DF]" };
    }
  };

  const dueStatus = getDueStatus();

  // Handle updates save
  const handleSave = async () => {
    if (!editTitle.trim()) {
      setError("Title is required");
      return;
    }

    try {
      setIsSaving(true);
      setError("");
      await onUpdateTodo(todo.id, {
        title: editTitle.trim(),
        description: editDescription.trim(),
        priority: editPriority,
        category: editCategory,
        dueDate: editDueDate || undefined,
      });
      setIsEditing(false);
    } catch (err) {
      setError("Failed to save changes");
    } finally {
      setIsSaving(false);
    }
  };

  // Render Edit Mode Form
  if (isEditing) {
    return (
      <div 
        id={`todo-item-edit-${todo.id}`}
        className="bg-[#F5F5F0] border-2 border-[#5A5A40] rounded-[24px] p-6 shadow-inner space-y-4"
      >
        <div className="space-y-1.5">
          <label className="text-xs font-sans font-semibold text-[#333322]/60 uppercase tracking-widest">
            Edit Task Title
          </label>
          <input
            type="text"
            value={editTitle}
            onChange={(e) => {
              setEditTitle(e.target.value);
              if (error) setError("");
            }}
            disabled={isSaving}
            className="w-full px-4 py-2.5 bg-white border border-[#E8E8DF] rounded-[16px] focus:outline-hidden focus:ring-1 focus:ring-[#5A5A40] focus:border-[#5A5A40] text-[#333322] text-sm font-serif transition-all"
          />
          {error && (
            <p className="text-[#A0522D] text-xs font-semibold flex items-center gap-1">
              <AlertTriangle className="w-3.5 h-3.5" />
              {error}
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-sans font-semibold text-[#333322]/60 uppercase tracking-widest">
            Description
          </label>
          <textarea
            value={editDescription}
            onChange={(e) => setEditDescription(e.target.value)}
            disabled={isSaving}
            rows={3}
            className="w-full px-4 py-2.5 bg-white border border-[#E8E8DF] rounded-[16px] focus:outline-hidden focus:ring-1 focus:ring-[#5A5A40] focus:border-[#5A5A40] text-[#333322] text-sm font-sans transition-all resize-none"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="space-y-1.5">
            <label className="text-xs font-sans font-semibold text-[#333322]/60 uppercase tracking-widest">
              Category
            </label>
            <select
              value={editCategory}
              onChange={(e) => setEditCategory(e.target.value)}
              disabled={isSaving}
              className="w-full px-3 py-2 bg-white border border-[#E8E8DF] rounded-[16px] focus:outline-hidden focus:ring-1 focus:ring-[#5A5A40] focus:border-[#5A5A40] text-[#333322] text-sm font-sans cursor-pointer"
            >
              {CATEGORIES.map((cat) => (
                <option key={cat.name} value={cat.name}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-sans font-semibold text-[#333322]/60 uppercase tracking-widest">
              Priority
            </label>
            <select
              value={editPriority}
              onChange={(e) => setEditPriority(e.target.value as Priority)}
              disabled={isSaving}
              className="w-full px-3 py-2 bg-white border border-[#E8E8DF] rounded-[16px] focus:outline-hidden focus:ring-1 focus:ring-[#5A5A40] focus:border-[#5A5A40] text-[#333322] text-sm font-sans cursor-pointer"
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-sans font-semibold text-[#333322]/60 uppercase tracking-widest">
              Due Date
            </label>
            <input
              type="date"
              value={editDueDate}
              onChange={(e) => setEditDueDate(e.target.value)}
              disabled={isSaving}
              className="w-full px-3 py-2 bg-white border border-[#E8E8DF] rounded-[16px] focus:outline-hidden focus:ring-1 focus:ring-[#5A5A40] focus:border-[#5A5A40] text-[#333322] text-sm font-sans cursor-pointer"
            />
          </div>
        </div>

        <div className="flex justify-end gap-2 pt-3 border-t border-[#E8E8DF]">
          <button
            type="button"
            onClick={() => {
              setIsEditing(false);
              setEditTitle(todo.title);
              setEditDescription(todo.description || "");
              setEditPriority(todo.priority);
              setEditCategory(todo.category);
              setEditDueDate(todo.dueDate || "");
            }}
            disabled={isSaving}
            className="px-4 py-2 border border-[#E8E8DF] hover:bg-[#E8E8DF] text-[#333322]/80 text-xs font-sans font-bold rounded-full transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={isSaving}
            className="px-5 py-2 bg-[#5A5A40] hover:bg-[#4E4E37] disabled:bg-[#D6D6C8] text-white text-xs font-sans font-bold rounded-full transition-colors flex items-center gap-1.5 cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" />
            {isSaving ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </div>
    );
  }

  // Priority Styles mapping
  const priorityStyles = {
    low: "bg-[#EDF4ED] text-[#406B40] border-[#D6E6D6]",
    medium: "bg-[#FDF6E2] text-[#B58900] border-[#F5E6C4]",
    high: "bg-[#F5EBE6] text-[#A0522D] border-[#EADAD1]",
  };

  return (
    <motion.div
      id={`todo-item-${todo.id}`}
      layout
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.2 }}
      className={`relative group bg-white border rounded-[24px] p-6 shadow-xs transition-all duration-300 hover:shadow-md ${
        todo.completed 
          ? "border-[#E8E8DF] bg-white/50 opacity-60" 
          : "border-[#E8E8DF] hover:border-[#D6D6C8]"
      }`}
    >
      <div className="flex gap-5 items-start">
        {/* Completion Checkbox */}
        <button
          id={`todo-btn-complete-${todo.id}`}
          onClick={() => onToggleComplete(todo.id, !todo.completed)}
          className={`mt-1.5 flex-shrink-0 w-6 h-6 rounded-full flex items-center justify-center transition-all cursor-pointer border-2 ${
            todo.completed
              ? "bg-[#5A5A40] border-[#5A5A40] text-white"
              : "border-[#D6D6C8] hover:border-[#5A5A40] text-transparent"
          }`}
        >
          <Check className="w-3.5 h-3.5 stroke-[3px]" />
        </button>

        {/* Content Body */}
        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2 mb-2">
            {/* Category Badge */}
            <span 
              className={`flex items-center gap-1 px-3 py-0.5 rounded-full text-[10px] font-sans font-bold uppercase tracking-widest border ${activeCategory.bgClass} ${activeCategory.textClass} ${activeCategory.borderClass}`}
              id={`todo-badge-category-${todo.id}`}
            >
              <CategoryIcon name={todo.category} className="w-3 h-3" />
              <span>{todo.category}</span>
            </span>

            {/* Priority Badge */}
            <span 
              className={`px-2.5 py-0.5 rounded-full text-[9px] font-sans font-bold uppercase tracking-widest border ${priorityStyles[todo.priority]}`}
              id={`todo-badge-priority-${todo.id}`}
            >
              {todo.priority}
            </span>

            {/* Due Date Indicator */}
            {dueStatus && (
              <span 
                className={`flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-sans uppercase tracking-widest border ${dueStatus.style}`}
                id={`todo-badge-due-${todo.id}`}
              >
                <Calendar className="w-3 h-3" />
                <span>{dueStatus.text}</span>
              </span>
            )}
          </div>

          <h4 
            id={`todo-title-${todo.id}`}
            className={`text-lg font-serif font-semibold text-[#333322] break-words transition-all ${
              todo.completed ? "line-through opacity-60" : ""
            }`}
          >
            {todo.title}
          </h4>

          {todo.description && (
            <p 
              id={`todo-description-${todo.id}`}
              className={`text-sm text-[#333322]/80 mt-1.5 break-words line-clamp-2 hover:line-clamp-none transition-all ${
                todo.completed ? "opacity-50" : ""
              }`}
            >
              {todo.description}
            </p>
          )}

          {/* Timestamps */}
          <div className="mt-4 flex items-center gap-4 text-[10px] text-[#333322]/50 font-sans uppercase tracking-wider font-semibold">
            <span className="flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 opacity-60" />
              Created {new Date(todo.createdAt).toLocaleDateString()}
            </span>
            {todo.completedAt && (
              <span className="flex items-center gap-1.5 text-[#5A5A40]">
                <CheckSquare className="w-3.5 h-3.5" />
                Done {new Date(todo.completedAt).toLocaleDateString()}
              </span>
            )}
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex-shrink-0 flex items-center gap-1 sm:opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            id={`todo-btn-edit-${todo.id}`}
            onClick={() => setIsEditing(true)}
            className="p-2 rounded-full text-[#333322]/50 hover:text-[#5A5A40] hover:bg-[#E8E8DF] transition-colors cursor-pointer"
            title="Edit Task"
          >
            <Edit3 className="w-4 h-4" />
          </button>
          <button
            id={`todo-btn-delete-${todo.id}`}
            onClick={() => onDeleteTodo(todo.id)}
            className="p-2 rounded-full text-[#333322]/50 hover:text-[#A0522D] hover:bg-[#F5EBE6] transition-colors cursor-pointer"
            title="Delete Task"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>
    </motion.div>
  );
}
