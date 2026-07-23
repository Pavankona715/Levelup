"use client";

// Holds the collapsed/expanded state of the sidebar and offsets the main
// content so it never sits under the fixed rail.

import { useState } from "react";
import { Sidebar } from "./Sidebar";

export function AppShell({ children }: { children: React.ReactNode }) {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <>
      <Sidebar collapsed={collapsed} onToggle={() => setCollapsed((c) => !c)} />
      <div
        className={`min-h-screen transition-all duration-300 ${
          collapsed ? "pl-14" : "pl-52"
        }`}
      >
        <main className="px-6 py-8">{children}</main>
      </div>
    </>
  );
}
