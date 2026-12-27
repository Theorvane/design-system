"use client";

import * as React from "react";

import {
  Dialog as D,
  AlertDialog as A,
  Popover as P,
  Tooltip as T,
  DropdownMenu as M,
  ContextMenu as C,
  Collapsible as Co,
  Accordion as Ac,
  Tabs as Ta,
  ScrollArea as Sc,
  Toast as To,
  Progress as Pr,
  Separator as Se,
} from "radix-ui";

import { cn } from "./utils.js";

export const Dialog = D.Root;

export const AlertDialog = A.Root;

export const Popover = P.Root;

export const Tooltip = T.Root;

export const DropdownMenu = M.Root;

export const ContextMenu = C.Root;

export const Collapsible = Co.Root;

export const Accordion = Ac.Root;

export const Tabs = Ta.Root;

export const DialogTrigger = D.Trigger;

export const DialogClose = D.Close;

export const AlertDialogTrigger = A.Trigger;

export const PopoverTrigger = P.Trigger;

export const PopoverAnchor = P.Anchor;

export const PopoverClose = P.Close;

export const TooltipTrigger = T.Trigger;

export const TooltipProvider = T.Provider;

export const DropdownMenuTrigger = M.Trigger;

export const DropdownMenuGroup = M.Group;

export const DropdownMenuRadioGroup = M.RadioGroup;

export const DropdownMenuSub = M.Sub;

export const ContextMenuTrigger = C.Trigger;

export const ContextMenuGroup = C.Group;

export const ContextMenuRadioGroup = C.RadioGroup;

export const ContextMenuSub = C.Sub;

export const CollapsibleTrigger = Co.Trigger;

export const DialogTitle = React.forwardRef<
  React.ComponentRef<typeof D.Title>,
  React.ComponentPropsWithoutRef<typeof D.Title>
>(function DialogTitle({ className, ...props }, ref) {
  return (
    <D.Title
      {...props}
      ref={ref}
      className={cn("tv-dialog-title", className)}
    />
  );
});

export const DialogDescription = React.forwardRef<
  React.ComponentRef<typeof D.Description>,
  React.ComponentPropsWithoutRef<typeof D.Description>
>(function DialogDescription({ className, ...props }, ref) {
  return (
    <D.Description
      {...props}
      ref={ref}
      className={cn("tv-description", className)}
    />
  );
});

export type DialogContentProps = React.ComponentPropsWithoutRef<
  typeof D.Content
> & { container?: HTMLElement | null };
export const DialogContent = React.forwardRef<
  React.ComponentRef<typeof D.Content>,
  DialogContentProps
>(function DialogContent({ className, container, ...props }, ref) {
  return (
    <D.Portal container={container}>
      <D.Overlay className="tv-overlay" />
      <D.Content {...props} ref={ref} className={cn("tv-dialog", className)} />
    </D.Portal>
  );
});

export const AlertDialogTitle = React.forwardRef<
  React.ComponentRef<typeof A.Title>,
  React.ComponentPropsWithoutRef<typeof A.Title>
>(function AlertDialogTitle({ className, ...props }, ref) {
  return (
    <A.Title
      {...props}
      ref={ref}
      className={cn("tv-dialog-title", className)}
    />
  );
});

export const AlertDialogDescription = React.forwardRef<
  React.ComponentRef<typeof A.Description>,
  React.ComponentPropsWithoutRef<typeof A.Description>
>(function AlertDialogDescription({ className, ...props }, ref) {
  return (
    <A.Description
      {...props}
      ref={ref}
      className={cn("tv-description", className)}
    />
  );
});

export type AlertDialogContentProps = React.ComponentPropsWithoutRef<
  typeof A.Content
> & { container?: HTMLElement | null };
export const AlertDialogContent = React.forwardRef<
  React.ComponentRef<typeof A.Content>,
  AlertDialogContentProps
>(function AlertDialogContent({ className, container, ...props }, ref) {
  return (
    <A.Portal container={container}>
      <A.Overlay className="tv-overlay" />
      <A.Content {...props} ref={ref} className={cn("tv-dialog", className)} />
    </A.Portal>
  );
});

export const AlertDialogAction = React.forwardRef<
  React.ComponentRef<typeof A.Action>,
  React.ComponentPropsWithoutRef<typeof A.Action>
