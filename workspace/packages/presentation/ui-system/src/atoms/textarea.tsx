"use client";

import React, { forwardRef, type TextareaHTMLAttributes } from "react";

export type TextAreaIntent = "default" | "error";
export type TextAreaSize = "sm" | "md" | "lg";

export interface TextAreaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  readonly intent?: TextAreaIntent;
  readonly size?: TextAreaSize;
  readonly error?: boolean;
}

const intentClasses: Record<TextAreaIntent, string> = {
  default: "border-surface-border focus-within:border-brand-primary focus-within:ring-2 focus-within:ring-brand-primary/20",
  error: "border-status-error focus-within:border-status-error focus-within:ring-2 focus-within:ring-status-error/20",
};

const sizeClasses: Record<TextAreaSize, string> = {
  sm: "px-3 py-2 text-sm rounded-sm",
  md: "px-4 py-3 text-sm rounded-md",
  lg: "px-5 py-4 text-base rounded-lg",
};

export const TextArea = forwardRef<HTMLTextAreaElement, TextAreaProps>(function TextArea(
  {
    intent = "default",
    size = "md",
    error = false,
    className = "",
    disabled,
    ...rest
  },
  ref
) {
  const finalIntent = error ? "error" : intent;

  return (
    <textarea
      ref={ref}
      disabled={disabled}
      className={[
        "w-full bg-surface border transition-all duration-eos-fast ease-eos-standard",
        "focus-visible:outline-none",
        "disabled:opacity-50 disabled:cursor-not-allowed",
        intentClasses[finalIntent],
        sizeClasses[size],
        className,
      ].join(" ")}
      {...rest}
    />
  );
});

export default TextArea;