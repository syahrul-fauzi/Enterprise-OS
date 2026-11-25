"use client";

import React, { type HTMLAttributes } from "react";

export type BadgeIntent = "primary" | "secondary" | "success" | "warning" | "danger" | "info" | "neutral";
export type BadgeVariant = "solid" | "soft" | "outline";
export type BadgeSize = "xs" | "sm" | "md";

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  readonly intent?: BadgeIntent;
  readonly variant?: BadgeVariant;
  readonly size?: BadgeSize;
}

const intentSolid: Record<BadgeIntent, string> = {
  primary: "bg-brand-primary text-text-inverse border-brand-primary",
  secondary: "bg-brand-secondary text-text-inverse border-brand-secondary",
  success: "bg-status-success text-status-success-fg border-status-success",
  warning: "bg-status-warning text-status-warning-fg border-status-warning",
  danger: "bg-status-danger text-status-danger-fg border-status-danger",
  info: "bg-status-info text-status-info-fg border-status-info",
  neutral: "bg-surface-border-strong text-text-inverse border-surface-border-strong",
};

const intentSoft: Record<BadgeIntent, string> = {
  primary: "bg-brand-primary/10 text-brand-primary border-brand-primary/20",
  secondary: "bg-brand-secondary/10 text-brand-secondary border-brand-secondary/20",
  success: "bg-status-success/10 text-status-success border-status-success/20",
  warning: "bg-status-warning/10 text-status-warning border-status-warning/20",
  danger: "bg-status-danger/10 text-status-danger border-status-danger/20",
  info: "bg-status-info/10 text-status-info border-status-info/20",
  neutral: "bg-surface-sunken text-text-secondary border-surface-border",
};

const intentOutline: Record<BadgeIntent, string> = {
  primary: "bg-surface text-brand-primary border-brand-primary",
  secondary: "bg-surface text-brand-secondary border-brand-secondary",
  success: "bg-surface text-status-success border-status-success",
  warning: "bg-surface text-status-warning border-status-warning",
  danger: "bg-surface text-status-danger border-status-danger",
  info: "bg-surface text-status-info border-status-info",
  neutral: "bg-surface text-text-secondary border-surface-border",
};

const sizeClasses: Record<BadgeSize, string> = {
  xs: "px-2 py-0.5 text-xs rounded-xs",
  sm: "px-2.5 py-1 text-xs rounded-sm",
  md: "px-3 py-1.5 text-sm rounded-md",
};

function getVariantClasses(intent: BadgeIntent, variant: BadgeVariant): string {
  switch (variant) {
    case "solid": return intentSolid[intent];
    case "soft": return intentSoft[intent];
    case "outline": return intentOutline[intent];
  }
}

export function Badge({
  intent = "neutral",
  variant = "soft",
  size = "sm",
  className = "",
  children,
  ...rest
}: BadgeProps) {
  const variantClasses = getVariantClasses(intent, variant);

  return (
    <span
      className={[
        "inline-flex items-center justify-center font-medium border",
        variantClasses,
        sizeClasses[size],
        className,
      ].join(" ")}
      {...rest}
    >
      {children}
    </span>
  );
}

export default Badge;