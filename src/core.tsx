"use client";

import * as React from "react";
import { Slot, Avatar as AvatarPrimitive } from "radix-ui";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "./utils.js";

export const buttonVariants = cva("tv-button", {
  variants: {
    variant: {
      primary: "tv-button--primary",
      secondary: "tv-button--secondary",
      ghost: "tv-button--ghost",
      danger: "tv-button--danger",
      outline: "tv-button--outline",
    },
    size: { sm: "tv-button--sm", md: "tv-button--md", lg: "tv-button--lg" },
  },
  defaultVariants: { variant: "primary", size: "md" },
});
export interface ButtonProps
  extends
    React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
  loading?: boolean;
}
export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  function Button(
    {
      asChild,
      loading,
      disabled,
      className,
      variant,
      size,
      children,
      onClick,
      onClickCapture,
      onKeyDownCapture,
      type = "button",
      ...props
    },
    ref,
  ) {
    const Component = asChild ? Slot.Root : "button";
    const blocked = disabled || loading;
    return (
      <Component
        {...props}
        ref={ref}
        type={asChild ? undefined : type}
        disabled={asChild ? undefined : blocked}
        aria-disabled={blocked || undefined}
        aria-busy={loading || undefined}
        data-loading={loading || undefined}
        className={cn(buttonVariants({ variant, size }), className)}
        onClickCapture={(event) => {
          if (blocked) {
            event.preventDefault();
            event.stopPropagation();
          } else onClickCapture?.(event);
        }}
        onKeyDownCapture={(event) => {
          if (blocked && ["Enter", " "].includes(event.key)) {
            event.preventDefault();
            event.stopPropagation();
          } else onKeyDownCapture?.(event);
        }}
        onClick={(event) => {
          if (blocked) {
            event.preventDefault();
            event.stopPropagation();
          } else onClick?.(event);
        }}
      >
        {children}
      </Component>
    );
  },
);
export type IconButtonProps = ButtonProps & { "aria-label": string };
export const IconButton = React.forwardRef<HTMLButtonElement, IconButtonProps>(
  function IconButton({ className, ...props }, ref) {
    return (
      <Button
        {...props}
        className={cn("tv-icon-button", className)}
        ref={ref}
      />
    );
  },
);
export const badgeVariants = cva("tv-badge", {
  variants: {
    variant: {
      neutral: "tv-tone-neutral",
      brand: "tv-tone-brand",
      success: "tv-tone-success",
      warning: "tv-tone-warning",
      danger: "tv-tone-danger",
      info: "tv-tone-info",
    },
  },
  defaultVariants: { variant: "neutral" },
});
export interface BadgeProps
  extends
    React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}
export const Badge = React.forwardRef<HTMLSpanElement, BadgeProps>(
  function Badge({ variant, className, ...props }, ref) {
    return (
      <span
        {...props}
        ref={ref}
        className={cn(badgeVariants({ variant }), className)}
      />
    );
  },
);
export const Avatar = React.forwardRef<
  React.ComponentRef<typeof AvatarPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof AvatarPrimitive.Root>
>(function Avatar({ className, ...props }, ref) {
  return (
    <AvatarPrimitive.Root
      {...props}
      ref={ref}
      className={cn("tv-avatar", className)}
    />
  );
});
export const AvatarImage = React.forwardRef<
  React.ComponentRef<typeof AvatarPrimitive.Image>,
  React.ComponentPropsWithoutRef<typeof AvatarPrimitive.Image>
>(function AvatarImage({ className, ...props }, ref) {
  return (
    <AvatarPrimitive.Image
      {...props}
      ref={ref}
      className={cn("tv-avatar-image", className)}
    />
  );
});
export const AvatarFallback = React.forwardRef<
  React.ComponentRef<typeof AvatarPrimitive.Fallback>,
  React.ComponentPropsWithoutRef<typeof AvatarPrimitive.Fallback>
>(function AvatarFallback({ className, ...props }, ref) {
  return (
    <AvatarPrimitive.Fallback
      {...props}
      ref={ref}
      className={cn("tv-avatar-fallback", className)}
    />
  );
});
export const Kbd = React.forwardRef<
  HTMLElement,
  React.HTMLAttributes<HTMLElement>
>(function Kbd({ className, ...props }, ref) {
  return <kbd {...props} ref={ref} className={cn("tv-kbd", className)} />;
});
export const Card = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(function Card({ className, ...props }, ref) {
  return <div {...props} ref={ref} className={cn("tv-card", className)} />;
});
export const CardHeader = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(function CardHeader({ className, ...props }, ref) {
  return (
    <div {...props} ref={ref} className={cn("tv-card-header", className)} />
  );
});
export const CardTitle = React.forwardRef<
  HTMLHeadingElement,
  React.HTMLAttributes<HTMLHeadingElement>
