import { useState } from "react";

import { cn } from "@/lib/utils";
import { CheckCircle2, Circle, ArrowRight } from "lucide-react";

export interface OnboardingTask {
  id: string;
  title: string;
  description: string;
  href: string;
  completed: boolean;
}

interface OnboardingChecklistProps {
  tasks: OnboardingTask[];
  onComplete?: (taskId: string) => void;
}

export function OnboardingChecklist({ tasks, onComplete }: OnboardingChecklistProps) {
  const completedCount = tasks.filter((t) => t.completed).length;
  const progress = (completedCount / tasks.length) * 100;

  return (
    <div className="border rounded-lg p-6">
      <div className="mb-4">
        <h2 className="text-lg font-semibold">Getting Started</h2>
        <p className="text-sm text-muted-foreground">Complete these steps to set up your account</p>
      </div>

      <div className="mb-4">
        <div className="flex justify-between text-sm mb-2">
          <span>
            {completedCount} of {tasks.length} completed
          </span>
          <span>{Math.round(progress)}%</span>
        </div>
        <div className="h-2 bg-muted rounded-full overflow-hidden">
          <div
            className="h-full bg-primary transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      <div className="space-y-3">
        {tasks.map((task) => (
          <TaskItem key={task.id} task={task} onComplete={onComplete} />
        ))}
      </div>
    </div>
  );
}

function TaskItem({
  task,
  onComplete,
}: {
  task: OnboardingTask;
  onComplete?: (taskId: string) => void;
}) {
  return (
    <a
      href={task.href}
      className={cn(
        "flex items-center gap-3 p-3 rounded-lg border transition-colors",
        "hover:bg-muted/50 hover:border-primary/20",
        task.completed && "bg-muted/30",
      )}
    >
      <div
        className={cn("flex-shrink-0", task.completed ? "text-green-500" : "text-muted-foreground")}
      >
        {task.completed ? <CheckCircle2 className="w-5 h-5" /> : <Circle className="w-5 h-5" />}
      </div>

      <div className="flex-1 min-w-0">
        <p className={cn("font-medium truncate", task.completed && "text-muted-foreground")}>
          {task.title}
        </p>
        <p className="text-sm text-muted-foreground truncate">{task.description}</p>
      </div>

      <ArrowRight className="w-4 h-4 text-muted-foreground flex-shrink-0" />
    </a>
  );
}

export function useOnboardingChecklist() {
  const defaultTasks: OnboardingTask[] = [
    {
      id: "profile",
      title: "Complete your profile",
      description: "Add your name and photo",
      href: "/settings",
      completed: false,
    },
    {
      id: "availability",
      title: "Set your availability",
      description: "Configure when you're available",
      href: "/settings/availability",
      completed: false,
    },
    {
      id: "calendar",
      title: "Connect your calendar",
      description: "Link Google Calendar to prevent double bookings",
      href: "/calendars",
      completed: false,
    },
    {
      id: "booking-page",
      title: "Customize your booking page",
      description: "Add your theme color and description",
      href: "/settings/branding",
      completed: false,
    },
    {
      id: "share",
      title: "Share your booking page",
      description: "Start accepting bookings",
      href: "/help",
      completed: false,
    },
  ];

  const [tasks, setTasks] = useState(defaultTasks);

  const markComplete = (taskId: string) => {
    setTasks((prev) =>
      prev.map((task) => (task.id === taskId ? { ...task, completed: true } : task)),
    );
  };

  const isAllComplete = tasks.every((t) => t.completed);

  return { tasks, markComplete, isAllComplete };
}
