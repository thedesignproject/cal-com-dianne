"use client";

import type { IconName } from "@calcom/ui/components/icon";
import { Icon } from "@calcom/ui/components/icon";
import type React from "react";
import { cn } from "../../lib/utils";
import { Badge as ShadcnBadge } from "../badge";

type BadgeVariant =
  | "default"
  | "warning"
  | "orange"
  | "success"
  | "green"
  | "gray"
  | "blue"
  | "red"
  | "error"
  | "grayWithoutHover"
  | "purple";

type ShadcnBadgeVariant = "default" | "secondary" | "destructive" | "outline";

const variantMap: Record<BadgeVariant, ShadcnBadgeVariant> = {
  default: "default",
  warning: "default",
  orange: "default",
  success: "default",
  green: "default",
  gray: "secondary",
  blue: "default",
  red: "destructive",
  error: "destructive",
  grayWithoutHover: "secondary",
  purple: "outline",
};

type BadgeBaseProps = {
  children: React.ReactNode;
  variant?: BadgeVariant;
  size?: "sm" | "md" | "lg";
  rounded?: boolean;
  startIcon?: IconName;
  customStartIcon?: React.ReactNode;
  customDot?: React.ReactNode;
  withDot?: true;
  className?: string;
};

type BadgeProps = BadgeBaseProps &
  (
    | (Omit<React.HTMLAttributes<HTMLDivElement>, "onClick"> & {
        onClick?: never;
      })
    | (Omit<React.HTMLAttributes<HTMLButtonElement>, "onClick"> & {
        onClick: () => void;
      })
  );

export function Badge({
  children,
  variant = "default",
  size = "md",
  rounded,
  startIcon,
  customStartIcon,
  customDot,
  withDot,
  className,
  onClick,
  ...rest
}: BadgeProps): React.JSX.Element {
  const shadcnVariant: ShadcnBadgeVariant = variantMap[variant];

  let iconElement: React.ReactNode = null;
  if (customDot) {
    iconElement = customDot;
  } else if (withDot) {
    iconElement = (
      <svg className="h-2 w-2 fill-current" viewBox="0 0 8 8">
        <circle cx={4} cy={4} r={4} />
      </svg>
    );
  } else if (customStartIcon) {
    iconElement = customStartIcon;
  } else if (startIcon) {
    iconElement = <Icon name={startIcon} className="h-3 w-3 stroke-[3px]" />;
  }

  const content = (
    <>
      {iconElement}
      {children}
    </>
  );

  const sharedClassName = cn(rounded && "h-5 w-5 rounded-full p-0", className);

  if (onClick) {
    return (
      <button type="button" onClick={onClick} {...(rest as React.HTMLAttributes<HTMLButtonElement>)}>
        <ShadcnBadge variant={shadcnVariant} className={sharedClassName}>
          {content}
        </ShadcnBadge>
      </button>
    );
  }

  return (
    <ShadcnBadge
      variant={shadcnVariant}
      className={sharedClassName}
      {...(rest as React.HTMLAttributes<HTMLDivElement>)}>
      {content}
    </ShadcnBadge>
  );
}
