"use client";

import * as React from "react";
import {
  Checkbox as C,
  RadioGroup as R,
  Switch as S,
  Slider as Sl,
  Label as L,
  Select as Se,
  Toggle as T,
  ToggleGroup as TG,
} from "radix-ui";
import { cn } from "./utils.js";

type FieldState = {
  id: string;
  describedBy?: string;
  invalid?: boolean;
  required?: boolean;
};
const FieldContext = React.createContext<FieldState | null>(null);
function useField(props: {
  id?: string;
  "aria-describedby"?: string;
  "aria-invalid"?: React.AriaAttributes["aria-invalid"];
  required?: boolean;
}) {
  const field = React.useContext(FieldContext);
  return {
    id: field?.id ?? props.id,
    "aria-describedby":
      [props["aria-describedby"], field?.describedBy]
        .filter(Boolean)
        .join(" ") || undefined,
    "aria-invalid": props["aria-invalid"] ?? (field?.invalid || undefined),
    required: props.required ?? field?.required,
  };
}
export const Label = React.forwardRef<
  React.ComponentRef<typeof L.Root>,
  React.ComponentPropsWithoutRef<typeof L.Root>
>(function Label({ className, ...props }, ref) {
  return <L.Root {...props} ref={ref} className={cn("tv-label", className)} />;
});
export interface FieldProps extends React.HTMLAttributes<HTMLDivElement> {
  label: React.ReactNode;
  description?: React.ReactNode;
  error?: React.ReactNode;
  required?: boolean;
}
/** Wrap exactly one input control. Use a fieldset/legend for a group of controls. */
export const Field = React.forwardRef<HTMLDivElement, FieldProps>(
  function Field(
    { id, label, description, error, required, children, className, ...props },
    ref,
  ) {
    const generated = React.useId();
    const controlId = id ?? generated;
    const describedBy =
      [
        description ? `${controlId}-description` : "",
        error ? `${controlId}-error` : "",
      ]
        .filter(Boolean)
        .join(" ") || undefined;
    return (
      <FieldContext.Provider
        value={{ id: controlId, describedBy, invalid: !!error, required }}
      >
        <div {...props} ref={ref} className={cn("tv-field", className)}>
          <Label htmlFor={controlId}>
            {label}
            {required && <span aria-hidden="true"> *</span>}
          </Label>
          {children}
          {description && (
            <p id={`${controlId}-description`} className="tv-description">
              {description}
            </p>
          )}
          {error && (
            <p
              id={`${controlId}-error`}
              className="tv-field-error"
              role="alert"
            >
              {error}
            </p>
          )}
        </div>
      </FieldContext.Provider>
    );
  },
);
export const Input = React.forwardRef<
  HTMLInputElement,
  React.ComponentPropsWithoutRef<"input">
>(function Input({ className, ...props }, ref) {
  const field = useField(props);
  return (
    <input
      {...props}
      {...field}
      ref={ref}
      className={cn("tv-input", className)}
    />
  );
});
export const Textarea = React.forwardRef<
  HTMLTextAreaElement,
  React.ComponentPropsWithoutRef<"textarea">
>(function Textarea({ className, ...props }, ref) {
  const field = useField(props);
  return (
    <textarea
      {...props}
      {...field}
      ref={ref}
      className={cn("tv-input tv-textarea", className)}
    />
  );
});
export const Checkbox = React.forwardRef<
  React.ComponentRef<typeof C.Root>,
  React.ComponentPropsWithoutRef<typeof C.Root>
>(function Checkbox({ className, children, ...props }, ref) {
  const field = useField(props);
  return (
    <C.Root
      {...props}
      {...field}
      ref={ref}
      className={cn("tv-checkbox", className)}
    >
      <C.Indicator className="tv-check-indicator">
        {children ?? (
          <svg viewBox="0 0 16 16" aria-hidden="true">
            <path
              d="m3 8 3 3 7-7"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            />
          </svg>
        )}
      </C.Indicator>
    </C.Root>
  );
});
export const RadioGroup = React.forwardRef<
  React.ComponentRef<typeof R.Root>,
  React.ComponentPropsWithoutRef<typeof R.Root>
>(function RadioGroup({ className, ...props }, ref) {
  return (
    <R.Root {...props} ref={ref} className={cn("tv-radio-group", className)} />
  );
});
export const RadioGroupItem = React.forwardRef<
  React.ComponentRef<typeof R.Item>,
  React.ComponentPropsWithoutRef<typeof R.Item>
>(function RadioGroupItem({ className, ...props }, ref) {
  return (
    <R.Item {...props} ref={ref} className={cn("tv-radio", className)}>
      <R.Indicator className="tv-radio-indicator" />
    </R.Item>
  );
});
export const Switch = React.forwardRef<
  React.ComponentRef<typeof S.Root>,
  React.ComponentPropsWithoutRef<typeof S.Root>
>(function Switch({ className, ...props }, ref) {
  const field = useField(props);
  return (
    <S.Root
      {...props}
      {...field}
      ref={ref}
      className={cn("tv-switch", className)}
    >
      <S.Thumb className="tv-switch-thumb" />
    </S.Root>
  );
});
export type ToggleProps = React.ComponentPropsWithoutRef<typeof T.Root>;
export const Toggle = React.forwardRef<
  React.ComponentRef<typeof T.Root>,
  ToggleProps
