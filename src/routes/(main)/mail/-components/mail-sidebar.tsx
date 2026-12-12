import * as React from "react";

import { cn } from "cn";
import { Check, EllipsisVertical, LogOut, PenLine, Settings2, UserPlus, UsersRound } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Separator } from "@/components/ui/separator";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { demoFeedback } from "@/lib/demo-feedback";
import { getInitials } from "@/lib/utils";

import { type MailAccount, type MailNavItem, mailNavigation as navigation } from "./data";
import { useMailData } from "./use-mail";

export function MailSidebar() {
  const { accounts, counts } = useMailData();
  const mailNavigation = Object.fromEntries(
    Object.entries(navigation).map(([key, items]) => [
      key,
      items.map((item) => ({ ...item, label: counts.find((c) => c.id === item.id)?.label })),
    ]),
  ) as typeof navigation;
  const { state } = useSidebar();
  const isCollapsed = state === "collapsed";
  const [selectedId, setSelectedId] = React.useState(accounts[0]?.id);
  const selectedAccount = accounts.find((a) => a.id === selectedId) ?? accounts[0];
  const setSelectedAccount = (a: MailAccount) => setSelectedId(a.id);
  if (!selectedAccount) return null;

  return (
    <Sidebar collapsible="icon" className="**:data-[sidebar=sidebar]:bg-muted absolute inset-y-0 h-full">
      <SidebarHeader className="gap-3 py-3 pb-1">
        <div className="flex items-center justify-between">
          {isCollapsed ? (
            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    className={accountTriggerClassName}
                    aria-label={`Open ${selectedAccount.label} menu`}
                  />
                }
              >
                <AccountMarker account={selectedAccount} isSelected />
              </DropdownMenuTrigger>
              <AccountMenuContent
                selectedAccountId={selectedAccount.id}
                onSelectAccount={setSelectedAccount}
                showAccounts
                side="right"
                align="start"
              />
            </DropdownMenu>
          ) : (
            <>
              <ToggleGroup
                aria-label="Mail account"
                value={[String(selectedAccount.id)]}
                onValueChange={(value) => {
                  const account = accounts.find((item) => item.id === Number(value[0]));

                  if (account) {
                    setSelectedAccount(account);
                  }
                }}
                spacing={2}
              >
                {accounts.map((account) => (
                  <ToggleGroupItem
                    key={account.id}
                    className={accountTriggerClassName}
                    value={String(account.id)}
                    aria-label={`Select ${account.label}`}
                  >
                    <AccountMarker account={account} />
                  </ToggleGroupItem>
                ))}
              </ToggleGroup>

              <DropdownMenu>
                <DropdownMenuTrigger render={<Button variant="ghost" size="icon-sm" aria-label="Open account menu" />}>
                  <EllipsisVertical />
                </DropdownMenuTrigger>
                <AccountMenuContent selectedAccountId={selectedAccount.id} onSelectAccount={setSelectedAccount} />
              </DropdownMenu>
            </>
          )}
        </div>

        <Separator />

        <div className="flex flex-col gap-1.5 group-data-[state=collapsed]:hidden">
          <div className="text-sm leading-none font-medium">{selectedAccount.label}</div>
          <div className="text-muted-foreground truncate text-sm leading-none">{selectedAccount.email}</div>
        </div>

        <Button
          onClick={() => demoFeedback("New email")}
          size={isCollapsed ? "icon-sm" : "sm"}
          variant="outline"
          aria-label="New email"
          className="group-data-[state=expanded]:w-full"
        >
          <PenLine data-icon="inline-start" />
          <span className="group-data-[state=collapsed]:hidden">New email</span>
        </Button>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarMenu className="gap-1">{mailNavigation.navMain.map(renderNavItem)}</SidebarMenu>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupLabel className="font-normal">Folders</SidebarGroupLabel>
          <SidebarMenu className="gap-1">{mailNavigation.folders.map(renderNavItem)}</SidebarMenu>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter>
        <SidebarMenu className="gap-1">{mailNavigation.navFooter.map(renderNavItem)}</SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}

function renderNavItem(nav: MailNavItem) {
  return (
    <SidebarMenuItem key={nav.id}>
      <SidebarMenuButton
        onClick={() => demoFeedback(nav.title)}
        className="[&_svg]:size-3.5"
        size="sm"
        isActive={nav.isActive}
        tooltip={nav.title}
      >
        <nav.icon />
        <span className="font-medium">{nav.title}</span>
      </SidebarMenuButton>
      {nav.label && <SidebarMenuBadge className="font-medium">{nav.label}</SidebarMenuBadge>}
    </SidebarMenuItem>
  );
}

const accountTriggerClassName = cn(
  "relative size-7 min-w-7 rounded-sm p-0 transition-colors",
  "bg-background text-foreground hover:bg-muted text-xs",
  "aria-pressed:bg-primary aria-pressed:text-primary-foreground",
  "aria-pressed:ring-primary aria-pressed:ring",
);

type Account = MailAccount;

function AccountMarker({ account, isSelected = false }: { account: Account; isSelected?: boolean }) {
  return (
    <>
      {getInitials(account.label).slice(0, 1)}
      <span
        className={cn(
          "text-primary-foreground ring-background bg-primary absolute right-0 bottom-0 z-10 hidden size-2.5 items-center justify-center rounded-full ring-[1.25px] group-aria-pressed/toggle:flex",
          isSelected && "flex",
        )}
      >
        <Check className="size-2" />
      </span>
    </>
  );
}

function AccountMenuContent({
  selectedAccountId,
  onSelectAccount,
  showAccounts = false,
  ...props
}: {
  selectedAccountId: number;
  onSelectAccount: (account: Account) => void;
  showAccounts?: boolean;
} & Pick<React.ComponentProps<typeof DropdownMenuContent>, "align" | "side">) {
  const { accounts } = useMailData();
  return (
    <DropdownMenuContent className="w-56" {...props}>
      {showAccounts && (
        <>
          <DropdownMenuGroup>
            <DropdownMenuLabel>Accounts</DropdownMenuLabel>
            <DropdownMenuRadioGroup
              value={String(selectedAccountId)}
              onValueChange={(value) => {
                const account = accounts.find((item) => item.id === Number(value));

                if (account) {
                  onSelectAccount(account);
                }
              }}
            >
              {accounts.map((account) => (
                <DropdownMenuRadioItem key={account.id} value={String(account.id)} closeOnClick>
                  <div className="flex min-w-0 flex-col">
                    <span>{account.label}</span>
                    <span className="text-muted-foreground truncate text-xs">{account.email}</span>
                  </div>
                </DropdownMenuRadioItem>
              ))}
            </DropdownMenuRadioGroup>
          </DropdownMenuGroup>
          <DropdownMenuSeparator />
        </>
      )}
      <DropdownMenuGroup>
        <DropdownMenuItem onClick={() => demoFeedback("Add account")}>
          <UserPlus />
          Add account
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => demoFeedback("Manage accounts")}>
          <UsersRound />
          Manage accounts
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => demoFeedback("Account settings")}>
          <Settings2 />
          Account settings
        </DropdownMenuItem>
      </DropdownMenuGroup>
      <DropdownMenuSeparator />
      <DropdownMenuGroup>
        <DropdownMenuItem onClick={() => demoFeedback("Sign out")}>
          <LogOut />
          Sign out
        </DropdownMenuItem>
      </DropdownMenuGroup>
    </DropdownMenuContent>
  );
}
