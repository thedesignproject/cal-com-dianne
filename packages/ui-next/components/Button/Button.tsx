import type { ButtonHTMLAttributes, ReactElement, ReactNode } from "react";
import { forwardRef } from "react";

import "./Button.tokens.css";

function Spinner(): ReactElement {
  return (
    <svg className="ui-button__spinner" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <circle cx="8" cy="8" r="6" stroke="currentColor" strokeOpacity="0.25" strokeWidth="2" />
      <path d="M14 8a6 6 0 0 0-6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

function renderIconSlot(node: ReactNode): ReactElement | null {
  if (!node) return null;
  return (
    <span className="ui-button__icon" aria-hidden="true">
      {node}
    </span>
  );
}

function renderLeading(loading: boolean, leadingIcon: ReactNode): ReactElement | null {
  if (loading) return <Spinner />;
  return renderIconSlot(leadingIcon);
}

export type ButtonVariant = "primary" | "secondary" | "minimal" | "destructive";
export type ButtonSize = "default" | "sm";

export interface ButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "type"> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  leadingIcon?: ReactNode;
  trailingIcon?: ReactNode;
  type?: "button" | "submit" | "reset";
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  {
    variant = "primary",
    size = "default",
    loading = false,
    leadingIcon,
    trailingIcon,
    disabled,
    type = "button",
    children,
    onClick,
    ...rest
  },
  ref
) {
  const isInert = disabled || loading;
  return (
    <button
      ref={ref}
      type={type}
      data-variant={variant}
      data-size={size}
      data-loading={loading || undefined}
      disabled={isInert}
      aria-busy={loading || undefined}
      onClick={isInert ? undefined : onClick}
      className="ui-button"
      {...rest}>
      {renderLeading(loading, leadingIcon)}
      <span className="ui-button__label">{children}</span>
      {loading ? null : renderIconSlot(trailingIcon)}
    </button>
  );
});
