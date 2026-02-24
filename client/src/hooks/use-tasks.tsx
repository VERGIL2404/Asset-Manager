import React, { createContext, useContext, useEffect, useState, useMemo } from "react";
import { Task, InsertTask } from "@shared/schema";
import { v4 as uuidv4 } from "uuid";
import { useToast } from "@/hooks/use-toast";

interface TaskContextType {
  tasks: Task[];
  addTask: (task: InsertTask) => void;
  updateTask: (id: string, updates: Partial<InsertTask>) => void;
  deleteTask: (id: string) => void;
  stats: {
    total: number;
    completed: number;
    pending: number;
    highPriority: number;
  };
}

const TaskContext = createContext<TaskContextType | undefined>(undefined);

const STORAGE_KEY = "task_manager_data_v1";

export function TaskProvider({ children }: { children: React.ReactNode }) {
  const { toast } = useToast();
  
  // Initialize from localStorage safely
  const [tasks, setTasks] = useState<Task[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        return JSON.parse(saved);
      }
    } catch (e) {
      console.error("Failed to parse tasks from localStorage", e);
    }
    return [];
  });

  // Sync to localStorage whenever tasks change
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    } catch (e) {
      console.error("Failed to save tasks to localStorage", e);
    }
  }, [tasks]);

  const addTask = (insertData: InsertTask) => {
    const newTask: Task = {
      ...insertData,
      id: uuidv4(),
    };
    
    setTasks((prev) => [newTask, ...prev]);
    toast({
      title: "Task created",
      description: "Your new task has been saved successfully.",
    });
  };

  const updateTask = (id: string, updates: Partial<InsertTask>) => {
    setTasks((prev) => 
      prev.map((task) => (task.id === id ? { ...task, ...updates } : task))
    );
    toast({
      title: "Task updated",
      description: "Changes have been saved.",
    });
  };

  const deleteTask = (id: string) => {
    setTasks((prev) => prev.filter((task) => task.id !== id));
    toast({
      title: "Task deleted",
      description: "The task has been permanently removed.",
      variant: "destructive",
    });
  };

  // Memoize stats to prevent unnecessary recalculations
  const stats = useMemo(() => {
    return {
      total: tasks.length,
      completed: tasks.filter(t => t.status === "completed").length,
      pending: tasks.filter(t => t.status !== "completed").length,
      highPriority: tasks.filter(t => t.priority === "high" && t.status !== "completed").length,
    };
  }, [tasks]);

  const value = {
    tasks,
    addTask,
    updateTask,
    deleteTask,
    stats,
  };

  return <TaskContext.Provider value={value}>{children}</TaskContext.Provider>;
}

export function useTasks() {
  const context = useContext(TaskContext);
  if (context === undefined) {
    throw new Error("useTasks must be used within a TaskProvider");
  }
  return context;
}
