import { cn } from "cn";
import { format } from "date-fns/format";
import {
  Archive,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  EllipsisVertical,
  Forward,
  MailOpen,
  Paperclip,
  Pin,
  Reply,
  ReplyAll,
  Send,
  Smile,
  Tag,
  Trash2,
  X,
} from "lucide-react";

import { SimpleIcon } from "@/components/simple-icon";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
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
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/components/ui/input-group";
import { Separator } from "@/components/ui/separator";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { demoFeedback } from "@/lib/demo-feedback";

import { attachmentIcons, type Mail } from "./data";
import { useMail } from "./use-mail";

interface MailDisplayProps {
  mail: Mail | null;
  onClose?: () => void;
}

export function MailView({ mail, onClose }: MailDisplayProps) {
  const [, setMail] = useMail();

  function handleClose() {
    setMail({ selected: null });
    onClose?.();
  }

  return (
    <div className="bg-card flex h-full min-h-0 min-w-0 flex-col gap-3 p-3">
      <div className="flex flex-wrap items-center gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <Tooltip>
            <TooltipTrigger
              render={<Button variant="ghost" size="icon-sm" aria-label="Close message" onClick={handleClose} />}
            >
              <X />
            </TooltipTrigger>
            <TooltipContent>Close message</TooltipContent>
          </Tooltip>
          <Separator className="h-4 data-vertical:self-center" orientation="vertical" />
          <div className="flex items-center gap-0">
            <Tooltip>
              <TooltipTrigger
                render={
                  <Button
                    onClick={() => demoFeedback("Previous message")}
                    variant="ghost"
                    size="icon-sm"
                    aria-label="Previous message"
                  />
                }
              >
                <ChevronLeft />
              </TooltipTrigger>
              <TooltipContent>Previous message</TooltipContent>
            </Tooltip>
            <Tooltip>
              <TooltipTrigger
                render={
                  <Button
                    onClick={() => demoFeedback("Next message")}
                    variant="ghost"
                    size="icon-sm"
                    aria-label="Next message"
                  />
                }
              >
                <ChevronRight />
              </TooltipTrigger>
              <TooltipContent>Next message</TooltipContent>
            </Tooltip>
          </div>
        </div>

        <div className="ml-auto flex items-center gap-2">
          <Tooltip>
            <TooltipTrigger
              render={
                <Button
                  onClick={() => demoFeedback("Pin thread")}
                  variant="ghost"
                  size="icon-sm"
                  aria-label="Pin thread"
                />
              }
            >
              <Pin />
            </TooltipTrigger>
            <TooltipContent>Pin thread</TooltipContent>
          </Tooltip>
          <Tooltip>
            <TooltipTrigger
              render={
                <Button onClick={() => demoFeedback("Archive")} variant="ghost" size="icon-sm" aria-label="Archive" />
              }
            >
              <Archive />
            </TooltipTrigger>
            <TooltipContent>Archive</TooltipContent>
          </Tooltip>
          <Tooltip>
            <TooltipTrigger
              render={
                <Button onClick={() => demoFeedback("Reply")} variant="ghost" size="icon-sm" aria-label="Reply" />
              }
            >
              <Reply />
            </TooltipTrigger>
            <TooltipContent>Reply</TooltipContent>
          </Tooltip>
          <Tooltip>
            <DropdownMenu>
              <TooltipTrigger
                render={
                  <DropdownMenuTrigger render={<Button variant="ghost" size="icon-sm" aria-label="More actions" />} />
                }
              >
                <EllipsisVertical />
              </TooltipTrigger>
              <DropdownMenuContent align="end" className="w-48">
                <DropdownMenuGroup>
                  <DropdownMenuItem onClick={() => demoFeedback("Reply all")}>
                    <ReplyAll />
                    Reply all
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => demoFeedback("Forward")}>
                    <Forward />
                    Forward
                  </DropdownMenuItem>
                </DropdownMenuGroup>
                <DropdownMenuSeparator />
                <DropdownMenuGroup>
                  <DropdownMenuItem onClick={() => demoFeedback("Mark as unread")}>
                    <MailOpen />
                    Mark as unread
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => demoFeedback("Add label")}>
                    <Tag />
                    Add label
                  </DropdownMenuItem>
                </DropdownMenuGroup>
              </DropdownMenuContent>
            </DropdownMenu>
            <TooltipContent>More actions</TooltipContent>
          </Tooltip>
          <Separator className="h-4 data-vertical:self-center" orientation="vertical" />
          <Tooltip>
            <TooltipTrigger
              render={
                <Button
                  onClick={() => demoFeedback("Move to trash")}
                  variant="ghost"
                  size="icon-sm"
                  aria-label="Move to trash"
                />
              }
            >
              <Trash2 className="text-destructive" />
            </TooltipTrigger>
            <TooltipContent>Move to trash</TooltipContent>
          </Tooltip>
        </div>
      </div>

      <Separator />

      <div className="flex min-h-0 flex-1 flex-col">
        {mail ? (
          <div className="flex min-h-0 flex-1 flex-col gap-3">
            <div className="space-y-1.5">
              <div className="text-base leading-snug font-medium wrap-break-word">{mail.subject}</div>

              <div className="text-muted-foreground text-xs leading-none">
                {format(new Date(mail.receivedAt), "EEE, d MMM yyyy, h:mm a")}
              </div>
            </div>

            <Separator />

            <div className="flex gap-2">
              <Avatar className="size-9 after:rounded-sm">
                <AvatarFallback className="bg-background rounded-sm">{mail.from.name[0]}</AvatarFallback>
              </Avatar>

              <div className="flex h-full min-w-0 flex-col gap-1 wrap-break-word">
                <div className="flex flex-wrap items-center gap-2">
                  <div className="text-xs">{mail.from.name}</div>
                  <Separator className="h-3 data-vertical:self-center" orientation="vertical" />
                  <div className="text-muted-foreground text-xs">{mail.from.email}</div>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <div className="text-muted-foreground text-xs">
                    To: <span className="text-foreground">{mail.to.map((recipient) => recipient.name).join(", ")}</span>
                  </div>

                  {mail.cc?.length ? (
                    <div className="text-muted-foreground text-xs">
                      Cc:{" "}
                      <span className="text-foreground">{mail.cc.map((recipient) => recipient.name).join(", ")}</span>
                    </div>
                  ) : null}
                </div>
              </div>
            </div>

            <Separator />

            {mail.attachments?.length ? (
              <>
                <Collapsible defaultOpen>
                  <CollapsibleTrigger
                    render={
                      <Button
                        variant="ghost"
                        size="sm"
                        className={cn(
                          "group text-muted-foreground p-0 font-normal",
                          "hover:text-muted-foreground hover:bg-transparent dark:hover:bg-transparent",
                          "data-[state=open]:text-muted-foreground data-[state=open]:bg-transparent",
                        )}
                      />
                    }
                  >
                    Attachments ({mail.attachments.length})
                    <ChevronDown className="group-data-[state=open]:rotate-180" />
                  </CollapsibleTrigger>

                  <CollapsibleContent>
                    <div className="flex flex-wrap gap-2">
                      {mail.attachments.map((attachment) => (
                        <Button
                          onClick={() => demoFeedback(`Open ${attachment.name}`)}
                          size="sm"
                          variant="secondary"
                          className="h-auto max-w-full py-1 whitespace-normal"
                          key={attachment.id}
                        >
                          <SimpleIcon icon={attachmentIcons[attachment.icon]} className="size-3 fill-current" />
                          <span className="min-w-0 font-normal wrap-break-word">{attachment.name}</span>
                          <span className="text-muted-foreground font-normal">{attachment.size}</span>
                        </Button>
                      ))}
                    </div>
                  </CollapsibleContent>
                </Collapsible>

                <Separator className="my-2" />
              </>
            ) : null}

            <div className="min-h-0 flex-1 overflow-y-auto text-sm leading-6 wrap-break-word whitespace-pre-wrap">
              {mail.body}
            </div>

            <div className="mt-auto flex flex-col gap-3">
              <Separator />
              <InputGroup>
                <InputGroupAddon align="inline-start">
                  <Reply />
                </InputGroupAddon>
                <InputGroupInput
                  aria-label="Reply message"
                  className="text-sm"
                  placeholder={`Reply ${mail.from.name}...`}
                />
                <InputGroupAddon className="gap-1" align="inline-end">
                  <InputGroupButton onClick={() => demoFeedback("Add emoji")} variant="ghost" aria-label="Add emoji">
                    <Smile />
                  </InputGroupButton>
                  <InputGroupButton
                    onClick={() => demoFeedback("Attach file")}
                    variant="ghost"
                    aria-label="Attach file"
                  >
                    <Paperclip />
                  </InputGroupButton>
                  <InputGroupButton onClick={() => demoFeedback("Send reply")} variant="ghost" aria-label="Send reply">
                    <Send />
                  </InputGroupButton>
                </InputGroupAddon>
              </InputGroup>
            </div>
          </div>
        ) : (
          <div className="text-muted-foreground grid h-full place-items-center text-sm">
            Select an email to read its message
          </div>
        )}
      </div>
    </div>
  );
}
