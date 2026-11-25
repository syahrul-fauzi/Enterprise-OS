"use client";

import React, { createContext, useContext, useState, useRef, useEffect, type HTMLAttributes, type ReactNode } from "react";

interface SelectDropdownContextType {
  open: boolean;
  value: string;
  onValueChange: (value: string) => void;
  onOpenChange: (open: boolean) => void;
}

const SelectDropdownContext = createContext<SelectDropdownContextType | null>(null);

export function SelectDropdown({
  value,
  defaultValue,
  onValueChange,
  children,
  className,
  disabled,
  ...rest
}: {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  children?: ReactNode;
  className?: string;
  disabled?: boolean;
} & React.HTMLAttributes<HTMLDivElement>) {
  const [internalValue, setInternalValue] = useState(defaultValue || "");
  const [open, setOpen] = useState(false);

  const actualValue = value !== undefined ? value : internalValue;
  const actualOnChange = onValueChange || setInternalValue;

  return (
    <SelectDropdownContext.Provider value={{ open, value: actualValue, onValueChange: actualOnChange, onOpenChange: setOpen }}>
      {children}
    </SelectDropdownContext.Provider>
  );
}

export function SelectDropdownTrigger({ className = "", children, ...rest }: HTMLAttributes<HTMLButtonElement>) {
  const context = useContext(SelectDropdownContext);
  if (!context) throw new Error("SelectDropdownTrigger must be used within SelectDropdown");

  return (
    <button
      type="button"
      onClick={() => context.onOpenChange(!context.open)}
      className={[
        "flex items-center justify-between w-full px-4 py-3 bg-surface border border-surface-border rounded-md",
        "focus:outline-none focus:ring-2 focus:ring-brand-primary/20 focus:border-brand-primary",
        className,
      ].join(" ")}
      {...rest}
    >
      {children}
    </button>
  );
}

export function SelectDropdownValue({ placeholder = "" }: { placeholder?: string }) {
  const context = useContext(SelectDropdownContext);
  if (!context) throw new Error("SelectDropdownValue must be used within SelectDropdown");

  return <span>{context.value || placeholder}</span>;
}

export function SelectDropdownContent({ className = "", children }: HTMLAttributes<HTMLDivElement>) {
  const context = useContext(SelectDropdownContext);
  if (!context) throw new Error("SelectDropdownContent must be used within SelectDropdown");

  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (ref.current && !ref.current.contains(event.target as Node)) {
        context.onOpenChange(false);
      }
    };
    if (context.open) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [context.open, context.onOpenChange]);

  if (!context.open) return null;

  return (
    <div
      ref={ref}
      className={[
        "absolute z-50 mt-1 w-full bg-surface border border-surface-border rounded-md shadow-lg",
        className,
      ].join(" ")}
    >
      {children}
    </div>
  );
}

export function SelectDropdownItem({ value, className = "", children }: { value: string; className?: string; children: ReactNode }) {
  const context = useContext(SelectDropdownContext);
  if (!context) throw new Error("SelectDropdownItem must be used within SelectDropdown");

  return (
    <div
      onClick={() => {
        context.onValueChange(value);
        context.onOpenChange(false);
      }}
      className={[
        "px-4 py-2 cursor-pointer hover:bg-surface-sunken",
        context.value === value ? "bg-surface-sunken font-medium" : "",
        className,
      ].join(" ")}
    >
      {children}
    </div>
  );
}