>(function AlertDialogAction({ className, ...props }, ref) {
  return (
    <A.Action
      {...props}
      ref={ref}
      className={cn("tv-button tv-button--primary tv-button--md", className)}
    />
  );
});

export const AlertDialogCancel = React.forwardRef<
  React.ComponentRef<typeof A.Cancel>,
  React.ComponentPropsWithoutRef<typeof A.Cancel>
>(function AlertDialogCancel({ className, ...props }, ref) {
  return (
    <A.Cancel
      {...props}
      ref={ref}
      className={cn("tv-button tv-button--outline tv-button--md", className)}
    />
  );
});

export type PopoverContentProps = React.ComponentPropsWithoutRef<
  typeof P.Content
> & { container?: HTMLElement | null };
export const PopoverContent = React.forwardRef<
  React.ComponentRef<typeof P.Content>,
  PopoverContentProps
>(function PopoverContent(
  { className, container, sideOffset = 8, ...props },
  ref,
) {
  return (
    <P.Portal container={container}>
      <P.Content
        {...props}
        sideOffset={sideOffset}
        ref={ref}
        className={cn("tv-floating tv-popover", className)}
      />
    </P.Portal>
  );
});

export type TooltipContentProps = React.ComponentPropsWithoutRef<
  typeof T.Content
> & { container?: HTMLElement | null };
export const TooltipContent = React.forwardRef<
  React.ComponentRef<typeof T.Content>,
  TooltipContentProps
>(function TooltipContent(
  { className, container, sideOffset = 8, ...props },
  ref,
) {
  return (
    <T.Portal container={container}>
      <T.Content
        {...props}
        sideOffset={sideOffset}
        ref={ref}
        className={cn("tv-floating tv-tooltip", className)}
      />
    </T.Portal>
  );
});

export type DropdownMenuContentProps = React.ComponentPropsWithoutRef<
  typeof M.Content
> & { container?: HTMLElement | null };
export const DropdownMenuContent = React.forwardRef<
  React.ComponentRef<typeof M.Content>,
  DropdownMenuContentProps
>(function DropdownMenuContent(
  { className, container, sideOffset = 8, ...props },
  ref,
) {
  return (
    <M.Portal container={container}>
      <M.Content
        {...props}
        sideOffset={sideOffset}
        ref={ref}
        className={cn("tv-floating tv-dropdownmenu", className)}
      />
    </M.Portal>
  );
});

export type ContextMenuContentProps = React.ComponentPropsWithoutRef<
  typeof C.Content
> & { container?: HTMLElement | null };
export const ContextMenuContent = React.forwardRef<
  React.ComponentRef<typeof C.Content>,
  ContextMenuContentProps
>(function ContextMenuContent({ className, container, ...props }, ref) {
  return (
    <C.Portal container={container}>
      <C.Content
        {...props}
        ref={ref}
        className={cn("tv-floating tv-contextmenu", className)}
      />
    </C.Portal>
  );
});

export const DropdownMenuItem = React.forwardRef<
  React.ComponentRef<typeof M.Item>,
  React.ComponentPropsWithoutRef<typeof M.Item>
>(function DropdownMenuItem({ className, ...props }, ref) {
  return (
    <M.Item {...props} ref={ref} className={cn("tv-menu-item", className)} />
  );
});

export const DropdownMenuLabel = React.forwardRef<
  React.ComponentRef<typeof M.Label>,
  React.ComponentPropsWithoutRef<typeof M.Label>
>(function DropdownMenuLabel({ className, ...props }, ref) {
  return (
    <M.Label {...props} ref={ref} className={cn("tv-menu-label", className)} />
  );
});

export const DropdownMenuSeparator = React.forwardRef<
  React.ComponentRef<typeof M.Separator>,
  React.ComponentPropsWithoutRef<typeof M.Separator>
>(function DropdownMenuSeparator({ className, ...props }, ref) {
  return (
    <M.Separator
      {...props}
      ref={ref}
      className={cn("tv-separator", className)}
    />
  );
});

export const DropdownMenuSubTrigger = React.forwardRef<
  React.ComponentRef<typeof M.SubTrigger>,
  React.ComponentPropsWithoutRef<typeof M.SubTrigger>
