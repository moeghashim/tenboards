import * as React from "react";

import { useRouterState } from "@tanstack/react-router";

import {
  Briefcase,
  Calendar,
  Cog,
  Download,
  Mail,
  Plus,
  Search,
  Shield,
  SlidersHorizontal,
  Tag,
  User,
  Users as UsersIcon,
} from "lucide-react";

import {
  type CellSaveStatus,
  type ColumnFilter,
  EmptyState,
  FilterSelect,
  type RecordColumn,
  RecordTable,
  type SortState,
  type TagTone,
} from "@/components/blocks";
import { Button } from "@/components/ui/button";
// biome-ignore lint/style/noRestrictedImports: Existing specialized card layout preserves its density/size semantics; DashboardCard migration needs separate visual review.
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";
import { toast } from "@/components/ui/toast";
import { demoFeedback } from "@/lib/demo-feedback";
import { USER_ROLES, USER_STATUSES } from "@/server/data/users-schema";

import { MobileFilters } from "../../-components/mobile-controls";
import { filters, type UserRow, type UserStatus } from "./data";
import { updateUser } from "./update-user";
import { UserSheet } from "./user-sheet";

const userFilterItems = {
  role: filters.role.map((option) => ({ value: option, label: option })),
  team: filters.team.map((option) => ({ value: option, label: option })),
  status: filters.status.map((option) => ({ value: option, label: option })),
  workspace: filters.workspace.map((option) => ({ value: option, label: option })),
};

const roleTones: Record<string, TagTone> = {
  "Workspace Owner": "violet",
  Admin: "blue",
  "Billing Admin": "teal",
  "Security Admin": "amber",
  "Team Lead": "green",
  Contributor: "gray",
  Guest: "gray",
  "Read-only": "gray",
};

const statusTones: Record<UserStatus, TagTone> = {
  Active: "green",
  "Pending invite": "amber",
  Deactivated: "gray",
  Locked: "red",
  Suspended: "amber",
};

const roleOptions = USER_ROLES.map((role) => ({ value: role, tone: roleTones[role] ?? ("gray" as const) }));
const statusOptions = USER_STATUSES.map((status) => ({ value: status, tone: statusTones[status] }));

const columns: RecordColumn<UserRow>[] = [
  {
    id: "name",
    header: "Name",
    icon: User,
    type: "text",
    accessor: (row) => row.name,
    width: 210,
    editable: true,
    aggregate: "count",
  },
  {
    id: "email",
    header: "Email",
    icon: Mail,
    type: "text",
    accessor: (row) => row.email,
    width: 230,
    editable: false,
  },
  {
    id: "role",
    header: "Role",
    icon: Shield,
    type: "tag",
    accessor: (row) => row.role,
    width: 165,
    editable: true,
    options: roleOptions,
  },
  {
    id: "status",
    header: "Status",
    icon: Tag,
    type: "tag",
    accessor: (row) => row.status,
    width: 150,
    editable: true,
    options: statusOptions,
    aggregate: "filled",
  },
  {
    id: "team",
    header: "Team",
    icon: UsersIcon,
    type: "text",
    accessor: (row) => row.team,
    width: 135,
    editable: false,
  },
  {
    id: "workspace",
    header: "Workspaces",
    icon: Briefcase,
    type: "text",
    accessor: (row) => row.workspace.join(", "),
    width: 210,
    editable: false,
  },
  {
    id: "joinedDate",
    header: "Joined date",
    icon: Calendar,
    type: "date",
    accessor: (row) => row.joinedDate,
    width: 175,
    editable: false,
  },
];

function errorReason(error: unknown): string {
  if (error instanceof Error && error.message.trim()) {
    try {
      const parsed = JSON.parse(error.message) as Array<{ message?: string }>;
      if (Array.isArray(parsed) && parsed[0]?.message) return parsed[0].message;
    } catch {
      // Plain error message
    }
    return error.message;
  }
  return "Request failed. Please try again.";
}

