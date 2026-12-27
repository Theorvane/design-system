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
      /^(dist\/|tokens\/|README\.md$|LICENSE$|package\.json$)/.test(path),
    ),
    "Unexpected package contents",
  );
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
import { Button, Field, Input, Dialog, DialogTrigger, DialogContent, DialogTitle, DialogDescription, Checkbox, Select, SelectTrigger, SelectValue, SelectContent, SelectItem, Sheet, SheetContent, Progress, type ButtonProps } from '@theorvane/design-system';
import { cn } from '@theorvane/design-system/utils';
import { Badge } from '@theorvane/design-system/components';
const props: ButtonProps = { variant: 'primary', size: 'sm', loading: true };
export const App = () => <><Button {...props} ref={React.createRef<HTMLButtonElement>()}>Save</Button><Button asChild><a href="/">Home</a></Button><Badge variant="success">Ready</Badge><Field label="Name"><Input /></Field><Checkbox aria-label="Accept" /><Dialog><DialogTrigger>Open</DialogTrigger><DialogContent><DialogTitle>Edit</DialogTitle><DialogDescription>Details</DialogDescription></DialogContent></Dialog><Select><SelectTrigger aria-label="Region"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="us">US</SelectItem></SelectContent></Select><Sheet><SheetContent side="left" /></Sheet><Progress value={25} aria-label="Upload" /></>;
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
import tokens from '@theorvane/design-system/tokens.json' with { type: 'json' };
import { readFileSync, existsSync } from 'node:fs';
const html = renderToString(React.createElement(UI.Field, { label: 'Name' }, React.createElement(UI.Input)));
assert.match(html, /<label/); assert.match(html, /<input/);
assert.equal(tokens.semantic.dark.accent.$value.hex, '#FF4D94');
assert.equal(Object.keys(UI).length, 127);
for (const name of ['Button','IconButton','Badge','Avatar','Separator','Kbd','Card','Skeleton','Spinner','Input','Textarea','Label','Checkbox','RadioGroup','Switch','Select','Slider','Field','Dialog','AlertDialog','Popover','Tooltip','DropdownMenu','ContextMenu','Collapsible','Accordion','Sheet','Drawer','Tabs','ScrollArea','Breadcrumb','Alert','Callout','EmptyState','Toast','Progress']) assert(UI[name], name);
for (const path of ['styles.css','tokens.css','tailwind.css']) assert(existsSync(new URL(import.meta.resolve('@theorvane/design-system/' + path))));
assert.match(readFileSync(new URL(import.meta.resolve('@theorvane/design-system/styles.css')), 'utf8'), /@import "..\\/tokens\\/tokens.css"/);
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