>(function DropdownMenuSubTrigger({ className, ...props }, ref) {
  return (
    <M.SubTrigger
      {...props}
      ref={ref}
      className={cn("tv-menu-item", className)}
    />
  );
});

export const DropdownMenuSubContent = React.forwardRef<
  React.ComponentRef<typeof M.SubContent>,
  React.ComponentPropsWithoutRef<typeof M.SubContent>
>(function DropdownMenuSubContent({ className, ...props }, ref) {
  return (
    <M.SubContent
      {...props}
      ref={ref}
      className={cn("tv-floating", className)}
    />
  );
});

export const DropdownMenuCheckboxItem = React.forwardRef<
  React.ComponentRef<typeof M.CheckboxItem>,
  React.ComponentPropsWithoutRef<typeof M.CheckboxItem>
>(function DropdownMenuCheckboxItem({ className, children, ...props }, ref) {
  return (
    <M.CheckboxItem
      {...props}
      ref={ref}
      className={cn("tv-menu-item", className)}
    >
      <M.ItemIndicator aria-hidden="true">✓</M.ItemIndicator>
      {children}
    </M.CheckboxItem>
  );
});

export const DropdownMenuRadioItem = React.forwardRef<
  React.ComponentRef<typeof M.RadioItem>,
  React.ComponentPropsWithoutRef<typeof M.RadioItem>
>(function DropdownMenuRadioItem({ className, children, ...props }, ref) {
  return (
    <M.RadioItem {...props} ref={ref} className={cn("tv-menu-item", className)}>
      <M.ItemIndicator aria-hidden="true">✓</M.ItemIndicator>
      {children}
    </M.RadioItem>
  );
});

export const ContextMenuItem = React.forwardRef<
  React.ComponentRef<typeof C.Item>,
  React.ComponentPropsWithoutRef<typeof C.Item>
>(function ContextMenuItem({ className, ...props }, ref) {
  return (
    <C.Item {...props} ref={ref} className={cn("tv-menu-item", className)} />
  );
});

export const ContextMenuLabel = React.forwardRef<
  React.ComponentRef<typeof C.Label>,
  React.ComponentPropsWithoutRef<typeof C.Label>
>(function ContextMenuLabel({ className, ...props }, ref) {
  return (
    <C.Label {...props} ref={ref} className={cn("tv-menu-label", className)} />
  );
});

export const ContextMenuSeparator = React.forwardRef<
  React.ComponentRef<typeof C.Separator>,
  React.ComponentPropsWithoutRef<typeof C.Separator>
>(function ContextMenuSeparator({ className, ...props }, ref) {
  return (
    <C.Separator
      {...props}
      ref={ref}
      className={cn("tv-separator", className)}
    />
  );
});

export const ContextMenuSubTrigger = React.forwardRef<
  React.ComponentRef<typeof C.SubTrigger>,
  React.ComponentPropsWithoutRef<typeof C.SubTrigger>
>(function ContextMenuSubTrigger({ className, ...props }, ref) {
  return (
    <C.SubTrigger
      {...props}
      ref={ref}
      className={cn("tv-menu-item", className)}
    />
  );
});

export const ContextMenuSubContent = React.forwardRef<
  React.ComponentRef<typeof C.SubContent>,
  React.ComponentPropsWithoutRef<typeof C.SubContent>
>(function ContextMenuSubContent({ className, ...props }, ref) {
  return (
    <C.SubContent
      {...props}
      ref={ref}
      className={cn("tv-floating", className)}
    />
  );
});

export const ContextMenuCheckboxItem = React.forwardRef<
  React.ComponentRef<typeof C.CheckboxItem>,
  React.ComponentPropsWithoutRef<typeof C.CheckboxItem>
>(function ContextMenuCheckboxItem({ className, children, ...props }, ref) {
  return (
    <C.CheckboxItem
      {...props}
      ref={ref}
      className={cn("tv-menu-item", className)}
    >
      <C.ItemIndicator aria-hidden="true">✓</C.ItemIndicator>
      {children}
    </C.CheckboxItem>
  );
});

export const ContextMenuRadioItem = React.forwardRef<
  React.ComponentRef<typeof C.RadioItem>,
  React.ComponentPropsWithoutRef<typeof C.RadioItem>