>(function CardTitle({ className, ...props }, ref) {
  return <h3 {...props} ref={ref} className={cn("tv-card-title", className)} />;
});
export const CardDescription = React.forwardRef<
  HTMLParagraphElement,
  React.HTMLAttributes<HTMLParagraphElement>
>(function CardDescription({ className, ...props }, ref) {
  return <p {...props} ref={ref} className={cn("tv-description", className)} />;
});
export const CardContent = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(function CardContent({ className, ...props }, ref) {
  return (
    <div {...props} ref={ref} className={cn("tv-card-content", className)} />
  );
});
export const CardFooter = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(function CardFooter({ className, ...props }, ref) {
  return (
    <div {...props} ref={ref} className={cn("tv-card-footer", className)} />
  );
});
export const Skeleton = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(function Skeleton({ className, ...props }, ref) {
  return (
    <div
      {...props}
      aria-hidden="true"
      ref={ref}
      className={cn("tv-skeleton", className)}
    />
  );
});
export interface SpinnerProps extends React.HTMLAttributes<HTMLSpanElement> {
  label?: string;
}
export const Spinner = React.forwardRef<HTMLSpanElement, SpinnerProps>(
  function Spinner({ className, label = "Loading", ...props }, ref) {
    return (
      <span
        {...props}
        ref={ref}
        role="status"
        className={cn("tv-spinner", className)}
      >
        <span className="tv-sr-only">{label}</span>
      </span>
    );
  },
);
export interface AlertProps
  extends
    React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {
  title?: string;
}
export const Alert = React.forwardRef<HTMLDivElement, AlertProps>(
  function Alert(
    { variant = "info", title, children, className, role = "status", ...props },
    ref,
  ) {
    return (
      <div
        {...props}
        ref={ref}
        role={role}
        className={cn("tv-alert", badgeVariants({ variant }), className)}
      >
        {title && <strong>{title}</strong>}
        {children}
      </div>
    );
  },
);
export const Callout = Alert;
export interface EmptyStateProps extends React.HTMLAttributes<HTMLDivElement> {
  title: string;
  description?: string;
  action?: React.ReactNode;
  icon?: React.ReactNode;
}
export const EmptyState = React.forwardRef<HTMLDivElement, EmptyStateProps>(
  function EmptyState(
    { title, description, action, icon, className, ...props },
    ref,
  ) {
    return (
      <div {...props} ref={ref} className={cn("tv-empty", className)}>
        {icon && <span aria-hidden="true">{icon}</span>}
        <h3 className="tv-card-title">{title}</h3>
        {description && <p className="tv-description">{description}</p>}
        {action}
      </div>
    );
  },
);
export const Breadcrumb = React.forwardRef<
  HTMLElement,
  React.ComponentPropsWithoutRef<"nav">
>(function Breadcrumb({ className, ...props }, ref) {
  return (
    <nav
      aria-label="Breadcrumb"
      {...props}
      ref={ref}
      className={cn("tv-breadcrumb", className)}
    />
  );
});
export const BreadcrumbList = React.forwardRef<
  HTMLOListElement,
  React.ComponentPropsWithoutRef<"ol">
>(function BreadcrumbList({ className, ...props }, ref) {
  return (
    <ol {...props} ref={ref} className={cn("tv-breadcrumb-list", className)} />
  );
});
export const BreadcrumbItem = React.forwardRef<
  HTMLLIElement,
  React.ComponentPropsWithoutRef<"li">
>(function BreadcrumbItem({ className, ...props }, ref) {
  return (
    <li {...props} ref={ref} className={cn("tv-breadcrumb-item", className)} />
  );
});
export const BreadcrumbLink = React.forwardRef<
  HTMLAnchorElement,
  React.ComponentPropsWithoutRef<"a"> & { asChild?: boolean }
>(function BreadcrumbLink({ asChild, className, ...props }, ref) {
  const Component = asChild ? Slot.Root : "a";
  return (
    <Component
      {...props}
      ref={ref}
      className={cn("tv-breadcrumb-link", className)}
    />
  );
});
export const BreadcrumbPage = React.forwardRef<
  HTMLSpanElement,
  React.ComponentPropsWithoutRef<"span">
>(function BreadcrumbPage(props, ref) {
  return <span {...props} ref={ref} aria-current="page" />;
});
export const BreadcrumbSeparator = React.forwardRef<
  HTMLLIElement,
  React.ComponentPropsWithoutRef<"li">
>(function BreadcrumbSeparator({ children = "/", ...props }, ref) {
  return (
    <li {...props} ref={ref} aria-hidden="true">
      {children}
    </li>
  );
});
export { Slot };
