
import { FileText, History, Mic, Music, Wrench } from "lucide-react";

export const navItems = [
    { href: "/voice-input", icon: Mic, label: "Голосовой ввод", tooltip: "Голосовой ввод" },
    { href: "/editor", icon: FileText, label: "Редактор", tooltip: "Редактор" },
    { href: "/text-tools", icon: Wrench, label: "Инструменты", tooltip: "Инструменты" },
    { href: "/history", icon: History, label: "История", tooltip: "История" },
    { href: "/suno-editor", icon: Music, label: "Suno Editor", tooltip: "Suno Editor" },
];
