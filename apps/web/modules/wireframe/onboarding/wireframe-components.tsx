"use client";

import { Button } from "@calcom/ui/components/button";

interface WireframeCardProps {
  title: string;
  step: number;
  totalSteps: number;
  children: React.ReactNode;
}

interface WireframeButtonProps {
  onClick: () => void;
  children: React.ReactNode;
  variant?: "primary" | "secondary";
  className?: string;
}

interface WireframePlaceholderProps {
  height?: string;
  label?: string;
  className?: string;
}

interface WireframeInputProps {
  placeholder?: string;
  className?: string;
}

interface WireframeOptionCardProps {
  title: string;
  description?: string;
  selected?: boolean;
  onClick: () => void;
}

function getButtonColor(variant: string): "primary" | "secondary" {
  if (variant === "primary") {
    return "primary";
  }
  return "secondary";
}

function getOptionCardBorderClass(selected?: boolean): string {
  if (selected) {
    return "border-orange-500 bg-orange-50";
  }
  return "border-gray-200 bg-white hover:border-gray-300";
}

export function WireframeCard({ title, step, totalSteps, children }: WireframeCardProps): React.JSX.Element {
  const progress = (step / totalSteps) * 100;

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 p-4">
      <div className="w-full max-w-md rounded-lg bg-white p-8 shadow-lg">
        {/* Step indicator */}
        <div className="mb-6">
          <div className="mb-2 flex items-center justify-between text-sm text-gray-500">
            <span>
              Step {step} of {totalSteps}
            </span>
            <span>{Math.round(progress)}%</span>
          </div>
          <div className="h-2 w-full rounded-full bg-gray-200">
            <div
              className="h-2 rounded-full bg-orange-500 transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {/* Title */}
        <h1 className="mb-6 text-2xl font-semibold text-gray-900">{title}</h1>

        {/* Content */}
        <div className="space-y-4">{children}</div>
      </div>
    </div>
  );
}

export function WireframeButton({
  onClick,
  children,
  variant = "primary",
  className = "",
}: WireframeButtonProps): React.JSX.Element {
  return (
    <Button onClick={onClick} color={getButtonColor(variant)} className={`w-full ${className}`}>
      {children}
    </Button>
  );
}

export function WireframePlaceholder({
  height = "h-12",
  label,
  className = "",
}: WireframePlaceholderProps): React.JSX.Element {
  return (
    <div
      className={`flex items-center justify-center rounded-md border-2 border-dashed border-gray-300 bg-gray-100 ${height} ${className}`}>
      {label && <span className="text-sm text-gray-400">{label}</span>}
    </div>
  );
}

export function WireframeInput({
  placeholder = "Input placeholder",
  className = "",
}: WireframeInputProps): React.JSX.Element {
  return (
    <div className={`flex h-10 items-center rounded-md border border-gray-300 bg-white px-3 ${className}`}>
      <span className="text-sm text-gray-400">{placeholder}</span>
    </div>
  );
}

export function WireframeOptionCard({
  title,
  description,
  selected,
  onClick,
}: WireframeOptionCardProps): React.JSX.Element {
  return (
    <button
      onClick={onClick}
      className={`w-full rounded-lg border-2 p-4 text-left transition-all ${getOptionCardBorderClass(selected)}`}>
      <div className="font-medium text-gray-900">{title}</div>
      {description && <div className="mt-1 text-sm text-gray-500">{description}</div>}
    </button>
  );
}
