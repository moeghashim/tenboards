import { Link } from "@tanstack/react-router";

import { ChevronDown, PackagePlus, Plus } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export function NewMenu() {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button variant="outline" size="sm" className="hidden gap-1 sm:inline-flex">
            <Plus data-icon="inline-start" aria-hidden="true" />
            <span>New</span>
            <ChevronDown className="text-muted-foreground size-3" aria-hidden="true" />
          </Button>
        }
      />
      <DropdownMenuContent align="end" sideOffset={6} className="w-48">
        <DropdownMenuGroup>
          <DropdownMenuItem render={<Link to="/dashboard/products" search={{ new: "1" }} />}>
            <PackagePlus aria-hidden="true" />
            <span>New product</span>
          </DropdownMenuItem>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
