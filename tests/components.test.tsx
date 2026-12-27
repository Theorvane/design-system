import * as React from "react";
import { describe, it, expect, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import axe from "axe-core";
import * as UI from "../src/index.js";

describe("actions and fields", () => {
  it("forwards refs and blocks native loading actions while retaining an accessible name", async () => {
    const click = vi.fn();
    const ref = React.createRef<HTMLButtonElement>();
    render(
      <UI.Button ref={ref} loading onClick={click}>
        Save
      </UI.Button>,
    );
    expect(ref.current).toBe(screen.getByRole("button", { name: "Save" }));
    expect(ref.current).toHaveAttribute("aria-busy", "true");
    await userEvent.click(ref.current!);
    expect(click).not.toHaveBeenCalled();
  });
  it("uses Slot with disabled links and prevents their own click handler", async () => {
    const click = vi.fn();
    render(
      <UI.Button asChild disabled>
        <a href="#save" onClick={click}>
          Save link
        </a>
      </UI.Button>,
    );
    await userEvent.click(screen.getByRole("link"));
    expect(click).not.toHaveBeenCalled();
    expect(screen.getByRole("link")).toHaveAttribute("aria-disabled", "true");
  });
  it("wires field labels, description, required and error IDs without dropping caller descriptions", () => {
    render(
      <>
        <p id="external">External help</p>
        <UI.Field
          label="Email"
          required
          description="Work email"
          error="Invalid email"
        >
          <UI.Input aria-describedby="external" />
        </UI.Field>
      </>,
    );
    const input = screen.getByLabelText("Email *");
    expect(input).toBeRequired();
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(input).toHaveAccessibleDescription(
      "External help Work email Invalid email",
    );
  });
  it("preserves caller IDs when Field id is supplied and supports textarea", () => {
    render(
      <UI.Field id="notes" label="Notes">
        <UI.Textarea />
      </UI.Field>,
    );
    expect(screen.getByLabelText("Notes")).toHaveAttribute("id", "notes");
  });
  it("toggles a labeled Checkbox and Switch with the keyboard", async () => {
    render(
      <>
        <UI.Field label="Accept terms">
          <UI.Checkbox />
        </UI.Field>
        <UI.Field label="Notifications">
          <UI.Switch />
        </UI.Field>
      </>,
    );
    const user = userEvent.setup();
    await user.tab();
    await user.keyboard(" ");
    expect(screen.getByRole("checkbox")).toBeChecked();
    await user.tab();
    await user.keyboard(" ");
    expect(screen.getByRole("switch")).toBeChecked();
  });
  it("moves the radio group with arrow keys and skips disabled choices", async () => {
    render(
      <UI.RadioGroup aria-label="Plan" defaultValue="a">
        <UI.RadioGroupItem value="a" aria-label="Basic" />
        <UI.RadioGroupItem value="b" aria-label="Pro" disabled />
        <UI.RadioGroupItem value="c" aria-label="Team" />
      </UI.RadioGroup>,
    );
    const user = userEvent.setup();
    await user.tab();
    await user.keyboard("{ArrowDown}");
    expect(screen.getByRole("radio", { name: "Team" })).toBeChecked();
  });
  it("changes slider values with the keyboard and exposes an accessible name", async () => {
    render(<UI.Slider aria-label="Volume" defaultValue={[25]} />);
    const user = userEvent.setup();
    await user.tab();
    await user.keyboard("{ArrowRight}");
    expect(screen.getByRole("slider")).toHaveAttribute("aria-valuenow", "26");
  });
  it("opens Select by keyboard and commits a choice", async () => {
    render(
      <UI.Field label="Region">
        <UI.Select defaultValue="us">
          <UI.SelectTrigger>
            <UI.SelectValue />
          </UI.SelectTrigger>
          <UI.SelectContent>
            <UI.SelectItem value="us">US</UI.SelectItem>
            <UI.SelectItem value="eu">Europe</UI.SelectItem>
          </UI.SelectContent>
        </UI.Select>
      </UI.Field>,
    );
    const user = userEvent.setup();
    await user.tab();
    await user.keyboard("{ArrowDown}");
    expect(await screen.findByRole("listbox")).toBeVisible();
    await user.keyboard("{End}{Enter}");
    expect(screen.getByRole("combobox")).toHaveTextContent("Europe");
  });
  it("merges classes and exposes all typed variants", () => {
    expect(UI.cn("p-2", false, "p-4")).toBe("p-4");
    expect(UI.buttonVariants({ variant: "danger", size: "lg" })).toContain(
      "tv-button--danger",
    );
  });
});

describe("Radix overlays and navigation", () => {
  it("makes the actual scroll viewport keyboard focusable and names it", async () => {
    render(<UI.ScrollArea aria-label="History" style={{ height: 60 }}>Event history</UI.ScrollArea>);
    await userEvent.tab();
    expect(screen.getByRole('region', { name: 'History' })).toHaveFocus();
  });
  it("portals Dialog, traps focus, closes with Escape and restores trigger focus", async () => {
    render(
      <UI.Dialog>
        <UI.DialogTrigger asChild>
          <UI.Button>Open dialog</UI.Button>
        </UI.DialogTrigger>
        <UI.DialogContent>
          <UI.DialogTitle>Edit profile</UI.DialogTitle>
          <UI.DialogDescription>Update your name.</UI.DialogDescription>
          <UI.Input aria-label="Name" />
          <UI.DialogClose asChild>
            <UI.Button>Done</UI.Button>
          </UI.DialogClose>
        </UI.DialogContent>
      </UI.Dialog>,
    );
    const user = userEvent.setup();
    const trigger = screen.getByRole("button", { name: "Open dialog" });
    await user.click(trigger);
    const dialog = screen.getByRole("dialog", { name: "Edit profile" });
    expect(dialog.parentElement).toBe(document.body);
    expect(screen.getByRole("textbox")).toHaveFocus();
    await user.keyboard("{Shift>}{Tab}{/Shift}");
    expect(screen.getByRole("button", { name: "Done" })).toHaveFocus();
    await user.keyboard("{Escape}");
    await waitFor(() => expect(trigger).toHaveFocus());
  });
  it("AlertDialog focuses the safe cancel action", async () => {
    render(
      <UI.AlertDialog>
        <UI.AlertDialogTrigger>Delete</UI.AlertDialogTrigger>
        <UI.AlertDialogContent>
          <UI.AlertDialogTitle>Delete project?</UI.AlertDialogTitle>
          <UI.AlertDialogDescription>
            This cannot be undone.
          </UI.AlertDialogDescription>
          <UI.AlertDialogCancel>Cancel</UI.AlertDialogCancel>
          <UI.AlertDialogAction>Confirm</UI.AlertDialogAction>
        </UI.AlertDialogContent>
      </UI.AlertDialog>,
    );
    await userEvent.click(screen.getByText("Delete"));
    expect(screen.getByRole("alertdialog")).toBeVisible();
    expect(screen.getByRole("button", { name: "Cancel" })).toHaveFocus();
  });
  it("supports all Sheet sides through Dialog semantics", () => {
    const { rerender } = render(
      <UI.Sheet open>
        <UI.SheetContent side="left">
          <UI.SheetTitle>Navigation</UI.SheetTitle>
          <UI.SheetDescription>Product links</UI.SheetDescription>
        </UI.SheetContent>
      </UI.Sheet>,
    );
    expect(screen.getByRole("dialog")).toHaveAttribute("data-side", "left");
    rerender(
      <UI.Sheet open>
        <UI.SheetContent side="bottom">
          <UI.SheetTitle>Navigation</UI.SheetTitle>
          <UI.SheetDescription>Product links</UI.SheetDescription>
        </UI.SheetContent>
      </UI.Sheet>,
    );
    expect(screen.getByRole("dialog")).toHaveAttribute("data-side", "bottom");
  });
  it("opens Popover and Tooltip with keyboard focus", async () => {
    render(
      <>
        <UI.Popover>
          <UI.PopoverTrigger>Details</UI.PopoverTrigger>
          <UI.PopoverContent>Popover information</UI.PopoverContent>
        </UI.Popover>
        <UI.TooltipProvider delayDuration={0}>
          <UI.Tooltip>
            <UI.TooltipTrigger>Help</UI.TooltipTrigger>
            <UI.TooltipContent>Helpful information</UI.TooltipContent>
          </UI.Tooltip>
        </UI.TooltipProvider>
      </>,
    );
    const user = userEvent.setup();
    await user.tab();
    await user.keyboard("{Enter}");
    expect(screen.getByRole("dialog")).toHaveTextContent("Popover information");
    await user.keyboard("{Escape}");
    await user.tab();
    expect(await screen.findByRole("tooltip")).toHaveTextContent(
      "Helpful information",
    );
  });
  it("opens DropdownMenu, navigates items and toggles a checkbox item", async () => {
    function Menu() {
      const [checked, set] = React.useState(false);
      return (
        <UI.DropdownMenu>
          <UI.DropdownMenuTrigger>Actions</UI.DropdownMenuTrigger>
          <UI.DropdownMenuContent>
            <UI.DropdownMenuItem disabled>Unavailable</UI.DropdownMenuItem>
            <UI.DropdownMenuCheckboxItem
              checked={checked}
              onCheckedChange={set}
            >
              Pinned
            </UI.DropdownMenuCheckboxItem>
          </UI.DropdownMenuContent>
        </UI.DropdownMenu>
      );
    }
    render(<Menu />);
    const user = userEvent.setup();
    await user.tab();
    await user.keyboard("{Enter}");
    await user.keyboard("{ArrowDown}");
    expect(screen.getByRole("menuitemcheckbox")).toHaveFocus();
    await user.keyboard("{Enter}");
    await user.keyboard("{Enter}");
    expect(screen.getByRole("menuitemcheckbox")).toHaveAttribute(
      "aria-checked",
      "true",
    );
  });
  it("opens ContextMenu from a context gesture and exposes menu items", async () => {
    render(
      <UI.ContextMenu>
        <UI.ContextMenuTrigger>Canvas</UI.ContextMenuTrigger>
        <UI.ContextMenuContent>
          <UI.ContextMenuItem>Duplicate</UI.ContextMenuItem>
        </UI.ContextMenuContent>
      </UI.ContextMenu>,
    );
    await userEvent.pointer({
      target: screen.getByText("Canvas"),
      keys: "[MouseRight]",
    });
    expect(screen.getByRole("menuitem")).toHaveTextContent("Duplicate");
  });
  it("toggles Collapsible and Accordion by keyboard", async () => {
    render(
      <>
        <UI.Collapsible>
          <UI.CollapsibleTrigger>More</UI.CollapsibleTrigger>
          <UI.CollapsibleContent>Extra content</UI.CollapsibleContent>
        </UI.Collapsible>
        <UI.Accordion type="single" collapsible>
          <UI.AccordionItem value="one">
            <UI.AccordionTrigger>Question</UI.AccordionTrigger>
            <UI.AccordionContent>Answer</UI.AccordionContent>
          </UI.AccordionItem>
        </UI.Accordion>
      </>,
    );
    const user = userEvent.setup();
    await user.tab();
    await user.keyboard("{Enter}");
    expect(screen.getByText("Extra content")).toBeVisible();
    await user.tab();
    await user.keyboard("{Enter}");
    expect(screen.getByText("Answer")).toBeVisible();
  });
  it("switches Tabs by arrow keys and exposes progress states", async () => {
    render(
      <>
        <UI.Tabs defaultValue="one">
          <UI.TabsList aria-label="Views">
            <UI.TabsTrigger value="one">Overview</UI.TabsTrigger>
            <UI.TabsTrigger value="two">Settings</UI.TabsTrigger>
          </UI.TabsList>
          <UI.TabsContent value="one">Overview content</UI.TabsContent>
          <UI.TabsContent value="two">Settings content</UI.TabsContent>
        </UI.Tabs>
        <UI.Progress aria-label="Upload" value={45} />
        <UI.Progress aria-label="Preparing" />
      </>,
    );
    const user = userEvent.setup();
    await user.tab();
    await user.keyboard("{ArrowRight}");
    expect(screen.getByRole("tab", { name: "Settings" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    expect(screen.getByRole("progressbar", { name: "Upload" })).toHaveAttribute(
      "aria-valuenow",
      "45",
    );
    expect(
      screen.getByRole("progressbar", { name: "Preparing" }),
    ).not.toHaveAttribute("aria-valuenow");
  });
  it("announces and dismisses Toast", async () => {
    render(
      <UI.ToastProvider>
        <UI.Toast defaultOpen duration={Infinity}>
          <UI.ToastTitle>Saved</UI.ToastTitle>
          <UI.ToastDescription>Changes are synced.</UI.ToastDescription>
          <UI.ToastClose>Dismiss</UI.ToastClose>
        </UI.Toast>
        <UI.ToastViewport />
      </UI.ToastProvider>,
    );
    expect(await screen.findByText("Saved")).toBeVisible();
    await userEvent.click(screen.getByRole("button", { name: "Dismiss" }));
    await waitFor(() =>
      expect(screen.queryByText("Saved")).not.toBeInTheDocument(),
    );
  });
  it("provides accessible display primitives and passes axe structural rules", async () => {
    const { container } = render(
      <main>
        <UI.Breadcrumb>
          <UI.BreadcrumbList>
            <UI.BreadcrumbItem>
              <UI.BreadcrumbLink href="/">Home</UI.BreadcrumbLink>
            </UI.BreadcrumbItem>
            <UI.BreadcrumbSeparator />
            <UI.BreadcrumbItem>
              <UI.BreadcrumbPage>Library</UI.BreadcrumbPage>
            </UI.BreadcrumbItem>
          </UI.BreadcrumbList>
        </UI.Breadcrumb>
        <UI.Card>
          <UI.CardHeader>
            <UI.CardTitle>Activity</UI.CardTitle>
            <UI.CardDescription>Recent work</UI.CardDescription>
          </UI.CardHeader>
          <UI.CardContent>
            <UI.Avatar>
              <UI.AvatarFallback>TV</UI.AvatarFallback>
            </UI.Avatar>
            <UI.Badge variant="success">Healthy</UI.Badge>
            <UI.Separator />
            <UI.Kbd>⌘ K</UI.Kbd>
            <UI.Skeleton />
            <UI.Spinner />
            <UI.Alert title="Ready">Your workspace is ready.</UI.Alert>
            <UI.EmptyState
              title="No notes"
              description="Create your first note."
            />
            <UI.ScrollArea style={{ height: 80 }}>
              Scrollable activity
            </UI.ScrollArea>
          </UI.CardContent>
        </UI.Card>
      </main>,
    );
    const results = await axe.run(container, {
      rules: { "color-contrast": { enabled: false } },
    });
    expect(results.violations).toEqual([]);
  });
  it("passes axe structural checks for an open dialog with form errors", async () => {
    render(
      <UI.Dialog open>
        <UI.DialogContent>
          <UI.DialogTitle>Profile</UI.DialogTitle>
          <UI.DialogDescription>Update account details.</UI.DialogDescription>
          <UI.Field label="Name" error="Name is required">
            <UI.Input />
          </UI.Field>
          <UI.DialogClose>Close</UI.DialogClose>
        </UI.DialogContent>
      </UI.Dialog>,
    );
    expect(
      (
        await axe.run(document.body, {
          rules: { "color-contrast": { enabled: false } },
        })
      ).violations,
    ).toEqual([]);
  });
});
