import * as React from "react";

import { Calendar1, Plus } from "lucide-react";

import { EmptyState } from "@/components/blocks";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { demoFeedback } from "@/lib/demo-feedback";

import { useDashboardData } from "./data-context";

type Task = {
  title: string;
  tag: string;
  time: string;
  checked: boolean;
};

const taskRangeItems = [
  { value: "today", label: "Today" },
  { value: "tomorrow", label: "Tomorrow" },
  { value: "this-week", label: "This Week" },
] as const;

export function TasksSection() {
  const tasks: Task[] = useDashboardData().tasks;
  const [range, setRange] = React.useState("today");
  const [items, setItems] = React.useState(tasks);

  return (
    <section className="flex flex-col gap-2">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-base font-medium tracking-tight">Tasks</h2>
        <div className="flex items-center gap-2">
          <Select value={range} onValueChange={(value) => setRange(value ?? "today")} items={[...taskRangeItems]}>
            <SelectTrigger aria-label="Task period" className="w-30">
              <SelectValue placeholder="Today" />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                {taskRangeItems.map((item) => (
                  <SelectItem key={item.value} value={item.value}>
                    {item.label}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
          <Button onClick={() => demoFeedback("New Task")}>
            <Plus data-icon="inline-start" />
            New Task
          </Button>
        </div>
      </div>

      <div className="bg-card overflow-hidden rounded-xl border">
        <div className="divide-y">
          {range === "tomorrow" || !items.length ? (
            <EmptyState
              title="No tasks in this period"
              description="The snapshot contains only today’s tasks."
              onClear={() => setRange("today")}
            />
          ) : (
            items.map((task) => (
              <div key={task.title} className="flex items-center gap-3 p-3 sm:px-4">
                <Checkbox
                  checked={task.checked}
                  aria-label={task.title}
                  onCheckedChange={(checked) => {
                    setItems((current) =>
                      current.map((item) =>
                        item.title === task.title ? { ...item, checked: checked === true } : item,
                      ),
                    );
                  }}
                />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-col gap-2 lg:flex-row lg:items-center lg:justify-between">
                    <div className="flex min-w-0 flex-col gap-1.5 lg:flex-row lg:items-center lg:gap-4">
                      <span className={task.checked ? "text-muted-foreground text-sm line-through" : "text-sm"}>
                        {task.title}
                      </span>
                      <Badge variant="outline" className="w-fit px-2 py-0.5 text-xs font-normal">
                        {task.tag}
                      </Badge>
                    </div>
                    <div className="text-muted-foreground flex shrink-0 items-center gap-3 text-sm">
                      <span className="tabular-nums">{task.time}</span>
                      <Calendar1 className="size-4" />
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </section>
  );
}
