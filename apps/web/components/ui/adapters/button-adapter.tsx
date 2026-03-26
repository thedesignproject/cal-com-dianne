"use client";

import type { IconName } from "@calcom/ui/components/icon";
import { Icon } from "@calcom/ui/components/icon";
import type { LinkProps } from "next/link";
import Link from "next/link";
import React from "react";
import { cn } from "../../lib/utils";
import { buttonVariants, Button as ShadcnButton } from "../button";

type ButtonColor = "primary" | "secondary" | "minimal" | "destructive";

type ShadcnVariant = "default" | "destructive" | "outline" | "secondary" | "ghost" | "link";
type ShadcnSize = "default" | "sm" | "lg" | "icon";

const colorMap: Record<ButtonColor, ShadcnVariant> = {
  primary: "default",
  secondary: "outline",
  minimal: "ghost",
  destructive: "destructive",
};

const sizeMap: Record<string, ShadcnSize> = {
  xs: "sm",
  sm: "sm",
  base: "default",
  lg: "lg",
};

type ButtonBaseProps = {
  onClick?: (event: React.MouseEvent<HTMLElement, MouseEvent>) => void;
  CustomStartIcon?: React.ReactNode;
  StartIcon?: IconName;
  EndIcon?: IconName;
  shallow?: boolean;
  tooltip?: string | React.ReactNode;
  tooltipSide?: "top" | "right" | "bottom" | "left";
  tooltipOffset?: number;
  tooltipClassName?: string;
  disabled?: boolean;
  flex?: boolean;
  loading?: boolean;
  color?: ButtonColor;
  size?: "xs" | "sm" | "base" | "lg";
  variant?: "button" | "icon" | "fab";
};

type ButtonProps = ButtonBaseProps &
  (
    | (Omit<JSX.IntrinsicElements["a"], "href" | "onClick" | "ref"> & LinkProps)
    | (Omit<JSX.IntrinsicElements["button"], "onClick" | "ref"> & {
        href?: never;
      })
  );

const Button = React.forwardRef<HTMLAnchorElement | HTMLButtonElement, ButtonProps>(
  function Button(props, forwardedRef) {
    const {
      loading = false,
      color = "primary",
      size = "base",
      variant = "button",
      type = "button",
      StartIcon,
      CustomStartIcon,
      EndIcon,
      shallow,
      tooltip,
      tooltipSide,
      tooltipOffset,
      tooltipClassName,
      flex,
      className,
      children,
      ...rest
    } = props;

    const disabled = props.disabled || loading || false;
    const isLink = typeof props.href !== "undefined";

    const shadcnVariant = variant === "icon" ? "outline" : colorMap[color];
    const shadcnSize = variant === "icon" ? "icon" : sizeMap[size];

    const handleClick = disabled
      ? (e: React.MouseEvent<HTMLElement, MouseEvent>) => {
          e.preventDefault();
        }
      : props.onClick;

    const iconContent = (
      <>
        {CustomStartIcon ||
          (StartIcon && <Icon name={StartIcon} className={cn("h-4 w-4 shrink-0", loading && "invisible")} />)}
        {variant !== "icon" && <span className={cn(loading && "invisible")}>{children}</span>}
        {loading && (
          <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 transform">
            <svg
              className={cn(
                "h-5 w-5 animate-spin",
                color === "primary" ? "text-primary-foreground" : "text-foreground"
              )}
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
              />
            </svg>
          </div>
        )}
        {EndIcon && <Icon name={EndIcon} className={cn("h-4 w-4 shrink-0", loading && "invisible")} />}
      </>
    );

    if (isLink) {
      const { href, ...linkRest } = rest as Omit<JSX.IntrinsicElements["a"], "href" | "onClick" | "ref"> &
        LinkProps;
      return (
        <Link
          href={href}
          shallow={shallow}
          className={cn(buttonVariants({ variant: shadcnVariant, size: shadcnSize }), "relative", className)}
          onClick={handleClick}
          {...linkRest}>
          {iconContent}
        </Link>
      );
    }

    const { href: _href, ...buttonRest } = rest as Omit<
      JSX.IntrinsicElements["button"],
      "onClick" | "ref"
    > & { href?: never };

    return (
      <ShadcnButton
        ref={forwardedRef as React.Ref<HTMLButtonElement>}
        variant={shadcnVariant}
        size={shadcnSize}
        disabled={disabled}
        type={type as "button" | "submit" | "reset"}
        className={cn("relative", className)}
        onClick={handleClick}
        {...buttonRest}>
        {iconContent}
      </ShadcnButton>
    );
  }
);

Button.displayName = "Button";

export type { ButtonProps };
export { Button };
