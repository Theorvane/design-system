import * as React from "react";
import { renderToString } from "react-dom/server";
import { describe, it, expect, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import axe from "axe-core";
import * as UI from "../src/index.js";
import baselineExports from "./public-exports.json" with { type: "json" };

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

describe("v2.5 Toggle and ToggleGroup", () => {
  it("keeps the 127-name baseline and adds exactly the v2.5 runtime exports", () => {
    const baseline = baselineExports as string[];
    expect(baseline).toHaveLength(127);
    const added = [
      "THEMES",
      "Toggle",
      "ToggleGroup",
      "ToggleGroupItem",
      "applyTheme",
    ];
    expect(Object.keys(UI).sort()).toEqual([...baseline, ...added].sort());
  });
  it("toggles an uncontrolled Toggle by pointer, Space and Enter with ref and native props", async () => {
    const changes = vi.fn();
    const ref = React.createRef<HTMLButtonElement>();
    render(
      <UI.Toggle
        ref={ref}
        className="custom-toggle"
        data-testid="pin"
        onPressedChange={changes}
      >
        Pin preview
      </UI.Toggle>,
    );
    const toggle = screen.getByRole("button", { name: "Pin preview" });
    expect(ref.current).toBe(toggle);
    expect(toggle).toHaveAttribute("type", "button");
    expect(toggle).toHaveAttribute("aria-pressed", "false");
    expect(toggle).toHaveAttribute("data-state", "off");
    expect(toggle).toHaveClass("tv-toggle", "custom-toggle");
    expect(toggle).toHaveAttribute("data-testid", "pin");
    const user = userEvent.setup();
    await user.click(toggle);
    expect(toggle).toHaveAttribute("aria-pressed", "true");
    expect(toggle).toHaveAttribute("data-state", "on");
    expect(changes).toHaveBeenLastCalledWith(true);
    await user.keyboard(" ");
    expect(toggle).toHaveAttribute("aria-pressed", "false");
    expect(changes).toHaveBeenLastCalledWith(false);
    await user.keyboard("{Enter}");
    expect(toggle).toHaveAttribute("aria-pressed", "true");
    expect(changes).toHaveBeenLastCalledWith(true);
  });
  it("supports controlled Toggle state and blocks disabled activation", async () => {
    const changes = vi.fn();
    const { rerender } = render(
      <UI.Toggle pressed={false} onPressedChange={changes}>
        Sync
      </UI.Toggle>,
    );
    const user = userEvent.setup();
    await user.click(screen.getByRole("button", { name: "Sync" }));
    expect(changes).toHaveBeenCalledWith(true);
    expect(screen.getByRole("button", { name: "Sync" })).toHaveAttribute(
      "aria-pressed",
      "false",
    );
    rerender(
      <UI.Toggle pressed onPressedChange={changes}>
        Sync
      </UI.Toggle>,
    );
    expect(screen.getByRole("button", { name: "Sync" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    rerender(
      <UI.Toggle disabled pressed={false} onPressedChange={changes}>
        Sync
      </UI.Toggle>,
    );
    const disabled = screen.getByRole("button", { name: "Sync" });
    expect(disabled).toBeDisabled();
    await user.click(disabled);
    await user.keyboard(" ");
    expect(changes).toHaveBeenCalledTimes(1);
  });
  it("preserves Toggle asChild composition, class merging and data attributes", async () => {
    const ref = React.createRef<HTMLButtonElement>();
    const pressed = vi.fn();
    render(
      <UI.Toggle asChild ref={ref} defaultPressed onPressedChange={pressed}>
        <button type="button" className="custom" data-custom="yes">
          Bold
        </button>
      </UI.Toggle>,
    );
    const toggle = screen.getByRole("button", { name: "Bold" });
    expect(ref.current).toBe(toggle);
    expect(toggle).toHaveClass("tv-toggle", "custom");
    expect(toggle).toHaveAttribute("data-state", "on");
    expect(toggle).toHaveAttribute("data-custom", "yes");
    expect(toggle).toHaveAttribute("aria-pressed", "true");
    await userEvent.click(toggle);
    expect(toggle).toHaveAttribute("data-state", "off");
    expect(pressed).toHaveBeenCalledWith(false);
  });
  it("preserves TooltipTrigger asChild ref and events around Toggle", async () => {
    const ref = React.createRef<HTMLButtonElement>();
    const pressed = vi.fn();
    render(
      <UI.TooltipProvider delayDuration={0}>
        <UI.Tooltip>
          <UI.TooltipTrigger asChild>
            <UI.Toggle ref={ref} onPressedChange={pressed}>
              Pin panel
            </UI.Toggle>
          </UI.TooltipTrigger>
          <UI.TooltipContent>Keep this panel visible</UI.TooltipContent>
        </UI.Tooltip>
      </UI.TooltipProvider>,
    );
    const toggle = screen.getByRole("button", { name: "Pin panel" });
    expect(ref.current).toBe(toggle);
    const user = userEvent.setup();
    await user.tab();
    expect(toggle).toHaveFocus();
    expect(await screen.findByRole("tooltip")).toHaveTextContent(
      "Keep this panel visible",
    );
    await user.keyboard(" ");
    expect(toggle).toHaveAttribute("aria-pressed", "true");
    expect(pressed).toHaveBeenCalledWith(true);
  });
  it("keeps pressed Toggle ARIA and class state inside TooltipTrigger asChild", async () => {
    const ref = React.createRef<HTMLButtonElement>();
    const changes = vi.fn();
    render(
      <UI.TooltipProvider delayDuration={0}>
        <UI.Tooltip>
          <UI.TooltipTrigger asChild>
            <UI.Toggle ref={ref} defaultPressed onPressedChange={changes}>
              Pin note
            </UI.Toggle>
          </UI.TooltipTrigger>
          <UI.TooltipContent>Keep this note pinned</UI.TooltipContent>
        </UI.Tooltip>
      </UI.TooltipProvider>,
    );
    const toggle = screen.getByRole("button", { name: "Pin note" });
    expect(ref.current).toBe(toggle);
    expect(toggle).toHaveClass("tv-toggle");
    expect(toggle).toHaveAttribute("data-state", "closed");
    expect(toggle).toHaveAttribute("aria-pressed", "true");
    const user = userEvent.setup();
    await user.tab();
    expect(toggle).toHaveFocus();
    expect(await screen.findByRole("tooltip")).toHaveTextContent(
      "Keep this note pinned",
    );
    expect(toggle).not.toHaveAttribute("data-state", "closed");
    expect(toggle).toHaveAttribute("aria-pressed", "true");
    await user.keyboard(" ");
    expect(toggle).toHaveAttribute("aria-pressed", "false");
    await user.keyboard("{Enter}");
    expect(toggle).toHaveAttribute("aria-pressed", "true");
    expect(changes).toHaveBeenLastCalledWith(true);
  });
  it("keeps single ToggleGroupItem aria-checked inside TooltipTrigger asChild", async () => {
    const ref = React.createRef<HTMLButtonElement>();
    render(
      <UI.TooltipProvider delayDuration={0}>
        <UI.ToggleGroup type="single" defaultValue="cards" aria-label="Tooltip view">
          <UI.Tooltip>
            <UI.TooltipTrigger asChild>
              <UI.ToggleGroupItem ref={ref} value="cards">
                Cards
              </UI.ToggleGroupItem>
            </UI.TooltipTrigger>
            <UI.TooltipContent>Card view help</UI.TooltipContent>
          </UI.Tooltip>
          <UI.Tooltip>
            <UI.TooltipTrigger asChild>
              <UI.ToggleGroupItem value="rows">Rows</UI.ToggleGroupItem>
            </UI.TooltipTrigger>
            <UI.TooltipContent>Row view help</UI.TooltipContent>
          </UI.Tooltip>
        </UI.ToggleGroup>
      </UI.TooltipProvider>,
    );
    const cards = screen.getByRole("radio", { name: "Cards" });
    const rows = screen.getByRole("radio", { name: "Rows" });
    expect(ref.current).toBe(cards);
    expect(cards).toHaveClass("tv-toggle-group-item");
    expect(cards).toHaveAttribute("data-state", "closed");
    expect(cards).toHaveAttribute("aria-checked", "true");
    expect(cards).not.toHaveAttribute("aria-pressed");
    expect(rows).toHaveAttribute("data-state", "closed");
    expect(rows).toHaveAttribute("aria-checked", "false");
    const user = userEvent.setup();
    await user.tab();
    expect(cards).toHaveFocus();
    expect(await screen.findByRole("tooltip")).toHaveTextContent(
      "Card view help",
    );
    expect(cards).not.toHaveAttribute("data-state", "closed");
    expect(cards).toHaveAttribute("aria-checked", "true");
    await user.keyboard(" ");
    expect(cards).toHaveAttribute("aria-checked", "false");
    await user.keyboard("{Enter}");
    expect(cards).toHaveAttribute("aria-checked", "true");
  });
  it("keeps multiple ToggleGroupItem aria-pressed inside TooltipTrigger asChild", async () => {
    const ref = React.createRef<HTMLButtonElement>();
    render(
      <UI.TooltipProvider delayDuration={0}>
        <UI.ToggleGroup
          type="multiple"
          defaultValue={["active"]}
          aria-label="Tooltip filters"
        >
          <UI.Tooltip>
            <UI.TooltipTrigger asChild>
              <UI.ToggleGroupItem ref={ref} value="active">
                Active
              </UI.ToggleGroupItem>
            </UI.TooltipTrigger>
            <UI.TooltipContent>Show active items</UI.TooltipContent>
          </UI.Tooltip>
          <UI.Tooltip>
            <UI.TooltipTrigger asChild>
              <UI.ToggleGroupItem value="archived">
                Archived
              </UI.ToggleGroupItem>
            </UI.TooltipTrigger>
            <UI.TooltipContent>Show archived items</UI.TooltipContent>
          </UI.Tooltip>
        </UI.ToggleGroup>
      </UI.TooltipProvider>,
    );
    const active = screen.getByRole("button", { name: "Active" });
    const archived = screen.getByRole("button", { name: "Archived" });
    expect(ref.current).toBe(active);
    expect(active).toHaveAttribute("data-state", "closed");
    expect(active).toHaveAttribute("aria-pressed", "true");
    expect(active).not.toHaveAttribute("aria-checked");
    expect(archived).toHaveAttribute("data-state", "closed");
    expect(archived).toHaveAttribute("aria-pressed", "false");
    const user = userEvent.setup();
    await user.tab();
    expect(active).toHaveFocus();
    expect(await screen.findByRole("tooltip")).toHaveTextContent(
      "Show active items",
    );
    expect(active).not.toHaveAttribute("data-state", "closed");
    expect(active).toHaveAttribute("aria-pressed", "true");
    await user.keyboard(" ");
    expect(active).toHaveAttribute("aria-pressed", "false");
    await user.keyboard("{Enter}");
    expect(active).toHaveAttribute("aria-pressed", "true");
  });
  it("defaults Toggle and ToggleGroupItem to non-submit buttons inside forms", async () => {
    const submit = vi.fn();
    const pressed = vi.fn();
    const grouped = vi.fn();
    render(
      <form onSubmit={(event) => { event.preventDefault(); submit(); }}>
        <UI.Toggle onPressedChange={pressed}>Pin</UI.Toggle>
        <UI.ToggleGroup type="single" onValueChange={grouped} aria-label="Mode">
          <UI.ToggleGroupItem value="grid">Grid</UI.ToggleGroupItem>
          <UI.ToggleGroupItem value="list">List</UI.ToggleGroupItem>
        </UI.ToggleGroup>
      </form>,
    );
    const user = userEvent.setup();
    const toggle = screen.getByRole("button", { name: "Pin" });
    const grid = screen.getByRole("radio", { name: "Grid" });
    expect(toggle).toHaveAttribute("type", "button");
    expect(grid).toHaveAttribute("type", "button");
    await user.click(toggle);
    await user.click(grid);
    await user.keyboard(" ");
    await user.keyboard("{Enter}");
    expect(submit).not.toHaveBeenCalled();
    expect(pressed).toHaveBeenCalled();
    expect(grouped).toHaveBeenCalledWith("grid");
  });
  it("supports uncontrolled and controlled single ToggleGroup selection, including empty deselection", async () => {
    const changes = vi.fn();
    const { unmount } = render(
      <UI.ToggleGroup type="single" aria-label="View" onValueChange={changes}>
        <UI.ToggleGroupItem value="grid">Grid</UI.ToggleGroupItem>
        <UI.ToggleGroupItem value="list">List</UI.ToggleGroupItem>
      </UI.ToggleGroup>,
    );
    const user = userEvent.setup();
    const grid = screen.getByRole("radio", { name: "Grid" });
    const list = screen.getByRole("radio", { name: "List" });
    expect(screen.getByRole("radiogroup", { name: "View" })).toBeInTheDocument();
    expect(grid).toHaveAttribute("aria-checked", "false");
    await user.click(grid);
    expect(grid).toHaveAttribute("aria-checked", "true");
    expect(grid).toHaveAttribute("data-state", "on");
    expect(changes).toHaveBeenLastCalledWith("grid");
    await user.click(list);
    expect(grid).toHaveAttribute("aria-checked", "false");
    expect(list).toHaveAttribute("aria-checked", "true");
    expect(changes).toHaveBeenLastCalledWith("list");
    await user.click(list);
    expect(list).toHaveAttribute("aria-checked", "false");
    expect(changes).toHaveBeenLastCalledWith("");
    unmount();
    render(
      <UI.ToggleGroup
        type="single"
        value="grid"
        onValueChange={changes}
        aria-label="View"
      >
        <UI.ToggleGroupItem value="grid">Grid</UI.ToggleGroupItem>
        <UI.ToggleGroupItem value="list">List</UI.ToggleGroupItem>
      </UI.ToggleGroup>,
    );
    expect(screen.getByRole("radio", { name: "Grid" })).toHaveAttribute(
      "aria-checked",
      "true",
    );
    expect(screen.getByRole("radio", { name: "List" })).toHaveAttribute(
      "aria-checked",
      "false",
    );
  });
  it("supports multiple selection from empty, with unique values and no pressed item required", async () => {
    const changes = vi.fn();
    render(
      <UI.ToggleGroup
        type="multiple"
        aria-label="Channels"
        onValueChange={changes}
      >
        <UI.ToggleGroupItem value="video">Video</UI.ToggleGroupItem>
        <UI.ToggleGroupItem value="audio">Audio</UI.ToggleGroupItem>
        <UI.ToggleGroupItem value="captions">Captions</UI.ToggleGroupItem>
      </UI.ToggleGroup>,
    );
    const user = userEvent.setup();
    const video = screen.getByRole("button", { name: "Video" });
    const audio = screen.getByRole("button", { name: "Audio" });
    expect(video).toHaveAttribute("aria-pressed", "false");
    expect(audio).toHaveAttribute("aria-pressed", "false");
    await user.click(video);
    await user.click(audio);
    expect(video).toHaveAttribute("aria-pressed", "true");
    expect(audio).toHaveAttribute("aria-pressed", "true");
    expect(changes).toHaveBeenLastCalledWith(["video", "audio"]);
    await user.click(video);
    expect(video).toHaveAttribute("aria-pressed", "false");
    expect(audio).toHaveAttribute("aria-pressed", "true");
    expect(changes).toHaveBeenLastCalledWith(["audio"]);
  });
  it("disables whole groups and individual items without changing selection", async () => {
    const groupChanges = vi.fn();
    const itemChanges = vi.fn();
    render(
      <>
        <UI.ToggleGroup
          type="multiple"
          disabled
          defaultValue={["a"]}
          aria-label="Disabled group"
          onValueChange={groupChanges}
        >
          <UI.ToggleGroupItem value="a">Alpha</UI.ToggleGroupItem>
          <UI.ToggleGroupItem value="b">Beta</UI.ToggleGroupItem>
        </UI.ToggleGroup>
        <UI.ToggleGroup
          type="multiple"
          aria-label="Partial group"
          onValueChange={itemChanges}
        >
          <UI.ToggleGroupItem value="a">One</UI.ToggleGroupItem>
          <UI.ToggleGroupItem value="b" disabled>
            Two
          </UI.ToggleGroupItem>
          <UI.ToggleGroupItem value="c">Three</UI.ToggleGroupItem>
        </UI.ToggleGroup>
      </>,
    );
    const user = userEvent.setup();
    const alpha = screen.getByRole("button", { name: "Alpha" });
    const beta = screen.getByRole("button", { name: "Beta" });
    expect(alpha).toBeDisabled();
    expect(alpha).toHaveAttribute("data-disabled");
    expect(beta).toBeDisabled();
    await user.click(alpha);
    await user.click(beta);
    expect(groupChanges).not.toHaveBeenCalled();
    expect(alpha).toHaveAttribute("aria-pressed", "true");
    expect(beta).toHaveAttribute("aria-pressed", "false");
    const two = screen.getByRole("button", { name: "Two" });
    expect(two).toBeDisabled();
    await user.click(two);
    expect(itemChanges).not.toHaveBeenCalled();
    await user.click(screen.getByRole("button", { name: "One" }));
    await user.click(screen.getByRole("button", { name: "Three" }));
    expect(itemChanges).toHaveBeenLastCalledWith(["a", "c"]);
  });
  it("supports Tab entry and exit, Space/Enter activation, arrow wrapping and focus after rerender", async () => {
    const { rerender } = render(
      <>
        <button type="button">Before</button>
        <UI.ToggleGroup
          type="single"
          defaultValue="one"
          aria-label="Density"
        >
          <UI.ToggleGroupItem value="one">Compact</UI.ToggleGroupItem>
          <UI.ToggleGroupItem value="two">Comfortable</UI.ToggleGroupItem>
          <UI.ToggleGroupItem value="three">Spacious</UI.ToggleGroupItem>
        </UI.ToggleGroup>
        <button type="button">After</button>
      </>,
    );
    const user = userEvent.setup();
    const one = screen.getByRole("radio", { name: "Compact" });
    const two = screen.getByRole("radio", { name: "Comfortable" });
    const three = screen.getByRole("radio", { name: "Spacious" });
    await user.tab();
    expect(screen.getByRole("button", { name: "Before" })).toHaveFocus();
    await user.tab();
    expect(one).toHaveFocus();
    await user.keyboard("{ArrowLeft}");
    expect(three).toHaveFocus();
    await user.keyboard("{ArrowRight}");
    expect(one).toHaveFocus();
    await user.keyboard(" ");
    expect(one).toHaveAttribute("aria-checked", "false");
    await user.keyboard("{Enter}");
    expect(one).toHaveAttribute("aria-checked", "true");
    await user.tab();
    expect(screen.getByRole("button", { name: "After" })).toHaveFocus();
    await user.tab({ shift: true });
    expect(one).toHaveFocus();
    await user.keyboard("{ArrowRight}");
    expect(two).toHaveFocus();
    rerender(
      <>
        <button type="button">Before</button>
        <UI.ToggleGroup
          type="single"
          defaultValue="one"
          aria-label="Density"
        >
          <UI.ToggleGroupItem value="one">Compact</UI.ToggleGroupItem>
          <UI.ToggleGroupItem value="two">Comfortable</UI.ToggleGroupItem>
          <UI.ToggleGroupItem value="three">Spacious</UI.ToggleGroupItem>
          <UI.ToggleGroupItem value="four">Relaxed</UI.ToggleGroupItem>
        </UI.ToggleGroup>
        <button type="button">After</button>
      </>,
    );
    expect(screen.getByRole("radio", { name: "Comfortable" })).toHaveFocus();
  });
  it("reverses horizontal arrow navigation in RTL and navigates vertically", async () => {
    const { unmount } = render(
      <UI.ToggleGroup
        type="single"
        defaultValue="a"
        dir="rtl"
        aria-label="RTL view"
      >
        <UI.ToggleGroupItem value="a">First</UI.ToggleGroupItem>
        <UI.ToggleGroupItem value="b">Middle</UI.ToggleGroupItem>
        <UI.ToggleGroupItem value="c">Last</UI.ToggleGroupItem>
      </UI.ToggleGroup>,
    );
    const user = userEvent.setup();
    screen.getByRole("radio", { name: "First" }).focus();
    await user.keyboard("{ArrowRight}");
    expect(screen.getByRole("radio", { name: "Last" })).toHaveFocus();
    await user.keyboard("{ArrowLeft}");
    expect(screen.getByRole("radio", { name: "First" })).toHaveFocus();
    unmount();
    render(
      <UI.ToggleGroup
        type="single"
        defaultValue="top"
        orientation="vertical"
        aria-label="Vertical view"
      >
        <UI.ToggleGroupItem value="top">Top</UI.ToggleGroupItem>
        <UI.ToggleGroupItem value="middle">Middle</UI.ToggleGroupItem>
        <UI.ToggleGroupItem value="bottom">Bottom</UI.ToggleGroupItem>
      </UI.ToggleGroup>,
    );
    screen.getByRole("radio", { name: "Top" }).focus();
    await user.keyboard("{ArrowDown}");
    expect(screen.getByRole("radio", { name: "Middle" })).toHaveFocus();
    await user.keyboard("{ArrowUp}");
    expect(screen.getByRole("radio", { name: "Top" })).toHaveFocus();
    await user.keyboard("{ArrowUp}");
    expect(screen.getByRole("radio", { name: "Bottom" })).toHaveFocus();
  });
  it("accepts explicit item labels, icon labels and merges custom classes", async () => {
    const ref = React.createRef<HTMLButtonElement>();
    render(
      <UI.ToggleGroup type="single" aria-label="Formatting">
        <UI.ToggleGroupItem
          ref={ref}
          value="bold"
          aria-label="Bold"
          className="custom-item"
        >
          <span aria-hidden="true">B</span>
        </UI.ToggleGroupItem>
        <UI.ToggleGroupItem value="italic" aria-label="Italic">
          <span aria-hidden="true">I</span>
        </UI.ToggleGroupItem>
      </UI.ToggleGroup>,
    );
    const bold = screen.getByRole("radio", { name: "Bold" });
    expect(ref.current).toBe(bold);
    expect(bold).toHaveClass("tv-toggle-group-item", "custom-item");
    expect(screen.getByRole("radio", { name: "Italic" })).toBeInTheDocument();
  });
  it("passes axe structural checks for Toggle, ToggleGroup and labeled Slider compositions", async () => {
    const { container } = render(
      <main>
        <UI.Toggle defaultPressed>Pin preview</UI.Toggle>
        <UI.ToggleGroup
          type="multiple"
          defaultValue={["audio"]}
          aria-label="Preview channels"
        >
          <UI.ToggleGroupItem value="video">Video</UI.ToggleGroupItem>
          <UI.ToggleGroupItem value="audio">Audio</UI.ToggleGroupItem>
        </UI.ToggleGroup>
        <UI.Slider
          aria-label="Preview volume"
          defaultValue={[65]}
          getValueText={(value) => `${value}%`}
        />
      </main>,
    );
    expect(
      (
        await axe.run(container, {
          rules: { "color-contrast": { enabled: false } },
        })
      ).violations,
    ).toEqual([]);
  });
});

describe("v2.5 Slider value text enhancement", () => {
  it("writes aria-valuetext on each actual thumb for ranges with stable names", async () => {
    render(
      <form>
        <UI.Slider
          aria-label="Seek"
          name="seek"
          defaultValue={[20, 70]}
          min={0}
          max={100}
          getValueText={(value, index) => `${index}: ${value}%`}
        />
      </form>,
    );
    const thumbs = screen.getAllByRole("slider");
    expect(thumbs).toHaveLength(2);
    expect(thumbs[0]).toHaveAccessibleName("Seek 1");
    expect(thumbs[1]).toHaveAccessibleName("Seek 2");
    expect(thumbs[0]).toHaveAttribute("aria-valuenow", "20");
    expect(thumbs[0]).toHaveAttribute("aria-valuetext", "0: 20%");
    expect(thumbs[1]).toHaveAttribute("aria-valuenow", "70");
    expect(thumbs[1]).toHaveAttribute("aria-valuetext", "1: 70%");
    await waitFor(() =>
      expect(document.querySelectorAll("input[name='seek[]']")).toHaveLength(2),
    );
    expect(document.querySelectorAll("input[name='seek[]']")).toHaveLength(2);
  });
  it("tracks zero and nonzero min defaults without a defaultValue", () => {
    const { unmount } = render(
      <UI.Slider
        aria-label="Zero"
        min={0}
        getValueText={(value, index) => `${index + 1}@${value}`}
      />,
    );
    expect(screen.getByRole("slider")).toHaveAttribute("aria-valuenow", "0");
    expect(screen.getByRole("slider")).toHaveAttribute(
      "aria-valuetext",
      "1@0",
    );
    unmount();
    render(
      <UI.Slider
        aria-label="Nonzero"
        min={10}
        max={20}
        getValueText={(value, index) => `${index + 1}@${value}`}
      />,
    );
    expect(screen.getByRole("slider", { name: "Nonzero" })).toHaveAttribute(
      "aria-valuenow",
      "10",
    );
    expect(screen.getByRole("slider", { name: "Nonzero" })).toHaveAttribute(
      "aria-valuetext",
      "1@10",
    );
  });
  it("updates valuetext with keyboard, calls onValueChange once and preserves onValueCommit", async () => {
    const change = vi.fn();
    const commit = vi.fn();
    render(
      <UI.Slider
        aria-label="Volume"
        defaultValue={[25]}
        min={0}
        max={100}
        onValueChange={change}
        onValueCommit={commit}
        getValueText={(value) => `${value} units`}
      />,
    );
    const user = userEvent.setup();
    await user.tab();
    await user.keyboard("{ArrowRight}");
    expect(screen.getByRole("slider")).toHaveAttribute("aria-valuenow", "26");
    expect(screen.getByRole("slider")).toHaveAttribute(
      "aria-valuetext",
      "26 units",
    );
    expect(change).toHaveBeenCalledTimes(1);
    expect(change).toHaveBeenCalledWith([26]);
    expect(commit).toHaveBeenCalledWith([26]);
    await user.keyboard("{End}");
    expect(screen.getByRole("slider")).toHaveAttribute("aria-valuenow", "100");
    expect(screen.getByRole("slider")).toHaveAttribute(
      "aria-valuetext",
      "100 units",
    );
    await user.keyboard("{Home}");
    expect(screen.getByRole("slider")).toHaveAttribute("aria-valuenow", "0");
    expect(screen.getByRole("slider")).toHaveAttribute(
      "aria-valuetext",
      "0 units",
    );
    expect(change).toHaveBeenCalledTimes(3);
  });
  it("leaves aria-valuetext absent without a formatter and keeps callbacks unchanged", async () => {
    const change = vi.fn();
    const commit = vi.fn();
    render(
      <UI.Slider
        aria-label="Opacity"
        defaultValue={[40]}
        onValueChange={change}
        onValueCommit={commit}
      />,
    );
    const slider = screen.getByRole("slider");
    expect(slider).not.toHaveAttribute("aria-valuetext");
    const user = userEvent.setup();
    await user.tab();
    await user.keyboard("{ArrowRight}");
    expect(slider).toHaveAttribute("aria-valuenow", "41");
    expect(slider).not.toHaveAttribute("aria-valuetext");
    expect(change).toHaveBeenCalledTimes(1);
    expect(change).toHaveBeenCalledWith([41]);
    expect(commit).toHaveBeenCalledWith([41]);
  });
  it("tracks uncontrolled slider movement before getValueText is added or changed", async () => {
    const changes = vi.fn();
    const { rerender } = render(
      <UI.Slider aria-label="Volume" defaultValue={[20]} />,
    );
    const user = userEvent.setup();
    await user.tab();
    await user.keyboard("{ArrowRight}");
    expect(screen.getByRole("slider")).toHaveAttribute("aria-valuenow", "21");
    expect(screen.getByRole("slider")).not.toHaveAttribute("aria-valuetext");
    rerender(
      <UI.Slider
        aria-label="Volume"
        defaultValue={[20]}
        onValueChange={changes}
        getValueText={(value) => `${value}%`}
      />,
    );
    expect(screen.getByRole("slider")).toHaveAttribute("aria-valuenow", "21");
    expect(screen.getByRole("slider")).toHaveAttribute(
      "aria-valuetext",
      "21%",
    );
    rerender(
      <UI.Slider
        aria-label="Volume"
        defaultValue={[20]}
        onValueChange={changes}
        getValueText={(value, index) => `${value} units [${index}]`}
      />,
    );
    expect(screen.getByRole("slider")).toHaveAttribute(
      "aria-valuetext",
      "21 units [0]",
    );
    await user.keyboard("{ArrowRight}");
    expect(screen.getByRole("slider")).toHaveAttribute("aria-valuenow", "22");
    expect(screen.getByRole("slider")).toHaveAttribute(
      "aria-valuetext",
      "22 units [0]",
    );
    expect(changes).toHaveBeenCalledTimes(1);
    expect(changes).toHaveBeenCalledWith([22]);
  });
  it("uses controlled values directly and ignores rejected updates for valuetext", async () => {
    const change = vi.fn();
    const { rerender } = render(
      <UI.Slider
        aria-label="Quality"
        value={[40]}
        onValueChange={change}
        getValueText={(value) => `q${value}`}
      />,
    );
    const slider = screen.getByRole("slider");
    const user = userEvent.setup();
    await user.tab();
    await user.keyboard("{ArrowRight}");
    expect(change).toHaveBeenCalledWith([41]);
    expect(slider).toHaveAttribute("aria-valuenow", "40");
    expect(slider).toHaveAttribute("aria-valuetext", "q40");
    rerender(
      <UI.Slider
        aria-label="Quality"
        value={[55]}
        onValueChange={change}
        getValueText={(value) => `q${value}`}
      />,
    );
    expect(slider).toHaveAttribute("aria-valuenow", "55");
    expect(slider).toHaveAttribute("aria-valuetext", "q55");
  });
  it("keeps aria-labelledby naming and multiple thumb count without a formatter", () => {
    render(
      <>
        <span id="range-label">Export range</span>
        <UI.Slider
          aria-labelledby="range-label"
          defaultValue={[10, 90]}
          min={10}
          max={90}
        />
      </>,
    );
    const thumbs = screen.getAllByRole("slider");
    expect(thumbs).toHaveLength(2);
    expect(thumbs[0]).toHaveAccessibleName("Export range");
    expect(thumbs[1]).toHaveAccessibleName("Export range");
    expect(thumbs[0].hasAttribute("aria-valuetext")).toBe(false);
    expect(thumbs[1].hasAttribute("aria-valuetext")).toBe(false);
  });
  it("renders valuetext during SSR with and without a formatter", () => {
    const withFormatter = renderToString(
      <UI.Slider
        aria-label="SSR volume"
        defaultValue={[30]}
        getValueText={(value, index) => `${value}% (${index})`}
      />,
    );
    expect(withFormatter).toContain('aria-valuetext="30% (0)"');
    expect(withFormatter).toContain('role="slider"');
    const withoutFormatter = renderToString(
      <UI.Slider aria-label="SSR gain" defaultValue={[30]} />,
    );
    expect(withoutFormatter).toContain('aria-label="SSR gain"');
    expect(withoutFormatter).not.toContain("aria-valuetext");
  });
  it("renders unsupported union combinations as compile-time errors", () => {
    if (false) {
      const single = (
        <UI.ToggleGroup
          type="single"
          value="a"
          onValueChange={(value: string) => void value}
        >
          <UI.ToggleGroupItem value="a">A</UI.ToggleGroupItem>
        </UI.ToggleGroup>
      );
      const multiple = (
        <UI.ToggleGroup
          type="multiple"
          value={["a"]}
          onValueChange={(value: string[]) => void value}
        >
          <UI.ToggleGroupItem value="a">A</UI.ToggleGroupItem>
        </UI.ToggleGroup>
      );
      const toggleRef = React.createRef<HTMLButtonElement>();
      const groupRef = React.createRef<HTMLDivElement>();
      const itemRef = React.createRef<HTMLButtonElement>();
      (<UI.Toggle ref={toggleRef}>A</UI.Toggle>);
      (<UI.ToggleGroup ref={groupRef} type="single" value="a" />);
      (<UI.ToggleGroupItem ref={itemRef} value="a">A</UI.ToggleGroupItem>);
      (<UI.Slider getValueText={(value: number, index: number) => `${value}${index}`} />);
      // @ts-expect-error single groups accept a string value
      (<UI.ToggleGroup type="single" value={["a"]} />);
      // @ts-expect-error multiple groups accept an array value
      (<UI.ToggleGroup type="multiple" value="a" />);
      // @ts-expect-error single group callbacks receive a string
      (<UI.ToggleGroup type="single" onValueChange={(value: string[]) => void value} />);
      // @ts-expect-error multiple group callbacks receive an array
      (<UI.ToggleGroup type="multiple" onValueChange={(value: string) => void value} />);
      // @ts-expect-error group items require a string value
      (<UI.ToggleGroupItem />);
      // @ts-expect-error Slider formatter must return a string
      (<UI.Slider getValueText={(value: number) => value} />);
      // @ts-expect-error Slider formatter receives a number and index
      (<UI.Slider getValueText={(value: string) => value} />);
      void single;
      void multiple;
    }
    expect(true).toBe(true);
  });
});
