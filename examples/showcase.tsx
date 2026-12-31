import * as React from "react";
import { createRoot } from "react-dom/client";
import * as UI from "@theorvane/design-system";
import "@theorvane/design-system/styles.css";
import "@theorvane/design-system/themes/all.css";
import "./showcase.css";
import { LayerFixture } from "./layers.js";

function App() {
  const [theme, setTheme] = React.useState<UI.ThemeMode>(
    new URLSearchParams(location.search).get("theme") === "dark"
      ? "dark"
      : "light",
  );
  const [preset, setPreset] = React.useState<UI.ThemeId>(() => {
    const id = new URLSearchParams(location.search).get("preset");
    return UI.THEMES.find((theme) => theme.id === id)?.id ?? "theorvane";
  });
  const [toast, setToast] = React.useState(false);
  React.useLayoutEffect(() => {
    UI.applyTheme(document.documentElement, preset, theme);
  }, [theme, preset]);
  return (
    <UI.TooltipProvider delayDuration={0}>
      <UI.ToastProvider duration={60000}>
        <main className="showcase">
          <header className="masthead">
            <a className="wordmark" href="#top">
              <span className="brand-symbol" aria-hidden="true">
                T
              </span>
              theorvane<span className="wordmark-divider">/</span>
              <span className="muted">design system</span>
            </a>
            <div className="theme-tools">
              <label className="tv-sr-only" htmlFor="theme-picker">
                Color theme
              </label>
              <select
                id="theme-picker"
                className="tv-input"
                value={preset}
                onChange={(event) =>
                  setPreset(event.target.value as UI.ThemeId)
                }
              >
                {UI.THEMES.map((theme) => (
                  <option key={theme.id} value={theme.id}>
                    {theme.label}
                  </option>
                ))}
              </select>
              <UI.Button
                size="sm"
                variant="outline"
                onClick={() => setTheme(theme === "light" ? "dark" : "light")}
              >
                Switch to {theme === "light" ? "dark" : "light"}
              </UI.Button>
            </div>
          </header>
          <section className="intro" id="top">
            <UI.Badge variant="neutral">COMPONENT LIBRARY · 2.5.0</UI.Badge>
            <h1>
              Less noise.
              <br />
              More focus.
            </h1>
            <p className="intro-copy">
              Accessible foundations for thoughtful products. Built with Radix,
              Theorvane by default, with six optional familiar palettes.
              Includes Toggle, ToggleGroup and accessible Slider value text.
            </p>
            <div className="row">
              <UI.Button id="primary-action" onClick={() => setToast(true)}>
                Start building <span aria-hidden="true">↗</span>
              </UI.Button>
              <span className="caption">
                React 18 / 19 · TypeScript · Radix UI
              </span>
            </div>
          </section>
          <div className="section-heading">
            <div>
              <span className="eyebrow">THE INTERACTION TOOLKIT</span>
              <h2>Made to work together.</h2>
            </div>
            <span className="caption">Light & dark. Keyboard first.</span>
          </div>
          <div className="component-grid">
            <UI.Card>
              <UI.CardHeader>
                <span className="eyebrow">01 / ACTIONS</span>
                <UI.CardTitle>Clear intent, every time</UI.CardTitle>
                <UI.CardDescription>
                  Consistent hierarchy, from a primary action to a quiet
                  utility.
                </UI.CardDescription>
              </UI.CardHeader>
              <UI.CardContent className="stack">
                <div className="row">
                  <UI.Button variant="secondary">Default action</UI.Button>
                  <UI.Button variant="secondary">Secondary</UI.Button>
                  <UI.Button variant="outline">Outline</UI.Button>
                </div>
                <div className="row">
                  <UI.Button variant="ghost">Ghost</UI.Button>
                  <UI.Button variant="danger">Delete</UI.Button>
                  <UI.IconButton variant="outline" aria-label="Add item">
                    +
                  </UI.IconButton>
                </div>
                <div className="row">
                  <UI.Button loading size="sm" variant="secondary">
                    Saving
                  </UI.Button>
                  <UI.Button disabled size="sm" variant="secondary">
                    Disabled
                  </UI.Button>
                  <UI.Spinner />
                  <UI.Kbd>⌘ K</UI.Kbd>
                </div>
                <UI.Separator />
                <div className="row">
                  {(
                    [
                      "neutral",
                      "brand",
                      "success",
                      "warning",
                      "danger",
                      "info",
                    ] as const
                  ).map((variant) => (
                    <UI.Badge key={variant} variant={variant}>
                      {variant}
                    </UI.Badge>
                  ))}
                </div>
                <div className="row">
                  <UI.Avatar>
                    <UI.AvatarFallback>TV</UI.AvatarFallback>
                  </UI.Avatar>
                  <div>
                    <strong>Theorvane workspace</strong>
                    <p className="tv-description">A shared visual language</p>
                  </div>
                </div>
              </UI.CardContent>
            </UI.Card>
            <UI.Card>
              <UI.CardHeader>
                <span className="eyebrow">02 / FORMS</span>
                <UI.CardTitle>Details that feel natural</UI.CardTitle>
                <UI.CardDescription>
                  Labels, feedback, and controls with an accessible foundation.
                </UI.CardDescription>
              </UI.CardHeader>
              <UI.CardContent className="stack">
                <UI.Field
                  label="Workspace name"
                  description="Visible to everyone on your team."
                >
                  <UI.Input defaultValue="Theorvane studio" />
                </UI.Field>
                <UI.Field label="Region">
                  <UI.Select defaultValue="seoul">
                    <UI.SelectTrigger>
                      <UI.SelectValue />
                    </UI.SelectTrigger>
                    <UI.SelectContent>
                      <UI.SelectGroup>
                        <UI.SelectLabel>Deployment region</UI.SelectLabel>
                        <UI.SelectItem value="seoul">
                          Seoul, South Korea
                        </UI.SelectItem>
                        <UI.SelectItem value="frankfurt">
                          Frankfurt, Germany
                        </UI.SelectItem>
                        <UI.SelectItem value="virginia">
                          Virginia, United States
                        </UI.SelectItem>
                      </UI.SelectGroup>
                    </UI.SelectContent>
                  </UI.Select>
                </UI.Field>
                <div className="row between">
                  <UI.Label htmlFor="sync">Automatic sync</UI.Label>
                  <UI.Switch id="sync" />
                </div>
                <div className="row">
                  <UI.Checkbox id="updates" />
                  <UI.Label htmlFor="updates">Keep me updated</UI.Label>
                </div>
                <div className="row">
                  <UI.Toggle defaultPressed>Pin preview</UI.Toggle>
                  <UI.Toggle disabled>Unavailable</UI.Toggle>
                </div>
                <UI.ToggleGroup
                  type="multiple"
                  defaultValue={["audio"]}
                  aria-label="Preview channels"
                >
                  <UI.ToggleGroupItem value="video">Video</UI.ToggleGroupItem>
                  <UI.ToggleGroupItem value="audio">Audio</UI.ToggleGroupItem>
                  <UI.ToggleGroupItem value="captions" disabled>
                    Captions
                  </UI.ToggleGroupItem>
                </UI.ToggleGroup>
                <div className="row">
                  <UI.Tooltip>
                    <UI.TooltipTrigger asChild>
                      <UI.Toggle defaultPressed>Pin note</UI.Toggle>
                    </UI.TooltipTrigger>
                    <UI.TooltipContent>Keep this note pinned</UI.TooltipContent>
                  </UI.Tooltip>
                  <UI.ToggleGroup
                    type="single"
                    defaultValue="cards"
                    aria-label="Tooltip view"
                  >
                    <UI.Tooltip>
                      <UI.TooltipTrigger asChild>
                        <UI.ToggleGroupItem value="cards">
                          Cards
                        </UI.ToggleGroupItem>
                      </UI.TooltipTrigger>
                      <UI.TooltipContent>Card view help</UI.TooltipContent>
                    </UI.Tooltip>
                    <UI.Tooltip>
                      <UI.TooltipTrigger asChild>
                        <UI.ToggleGroupItem value="rows">
                          Rows
                        </UI.ToggleGroupItem>
                      </UI.TooltipTrigger>
                      <UI.TooltipContent>Row view help</UI.TooltipContent>
                    </UI.Tooltip>
                  </UI.ToggleGroup>
                  <UI.ToggleGroup
                    type="multiple"
                    defaultValue={["active"]}
                    aria-label="Tooltip filters"
                  >
                    <UI.Tooltip>
                      <UI.TooltipTrigger asChild>
                        <UI.ToggleGroupItem value="active">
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
                </div>
                <UI.Label htmlFor="volume-label">Preview volume</UI.Label>
                <UI.Slider
                  aria-label="Preview volume"
                  data-testid="volume-slider"
                  defaultValue={[65]}
                  getValueText={(value) => `${value}%`}
                />
                <UI.Label htmlFor="range-label">Export range</UI.Label>
                <UI.Slider
                  aria-label="Export range"
                  data-testid="range-slider"
                  defaultValue={[20, 70]}
                  min={0}
                  max={100}
                  getValueText={(value, index) =>
                    `${index === 0 ? "Start" : "End"} ${value}%`
                  }
                />
                <UI.Field
                  label="Project slug"
                  error="This slug is already in use."
                >
                  <UI.Input defaultValue="my-workspace" />
                </UI.Field>
              </UI.CardContent>
            </UI.Card>
            <UI.Card>
              <UI.CardHeader>
                <span className="eyebrow">03 / OVERLAYS</span>
                <UI.CardTitle>Context, without the clutter</UI.CardTitle>
                <UI.CardDescription>
                  Portals, focus management, and dismissal powered by Radix.
                </UI.CardDescription>
              </UI.CardHeader>
              <UI.CardContent className="stack">
                <div className="row">
                  <UI.Dialog>
                    <UI.DialogTrigger asChild>
                      <UI.Button variant="outline">Open dialog</UI.Button>
                    </UI.DialogTrigger>
                    <UI.DialogContent>
                      <div className="tv-dialog-header">
                        <UI.DialogTitle>
                          A space for your next idea
                        </UI.DialogTitle>
                        <UI.DialogClose asChild>
                          <UI.IconButton
                            variant="ghost"
                            size="sm"
                            aria-label="Close dialog"
                          >
                            ×
                          </UI.IconButton>
                        </UI.DialogClose>
                      </div>
                      <UI.DialogDescription>
                        Create a workspace and bring your team together.
                      </UI.DialogDescription>
                      <UI.Field
                        label="New workspace"
                        description="You can change this later."
                      >
                        <UI.Input placeholder="Workspace name" />
                      </UI.Field>
                      <div className="row">
                        <UI.DialogClose asChild>
                          <UI.Button>Create workspace</UI.Button>
                        </UI.DialogClose>
                        <UI.DialogClose asChild>
                          <UI.Button variant="ghost">Cancel</UI.Button>
                        </UI.DialogClose>
                      </div>
                    </UI.DialogContent>
                  </UI.Dialog>
                  <UI.Popover>
                    <UI.PopoverTrigger asChild>
                      <UI.Button variant="outline">Open popover</UI.Button>
                    </UI.PopoverTrigger>
                    <UI.PopoverContent>
                      <strong>Workspace visibility</strong>
                      <p className="tv-description">
                        Only invited members can see this workspace.
                      </p>
                      <UI.PopoverClose asChild>
                        <UI.Button size="sm" variant="ghost">
                          Got it
                        </UI.Button>
                      </UI.PopoverClose>
                    </UI.PopoverContent>
                  </UI.Popover>
                </div>
                <div className="row">
                  <UI.DropdownMenu>
                    <UI.DropdownMenuTrigger asChild>
                      <UI.Button variant="outline">Open menu</UI.Button>
                    </UI.DropdownMenuTrigger>
                    <UI.DropdownMenuContent>
                      <UI.DropdownMenuLabel>
                        Workspace actions
                      </UI.DropdownMenuLabel>
                      <UI.DropdownMenuItem>Invite members</UI.DropdownMenuItem>
                      <UI.DropdownMenuItem>
                        Duplicate workspace
                      </UI.DropdownMenuItem>
                      <UI.DropdownMenuSeparator />
                      <UI.DropdownMenuCheckboxItem checked>
                        Pinned in sidebar
                      </UI.DropdownMenuCheckboxItem>
                    </UI.DropdownMenuContent>
                  </UI.DropdownMenu>
                  <UI.Tooltip>
                    <UI.TooltipTrigger asChild>
                      <UI.IconButton variant="outline" aria-label="Helpful tip">
                        ?
                      </UI.IconButton>
                    </UI.TooltipTrigger>
                    <UI.TooltipContent>
                      Every detail, intentionally shared.
                    </UI.TooltipContent>
                  </UI.Tooltip>
                  <UI.Button variant="outline" onClick={() => setToast(true)}>
                    Show toast
                  </UI.Button>
                </div>
                <div className="row">
                  <UI.Sheet>
                    <UI.SheetTrigger asChild>
                      <UI.Button size="sm" variant="ghost">
                        Open sheet →
                      </UI.Button>
                    </UI.SheetTrigger>
                    <UI.SheetContent>
                      <UI.SheetTitle>Workspace settings</UI.SheetTitle>
                      <UI.SheetDescription>
                        Everything you need, close at hand.
                      </UI.SheetDescription>
                      <UI.SheetClose asChild>
                        <UI.Button>Done</UI.Button>
                      </UI.SheetClose>
                    </UI.SheetContent>
                  </UI.Sheet>
                  <UI.AlertDialog>
                    <UI.AlertDialogTrigger asChild>
                      <UI.Button size="sm" variant="ghost">
                        Confirm action
                      </UI.Button>
                    </UI.AlertDialogTrigger>
                    <UI.AlertDialogContent>
                      <UI.AlertDialogTitle>
                        Archive workspace?
                      </UI.AlertDialogTitle>
                      <UI.AlertDialogDescription>
                        Your work remains available to restore later.
                      </UI.AlertDialogDescription>
                      <div className="row">
                        <UI.AlertDialogCancel>Cancel</UI.AlertDialogCancel>
                        <UI.AlertDialogAction>Archive</UI.AlertDialogAction>
                      </div>
                    </UI.AlertDialogContent>
                  </UI.AlertDialog>
                </div>
                <UI.ContextMenu>
                  <UI.ContextMenuTrigger asChild>
                    <div className="context-zone" tabIndex={0}>
                      Right-click for context actions
                    </div>
                  </UI.ContextMenuTrigger>
                  <UI.ContextMenuContent>
                    <UI.ContextMenuItem>Copy link</UI.ContextMenuItem>
                    <UI.ContextMenuItem>Open in new tab</UI.ContextMenuItem>
                  </UI.ContextMenuContent>
                </UI.ContextMenu>
                <UI.Alert title="Built for flow" variant="info">
                  Focus stays where it belongs. Escape brings you back.
                </UI.Alert>
              </UI.CardContent>
            </UI.Card>
            <UI.Card>
              <UI.CardHeader>
                <span className="eyebrow">04 / NAVIGATION</span>
                <UI.CardTitle>A place for everything</UI.CardTitle>
                <UI.CardDescription>
                  Move through your product with clarity and confidence.
                </UI.CardDescription>
              </UI.CardHeader>
              <UI.CardContent className="stack">
                <UI.Breadcrumb>
                  <UI.BreadcrumbList>
                    <UI.BreadcrumbItem>
                      <UI.BreadcrumbLink href="#top">
                        Workspace
                      </UI.BreadcrumbLink>
                    </UI.BreadcrumbItem>
                    <UI.BreadcrumbSeparator />
                    <UI.BreadcrumbItem>
                      <UI.BreadcrumbPage>Overview</UI.BreadcrumbPage>
                    </UI.BreadcrumbItem>
                  </UI.BreadcrumbList>
                </UI.Breadcrumb>
                <UI.Tabs defaultValue="overview">
                  <UI.TabsList aria-label="Workspace view">
                    <UI.TabsTrigger value="overview">Overview</UI.TabsTrigger>
                    <UI.TabsTrigger value="activity">Activity</UI.TabsTrigger>
                    <UI.TabsTrigger value="settings">Settings</UI.TabsTrigger>
                  </UI.TabsList>
                  <UI.TabsContent value="overview">
                    <UI.Label>Storage used · 64%</UI.Label>
                    <UI.Progress aria-label="Storage used" value={64} />
                  </UI.TabsContent>
                  <UI.TabsContent value="activity">
                    All changes are synced.
                  </UI.TabsContent>
                  <UI.TabsContent value="settings">
                    Your workspace is private.
                  </UI.TabsContent>
                </UI.Tabs>
                <UI.Accordion type="single" collapsible defaultValue="shared">
                  <UI.AccordionItem value="shared">
                    <UI.AccordionTrigger>
                      One system, three products
                    </UI.AccordionTrigger>
                    <UI.AccordionContent>
                      Graphstead, IAMRouter, and OpenScene share the same
                      accessible Signal Magenta foundation.
                    </UI.AccordionContent>
                  </UI.AccordionItem>
                  <UI.AccordionItem value="theme">
                    <UI.AccordionTrigger>
                      Does it support dark mode?
                    </UI.AccordionTrigger>
                    <UI.AccordionContent>
                      Yes. Every component responds to your theme tokens.
                    </UI.AccordionContent>
                  </UI.AccordionItem>
                </UI.Accordion>
                <UI.Collapsible>
                  <UI.CollapsibleTrigger asChild>
                    <UI.Button size="sm" variant="ghost">
                      Show implementation notes
                    </UI.Button>
                  </UI.CollapsibleTrigger>
                  <UI.CollapsibleContent>
                    Typed APIs, stable tokens, and composable primitives.
                  </UI.CollapsibleContent>
                </UI.Collapsible>
              </UI.CardContent>
            </UI.Card>
            <UI.Card>
              <UI.CardHeader>
                <span className="eyebrow">05 / FEEDBACK</span>
                <UI.CardTitle>Always in the loop</UI.CardTitle>
              </UI.CardHeader>
              <UI.CardContent className="stack">
                <UI.Alert variant="success" title="All systems operational">
                  Your latest changes are saved and ready.
                </UI.Alert>
                <UI.Alert variant="warning" title="Approaching storage limit">
                  Review your workspace before the next upload.
                </UI.Alert>
                <UI.Alert variant="danger" title="Connection interrupted">
                  Your changes are safe. We will retry shortly.
                </UI.Alert>
                <UI.Alert variant="info" title="A new chapter">
                  Your shared component library is ready to explore.
                </UI.Alert>
              </UI.CardContent>
            </UI.Card>
            <UI.Card>
              <UI.CardHeader>
                <span className="eyebrow">06 / CONTENT</span>
                <UI.CardTitle>Considered from the start</UI.CardTitle>
              </UI.CardHeader>
              <UI.CardContent className="stack">
                <UI.EmptyState
                  title="Room for something great"
                  description="Create your first project to get started."
                  action={
                    <UI.Button size="sm" variant="outline">
                      New project
                    </UI.Button>
                  }
                />
                <div className="row">
                  <UI.Skeleton
                    style={{ width: 40, height: 40, borderRadius: "50%" }}
                  />
                  <div className="stack" style={{ flex: 1 }}>
                    <UI.Skeleton style={{ width: "75%" }} />
                    <UI.Skeleton style={{ width: "50%" }} />
                  </div>
                </div>
                <UI.RadioGroup aria-label="Workspace plan" defaultValue="team">
                  <div className="row">
                    <UI.RadioGroupItem id="personal" value="personal" />
                    <UI.Label htmlFor="personal">Personal</UI.Label>
                    <UI.RadioGroupItem id="team" value="team" />
                    <UI.Label htmlFor="team">Team</UI.Label>
                  </div>
                </UI.RadioGroup>
                <UI.Field label="Project brief">
                  <UI.Textarea placeholder="What are you building?" />
                </UI.Field>
                <UI.ScrollArea
                  style={{ height: 72 }}
                  tabIndex={0}
                  aria-label="Recent events"
                >
                  <div className="tv-description">
                    Workspace created
                    <br />
                    Theme synchronized
                    <br />
                    Components installed
                    <br />
                    Design review ready
                    <br />
                    All systems operational
                  </div>
                </UI.ScrollArea>
              </UI.CardContent>
            </UI.Card>
          </div>
          <footer className="page-footer">
            <span className="wordmark">theorvane</span>
            <span>Signal Magenta / Pink · Radix foundations · MIT</span>
          </footer>
        </main>
        <UI.Toast open={toast} onOpenChange={setToast}>
          <UI.ToastTitle>Ready for your next idea</UI.ToastTitle>
          <UI.ToastDescription>
            Your workspace changes have been saved.
          </UI.ToastDescription>
          <UI.ToastClose>Dismiss</UI.ToastClose>
        </UI.Toast>
        <UI.ToastViewport />
      </UI.ToastProvider>
    </UI.TooltipProvider>
  );
}

createRoot(document.getElementById("root")!).render(
  new URLSearchParams(location.search).has("layers") ? (
    <LayerFixture />
  ) : (
    <App />
  ),
);
