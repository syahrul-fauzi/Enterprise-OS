"use client";

import React, { createContext, useContext, type HTMLAttributes, type ReactNode } from "react";

interface DialogContextType {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const DialogContext = createContext<DialogContextType | null>(null);

export function Dialog({
  open,
  onOpenChange,
  children,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  children: ReactNode;
}) {
  return (
    <DialogContext.Provider value={{ open, onOpenChange }}>
      {children}
    </DialogContext.Provider>
  );
}

export function DialogContent({ className = "", children, ...rest }: HTMLAttributes<HTMLDivElement>) {
  const context = useContext(DialogContext);
  if (!context) throw new Error("DialogContent must be used within Dialog");

  if (!context.open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="fixed inset-0 bg-black/50" onClick={() => context.onOpenChange(false)} />
      <div
        className={[
          "relative z-50 w-full max-w-lg bg-surface rounded-lg shadow-xl p-6",
          className,
        ].join(" ")}
        {...rest}
      >
        {children}
      </div>
    </div>
  );
}

export function DialogHeader({ className = "", children, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={["mb-4", className].join(" ")} {...rest}>
      {children}
    </div>
  );
}

export function DialogTitle({ className = "", children, ...rest }: HTMLAttributes<HTMLHeadingElement>) {
  return (
    <h3 className={["text-lg font-semibold", className].join(" ")} {...rest}>
      {children}
    </h3>
  );
}

export function DialogFooter({ className = "", children, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={["mt-6 flex justify-end gap-3", className].join(" ")} {...rest}>
      {children}
    </div>
  );
}