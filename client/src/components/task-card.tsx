import { Task } from "@shared/schema";
import { useTasks } from "@/hooks/use-tasks";
import { format, isPast, isToday, parseISO } from "date-fns";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { TaskFormDialog } from "./task-form-dialog";
import { 
  Calendar, 
  Trash2, 
  Edit, 
  AlertTriangle,
  ArrowDownCircle,
  Minus,
  CheckCircle2,
  Circle,
  Clock
} from "lucide-react";

export function TaskCard({ task }: { task: Task }) {
  const { updateTask, deleteTask } = useTasks();

  const priorityConfig = {
    high: { icon: AlertTriangle, color: "text-rose-600", badge: "bg-rose-100 text-rose-800 dark:bg-rose-900/30 dark:text-rose-300" },
    medium: { icon: Minus, color: "text-amber-600", badge: "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300" },
    low: { icon: ArrowDownCircle, color: "text-sky-600", badge: "bg-sky-100 text-sky-800 dark:bg-sky-900/30 dark:text-sky-300" },
  };

  const statusConfig = {
    todo: { icon: Circle, label: "To Do", color: "text-slate-400" },
    in_progress: { icon: Clock, label: "In Progress", color: "text-blue-500" },
    completed: { icon: CheckCircle2, label: "Completed", color: "text-emerald-500" },
  };

  const PriorityIcon = priorityConfig[task.priority].icon;
  const StatusIcon = statusConfig[task.status].icon;

  const isOverdue = task.dueDate && isPast(parseISO(task.dueDate)) && !isToday(parseISO(task.dueDate)) && task.status !== "completed";

  const toggleStatus = () => {
    const nextStatus = 
      task.status === "todo" ? "in_progress" : 
      task.status === "in_progress" ? "completed" : "todo";
    updateTask(task.id, { status: nextStatus });
  };

  return (
    <Card className={`group relative card-hover overflow-hidden flex flex-col h-full ${task.status === 'completed' ? 'opacity-75 bg-muted/30' : 'bg-card'}`}>
      {/* Decorative top border based on priority */}
      <div className={`h-1 w-full absolute top-0 left-0 ${
        task.priority === 'high' ? 'bg-rose-500' : 
        task.priority === 'medium' ? 'bg-amber-500' : 'bg-sky-500'
      }`} />
      
      <CardContent className="p-5 flex-grow pt-6">
        <div className="flex justify-between items-start mb-3 gap-2">
          <Badge variant="secondary" className={`font-medium border-0 capitalize ${priorityConfig[task.priority].badge}`}>
            <PriorityIcon className="w-3 h-3 mr-1.5" />
            {task.priority}
          </Badge>
          
          <button 
            onClick={toggleStatus}
            className="flex items-center text-sm font-medium hover:bg-muted p-1.5 rounded-md transition-colors"
            title="Click to change status"
          >
            <StatusIcon className={`w-4 h-4 mr-1.5 ${statusConfig[task.status].color}`} />
            <span className="text-muted-foreground">{statusConfig[task.status].label}</span>
          </button>
        </div>

        <h3 className={`text-xl font-bold mb-2 leading-tight ${task.status === 'completed' ? 'line-through text-muted-foreground' : 'text-foreground'}`}>
          {task.title}
        </h3>
        
        {task.description && (
          <p className="text-muted-foreground text-sm line-clamp-3 mb-4">
            {task.description}
          </p>
        )}
      </CardContent>

      <CardFooter className="p-5 pt-0 mt-auto flex justify-between items-center bg-muted/10 border-t border-border/40 pb-4">
        <div className="flex items-center">
          {task.dueDate ? (
            <div className={`flex items-center text-xs font-medium ${isOverdue ? 'text-rose-600' : 'text-muted-foreground'}`}>
              <Calendar className="w-3.5 h-3.5 mr-1.5" />
              {isOverdue ? 'Overdue: ' : 'Due: '}
              {format(parseISO(task.dueDate), "MMM d, yyyy")}
            </div>
          ) : (
            <span className="text-xs text-muted-foreground/60 italic">No due date</span>
          )}
        </div>

        <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <TaskFormDialog 
            task={task} 
            trigger={
              <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-primary hover:bg-primary/10">
                <Edit className="w-4 h-4" />
              </Button>
            } 
          />
          <Button 
            variant="ghost" 
            size="icon" 
            className="h-8 w-8 text-muted-foreground hover:text-destructive hover:bg-destructive/10"
            onClick={() => {
              if (window.confirm("Are you sure you want to delete this task?")) {
                deleteTask(task.id);
              }
            }}
          >
            <Trash2 className="w-4 h-4" />
          </Button>
        </div>
      </CardFooter>
    </Card>
  );
}
