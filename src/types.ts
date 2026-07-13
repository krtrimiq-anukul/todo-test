export interface Todo {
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

export type Priority = "low" | "medium" | "high";

export interface Category {
  name: string;
  icon: string;
  color: string;
  bgClass: string;
  textClass: string;
  borderClass: string;
}

export interface Stats {
  total: number;
  completed: number;
  pending: number;
  highPriority: number;
  completionRate: number;
}
