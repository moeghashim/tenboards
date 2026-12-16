import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { USER_ROLES, USER_STATUSES } from "@/server/data/users-schema";

import type { UserRow } from "./data";

function formatLastActive(minutes: number) {
  if (minutes < 1) return "Active now";
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} hr ago`;
  const days = Math.floor(hours / 24);
  return `${days} d ago`;
}

export function UserSheet({
  user,
  onOpenChange,
  onSaveField,
}: {
  user: UserRow | null;
  onOpenChange: (open: boolean) => void;
  onSaveField: (email: string, field: "name" | "role" | "status", value: string) => Promise<void>;
}) {
  const [name, setName] = useState(user?.name ?? "");
  const [savingName, setSavingName] = useState(false);

  useEffect(() => {
    setName(user?.name ?? "");
  }, [user]);

  return (
    <Sheet open={user !== null} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-full overflow-y-auto sm:max-w-md">
        {user && (
          <>
            <SheetHeader>
              <SheetTitle>{user.name}</SheetTitle>
              <SheetDescription>{user.email}</SheetDescription>
            </SheetHeader>

            <div className="flex flex-1 flex-col gap-4 px-4">
              <form
                className="flex flex-col gap-2"
                onSubmit={async (event) => {
                  event.preventDefault();
                  setSavingName(true);
                  try {
                    await onSaveField(user.email, "name", name);
                  } finally {
                    setSavingName(false);
                  }
                }}
              >
                <Label htmlFor="user-sheet-name">Name</Label>
                <div className="flex gap-2">
                  <Input
                    id="user-sheet-name"
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    disabled={savingName}
                  />
                  <Button type="submit" size="sm" disabled={savingName || name.trim() === user.name}>
                    Save
                  </Button>
                </div>
              </form>

              <div className="flex flex-col gap-2">
                <Label htmlFor="user-sheet-role">Role</Label>
                <Select
                  value={user.role}
                  onValueChange={(value) => {
                    if (value && value !== user.role) {
                      void onSaveField(user.email, "role", value);
                    }
                  }}
                >
                  <SelectTrigger id="user-sheet-role" className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {USER_ROLES.map((role) => (
                      <SelectItem key={role} value={role}>
                        {role}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="flex flex-col gap-2">
                <Label htmlFor="user-sheet-status">Status</Label>
                <Select
                  value={user.status}
                  onValueChange={(value) => {
                    if (value && value !== user.status) {
                      void onSaveField(user.email, "status", value);
                    }
                  }}
                >
                  <SelectTrigger id="user-sheet-status" className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {USER_STATUSES.map((status) => (
                      <SelectItem key={status} value={status}>
                        {status}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <Separator />

              <dl className="grid grid-cols-1 gap-3 text-sm">
                <div>
                  <dt className="text-muted-foreground text-xs">Email</dt>
                  <dd className="mt-0.5 font-medium break-all">{user.email}</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground text-xs">Team</dt>
                  <dd className="mt-0.5">{user.team}</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground text-xs">Workspaces</dt>
                  <dd className="mt-0.5">{user.workspace.join(", ") || "None"}</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground text-xs">Joined date</dt>
                  <dd className="mt-0.5 tabular-nums">{user.joinedDate}</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground text-xs">Last active</dt>
                  <dd className="mt-0.5">{formatLastActive(user.lastActive)}</dd>
                </div>
              </dl>
            </div>

            <SheetFooter>
              <Button variant="outline" onClick={() => onOpenChange(false)}>
                Close
              </Button>
            </SheetFooter>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
