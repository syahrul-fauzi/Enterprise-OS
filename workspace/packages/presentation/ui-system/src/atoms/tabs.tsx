"use client";

import React, { createContext, useContext, useState, type HTMLAttributes, type ReactNode } from "react";

interface TabsContextType {
  value: string;
  onValueChange: (value: string) => void;
}

const TabsContext = createContext<TabsContextType | null>(null);

export function Tabs({
  value,
  defaultValue,
  onValueChange,
  children,
  className,
  ...rest
}: {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  children?: ReactNode;
  className?: string;
} & React.HTMLAttributes<HTMLDivElement>) {
  const [internalValue, setInternalValue] = useState(defaultValue || "");

  const actualValue = value !== undefined ? value : internalValue;
  const actualOnChange = onValueChange || setInternalValue;

  return (
    <TabsContext.Provider value={{ value: actualValue, onValueChange: actualOnChange }}>
      {children}
    </TabsContext.Provider>
  );
}

export function TabsList({ className = "", children, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={["flex gap-1 border-b border-surface-border", className].join(" ")}
      {...rest}
    >
      {children}
    </div>
  );
}

export function TabsTrigger({ value, className = "", children, ...rest }: { value: string; className?: string; children: ReactNode } & HTMLAttributes<HTMLButtonElement>) {
  const context = useContext(TabsContext);
  if (!context) throw new Error("TabsTrigger must be used within Tabs");

  return (
    <button
      onClick={() => context.onValueChange(value)}
      className={[
        "px-4 py-2 font-medium text-sm transition-colors border-b-2 -mb-px",
        context.value === value ? "border-brand-primary text-brand-primary" : "border-transparent text-text-secondary hover:text-text-primary",
        className,
      ].join(" ")}
      {...rest}
    >
      {children}
    </button>
  );
}

export function TabsContent({ value, className = "", children, ...rest }: { value: string; className?: string; children: ReactNode } & HTMLAttributes<HTMLDivElement>) {
  const context = useContext(TabsContext);
  if (!context) throw new Error("TabsContent must be used within Tabs");

  if (context.value !== value) return null;

  return (
    <div className={["mt-4", className].join(" ")} {...rest}>
      {children}
    </div>
  );
}