import type { CSSProperties, ReactNode } from "react";

export function PageHeader({
  eyebrow,
  title,
  subtitle,
}: {
  eyebrow?: string;
  title: string;
  subtitle: string;
}) {
  return (
    <div className="mb-8">
      {eyebrow && <div className="lp-eyebrow mb-2">{eyebrow}</div>}
      <h1 className="text-2xl font-bold text-[var(--lp-ink)]">{title}</h1>
      <p className="mt-2 max-w-2xl text-sm text-[var(--lp-muted)]">{subtitle}</p>
    </div>
  );
}

export function Card({
  children,
  className = "",
  hover = false,
  style,
}: {
  children: ReactNode;
  className?: string;
  hover?: boolean;
  style?: CSSProperties;
}) {
  return (
    <div className={`app-card p-5 ${hover ? "lp-card" : ""} ${className}`} style={style}>
      {children}
    </div>
  );
}
