import { BookOpen, LayoutGrid, BarChart3, Lightbulb, PenLine, FileText, CalendarCheck } from "lucide-react";

export const appNavigation = [
  { to: "/", label: "Home", icon: BookOpen },
  { to: "/course", label: "Course", icon: LayoutGrid },
  { to: "/challenge", label: "Challenge", icon: CalendarCheck },
  { to: "/progress", label: "Progress", icon: BarChart3 },
  { to: "/concepts", label: "Key Concepts", icon: Lightbulb },
  { to: "/authors-note", label: "Author's Note", icon: PenLine },
  { to: "/workbooks", label: "Workbooks", icon: FileText },
];