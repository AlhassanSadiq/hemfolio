"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { UsersRound, Plus, Scissors, UserRound } from "lucide-react";

export function MobileNav({ admin }: { admin: boolean }) {
  const pathname = usePathname();
  const items = [
    {
      href: "/",
      label: "Clients",
      icon: UsersRound,
      selected:
        pathname === "/" ||
        (pathname.startsWith("/clients/") && pathname !== "/clients/new"),
    },
    ...(admin
      ? [
          {
            href: "/clients/new",
            label: "New client",
            icon: Plus,
            selected: pathname === "/clients/new",
          },
          {
            href: "/team",
            label: "Tailors",
            icon: Scissors,
            selected: pathname === "/team",
          },
        ]
      : []),
    {
      href: "/settings",
      label: "Account",
      icon: UserRound,
      selected: pathname === "/settings",
    },
  ];
  return (
    <nav className="mobile-nav" aria-label="Mobile navigation">
      {items.map(({ href, label, icon: Icon, selected }) => (
        <Link
          key={href}
          href={href}
          aria-current={selected ? "page" : undefined}
          className={selected ? "selected" : ""}
        >
          <span className="mobile-nav-icon">
            <Icon size={21} strokeWidth={selected ? 2 : 1.6} />
          </span>
          <span>{label}</span>
        </Link>
      ))}
    </nav>
  );
}
