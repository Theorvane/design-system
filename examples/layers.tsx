import * as React from "react";
import * as UI from "@theorvane/design-system";

/** Real body-portal compositions used by the Chromium pointer regression. */
export function LayerFixture() {
  const params = new URLSearchParams(location.search);
  const modal = params.get("modal") ?? "dialog";
  const [selection, setSelection] = React.useState("alpha");
  const [action, setAction] = React.useState("None");
  const [toast, setToast] = React.useState(false);
  React.useLayoutEffect(() => {
    document.documentElement.dataset.theme =
      params.get("theme") === "dark" ? "dark" : "light";
  }, []);
  const controls = (
    <div className="stack" data-testid="layer-controls">
      <UI.Field label="Layer choice">
        <UI.Select value={selection} onValueChange={setSelection}>
          <UI.SelectTrigger>
            <UI.SelectValue />
          </UI.SelectTrigger>
          <UI.SelectContent>
            <UI.SelectItem value="alpha">Alpha</UI.SelectItem>
            <UI.SelectItem value="beta">Beta</UI.SelectItem>
          </UI.SelectContent>
        </UI.Select>
      </UI.Field>
      <div className="row">
        <UI.Popover>
          <UI.PopoverTrigger asChild>
            <UI.Button variant="outline">Layer popover</UI.Button>
          </UI.PopoverTrigger>
          <UI.PopoverContent side="bottom" align="start">
            <UI.Button onClick={() => setAction("Popover clicked")}>
              Apply popover
            </UI.Button>
          </UI.PopoverContent>
        </UI.Popover>
        <UI.DropdownMenu>
          <UI.DropdownMenuTrigger asChild>
            <UI.Button variant="outline">Layer menu</UI.Button>
          </UI.DropdownMenuTrigger>
          <UI.DropdownMenuContent>
            <UI.DropdownMenuItem onSelect={() => setAction("Menu clicked")}>
              Apply menu
            </UI.DropdownMenuItem>
          </UI.DropdownMenuContent>
        </UI.DropdownMenu>
        <UI.Tooltip>
          <UI.TooltipTrigger asChild>
            <UI.Button variant="outline">Layer tooltip</UI.Button>
          </UI.TooltipTrigger>
          <UI.TooltipContent side="bottom">
            Tooltip above modal
          </UI.TooltipContent>
        </UI.Tooltip>
      </div>
      <UI.ContextMenu>
        <UI.ContextMenuTrigger asChild>
          <div className="context-zone" tabIndex={0}>
            Layer context target
          </div>
        </UI.ContextMenuTrigger>
        <UI.ContextMenuContent>
          <UI.ContextMenuItem onSelect={() => setAction("Context clicked")}>
            Apply context
          </UI.ContextMenuItem>
        </UI.ContextMenuContent>
      </UI.ContextMenu>
      <UI.Button variant="outline" onClick={() => setToast(true)}>
        Layer toast
      </UI.Button>
      <div className="tv-description" aria-live="polite">
        Selected: {selection} · Action: {action}
      </div>
      <UI.Card>
        <UI.CardContent>
          Modal content below the floating controls. Menus must remain clickable
          even where they overlap this surface.
        </UI.CardContent>
      </UI.Card>
    </div>
  );
  return (
    <UI.TooltipProvider delayDuration={0}>
      <UI.ToastProvider duration={60000}>
        <main className="showcase">
          <h1>Portal layer regression</h1>
          <p>Default document-body portals inside {modal}.</p>
          {modal === "alert" ? (
            <UI.AlertDialog defaultOpen>
              <UI.AlertDialogContent>
                <UI.AlertDialogTitle>Alert layer test</UI.AlertDialogTitle>
                <UI.AlertDialogDescription>
                  Confirm floating controls work above this modal.
                </UI.AlertDialogDescription>
                {controls}
                <UI.AlertDialogCancel>Cancel test</UI.AlertDialogCancel>
              </UI.AlertDialogContent>
            </UI.AlertDialog>
          ) : modal === "sheet" ? (
            <UI.Sheet defaultOpen>
              <UI.SheetContent>
                <UI.SheetTitle>Sheet layer test</UI.SheetTitle>
                <UI.SheetDescription>
                  Confirm floating controls work above this modal.
                </UI.SheetDescription>
                {controls}
                <UI.SheetClose asChild>
                  <UI.Button>Close test</UI.Button>
                </UI.SheetClose>
              </UI.SheetContent>
            </UI.Sheet>
          ) : (
            <UI.Dialog defaultOpen>
              <UI.DialogContent>
                <UI.DialogTitle>Dialog layer test</UI.DialogTitle>
                <UI.DialogDescription>
                  Confirm floating controls work above this modal.
                </UI.DialogDescription>
                {controls}
                <UI.DialogClose asChild>
                  <UI.Button>Close test</UI.Button>
                </UI.DialogClose>
              </UI.DialogContent>
            </UI.Dialog>
          )}
        </main>
        <UI.Toast open={toast} onOpenChange={setToast}>
          <UI.ToastTitle>Toast above modal</UI.ToastTitle>
          <UI.ToastClose onClick={() => setAction("Toast clicked")}>
            Dismiss layer toast
          </UI.ToastClose>
        </UI.Toast>
        <UI.ToastViewport />
      </UI.ToastProvider>
    </UI.TooltipProvider>
  );
}
