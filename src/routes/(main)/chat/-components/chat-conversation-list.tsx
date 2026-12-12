import { cn } from "cn";
import { ChevronDown, Filter, PanelRightClose, PanelRightOpen, Pin } from "lucide-react";

import { EmptyState } from "@/components/blocks";
import { Avatar, AvatarBadge, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { useSidebar } from "@/components/ui/sidebar";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { demoFeedback } from "@/lib/demo-feedback";
import { getInitials } from "@/lib/utils";

import type { Conversation } from "./data";
import { useChat, useChatData } from "./use-chat";

interface ChatConversationListProps {
  onClear: () => void;
  conversations: Conversation[];
  onSelectConversation?: (conversation: Conversation) => void;
  className?: string;
  inert?: boolean;
}

export function ChatConversationList({
  conversations,
  onClear,
  onSelectConversation,
  className,
  inert,
}: ChatConversationListProps) {
  const [chat, setChat] = useChat();
  const { display } = useChatData();
  const { state, toggleSidebar } = useSidebar();
  const isCollapsed = state === "collapsed";

  const conversationGroups = conversations.reduce<
    Array<{ group: Conversation["group"]; conversations: Conversation[] }>
  >((groups, conversation) => {
    const group = groups.find((item) => item.group === conversation.group);
    if (group) {
      group.conversations.push(conversation);
    } else {
      groups.push({ group: conversation.group, conversations: [conversation] });
    }
    return groups;
  }, []);

  return (
    <div inert={inert} aria-hidden={inert} className={cn("bg-card flex h-full flex-col gap-3 pt-3", className)}>
      <div className="flex items-center justify-between gap-4 px-2 py-0.5">
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label="Toggle chat navigation"
            onClick={toggleSidebar}
            className="[&_svg]:transition-transform [&_svg]:duration-200"
          >
            {isCollapsed ? <PanelRightClose /> : <PanelRightOpen />}
          </Button>
          <Separator orientation="vertical" className="mr-1.5 h-4 data-vertical:self-center" />
          <h2 className="text-xl leading-none font-medium">Inbox</h2>
        </div>
        <div className="flex items-center gap-2">
          <Button
            onClick={() => demoFeedback("Filter conversations")}
            variant="ghost"
            size="icon-sm"
            aria-label="Filter conversations"
          >
            <Filter />
          </Button>
        </div>
      </div>

      <Separator />

      <Tabs defaultValue="all" onValueChange={(value) => demoFeedback(`Conversation status · ${value}`)}>
        <TabsList variant="line" className="w-full border-b px-0 **:data-[slot=tabs-trigger]:border-x-0">
          <TabsTrigger className="text-muted-foreground" value="all">
            All
            <span className="text-muted-foreground text-xs">{`(${display.counts.all})`}</span>
          </TabsTrigger>
          <TabsTrigger className="text-muted-foreground" value="open">
            Open
            <span className="text-muted-foreground text-xs">{`(${display.counts.open})`}</span>
          </TabsTrigger>
          <TabsTrigger className="text-muted-foreground" value="snoozed">
            Snoozed
            <span className="text-muted-foreground text-xs">{`(${display.counts.snoozed})`}</span>
          </TabsTrigger>
          <TabsTrigger className="text-muted-foreground" value="closed">
            Closed
          </TabsTrigger>
        </TabsList>
      </Tabs>

      <div className="flex min-h-0 flex-1 flex-col">
        <ScrollArea className="**:data-[slot=scroll-area-viewport]:scroll-fade h-full min-h-0 flex-1 overflow-hidden [&_[data-orientation=vertical][data-slot=scroll-area-scrollbar]]:w-1.5">
          <div className="flex flex-col gap-3 pt-0">
            {!conversationGroups.length && <EmptyState title="No matching conversations" onClear={onClear} />}
            {conversationGroups.map(({ group, conversations }) => (
              <Collapsible key={group} defaultOpen>
                <CollapsibleTrigger className="text-muted-foreground hover:text-foreground flex w-full items-center justify-between gap-1 px-3 py-2 text-xs font-medium [&[data-panel-open]>svg]:rotate-180">
                  {group}
                  <ChevronDown className="size-3 transition-transform" />
                </CollapsibleTrigger>
                <CollapsibleContent>
                  <div className="flex flex-col gap-1 px-2">
                    {conversations.map((conversation) => {
                      const isSelected = chat.selected === conversation.id;

                      return (
                        <button
                          key={conversation.id}
                          type="button"
                          className={cn(
                            "w-full overflow-hidden rounded-lg px-2.5 py-2.5 text-left transition-colors ring-inset",
                            isSelected ? "bg-muted ring-border ring-1" : "hover:bg-muted/75",
                          )}
                          data-conversation-id={conversation.id}
                          aria-pressed={isSelected}
                          onClick={() => {
                            setChat({ selected: conversation.id });
                            onSelectConversation?.(conversation);
                          }}
                        >
                          <div className="flex min-w-0 items-start gap-2.5">
                            <Avatar className="shrink-0 **:data-[slot=avatar-badge]:size-2.5">
                              <AvatarFallback
                                className={cn(
                                  "text-foreground text-xs transition-colors duration-200",
                                  isSelected && "bg-background/50",
                                )}
                              >
                                {getInitials(conversation.name)}
                              </AvatarFallback>
                              {conversation.isOnline && (
                                <AvatarBadge className="bg-success">
                                  <span className="sr-only">Online</span>
                                </AvatarBadge>
                              )}
                            </Avatar>

                            <div className="w-0 flex-1 overflow-hidden">
                              <div className="flex w-full items-center justify-between gap-2">
                                <div className="truncate text-sm leading-5 font-medium">{conversation.name}</div>
                                <span className="text-muted-foreground text-xs leading-5 text-nowrap">
                                  {conversation.time}
                                </span>
                              </div>
                              <div className="flex min-w-0 items-end gap-2">
                                <div className="w-0 flex-1 overflow-hidden">
                                  <div className="text-foreground truncate text-xs leading-4 font-medium">
                                    {conversation.subject}
                                  </div>
                                  <div className="text-muted-foreground truncate text-xs leading-4">
                                    {conversation.preview}
                                  </div>
                                </div>

                                <div className="flex items-center gap-1">
                                  {conversation.group === "Pinned" && (
                                    <div className="grid size-5 place-items-center">
                                      <Pin className="size-3" aria-label="Pinned" />
                                    </div>
                                  )}

                                  {conversation.isUnread && (
                                    <div className="bg-primary text-primary-foreground grid size-5 place-items-center rounded-full text-xs">
                                      <span className="sr-only">Unread messages: </span>
                                      {conversation.unreadCount}
                                    </div>
                                  )}
                                </div>
                              </div>
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </CollapsibleContent>
              </Collapsible>
            ))}
          </div>
        </ScrollArea>
      </div>
    </div>
  );
}