export function Users({ users: initialUsers }: { users: UserRow[] }) {
  const [rows, setRows] = React.useState<UserRow[]>(initialUsers);
  const [selection, setSelection] = React.useState<string[]>([]);
  const [sort, setSort] = React.useState<SortState>({ columnId: "joinedDate", direction: "desc" });
  const [tableFilters, setTableFilters] = React.useState<ColumnFilter[]>([]);
  const [searchQuery, setSearchQuery] = React.useState("");
  const [roleFilter, setRoleFilter] = React.useState("All");
  const [teamFilter, setTeamFilter] = React.useState("All");
  const [statusFilter, setStatusFilter] = React.useState("All");
  const [workspaceFilter, setWorkspaceFilter] = React.useState("All");
  const [openRowId, setOpenRowId] = React.useState<string | null>(null);
  const [cellStatus, setCellStatus] = React.useState<Record<string, CellSaveStatus>>({});
  const timersRef = React.useRef<Map<string, ReturnType<typeof setTimeout>>>(new Map());

  React.useEffect(() => {
    setRows(initialUsers);
  }, [initialUsers]);

  React.useEffect(() => {
    const timers = timersRef.current;
    return () => {
      for (const timer of timers.values()) clearTimeout(timer);
      timers.clear();
    };
  }, []);

  const hash = useRouterState({ select: (s) => s.location.hash });
  React.useEffect(() => {
    if (hash && initialUsers.some((user) => user.email === hash)) {
      setSearchQuery(hash);
    }
  }, [hash, initialUsers]);

  const setStatusBriefly = React.useCallback((key: string, next: CellSaveStatus, clearAfterMs?: number) => {
    const prev = timersRef.current.get(key);
    if (prev) clearTimeout(prev);
    setCellStatus((current) => ({ ...current, [key]: next }));
    if (clearAfterMs) {
      const id = setTimeout(() => {
        setCellStatus((current) => {
          const copy = { ...current };
          delete copy[key];
          return copy;
        });
        timersRef.current.delete(key);
      }, clearAfterMs);
      timersRef.current.set(key, id);
    }
  }, []);

  // Read the latest rows synchronously: React may defer state updaters, so snapshots taken
  // inside them can still be undefined when the request starts (e.g. bulk deactivation).
  const rowsRef = React.useRef(rows);
  rowsRef.current = rows;

  const saveField = React.useCallback(
    async (email: string, field: "name" | "role" | "status", value: string) => {
      const key = `${email}:${field}`;
      const before = rowsRef.current.find((r) => r.email === email);
      if (!before) return;
      const previous = before[field];
      const setField = (next: string, onlyIf?: string) =>
        setRows((current) =>
          current.map((row) =>
            row.email === email && (onlyIf === undefined || row[field] === onlyIf) ? { ...row, [field]: next } : row,
          ),
        );
      setField(value);
      setStatusBriefly(key, "saving");
      try {
        let payload:
          | { email: string; field: "name"; value: string }
          | { email: string; field: "role"; value: (typeof USER_ROLES)[number] }
          | { email: string; field: "status"; value: (typeof USER_STATUSES)[number] };
        if (field === "name") payload = { email, field, value };
        else if (field === "role") payload = { email, field, value: value as (typeof USER_ROLES)[number] };
        else payload = { email, field, value: value as (typeof USER_STATUSES)[number] };
        const updated = await updateUser({ data: payload });
        // Merge only the saved field: demo responses are built from the fixture and would drop other edits.
        setField(updated[field], value);
        setStatusBriefly(key, "saved", 1200);
      } catch (error) {
        // Roll back only this field, and only if no newer edit has replaced the optimistic value.
        setField(previous, value);
        setStatusBriefly(key, "error", 2500);
        toast({
          title: "Could not save change",
          description: errorReason(error),
          type: "error",
        });
      }
    },
    [setStatusBriefly],
  );

  const handleCellCommit = React.useCallback(
    (rowId: string, columnId: string, value: string | boolean) => {
      if (columnId !== "name" && columnId !== "role" && columnId !== "status") return;
      void saveField(rowId, columnId, String(value));
    },
    [saveField],
  );

  const visibleRows = React.useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return rows.filter((user) => {
      if (q && !`${user.name} ${user.email}`.toLowerCase().includes(q)) return false;
      if (roleFilter !== "All" && user.role !== roleFilter) return false;
      if (teamFilter !== "All" && user.team !== teamFilter) return false;
      if (statusFilter !== "All" && user.status !== statusFilter) return false;
      if (workspaceFilter !== "All" && !user.workspace.includes(workspaceFilter)) return false;
      return true;
    });
  }, [rows, searchQuery, roleFilter, teamFilter, statusFilter, workspaceFilter]);

  const statusCounts = React.useMemo(() => {
    let active = 0;
    let pending = 0;
    for (const row of visibleRows) {
      if (row.status === "Active") active++;
      else if (row.status === "Pending invite") pending++;
    }
    return { active, pending };
  }, [visibleRows]);

  const openUser = React.useMemo(() => rows.find((u) => u.email === openRowId) ?? null, [rows, openRowId]);

  const clearAllFilters = () => {
    setSearchQuery("");
    setRoleFilter("All");
    setTeamFilter("All");
    setStatusFilter("All");
    setWorkspaceFilter("All");
    setTableFilters([]);
  };

  const applySelectFilter = (columnId: string, value: string | null) => {
    const next = !value || value === "All" ? "All" : value;
    if (columnId === "role") setRoleFilter(next);
    else if (columnId === "team") setTeamFilter(next);
    else if (columnId === "status") setStatusFilter(next);
    else if (columnId === "workspace") setWorkspaceFilter(next);
  };

  return (
    <Card>
      <CardHeader className="border-b has-data-[slot=card-action]:grid-cols-1 md:has-data-[slot=card-action]:grid-cols-[1fr_auto]">
        <CardTitle>
          <h1 className="text-2xl font-medium tracking-tight">Users</h1>
        </CardTitle>
        <CardDescription className="max-w-sm leading-snug">
          Manage your organization members and their access. Click any editable cell or press Enter to edit inline.
        </CardDescription>
        <CardAction className="col-start-1 row-start-auto flex w-full flex-wrap justify-start gap-2 justify-self-stretch md:col-start-2 md:row-span-2 md:row-start-1 md:w-auto md:flex-nowrap md:justify-end md:justify-self-end">
          <InputGroup className="w-full md:w-64">
            <InputGroupAddon align="inline-start">
              <Search className="size-3.5" />
            </InputGroupAddon>
            <InputGroupInput
              className="h-8"
              aria-label="Search users"
              placeholder="Search users..."
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
            />
          </InputGroup>
          <Button onClick={() => demoFeedback("Hide")} variant="ghost" size="sm">
            <SlidersHorizontal /> Hide
          </Button>
          <Button onClick={() => demoFeedback("Customize")} variant="ghost" size="sm">
            <Cog /> Customize
          </Button>
          <Button onClick={() => demoFeedback("Export")} variant="ghost" size="sm">
            <Download /> Export
          </Button>
          <Button onClick={() => demoFeedback("Add User")} size="sm">
            <Plus /> Add User
          </Button>
        </CardAction>
      </CardHeader>

      <CardContent className="flex flex-col gap-4 px-0 pb-0">
        <div className="px-4 sm:hidden">
          <MobileFilters
            fields={[
              {
                id: "role",
                label: "Role",
                value: roleFilter,
                options: userFilterItems.role.map((o) => ({
                  ...o,
                  count: o.value === "All" ? rows.length : rows.filter((u) => u.role === o.value).length,
                })),
                searchable: true,
              },
              { id: "team", label: "Team", value: teamFilter, options: userFilterItems.team },
              { id: "status", label: "Status", value: statusFilter, options: userFilterItems.status },
              { id: "workspace", label: "Workspace", value: workspaceFilter, options: userFilterItems.workspace },
            ]}
            apply={(values) => {
              for (const [key, value] of Object.entries(values)) applySelectFilter(key, value);
            }}
          />
        </div>

        <div className="hidden flex-wrap items-center justify-between gap-3 px-4 sm:flex">
          <div className="flex flex-wrap items-center gap-3">
            <FilterSelect
              label="Role"
              value={roleFilter}
              options={userFilterItems.role.map((option) => ({
                ...option,
                count: option.value === "All" ? rows.length : rows.filter((user) => user.role === option.value).length,
              }))}
              onValueChange={(value) => applySelectFilter("role", value)}
              searchable
            />

            <FilterSelect
              label="Team"
              value={teamFilter}
              options={userFilterItems.team}
              onValueChange={(value) => applySelectFilter("team", value)}
            />

            <FilterSelect
              label="Status"
              value={statusFilter}
              options={userFilterItems.status}
              onValueChange={(value) => applySelectFilter("status", value)}
            />
          </div>

          <FilterSelect
            label="Workspace"
            value={workspaceFilter}
            options={userFilterItems.workspace}
            onValueChange={(value) => applySelectFilter("workspace", value)}
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 px-4">
          <div
            className="text-muted-foreground flex flex-wrap items-center gap-3 text-sm tabular-nums"
            aria-live="polite"
          >
            <span>{selection.length} selected</span>
            <span>·</span>
            <span>
              {visibleRows.length} users ({statusCounts.active} active, {statusCounts.pending} pending)
            </span>
          </div>
          {selection.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  for (const email of selection) {
                    void saveField(email, "status", "Deactivated");
                  }
                }}
              >
                Deactivate selected
              </Button>
              <Button variant="ghost" size="sm" onClick={() => setSelection([])}>
                Clear selection
              </Button>
            </div>
          )}
        </div>

        <div className="flex h-140 flex-col border-t">
          <RecordTable
            data={visibleRows}
            getRowId={(row) => row.email}
            columns={columns}
            selection={selection}
            onSelectionChange={setSelection}
            sort={sort}
            onSortChange={setSort}
            filters={tableFilters}
            onFiltersChange={setTableFilters}
            cellStatus={cellStatus}
            onCellCommit={handleCellCommit}
            openRowId={openRowId}
            onRowOpen={(email) => setOpenRowId(email)}
            aria-label="Users directory"
            rowMenu={(target) => (
              <>
                <RecordTable.MenuItem onSelect={() => setOpenRowId(target.rowId)}>
                  View &amp; edit details
                </RecordTable.MenuItem>
                <RecordTable.MenuItem
                  onSelect={async () => {
                    try {
                      await navigator.clipboard.writeText(target.rowId);
                      toast({ title: "Email copied", description: target.rowId, type: "success" });
                    } catch {
                      toast({ title: "Copy unavailable", description: target.rowId, type: "info" });
                    }
                  }}
                >
                  Copy email
                </RecordTable.MenuItem>
                <RecordTable.MenuItem onSelect={() => demoFeedback("Resend invite")}>
                  Resend invite
                </RecordTable.MenuItem>
                <RecordTable.MenuSeparator />
                <RecordTable.MenuItem
                  variant="danger"
                  onSelect={() => {
                    for (const email of target.rowIds) {
                      void saveField(email, "status", "Deactivated");
                    }
                  }}
                >
                  Deactivate {target.rowIds.length > 1 ? `(${target.rowIds.length})` : "user"}
                </RecordTable.MenuItem>
              </>
            )}
            empty={
              <EmptyState
                title="No matching users"
                description="Try adjusting your search or filter selections."
                onClear={clearAllFilters}
              />
            }
          />
        </div>
      </CardContent>

      <UserSheet
        user={openUser}
        onOpenChange={(open) => {
          if (!open) setOpenRowId(null);
        }}
        onSaveField={saveField}
      />
    </Card>
  );
}
