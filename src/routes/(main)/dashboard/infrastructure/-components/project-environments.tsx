import { cn } from "cn";
import {
  ArrowUpDown,
  Bell,
  ChevronDown,
  CircleDashed,
  CircleGauge,
  Clock3,
  Copy,
  EllipsisVertical,
  FileText,
  Plus,
  RefreshCw,
  Settings,
  SquareTerminal,
  Terminal,
} from "lucide-react";

import { SimpleIcon } from "@/components/simple-icon";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { demoFeedback } from "@/lib/demo-feedback";

import type { InfrastructureEnvironment, InfrastructureGroup } from "./infrastructure-data";

export function ProjectEnvironments({ group }: { group: InfrastructureGroup }) {
  return (
    <Collapsible
      defaultOpen
      className="bg-card text-card-foreground flex flex-col overflow-hidden rounded-xl border py-3 data-open:gap-3 data-open:pb-0"
    >
      <div className="flex flex-col gap-2 px-4 sm:flex-row sm:items-center">
        <CollapsibleTrigger
          render={
            <Button
              variant="ghost"
              className="group -ml-2 h-auto w-full justify-start gap-2 px-2 py-1 hover:bg-transparent aria-expanded:bg-transparent sm:flex-1"
            />
          }
        >
          <ChevronDown className="group-data-panel-open:rotate-180" />
          <div className="flex min-w-0 flex-wrap items-baseline gap-1.5 text-left whitespace-normal">
            <span className="shrink-0 leading-none font-medium">{group.organization}</span>
            <span className="text-muted-foreground min-w-0 text-sm wrap-break-word">({group.name})</span>
          </div>
        </CollapsibleTrigger>
        <div className="flex w-full items-center justify-between gap-2 sm:ml-auto sm:w-auto sm:justify-end">
          <Button onClick={() => demoFeedback("Add Environment")} variant="ghost" size="sm" className="-ml-1.5 sm:ml-0">
            <Plus data-icon="inline-start" />
            Add Environment
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger
              render={<Button aria-label={`Project actions for ${group.name}`} variant="outline" size="icon-sm" />}
            >
              <EllipsisVertical />
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-28" align="end">
              <DropdownMenuGroup>
                {group.rows.length > 0 ? (
                  <DropdownMenuItem onClick={() => demoFeedback("Activity Logs")}>
                    <FileText />
                    Activity Logs
                  </DropdownMenuItem>
                ) : null}
                <DropdownMenuItem onClick={() => demoFeedback("Open Console")}>
                  <Terminal />
                  Open Console
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => demoFeedback("Project Settings")}>
                  <Settings />
                  Project Settings
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => demoFeedback("Sync Status")}>
                  <RefreshCw />
                  Sync Status
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => demoFeedback("Manage Alerts")}>
                  <Bell />
                  Manage Alerts
                </DropdownMenuItem>
              </DropdownMenuGroup>
              <DropdownMenuSeparator />
              <DropdownMenuGroup>
                <DropdownMenuItem onClick={() => demoFeedback("Copy Project ID")}>
                  <Copy />
                  Copy Project ID
                </DropdownMenuItem>
              </DropdownMenuGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      <CollapsibleContent>
        {group.rows.length > 0 ? <EnvironmentTable rows={group.rows} /> : <EmptyProjectState />}
      </CollapsibleContent>
    </Collapsible>
  );
}