>(function Toggle({ className, ...props }, ref) {
  return <T.Root {...props} ref={ref} className={cn("tv-toggle", className)} />;
});
export type ToggleGroupProps = React.ComponentPropsWithoutRef<typeof TG.Root>;
export const ToggleGroup = React.forwardRef<
  React.ComponentRef<typeof TG.Root>,
  ToggleGroupProps
>(function ToggleGroup({ className, ...props }, ref) {
  return (
    <TG.Root
      {...props}
      ref={ref}
      className={cn("tv-toggle-group", className)}
    />
  );
});
export type ToggleGroupItemProps = React.ComponentPropsWithoutRef<
  typeof TG.Item
>;
export const ToggleGroupItem = React.forwardRef<
  React.ComponentRef<typeof TG.Item>,
  ToggleGroupItemProps
>(function ToggleGroupItem({ className, ...props }, ref) {
  return (
    <TG.Item
      {...props}
      ref={ref}
      className={cn("tv-toggle-group-item", className)}
    />
  );
});
export interface SliderProps
  extends React.ComponentPropsWithoutRef<typeof Sl.Root> {
  getValueText?: (value: number, index: number) => string;
}
export const Slider = React.forwardRef<
  React.ComponentRef<typeof Sl.Root>,
  SliderProps
>(function Slider(
  {
    className,
    defaultValue,
    value,
    min,
    getValueText,
    onValueChange,
    "aria-label": label,
    "aria-labelledby": labelledBy,
    ...props
  },
  ref,
) {
  const initial = value ?? defaultValue ?? [min ?? 0];
  const count = initial.length;
  const [uncontrolled, setUncontrolled] = React.useState<number[]>(() =>
    defaultValue ? [...defaultValue] : Array(count).fill(min ?? 0),
  );
  const current = value ?? uncontrolled;
  const handleValueChange =
    onValueChange || (getValueText && value === undefined)
      ? (next: number[]) => {
          if (value === undefined) setUncontrolled(next);
          onValueChange?.(next);
        }
      : undefined;
  return (
    <Sl.Root
      {...props}
      min={min}
      value={value}
      defaultValue={defaultValue}
      onValueChange={handleValueChange}
      ref={ref}
      className={cn("tv-slider", className)}
    >
      <Sl.Track className="tv-slider-track">
        <Sl.Range className="tv-slider-range" />
      </Sl.Track>
      {Array.from({ length: count }, (_, index) => (
        <Sl.Thumb
          key={index}
          aria-label={
            label ? (count > 1 ? `${label} ${index + 1}` : label) : undefined
          }
          aria-labelledby={labelledBy}
          aria-valuetext={
            getValueText
              ? getValueText(current[index] ?? min ?? 0, index)
              : undefined
          }
          className="tv-slider-thumb"
        />
      ))}
    </Sl.Root>
  );
});
export const Select = Se.Root;
export const SelectValue = Se.Value;
export const SelectGroup = Se.Group;
export const SelectTrigger = React.forwardRef<
  React.ComponentRef<typeof Se.Trigger>,
  React.ComponentPropsWithoutRef<typeof Se.Trigger>
>(function SelectTrigger({ className, children, ...props }, ref) {
  const field = useField(props);
  return (
    <Se.Trigger
      {...props}
      {...field}
      ref={ref}
      className={cn("tv-input tv-select-trigger", className)}
    >
      {children}
      <Se.Icon aria-hidden="true">⌄</Se.Icon>
    </Se.Trigger>
  );
});
export type SelectContentProps = React.ComponentPropsWithoutRef<
  typeof Se.Content
> & { container?: HTMLElement | null };
export const SelectContent = React.forwardRef<
  React.ComponentRef<typeof Se.Content>,
  SelectContentProps
>(function SelectContent(
  {
    className,
    children,
    container,
    position = "popper",
    sideOffset = 6,
    ...props
  },
  ref,
) {
  return (
    <Se.Portal container={container}>
      <Se.Content
        {...props}
        position={position}
        sideOffset={sideOffset}
        ref={ref}
        className={cn("tv-floating tv-select-content", className)}
      >
        <Se.ScrollUpButton className="tv-select-scroll" aria-label="Scroll up">
          ⌃
        </Se.ScrollUpButton>
        <Se.Viewport>{children}</Se.Viewport>
        <Se.ScrollDownButton
          className="tv-select-scroll"
          aria-label="Scroll down"
        >
          ⌄
        </Se.ScrollDownButton>
      </Se.Content>
    </Se.Portal>
  );
});
export const SelectLabel = React.forwardRef<
  React.ComponentRef<typeof Se.Label>,
  React.ComponentPropsWithoutRef<typeof Se.Label>
>(function SelectLabel({ className, ...props }, ref) {
  return (
    <Se.Label {...props} ref={ref} className={cn("tv-menu-label", className)} />
  );
});
export const SelectItem = React.forwardRef<
  React.ComponentRef<typeof Se.Item>,
  React.ComponentPropsWithoutRef<typeof Se.Item>
>(function SelectItem({ className, children, ...props }, ref) {
  return (
    <Se.Item {...props} ref={ref} className={cn("tv-menu-item", className)}>
      <Se.ItemText>{children}</Se.ItemText>
      <Se.ItemIndicator aria-hidden="true">✓</Se.ItemIndicator>
    </Se.Item>
  );
});
export const SelectSeparator = React.forwardRef<
  React.ComponentRef<typeof Se.Separator>,
  React.ComponentPropsWithoutRef<typeof Se.Separator>
>(function SelectSeparator({ className, ...props }, ref) {
  return (
    <Se.Separator
      {...props}
      ref={ref}
      className={cn("tv-separator", className)}
    />
  );
});
