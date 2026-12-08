import Link from "next/link";
import type { ReactNode } from "react";

type SiteHeaderProps = {
  /** Slot for actions injected by the app layout (e.g. the cart button). */
  actions?: ReactNode;
};

export function SiteHeader({ actions }: SiteHeaderProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-4 px-4">
        <Link
          href="/"
          translate="no"
          className="font-heading text-2xl font-semibold tracking-tight text-primary"
        >
          Dulce Antojo
        </Link>
        {actions ? (
          <div className="flex items-center gap-2">{actions}</div>
        ) : null}
      </div>
    </header>
  );
}
