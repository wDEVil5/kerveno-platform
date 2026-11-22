"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export type NavItem = { href: string; label: string; badge?: number };

export function AdminNav({ items }: { items: NavItem[] }) {
  const pathname = usePathname();
  return (
    <nav aria-label="Principal" className="flex">
      {items.map((i) => {
        const active = i.href === "/admin" ? pathname === "/admin" : pathname.startsWith(i.href);
        return (
          <Link
            key={i.href}
            href={i.href}
            aria-current={active ? "page" : undefined}
            className={`relative flex items-center gap-1.5 whitespace-nowrap px-3 py-3.5 text-sm focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent ${
              active
                ? "font-medium text-foreground after:absolute after:inset-x-3 after:-bottom-px after:h-0.5 after:bg-foreground"
                : "text-muted hover:text-foreground"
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
