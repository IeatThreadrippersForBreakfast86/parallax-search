# Parallax

**One query. Every angle.** Parallax is a multi-engine search desk: pick the search engines you trust, type a query once, and open the matching results on every selected engine in its own tab.

## What it does

- **21 engines in four groups:** general web, private and independent, research and reference, and community and code.
- **Quick sets and filters:** start with Everyday four, Privacy first, Deep research, or Builders, then customize.
- **Blocked-tab launchpad:** browsers often allow only one automatic pop-up per click. Parallax reports which tabs opened and gives every blocked engine a one-click **Open tab** link.
- **Stored on your device:** engine picks and recent searches live in `localStorage`. There is no backend, account, or analytics.
- **Keyboard shortcuts:** press `/` or `Ctrl/Cmd+K` to focus the search field. Press `Esc` to close the dispatch report.
- **Responsive and accessible:** native `<dialog>`, pressed-state buttons, visible focus styles, reduced-motion support, and layouts from 320 px up.

## Run locally

Requires Node.js 20 or newer (tested on Node 24).

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # type-check and build to dist/
npm run preview  # preview the production build
```

## How search works

Parallax does not copy, filter, or proxy results. It builds each engine's own search URL with the encoded query, opens every URL in a new tab inside the click or keypress handler, and shows a dispatch report with the outcome. If the browser blocks a tab, the report keeps a direct link so it can be opened with one click. Results stay between you and each search engine.

## Project layout

```text
src/
  App.tsx                  Search flow, hero, dock, history, shortcuts
  index.css                Stylesheet entry point (imports styles/*)
  styles/
    base.css               Design tokens, base rules, header, hero, composer
    panels.css             Orbit panel, engine picker, how-it-works, footer, dock
    dialog.css             Dispatch report dialog and keyframes
    responsive.css         Breakpoints and reduced-motion rules
  data/engines.ts          Engine catalog, URL builders, presets
  components/
    EngineSection.tsx      Engine picker, presets, filters
    OrbitPanel.tsx         Live selected-engine overview
    DispatchDialog.tsx     Opened-tab report and blocked-tab launchpad
    EngineLogo.tsx         Logo tile with monogram fallback
    BrandMark.tsx          Parallax mark
public/
  logos/                   Local engine icons
  favicon.svg
```
