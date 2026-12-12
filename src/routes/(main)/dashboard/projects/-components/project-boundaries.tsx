import { type ErrorComponentProps, Link } from "@tanstack/react-router";

import { ErrorState, TablePending } from "@/components/blocks";
export function ProjectMissing() {
  return (
    <section className="space-y-4 py-10">
      <h1 className="text-2xl font-medium">Project not found</h1>
      <p className="text-muted-foreground">Check the project address. No project was substituted.</p>
      <Link to="/dashboard/home" className="text-primary underline underline-offset-4">
        Return to Home
      </Link>
    </section>
  );
}
export function ProjectError({ reset }: ErrorComponentProps) {
  return (
    <ErrorState
      message="Unable to load this project"
      details="Check the project address and your connection."
      retry={reset}
    />
  );
}
export const ProjectPending = TablePending;
