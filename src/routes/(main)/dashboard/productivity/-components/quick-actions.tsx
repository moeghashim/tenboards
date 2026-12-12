import { CheckSquare, FileText, Focus, Orbit, Upload } from "lucide-react";

import { Button } from "@/components/ui/button";
import { demoFeedback } from "@/lib/demo-feedback";

const quickActions = [
  { label: "New Note", icon: FileText },
  { label: "New Task", icon: CheckSquare },
  { label: "New Project", icon: Orbit },
  { label: "New Goal", icon: Focus },
  { label: "Upload", icon: Upload },
] as const;

export function QuickActions() {
  return (
    <section className="flex flex-col gap-2">
      <h2 className="text-base font-medium tracking-tight">Quick Actions</h2>
      <div className="flex flex-wrap gap-2">
        {quickActions.map((action) => (
          <Button
            onClick={() => demoFeedback(action.label)}
            key={action.label}
            variant="outline"
            className="justify-start"
          >
            <action.icon data-icon="inline-start" />
            {action.label}
          </Button>
        ))}
      </div>
    </section>
  );
}
