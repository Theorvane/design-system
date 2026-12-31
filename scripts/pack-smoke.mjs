import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import {
  mkdirSync,
  mkdtempSync,
  readFileSync,
  writeFileSync,
  rmSync,
} from "node:fs";
import { resolve, join } from "node:path";

const root = process.cwd();
mkdirSync(".cache", { recursive: true });
const directory = mkdtempSync(resolve(".cache/consumer-"));
const npm = (args, cwd = root) =>
  execFileSync("npm", [...args, "--cache", join(root, ".cache/npm")], {
    cwd,
    encoding: "utf8",
    stdio: ["ignore", "pipe", "pipe"],
  });
try {
  const dry = JSON.parse(npm(["pack", "--dry-run", "--json"]))[0];
  const paths = dry.files.map((file) => file.path);
  for (const file of [
    "dist/index.js",
    "dist/index.d.ts",
    "dist/core.js",
    "dist/core.d.ts",
    "dist/forms.js",
    "dist/forms.d.ts",
    "dist/radix.js",
    "dist/radix.d.ts",
    "dist/utils.js",
    "dist/utils.d.ts",
    "dist/styles.css",
    "tokens/tokens.json",
    "tokens/tokens.css",
    "tokens/tailwind.css",
  ])
    assert(paths.includes(file), `Missing package file: ${file}`);
  assert(
    paths.every((path) =>
      /^(dist\/|tokens\/|themes\/|README\.md$|LICENSE$|package\.json$)/.test(
        path,
      ),
    ),
    "Unexpected package contents",
  );
  for (const file of [
    "dist/themes.js",
    "dist/themes.d.ts",
    "dist/theme-catalog.js",
    "dist/theme-catalog.d.ts",
    "themes/themes.json",
    "themes/palettes.json",
    "themes/NOTICE.md",
    ...[
      "theorvane",
      "catppuccin",
      "tokyo-night",
      "nord",
      "github",
      "gruvbox",
      "solarized",
      "all",
    ].map((id) => "themes/" + id + ".css"),
  ])
    assert(paths.includes(file), file);
  assert.equal(paths.length, 32);
  assert.match(readFileSync("dist/index.js", "utf8"), /^"use client";/);
  const tarball = JSON.parse(
    npm(["pack", "--json", "--pack-destination", directory]),
  )[0].filename;
  writeFileSync(
    join(directory, "package.json"),
    JSON.stringify({
      private: true,
      type: "module",
      dependencies: {
        "@theorvane/design-system": `file:./${tarball}`,
        react: "^18.3.1",
        "react-dom": "^18.3.1",
      },
      devDependencies: {
        typescript: "^5.9.0",
        "@types/react": "^18.3.0",
        "@types/react-dom": "^18.3.0",
      },
    }),
  );
  npm(["install", "--no-audit", "--no-fund", "--no-package-lock"], directory);
  writeFileSync(
    join(directory, "consumer.tsx"),
    `import * as React from 'react';
import { Button, Field, Input, Dialog, DialogTrigger, DialogContent, DialogTitle, DialogDescription, Checkbox, Select, SelectTrigger, SelectValue, SelectContent, SelectItem, Sheet, SheetContent, Progress, Slider, Toggle, ToggleGroup, ToggleGroupItem, type ButtonProps, type ToggleProps, type ToggleGroupProps, type ToggleGroupItemProps, type SliderProps } from '@theorvane/design-system';
import { cn } from '@theorvane/design-system/utils';
import { Badge } from '@theorvane/design-system/components';
import { THEMES, applyTheme, type ThemeId, type ThemeMode } from '@theorvane/design-system/themes';
import '@theorvane/design-system/themes/github.css';
import '@theorvane/design-system/themes/all.css';
const id: ThemeId = 'tokyo-night'; const mode: ThemeMode = 'dark'; applyTheme(null,id,mode); THEMES[0].swatches[mode];
const props: ButtonProps = { variant: 'primary', size: 'sm', loading: true };
const toggleProps: ToggleProps = { pressed: true, onPressedChange: (pressed) => { const next: boolean = pressed; void next; } };
const singleProps: ToggleGroupProps = { type: 'single', value: 'a', onValueChange: (value) => { const next: string = value; void next; } };
const multipleProps: ToggleGroupProps = { type: 'multiple', value: ['a'], onValueChange: (value) => { const next: string[] = value; void next; } };
const itemProps: ToggleGroupItemProps = { value: 'a' };
const sliderProps: SliderProps = { getValueText: (value, index) => value + ':' + index };
// @ts-expect-error single groups require a string value
const badSingle: ToggleGroupProps = { type: 'single', value: ['a'] };
// @ts-expect-error multiple groups require an array value
const badMultiple: ToggleGroupProps = { type: 'multiple', value: 'a' };
// @ts-expect-error single group callback receives a string
const badSingleCallback: ToggleGroupProps = { type: 'single', onValueChange: (value: string[]) => void value };
// @ts-expect-error multiple group callback receives an array
const badMultipleCallback: ToggleGroupProps = { type: 'multiple', onValueChange: (value: string) => void value };
// @ts-expect-error items require a unique string value
const badItem: ToggleGroupItemProps = {};
// @ts-expect-error slider formatter returns a string
const badSlider: SliderProps = { getValueText: (value: number) => value };
void [badSingle, badMultiple, badSingleCallback, badMultipleCallback, badItem, badSlider];
export const App = () => <><Button {...props} ref={React.createRef<HTMLButtonElement>()}>Save</Button><Button asChild><a href="/">Home</a></Button><Badge variant="success">Ready</Badge><Field label="Name"><Input /></Field><Checkbox aria-label="Accept" /><Dialog><DialogTrigger>Open</DialogTrigger><DialogContent><DialogTitle>Edit</DialogTitle><DialogDescription>Details</DialogDescription></DialogContent></Dialog><Select><SelectTrigger aria-label="Region"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="us">US</SelectItem></SelectContent></Select><Sheet><SheetContent side="left" /></Sheet><Progress value={25} aria-label="Upload" /><Toggle {...toggleProps} ref={React.createRef<HTMLButtonElement>()}>Pin</Toggle><ToggleGroup {...singleProps} ref={React.createRef<HTMLDivElement>()}><ToggleGroupItem {...itemProps} ref={React.createRef<HTMLButtonElement>()}>A</ToggleGroupItem></ToggleGroup><ToggleGroup {...multipleProps}><ToggleGroupItem value="a">A</ToggleGroupItem><ToggleGroupItem value="b">B</ToggleGroupItem></ToggleGroup><Slider aria-label="Seek" defaultValue={[20, 70]} getValueText={sliderProps.getValueText} /></>;
cn('px-2', 'px-4');
`,
  );
  writeFileSync(
    join(directory, "tsconfig.json"),
    JSON.stringify({
      compilerOptions: {
        target: "ES2022",
        module: "NodeNext",
        moduleResolution: "NodeNext",
        jsx: "react-jsx",
        strict: true,
        noEmit: true,
        skipLibCheck: false,
      },
      include: ["consumer.tsx"],
    }),
  );
  writeFileSync(
    join(directory, "smoke.mjs"),
    `import assert from 'node:assert/strict';
import React from 'react';
import { renderToString } from 'react-dom/server';
import * as UI from '@theorvane/design-system';
import * as Components from '@theorvane/design-system/components';
import tokens from '@theorvane/design-system/tokens.json' with { type: 'json' };
import { readFileSync, existsSync } from 'node:fs';
const html = renderToString(React.createElement(UI.Field, { label: 'Name' }, React.createElement(UI.Input)));
assert.match(html, /<label/); assert.match(html, /<input/);
assert.equal(tokens.semantic.dark.accent.$value.hex, '#FF4D94');
assert.equal(Object.keys(UI).length, 132);
assert.deepEqual(Object.keys(UI).sort(), Object.keys(Components).sort());
assert.equal(Components.THEMES, UI.THEMES);
assert.equal(Components.applyTheme, UI.applyTheme);
assert(Components.Toggle);
assert(Components.ToggleGroup);
assert(Components.ToggleGroupItem);
const toggleHtml = renderToString(React.createElement(UI.Toggle, { defaultPressed: true }, 'Pin'));
assert.match(toggleHtml, /aria-pressed="true"/);
assert.match(toggleHtml, /data-state="on"/);
const groupHtml = renderToString(React.createElement(UI.ToggleGroup, { type: 'multiple', defaultValue: ['a'], 'aria-label': 'Channels' }, React.createElement(UI.ToggleGroupItem, { value: 'a' }, 'Video')));
assert.match(groupHtml, /role="toolbar"/);
assert.match(groupHtml, /aria-pressed="true"/);
const singleHtml = renderToString(React.createElement(UI.ToggleGroup, { type: 'single', defaultValue: '', 'aria-label': 'View' }, React.createElement(UI.ToggleGroupItem, { value: 'a' }, 'Grid')));
assert.match(singleHtml, /role="radiogroup"/);
const sliderHtml = renderToString(React.createElement(UI.Slider, { 'aria-label': 'Seek', defaultValue: [30], getValueText: (value, index) => value + ':' + index }));
assert.match(sliderHtml, /aria-valuetext="30:0"/);
for (const name of [
  "Accordion",
  "AccordionContent",
  "AccordionItem",
  "AccordionTrigger",
  "Alert",
  "AlertDialog",
  "AlertDialogAction",
  "AlertDialogCancel",
  "AlertDialogContent",
  "AlertDialogDescription",
  "AlertDialogTitle",
  "AlertDialogTrigger",
  "Avatar",
  "AvatarFallback",
  "AvatarImage",
  "Badge",
  "Breadcrumb",
  "BreadcrumbItem",
  "BreadcrumbLink",
  "BreadcrumbList",
  "BreadcrumbPage",
  "BreadcrumbSeparator",
  "Button",
  "Callout",
  "Card",
  "CardContent",
  "CardDescription",
  "CardFooter",
  "CardHeader",
  "CardTitle",
  "Checkbox",
  "Collapsible",
  "CollapsibleContent",
  "CollapsibleTrigger",
  "ContextMenu",
  "ContextMenuCheckboxItem",
  "ContextMenuContent",
  "ContextMenuGroup",
  "ContextMenuItem",
  "ContextMenuLabel",
  "ContextMenuRadioGroup",
  "ContextMenuRadioItem",
  "ContextMenuSeparator",
  "ContextMenuSub",
  "ContextMenuSubContent",
  "ContextMenuSubTrigger",
  "ContextMenuTrigger",
  "Dialog",
  "DialogClose",
  "DialogContent",
  "DialogDescription",
  "DialogTitle",
  "DialogTrigger",
  "Drawer",
  "DrawerClose",
  "DrawerContent",
  "DrawerDescription",
  "DrawerTitle",
  "DrawerTrigger",
  "DropdownMenu",
  "DropdownMenuCheckboxItem",
  "DropdownMenuContent",
  "DropdownMenuGroup",
  "DropdownMenuItem",
  "DropdownMenuLabel",
  "DropdownMenuRadioGroup",
  "DropdownMenuRadioItem",
  "DropdownMenuSeparator",
  "DropdownMenuSub",
  "DropdownMenuSubContent",
  "DropdownMenuSubTrigger",
  "DropdownMenuTrigger",
  "EmptyState",
  "Field",
  "IconButton",
  "Input",
  "Kbd",
  "Label",
  "Popover",
  "PopoverAnchor",
  "PopoverClose",
  "PopoverContent",
  "PopoverTrigger",
  "Progress",
  "RadioGroup",
  "RadioGroupItem",
  "ScrollArea",
  "Select",
  "SelectContent",
  "SelectGroup",
  "SelectItem",
  "SelectLabel",
  "SelectSeparator",
  "SelectTrigger",
  "SelectValue",
  "Separator",
  "Sheet",
  "SheetClose",
  "SheetContent",
  "SheetDescription",
  "SheetTitle",
  "SheetTrigger",
  "Skeleton",
  "Slider",
  "Slot",
  "Spinner",
  "Switch",
  "Tabs",
  "TabsContent",
  "TabsList",
  "TabsTrigger",
  "Textarea",
  "Toast",
  "ToastAction",
  "ToastClose",
  "ToastDescription",
  "ToastProvider",
  "ToastTitle",
  "ToastViewport",
  "Toggle",
  "ToggleGroup",
  "ToggleGroupItem",
  "Tooltip",
  "TooltipContent",
  "TooltipProvider",
  "TooltipTrigger",
  "badgeVariants",
  "buttonVariants",
  "cn",
  "cva"
]) assert(name in UI, name);
assert.equal(UI.THEMES.length, 7);
assert.equal(UI.applyTheme(null, 'github', 'dark'), false);
assert.equal(typeof document, 'undefined');
for (const name of ['Button','IconButton','Badge','Avatar','Separator','Kbd','Card','Skeleton','Spinner','Input','Textarea','Label','Checkbox','RadioGroup','Switch','Toggle','ToggleGroup','ToggleGroupItem','Select','Slider','Field','Dialog','AlertDialog','Popover','Tooltip','DropdownMenu','ContextMenu','Collapsible','Accordion','Sheet','Drawer','Tabs','ScrollArea','Breadcrumb','Alert','Callout','EmptyState','Toast','Progress']) assert(UI[name], name);
for (const path of ['styles.css','tokens.css','tailwind.css','themes/all.css', ...UI.THEMES.map(theme => 'themes/' + theme.id + '.css')]) assert(existsSync(new URL(import.meta.resolve('@theorvane/design-system/' + path))));
assert.match(readFileSync(new URL(import.meta.resolve('@theorvane/design-system/styles.css')), 'utf8'), /@import "..\\/tokens\\/tokens.css"/);
assert.equal((await import('@theorvane/design-system/themes')).THEMES, UI.THEMES);
console.log('PASS clean consumer React ' + React.version + ': ESM exports, SSR, CSS entry points, JSON');
`,
  );
  for (const major of [18, 19]) {
    if (major === 19)
      npm(
        [
          "install",
          "--no-audit",
          "--no-fund",
          "--no-package-lock",
          "react@^19",
          "react-dom@^19",
          "@types/react@^19",
          "@types/react-dom@^19",
        ],
        directory,
      );
    execFileSync(
      process.execPath,
      ["node_modules/typescript/bin/tsc", "-p", "tsconfig.json"],
      { cwd: directory, stdio: "inherit" },
    );
    execFileSync(process.execPath, ["smoke.mjs"], {
      cwd: directory,
      stdio: "inherit",
    });
  }
  console.log(
    `PASS npm pack: ${paths.length} intended files; strict React 18 and 19 consumer typechecks`,
  );
} finally {
  rmSync(directory, { recursive: true, force: true });
}
