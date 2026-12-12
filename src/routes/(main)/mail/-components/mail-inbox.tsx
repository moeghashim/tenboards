import { useState } from "react";

import { Ellipsis, RotateCcw, Search, SlidersHorizontal } from "lucide-react";

import { EmptyState } from "@/components/blocks";
import { Button } from "@/components/ui/button";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";
import { Separator } from "@/components/ui/separator";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { demoFeedback } from "@/lib/demo-feedback";

import type { Mail } from "./data";
import { MailList } from "./mail-list";

interface MailInboxProps {
  mails: Mail[];
  onSelectMail?: (mail: Mail) => void;
}

export function MailInbox({ mails, onSelectMail }: MailInboxProps) {
  const [query, setQuery] = useState("");
  const results = mails.filter((mail) =>
    [mail.subject, mail.from.name, mail.from.email, mail.body]
      .join(" ")
      .toLowerCase()
      .includes(query.trim().toLowerCase()),
  );
  const pinnedMails = results.filter((mail) => mail.isPinned);
  const unpinnedMails = results.filter((mail) => !mail.isPinned);

  return (
    <div className="bg-card flex h-full min-h-0 min-w-0 flex-col gap-3 pt-3">
      <div className="flex items-center justify-between gap-3 px-3">
        <div className="flex items-center">
          <SidebarTrigger />
          <Separator orientation="vertical" className="mr-2 ml-1 h-4 data-vertical:self-center" />
          <h1 className="text-xl leading-none font-medium">Inbox</h1>
        </div>
        <div className="flex items-center gap-2">
          <Button onClick={() => demoFeedback("Filter inbox")} variant="ghost" size="icon-sm" aria-label="Filter inbox">
            <SlidersHorizontal />
          </Button>
          <Button
            onClick={() => demoFeedback("Refresh inbox")}
            variant="ghost"
            size="icon-sm"
            aria-label="Refresh inbox"
          >
            <RotateCcw />
          </Button>
          <Button
            onClick={() => demoFeedback("More inbox actions")}
            variant="ghost"
            size="icon-sm"
            aria-label="More inbox actions"
          >
            <Ellipsis />
          </Button>
        </div>
      </div>

      <div className="px-3">
        <Separator />
      </div>

      <div className="px-3">
        <InputGroup className="h-7 w-full rounded-md">
          <InputGroupInput
            className="h-7"
            aria-label="Search mail"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search mail..."
          />
          <InputGroupAddon>
            <Search />
          </InputGroupAddon>
        </InputGroup>
      </div>

      <div className="flex min-h-0 flex-1 flex-col gap-1.5">
        {results.length === 0 ? (
          <EmptyState title="No matching messages" onClear={() => setQuery("")} />
        ) : (
          <MailList
            groups={[
              {
                id: "pinned",
                title: "Pinned",
                items: pinnedMails,
              },
              {
                id: "inbox",
                title: "Inbox",
                items: unpinnedMails,
              },
            ]}
            onSelectMail={onSelectMail}
          />
        )}
      </div>
    </div>
  );
}
