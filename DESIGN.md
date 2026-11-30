---
name: N1ceOS
description: Local desktop simulator with selectable shells.
colors:
  cocoa: "#352018"
  caramel: "#dea168"
  berry: "#813a77"
  lilac: "#b196e7"
  harbour: "#254d75"
  ice: "#eef8ff"
---

## Overview

Each shell owns the desktop arrangement as well as its palette. Chrome, launcher, icons, and app windows share the same account settings and window manager.

## Layout

| Shell | Launcher | App bar | Desktop shortcuts |
| --- | --- | --- | --- |
| N1ceOS | Top left | Original dock preference | Original file-only layout |
| N1ceOS new desing | Top left | Floating bottom dock | Upper left |
| Chocolate OS | Top right | Right-side segmented dock | Bottom left, horizontal |
| FurrOS | Bottom left, official paw mark | Bottom KDE-style panel with pinned apps and open windows | Upper left |
| Windows XP | Bottom left | Full-width taskbar with open-window controls | Upper left |

## Colors and components

- Chocolate OS uses cocoa panels, caramel borders, rounded chocolate-square icons and a layered bar wallpaper.
- FurrOS follows the KDE Plasma desktop shown on [furros.xyz](https://furros.xyz). It uses charcoal and crimson window surfaces, the official default FurrOS wallpaper and paw logo, and a single bottom taskbar. Artwork by [FurrOS](https://github.com/Vitlikxbox/FurrOS) is unchanged and included under CC BY-NC-SA 4.0. See `renderer/assets/furros-arch-LICENSE.md`.
- The retro shell pairs an original coastal-sunset wallpaper with slate and teal chrome, raised window controls, a two-column Start menu and warm paper-toned panels.
- Treat labels and keyboard focus as primary UI elements. A task button restores its window and minimizes it when active. Escape dismisses an open launcher and returns focus to the trigger.

Per-shell preferences apply to the desktop, every built-in application, or one application window. Settings is itself a target. An application override inherits the shell defaults for preferences it leaves unset.

FurrOS uses a searchable Plasma-style launcher and a grouped System Settings sidebar. Selected original [Breeze icons](https://github.com/KDE/breeze-icons/tree/af0eb77aee33c6a1b0f9ab18133e8085bc018868) are bundled with the upstream terms in `renderer/assets/breeze`.

## Sources and implementation

[VoltAgent awesome-design-md](https://github.com/VoltAgent/awesome-design-md) is a collection of design references. The document format follows [Google Labs DESIGN.md](https://github.com/google-labs-code/design.md) and is usable as context for [Stitch skills](https://github.com/google-labs-code/stitch-skills).

[Radix Colors](https://github.com/radix-ui/colors) supplies the brown scale. [Open Props](https://github.com/argyleink/open-props) supplies shared UI tokens. Runtime styles live in `renderer/shells.css`; shell metadata and import validation live in `renderer/shells.js`.