>(function ContextMenuRadioItem({ className, children, ...props }, ref) {
  return (
    <C.RadioItem {...props} ref={ref} className={cn("tv-menu-item", className)}>
      <C.ItemIndicator aria-hidden="true">✓</C.ItemIndicator>
      {children}
    </C.RadioItem>
  );
});

export const CollapsibleContent = React.forwardRef<
  React.ComponentRef<typeof Co.Content>,
  React.ComponentPropsWithoutRef<typeof Co.Content>
>(function CollapsibleContent({ className, ...props }, ref) {
  return (
    <Co.Content
      {...props}
      ref={ref}
      className={cn("tv-disclosure", className)}
    />
  );
});

export const AccordionItem = React.forwardRef<
  React.ComponentRef<typeof Ac.Item>,
  React.ComponentPropsWithoutRef<typeof Ac.Item>
>(function AccordionItem({ className, ...props }, ref) {
  return (
    <Ac.Item
      {...props}
      ref={ref}
      className={cn("tv-accordion-item", className)}
    />
  );
});

export const AccordionContent = React.forwardRef<
  React.ComponentRef<typeof Ac.Content>,
  React.ComponentPropsWithoutRef<typeof Ac.Content>
>(function AccordionContent({ className, ...props }, ref) {
  return (
    <Ac.Content
      {...props}
      ref={ref}
      className={cn("tv-disclosure", className)}
    />
  );
});

export const AccordionTrigger = React.forwardRef<
  React.ComponentRef<typeof Ac.Trigger>,
  React.ComponentPropsWithoutRef<typeof Ac.Trigger>
>(function AccordionTrigger({ className, ...props }, ref) {
  return (
    <Ac.Header className="tv-accordion-header">
      <Ac.Trigger
        {...props}
        ref={ref}
        className={cn("tv-accordion-trigger", className)}
      />
    </Ac.Header>
  );
});

export const TabsList = React.forwardRef<
  React.ComponentRef<typeof Ta.List>,
  React.ComponentPropsWithoutRef<typeof Ta.List>
>(function TabsList({ className, ...props }, ref) {
  return (
    <Ta.List {...props} ref={ref} className={cn("tv-tabs-list", className)} />
  );
});

export const TabsTrigger = React.forwardRef<
  React.ComponentRef<typeof Ta.Trigger>,
  React.ComponentPropsWithoutRef<typeof Ta.Trigger>
>(function TabsTrigger({ className, ...props }, ref) {
  return (
    <Ta.Trigger
      {...props}
      ref={ref}
      className={cn("tv-tabs-trigger", className)}
    />
  );
});

export const TabsContent = React.forwardRef<
  React.ComponentRef<typeof Ta.Content>,
  React.ComponentPropsWithoutRef<typeof Ta.Content>
>(function TabsContent({ className, ...props }, ref) {
  return (
    <Ta.Content
      {...props}
      ref={ref}
      className={cn("tv-tabs-content", className)}
    />
  );
});

export type ScrollAreaProps = React.ComponentPropsWithoutRef<typeof Sc.Root> & {
  viewportClassName?: string;
};
export const ScrollArea = React.forwardRef<
  React.ComponentRef<typeof Sc.Root>,
  ScrollAreaProps
>(function ScrollArea(
  {
    className,
    viewportClassName,
    children,
    tabIndex = 0,
    "aria-label": label = "Scrollable content",
    ...props
  },
  ref,
) {
  return (
    <Sc.Root {...props} ref={ref} className={cn("tv-scroll-area", className)}>
      <Sc.Viewport
        tabIndex={tabIndex}
        role="region"
        aria-label={label}
        className={cn("tv-scroll-viewport", viewportClassName)}
      >
        {children}
      </Sc.Viewport>
      <Sc.Scrollbar orientation="vertical" className="tv-scrollbar">
        <Sc.Thumb className="tv-scroll-thumb" />
      </Sc.Scrollbar>
      <Sc.Scrollbar orientation="horizontal" className="tv-scrollbar">
        <Sc.Thumb className="tv-scroll-thumb" />
      </Sc.Scrollbar>
      <Sc.Corner />
    </Sc.Root>
  );
});
export const Separator = React.forwardRef<
  React.ComponentRef<typeof Se.Root>,
  React.ComponentPropsWithoutRef<typeof Se.Root>
