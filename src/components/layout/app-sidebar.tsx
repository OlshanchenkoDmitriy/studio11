"use client";

import { usePathname } from "next/navigation";
import {
  Sidebar,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import {
  FileText,
  History,
  Mic,
  Music,
  Wrench,
  PanelLeft,
} from "lucide-react";
import { Logo } from "@/components/icons/logo";
import Link from "next/link";
import { useSidebar } from "@/components/ui/sidebar";

const navItems = [
  { href: "/text-tools", icon: Wrench, label: "Инструменты", tooltip: "Инструменты" },
  { href: "/voice-input", icon: Mic, label: "Голосовой ввод", tooltip: "Голосовой ввод" },
  { href: "/editor", icon: FileText, label: "Редактор", tooltip: "Редактор" },
  { href: "/history", icon: History, label: "История", tooltip: "История" },
  { href: "/suno-editor", icon: Music, label: "Suno Editor", tooltip: "Suno Editor" },
];

export function AppSidebar() {
  const pathname = usePathname();
  const { isMobile } = useSidebar();

  return (
    <Sidebar>
      <SidebarHeader>
        <div className="flex items-center gap-2">
          <Logo className="size-6 text-primary" />
          <span className="text-lg font-semibold text-foreground">
            LinguaScribe
          </span>
          {isMobile && (
            <div className="ml-auto">
              <SidebarTrigger>
                <PanelLeft />
              </SidebarTrigger>
            </div>
          )}
        </div>
      </SidebarHeader>
      <SidebarMenu>
        {navItems.map((item) => (
          <SidebarMenuItem key={item.href}>
            <SidebarMenuButton
              asChild
              isActive={pathname === item.href}
              tooltip={item.tooltip}
            >
              <Link href={item.href}>
                <item.icon />
                <span>{item.label}</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        ))}
      </SidebarMenu>
    </Sidebar>
  );
}
