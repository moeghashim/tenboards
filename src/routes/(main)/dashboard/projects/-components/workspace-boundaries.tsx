import type { ErrorComponentProps } from "@tanstack/react-router";

import { DashboardPending, ErrorState } from "@/components/blocks";
export function WorkspaceError({ reset }: ErrorComponentProps) {
  return (
    <section role="alert" className="space-y-4 py-10">
      <h1 className="text-xl font-medium">Unable to load the workspace</h1>
      <ErrorState
        message="The workspace could not be loaded."
        details="Check your connection and retry the workspace request."
        retry={reset}
      />
    </section>
  );
}
export function WorkspacePending() {
  return <DashboardPending home />;
}