function EnvironmentTable({ rows }: { rows: InfrastructureEnvironment[] }) {
  return (
    <div className="[&::-webkit-scrollbar-thumb]:bg-border scrollbar-thin [scrollbar-color:var(--border)_transparent] overflow-x-auto **:data-[slot=table-container]:overflow-visible [&::-webkit-scrollbar]:h-1 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-track]:bg-transparent">
      <Table className="block w-full **:data-[slot='table-cell']:px-5 **:data-[slot='table-head']:px-5 md:table md:min-w-[1180px] md:table-fixed">
        <colgroup className="hidden md:table-column-group">
          <col className="w-64" />
          <col className="w-28" />
          <col className="w-28" />
          <col className="w-24" />
          <col className="w-24" />
          <col className="w-24" />
          <col className="w-64" />
          <col className="w-44" />
          <col className="w-14" />
        </colgroup>
        <TableHeader className="bg-muted/50 hidden md:table-header-group [&_tr]:border-y">
          <TableRow>
            <TableHead className="font-medium">
              <span className="inline-flex items-center gap-1">
                Domain <ArrowUpDown className="size-4" />
              </span>
            </TableHead>
            <TableHead>Platform</TableHead>
            <TableHead>Environment</TableHead>
            <TableHead>Health</TableHead>
            <TableHead>Latency</TableHead>
            <TableHead>Uptime</TableHead>
            <TableHead>Resources</TableHead>
            <TableHead>Server</TableHead>
            <TableHead>
              <span className="sr-only">Actions</span>
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody className="block **:data-[slot='table-row']:hover:bg-transparent md:table-row-group">
          {rows.map((row) => (
            <TableRow key={row.domain} className="grid grid-cols-2 gap-y-1 border-t py-3 md:table-row md:py-0">
              <TableCell className="col-span-2 block min-w-0 whitespace-normal md:table-cell">
                <span className="text-muted-foreground mb-1 block text-xs md:hidden">Domain</span>
                <span className="block font-medium wrap-anywhere" title={row.domain}>
                  {row.domain}
                </span>
              </TableCell>
              <TableCell className="block min-w-0 whitespace-normal md:table-cell">
                <span className="text-muted-foreground mb-1 block text-xs md:hidden">Platform</span>
                <span className="text-muted-foreground flex items-center gap-2 font-medium">
                  <SimpleIcon icon={row.platform.icon} className="size-4 fill-current" />
                  {row.platform.name}
                </span>
              </TableCell>
              <TableCell className="block min-w-0 whitespace-normal md:table-cell">
                <span className="text-muted-foreground mb-1 block text-xs md:hidden">Environment</span>
                <Badge
                  variant={row.environment === "Expired" ? "destructive" : "secondary"}
                  className={cn(
                    "rounded-sm px-1.5 py-0.5",
                    row.environment === "Production" && "bg-success-surface text-success",
                    row.environment === "Staging" && "bg-info-surface text-info",
                  )}
                >
                  {row.environment}
                </Badge>
              </TableCell>
              <TableCell className="block min-w-0 whitespace-normal md:table-cell">
                <span className="text-muted-foreground mb-1 block text-xs md:hidden">Health</span>
                <Badge
                  variant={row.status === "Online" ? "secondary" : "destructive"}
                  className={cn(
                    "rounded-sm px-1.5 py-0.5",
                    row.status === "Online" && "bg-success-surface text-success",
                  )}
                >
                  <span
                    className={cn("size-1.5 rounded-full", row.status === "Online" ? "bg-success" : "bg-destructive")}
                  />
                  {row.status}
                </Badge>
              </TableCell>
              <TableCell className="block min-w-0 whitespace-normal md:table-cell">
                <span className="text-muted-foreground mb-1 block text-xs md:hidden">Latency</span>
                <span className="text-muted-foreground inline-flex items-center gap-1.5 tabular-nums">
                  <CircleGauge className="size-4" />
                  {row.latency}
                </span>
              </TableCell>
              <TableCell className="block min-w-0 whitespace-normal md:table-cell">
                <span className="text-muted-foreground mb-1 block text-xs md:hidden">Uptime</span>
                <span className="text-muted-foreground inline-flex items-center gap-1.5 tabular-nums">
                  <Clock3 className="size-4" />
                  {row.uptime}
                </span>
              </TableCell>
              <TableCell className="col-span-2 block min-w-0 whitespace-normal md:table-cell">
                <span className="text-muted-foreground mb-1 block text-xs md:hidden">Resources</span>
                <div className="grid grid-cols-3 gap-3">
                  <ResourceMeter label="CPU" value={row.resources.cpu} />
                  <ResourceMeter label="RAM" value={row.resources.ram} />
                  <ResourceMeter label="Disk" value={row.resources.disk} />
                </div>
              </TableCell>
              <TableCell className="col-span-2 block min-w-0 whitespace-normal md:table-cell">
                <span className="text-muted-foreground mb-1 block text-xs md:hidden">Server</span>
                <span className="flex flex-col font-medium">
                  {row.server}
                  <span className="text-muted-foreground flex items-center gap-1.5 text-xs">
                    {row.countryCode} · {row.plan}
                  </span>
                </span>
              </TableCell>
              <TableCell className="block min-w-0 whitespace-normal md:table-cell">
                <span className="text-muted-foreground mb-1 block text-xs md:hidden">Actions</span>
                <DropdownMenu>
                  <DropdownMenuTrigger
                    render={
                      <Button
                        aria-label={`Environment actions for ${row.domain}`}
                        variant="ghost"
                        size="icon-sm"
                        className="-mr-2"
                      />
                    }
                  >
                    <SquareTerminal />
                  </DropdownMenuTrigger>
                  <DropdownMenuContent className="w-28" align="end">
                    <DropdownMenuGroup>
                      <DropdownMenuItem onClick={() => demoFeedback("View Logs")}>
                        <FileText />
                        View Logs
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => demoFeedback("Open Console")}>
                        <Terminal />
                        Open Console
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => demoFeedback("Restart")}>
                        <RefreshCw />
                        Restart
                      </DropdownMenuItem>
                    </DropdownMenuGroup>
                    <DropdownMenuSeparator />
                    <DropdownMenuGroup>
                      <DropdownMenuItem onClick={() => demoFeedback("Copy URL")}>
                        <Copy />
                        Copy URL
                      </DropdownMenuItem>
                    </DropdownMenuGroup>
                  </DropdownMenuContent>
                </DropdownMenu>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

function ResourceMeter({ label, value }: { label: string; value: number }) {
  const isCritical = value >= 70;
  const isWarning = value >= 55;

  return (
    <span className="min-w-0 space-y-1">
      <span className="flex items-baseline justify-between gap-2 text-xs">
        <span className="text-muted-foreground font-medium">{label}</span>
        <span
          className={cn(
            "text-success font-medium tabular-nums",
            isWarning && "text-warning",
            isCritical && "text-destructive",
          )}
        >
          {value}%
        </span>
      </span>
      <span className="bg-muted block h-1.5 overflow-hidden rounded-full">
        <span
          className={cn(
            "bg-success block h-full rounded-full",
            isWarning && "bg-warning",
            isCritical && "bg-destructive",
          )}
          style={{ width: `${value}%` }}
        />
      </span>
    </span>
  );
}

function EmptyProjectState() {
  return (
    <div className="bg-muted/50 flex min-h-24 items-center justify-center border-t p-4">
      <div className="flex items-center gap-2">
        <CircleDashed className="size-4" />
        <p className="text-sm font-medium">No environments in this project</p>
      </div>
    </div>
  );
}
