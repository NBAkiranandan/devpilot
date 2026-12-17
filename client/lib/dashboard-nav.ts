import {
  PanelsTopLeft,
  BookMarked,
  MessagesSquare,
  Settings2,
} from "lucide-react";
export const navigation = [
  { title: "Overview", href: "/dashboard/overview", icon: PanelsTopLeft },
  { title: "Repositories", href: "/dashboard", icon: BookMarked },
  {
    title: "Conversations",
    href: "/dashboard/conversations",
    icon: MessagesSquare,
  },
  { title: "Settings", href: "/dashboard/settings", icon: Settings2 },
];
