"use client";

import { Shield, Bell, User, ChevronDown, Lock } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";

export function AppHeader() {
  return (
    <header className="flex h-16 items-center justify-between border-b border-border bg-card px-6">
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary shadow-sm">
            <Shield className="h-5 w-5 text-primary-foreground" />
          </div>
          <div className="flex flex-col">
            <span className="text-sm font-semibold leading-tight text-foreground">Claims Ops Copilot</span>
            <span className="text-[10px] leading-tight text-muted-foreground">Invisible prototype console</span>
          </div>
        </div>

        <div className="hidden items-center gap-2 rounded-full border border-border bg-muted/40 px-3 py-1.5 text-xs text-muted-foreground md:flex">
          <Lock className="h-3 w-3" />
          <span>PHI-Sensitive Workspace</span>
          <span className="text-muted-foreground/60">•</span>
          <span>Access Logged</span>
        </div>

        <Badge variant="outline" className="hidden border-primary/20 bg-primary/10 text-primary md:inline-flex">
          Demo Mode
        </Badge>
      </div>
      
      <div className="flex items-center gap-3">
        <Button
          variant="ghost"
          size="icon-sm"
          className="relative"
          onClick={() =>
            toast({
              title: "Demo workspace status",
              description: "All activity is running against staged claim data inside a local-only prototype.",
            })
          }
        >
          <Bell className="w-4 h-4" />
          <span className="absolute -top-0.5 -right-0.5 w-2 h-2 bg-primary rounded-full" />
        </Button>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="sm" className="gap-2">
              <div className="w-6 h-6 bg-muted rounded-full flex items-center justify-center">
                <User className="w-4 h-4 text-muted-foreground" />
              </div>
              <span className="text-sm">Sarah Chen</span>
              <Badge variant="secondary" className="text-[10px] py-0">Adjuster</Badge>
              <ChevronDown className="w-3 h-3 text-muted-foreground" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-48">
            <DropdownMenuItem>My Profile</DropdownMenuItem>
            <DropdownMenuItem>Preferences</DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem>Sign Out</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
