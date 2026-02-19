import { useState, useRef, useEffect } from "react";

import { cn } from "@/lib/utils";

interface TooltipProps {
  children: React.ReactNode;
  content: string;
  side?: "top" | "bottom" | "left" | "right";
}

export function Tooltip({ children, content, side = "top" }: TooltipProps) {
  const [isVisible, setIsVisible] = useState(false);
  const tooltipRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const handleMouseEnter = () => setIsVisible(true);
    const handleMouseLeave = () => setIsVisible(false);

    const trigger = triggerRef.current;
    if (trigger) {
      trigger.addEventListener("mouseenter", handleMouseEnter);
      trigger.addEventListener("mouseleave", handleMouseLeave);
    }

    return () => {
      if (trigger) {
        trigger.removeEventListener("mouseenter", handleMouseEnter);
        trigger.removeEventListener("mouseleave", handleMouseLeave);
      }
    };
  }, []);

  const positionStyles = {
    top: "bottom-full left-1/2 -translate-x-1/2 mb-2",
    bottom: "top-full left-1/2 -translate-x-1/2 mt-2",
    left: "right-full top-1/2 -translate-y-1/2 mr-2",
    right: "left-full top-1/2 -translate-y-1/2 ml-2",
  };

  return (
    <span ref={triggerRef} className="inline-flex relative">
      {children}
      {isVisible && (
        <div
          ref={tooltipRef}
          className={cn(
            "absolute z-50 px-3 py-1.5 text-sm bg-popover text-popover-foreground border rounded-md shadow-md whitespace-nowrap",
            positionStyles[side],
          )}
        >
          {content}
        </div>
      )}
    </span>
  );
}

interface OnboardingTooltipProps {
  children: React.ReactNode;
  content: string;
  step?: number;
  totalSteps?: number;
}

export function OnboardingTooltip({ children, content, step, totalSteps }: OnboardingTooltipProps) {
  const [isVisible, setIsVisible] = useState(false);

  return (
    <span
      className="inline-flex relative"
      onMouseEnter={() => setIsVisible(true)}
      onMouseLeave={() => setIsVisible(false)}
    >
      {children}
      {isVisible && (
        <div className="absolute z-50 px-3 py-2 text-sm bg-popover text-popover-foreground border rounded-md shadow-md whitespace-normal max-w-xs bottom-full left-1/2 -translate-x-1/2 mb-2">
          {step && totalSteps && (
            <div className="text-xs text-muted-foreground mb-1">
              Step {step} of {totalSteps}
            </div>
          )}
          {content}
        </div>
      )}
    </span>
  );
}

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
        {task.completed ? (
          <svg
            className="w-5 h-5"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
          </svg>
        ) : (
          <svg
            className="w-5 h-5"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <circle cx="12" cy="12" r="10" />
          </svg>
        )}
      </div>

      <div className="flex-1 min-w-0">
        <p className={cn("font-medium truncate", task.completed && "text-muted-foreground")}>
          {task.title}
        </p>
        <p className="text-sm text-muted-foreground truncate">{task.description}</p>
      </div>

      <svg
        className="w-4 h-4 text-muted-foreground flex-shrink-0"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeWidth={2}
      >
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
      </svg>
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

interface TourStep {
  target: string;
  content: string;
}

interface GuidedTourProps {
  steps: TourStep[];
  isOpen: boolean;
  onComplete: () => void;
  onSkip: () => void;
}

export function GuidedTour({ steps, isOpen, onComplete, onSkip }: GuidedTourProps) {
  const [currentStep, setCurrentStep] = useState(0);

  useEffect(() => {
    if (!isOpen) {
      setCurrentStep(0);
    }
  }, [isOpen]);

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep((prev) => prev + 1);
    } else {
      onComplete();
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div className="bg-background rounded-lg shadow-lg p-6 max-w-md">
        <div className="mb-4">
          <div className="flex justify-between text-sm text-muted-foreground mb-2">
            <span>Getting Started</span>
            <span>
              {currentStep + 1} / {steps.length}
            </span>
          </div>
          <div className="h-1 bg-muted rounded-full">
            <div
              className="h-full bg-primary transition-all"
              style={{ width: `${((currentStep + 1) / steps.length) * 100}%` }}
            />
          </div>
        </div>

        <p className="mb-6">{steps[currentStep].content}</p>

        <div className="flex justify-between">
          <button onClick={onSkip} className="text-sm text-muted-foreground hover:text-foreground">
            Skip
          </button>
          <button
            onClick={handleNext}
            className="px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90"
          >
            {currentStep < steps.length - 1 ? "Next" : "Done"}
          </button>
        </div>
      </div>
    </div>
  );
}
