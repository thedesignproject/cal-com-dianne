"use client";

import { useLocale } from "@calcom/lib/hooks/useLocale";
import { DialogContent } from "@calcom/ui/components/dialog";
import { Icon } from "@calcom/ui/components/icon";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import type React from "react";
import type { PropsWithChildren, ReactElement } from "react";

import { Button } from "./button-adapter";

type ConfirmBtnType =
  | { confirmBtn?: never; confirmBtnText?: string }
  | { confirmBtnText?: never; confirmBtn?: ReactElement };

export type ConfirmationDialogContentProps = {
  cancelBtnText?: string;
  isPending?: boolean;
  loadingText?: string;
  onConfirm?: (event: React.MouseEvent<HTMLElement, MouseEvent>) => void;
  title: string;
  variety?: "danger" | "warning" | "success";
} & ConfirmBtnType;

export function ConfirmationDialogContent(props: PropsWithChildren<ConfirmationDialogContentProps>) {
  const { t } = useLocale();
  const {
    title,
    variety,
    confirmBtn = null,
    confirmBtnText = t("confirm"),
    cancelBtnText = t("cancel"),
    loadingText = t("loading"),
    isPending = false,
    onConfirm,
    children,
  } = props;

  return (
    <DialogContent type="creation">
      <div className="flex">
        {variety && (
          <div className="mt-0.5 ltr:mr-3">
            {variety === "danger" && (
              <div className="rounded-full bg-red-100 p-2 text-center dark:bg-red-900/30">
                <Icon name="circle-alert" className="h-5 w-5 text-red-600 dark:text-red-100" />
              </div>
            )}
            {variety === "warning" && (
              <div className="rounded-full bg-orange-100 p-2 text-center dark:bg-orange-900/30">
                <Icon name="circle-alert" className="h-5 w-5 text-orange-600" />
              </div>
            )}
            {variety === "success" && (
              <div className="rounded-full bg-green-100 p-2 text-center dark:bg-green-900/30">
                <Icon name="check" className="h-5 w-5 text-green-600" />
              </div>
            )}
          </div>
        )}
        <div className="w-full">
          <DialogPrimitive.Title className="font-cal text-emphasis mt-1 text-xl">
            {title}
          </DialogPrimitive.Title>
          <DialogPrimitive.Description asChild>
            <div className="text-subtle text-sm">{children}</div>
          </DialogPrimitive.Description>
        </div>
      </div>
      <div className="my-5 flex flex-row-reverse gap-x-2 sm:my-8">
        {confirmBtn ? (
          confirmBtn
        ) : (
          <DialogPrimitive.Close asChild>
            <Button
              color="primary"
              loading={isPending}
              onClick={(e) => onConfirm?.(e)}
              data-testid="dialog-confirmation">
              {isPending ? loadingText : confirmBtnText}
            </Button>
          </DialogPrimitive.Close>
        )}
        <DialogPrimitive.Close asChild>
          <Button color="minimal" disabled={isPending}>
            {cancelBtnText}
          </Button>
        </DialogPrimitive.Close>
      </div>
    </DialogContent>
  );
}
