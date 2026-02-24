import { useState, useMemo } from "react";
import { useTasks } from "@/hooks/use-tasks";
import { DashboardStats } from "@/components/dashboard-stats";
import { TaskCard } from "@/components/task-card";
import { TaskFormDialog } from "@/components/task-form-dialog";
import { TaskStatus, TaskPriority } from "@shared/schema";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { ClipboardList, SlidersHorizontal, ArrowUpDown } from "lucide-react";

export default function Dashboard() {
  const { tasks } = useTasks();
  const [statusFilter, setStatusFilter] = useState<TaskStatus | "all">("all");
  const [priorityFilter, setPriorityFilter] = useState<TaskPriority | "all">("all");
  const [sortBy, setSortBy] = useState<"dueDate_asc" | "dueDate_desc" | "status">("dueDate_asc");

  const filteredAndSortedTasks = useMemo(() => {
    let result = [...tasks];

    // Filter
    if (statusFilter !== "all") {
      result = result.filter((t) => t.status === statusFilter);
    }
    if (priorityFilter !== "all") {
      result = result.filter((t) => t.priority === priorityFilter);
    }

    // Sort
    result.sort((a, b) => {
      if (sortBy === "status") {
        const order = { todo: 1, in_progress: 2, completed: 3 };
        return order[a.status] - order[b.status];
      }
      
      // Due Date sorting (putting tasks without due dates at the end)
      if (!a.dueDate && !b.dueDate) return 0;
      if (!a.dueDate) return 1;
      if (!b.dueDate) return -1;
      
      const dateA = new Date(a.dueDate).getTime();
      const dateB = new Date(b.dueDate).getTime();
      
      return sortBy === "dueDate_asc" ? dateA - dateB : dateB - dateA;
    });

    return result;
  }, [tasks, statusFilter, priorityFilter, sortBy]);

  return (
    <div className="min-h-screen bg-background pb-20">
      {/* Header */}
      <header className="sticky top-0 z-30 glass-panel border-b border-border/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-primary p-2.5 rounded-xl text-primary-foreground shadow-lg shadow-primary/20">
              <ClipboardList className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-bold tracking-tight leading-none text-foreground">TaskMaster</h1>
              <p className="text-sm text-muted-foreground hidden sm:block">Stay organized, stay productive.</p>
            </div>
          </div>
          
          <TaskFormDialog />
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 mt-4">
        <DashboardStats />

        {/* Filters and Controls */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4 bg-card p-4 rounded-2xl border border-border/50 shadow-sm animate-in fade-in slide-in-from-bottom-6 duration-500 delay-150">
          <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
            <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
              <SlidersHorizontal className="w-4 h-4" /> Filters:
            </div>
            
            <Select value={statusFilter} onValueChange={(v: any) => setStatusFilter(v)}>
              <SelectTrigger className="w-full sm:w-[150px] bg-background">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Statuses</SelectItem>
                <SelectItem value="todo">To Do</SelectItem>
                <SelectItem value="in_progress">In Progress</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
              </SelectContent>
            </Select>

            <Select value={priorityFilter} onValueChange={(v: any) => setPriorityFilter(v)}>
              <SelectTrigger className="w-full sm:w-[150px] bg-background">
                <SelectValue placeholder="Priority" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Priorities</SelectItem>
                <SelectItem value="high">High</SelectItem>
                <SelectItem value="medium">Medium</SelectItem>
                <SelectItem value="low">Low</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto mt-2 sm:mt-0">
            <ArrowUpDown className="w-4 h-4 text-muted-foreground" />
            <Select value={sortBy} onValueChange={(v: any) => setSortBy(v)}>
              <SelectTrigger className="w-full sm:w-[180px] bg-background">
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="dueDate_asc">Due Date (Earliest)</SelectItem>
                <SelectItem value="dueDate_desc">Due Date (Latest)</SelectItem>
                <SelectItem value="status">Status</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Tasks Grid */}
        {tasks.length === 0 ? (
          <div className="text-center py-24 bg-card border border-dashed border-border rounded-3xl mt-8 animate-in fade-in duration-700">
            <div className="bg-primary/5 w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-6">
              <ClipboardList className="w-12 h-12 text-primary/50" />
            </div>
            <h2 className="text-2xl font-bold mb-2">No tasks yet</h2>
            <p className="text-muted-foreground max-w-md mx-auto mb-8">
              You haven't created any tasks. Add your first task to start organizing your workflow and boosting productivity.
            </p>
            <TaskFormDialog />
          </div>
        ) : filteredAndSortedTasks.length === 0 ? (
          <div className="text-center py-20 bg-card/50 border border-border rounded-3xl mt-8">
            <h2 className="text-xl font-bold mb-2">No matches found</h2>
            <p className="text-muted-foreground">Try adjusting your filters to see more tasks.</p>
            <Button 
              variant="link" 
              onClick={() => { setStatusFilter("all"); setPriorityFilter("all"); }}
              className="mt-4"
            >
              Clear all filters
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-in fade-in slide-in-from-bottom-8 duration-700 delay-300">
            {filteredAndSortedTasks.map((task) => (
              <TaskCard key={task.id} task={task} />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
