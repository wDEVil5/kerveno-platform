"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export type NavItem = { href: string; label: string; badge?: number };

export function AdminNav({ items }: { items: NavItem[] }) {
  const pathname = usePathname();
  return (
    <nav aria-label="Principal" className="flex gap-1">
      {items.map((i) => {
        const active = i.href === "/admin" ? pathname === "/admin" : pathname.startsWith(i.href);
        return (
          <Link
            key={i.href}
            href={i.href}
            aria-current={active ? "page" : undefined}
            className={`relative flex min-h-10 items-center gap-1.5 whitespace-nowrap rounded-kv-sm px-3 text-sm transition-colors duration-200 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent ${
              active
                ? "bg-soft font-medium text-foreground"
                : "text-muted hover:bg-soft/70 hover:text-foreground"
            }`}
          >
            {i.label}
            {!!i.badge && (
              <span className="rounded-full bg-accent px-1.5 text-xs font-medium tabular-nums text-surface" aria-label={`${i.badge} por atender`}>
                {i.badge}
              </span>
            )}
          </Link>
        );
      })}
    </nav>
  );
}