>(function Separator({ className, decorative = true, ...props }, ref) {
  return (
    <Se.Root
      {...props}
      decorative={decorative}
      ref={ref}
      className={cn("tv-separator", className)}
    />
  );
});
export const Progress = React.forwardRef<
  React.ComponentRef<typeof Pr.Root>,
  React.ComponentPropsWithoutRef<typeof Pr.Root>
>(function Progress({ className, value = null, max = 100, ...props }, ref) {
  const percent =
    value == null ? undefined : Math.max(0, Math.min(100, (value / max) * 100));
  return (
    <Pr.Root
      {...props}
      value={value}
      max={max}
      ref={ref}
      className={cn("tv-progress", className)}
    >
      <Pr.Indicator
        className="tv-progress-indicator"
        style={percent == null ? undefined : { width: `${percent}%` }}
      />
    </Pr.Root>
  );
});
export const ToastProvider = To.Provider;

export const Toast = React.forwardRef<
  React.ComponentRef<typeof To.Root>,
  React.ComponentPropsWithoutRef<typeof To.Root>
>(function Toast({ className, style, ...props }, ref) {
  // A sibling modal may disable body pointer events. Keep the visible toast
  // interactive, without enabling the otherwise empty notification viewport.
  return (
    <To.Root
      {...props}
      ref={ref}
      style={{ pointerEvents: "auto", ...style }}
      className={cn("tv-toast", className)}
    />
  );
});

export const ToastTitle = React.forwardRef<
  React.ComponentRef<typeof To.Title>,
  React.ComponentPropsWithoutRef<typeof To.Title>
>(function ToastTitle({ className, ...props }, ref) {
  return (
    <To.Title
      {...props}
      ref={ref}
      className={cn("tv-toast-title", className)}
    />
  );
});

export const ToastDescription = React.forwardRef<
  React.ComponentRef<typeof To.Description>,
  React.ComponentPropsWithoutRef<typeof To.Description>
>(function ToastDescription({ className, ...props }, ref) {
  return (
    <To.Description
      {...props}
      ref={ref}
      className={cn("tv-description", className)}
    />
  );
});

export const ToastAction = React.forwardRef<
  React.ComponentRef<typeof To.Action>,
  React.ComponentPropsWithoutRef<typeof To.Action>
>(function ToastAction({ className, ...props }, ref) {
  return (
    <To.Action
      {...props}
      ref={ref}
      className={cn("tv-button tv-button--outline tv-button--sm", className)}
    />
  );
});

export const ToastClose = React.forwardRef<
  React.ComponentRef<typeof To.Close>,
  React.ComponentPropsWithoutRef<typeof To.Close>
>(function ToastClose({ className, ...props }, ref) {
  return (
    <To.Close
      {...props}
      ref={ref}
      className={cn("tv-button tv-button--ghost tv-button--sm", className)}
    />
  );
});

export const ToastViewport = React.forwardRef<
  React.ComponentRef<typeof To.Viewport>,
  React.ComponentPropsWithoutRef<typeof To.Viewport>
>(function ToastViewport({ className, ...props }, ref) {
  return (
    <To.Viewport
      {...props}
      ref={ref}
      className={cn("tv-toast-viewport", className)}
    />
  );
});

export const Sheet = D.Root;
export const SheetTrigger = D.Trigger;
export const SheetClose = D.Close;
export const SheetTitle = DialogTitle;
export const SheetDescription = DialogDescription;
export type SheetContentProps = React.ComponentPropsWithoutRef<
  typeof D.Content
> & { side?: "left" | "right" | "bottom"; container?: HTMLElement | null };
export const SheetContent = React.forwardRef<
  React.ComponentRef<typeof D.Content>,
  SheetContentProps
>(function SheetContent(
  { side = "right", className, container, ...props },
  ref,
) {
  return (
    <D.Portal container={container}>
      <D.Overlay className="tv-overlay" />
      <D.Content
        {...props}
        ref={ref}
        data-side={side}
        className={cn("tv-sheet", className)}
      />
    </D.Portal>
  );
});
export const Drawer = Sheet;
export const DrawerTrigger = SheetTrigger;
export const DrawerClose = SheetClose;
export const DrawerContent = SheetContent;
export const DrawerTitle = SheetTitle;
export const DrawerDescription = SheetDescription;
