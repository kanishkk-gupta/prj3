# Auto-MEI Frontend Spreadsheet

Product-style AI spreadsheet experience built as a **frontend-only** web app using HTML, CSS, JavaScript, and Handsontable.

## Overview

This project provides:

- A spreadsheet grid with editing and formatting tools
- A toolbar with working actions (not static UI)
- A menu bar with functional commands
- A simulated AI side panel that responds using current sheet data
- Local persistence in browser storage
- Save/export to files on your computer

There is **no backend** in this version.

## Tech Stack

- Frontend: HTML, CSS, JavaScript (ES Modules)
- Grid engine: Handsontable (CDN)
- Icons: Font Awesome (CDN)
- Tooling: Vite
- Storage: Browser `localStorage`

## Project Structure

```text
auto-mei-main/
  index.html
  package.json
  package-lock.json
  README.md
  css/
    styles.css
    layout.css
    components.css
  js/
    main.js
    grid.js
    chat.js
    toolbar.js
    storage.js
```

### File Responsibilities

- `index.html`
  - App layout (menu, toolbar, AI panel, spreadsheet)
  - Loads Handsontable and Font Awesome from CDN
  - Loads app entry script `js/main.js`
- `js/main.js`
  - App bootstrap and wiring
  - Menu dropdown actions
  - Save button behavior and toast notifications
- `js/grid.js`
  - Handsontable instance + data operations
  - Style state management for cells
  - Number formatting and formula simulation
  - File save/export helpers
- `js/toolbar.js`
  - All toolbar icon actions
  - Font size and color picker actions
- `js/chat.js`
  - Simulated AI chat behavior
  - Grid-aware insights and upload simulation
- `js/storage.js`
  - Persistent app state in `localStorage`
- `css/*.css`
  - UI layout, component styles, dropdowns, toasts, cell-style classes

## Features

## 1) Spreadsheet Grid

- Editable cells
- Add row / add column
- Clear sheet with confirmation
- Undo / redo (via menu)
- Zoom in / zoom out / reset zoom
- Restores data, styles, and zoom from browser storage

## 2) Toolbar (All Icons Functional)

- Bold
- Italic
- Underline
- Align left / center / right
- Font size
- Text color (color picker)
- Fill color (color picker)
- Percent format
- Currency format
- Decimal format

Formatting applies to the currently selected range in the sheet.

## 3) Formula Input

- Formula bar updates when a cell is selected
- Press `Enter` to apply input to selected cell
- Supports simple arithmetic simulation when input starts with `=`
  - Example: `=2+3*4`

## 4) Menu Bar (Functional)

- **File**
  - New Sheet
  - Save to Computer
  - Save in Browser
  - Export CSV
- **Edit**
  - Undo
  - Redo
  - Clear Selection (mapped to sheet reset flow)
- **View**
  - Zoom In
  - Zoom Out
  - Reset Zoom
  - Toggle AI Panel
- **Insert**
  - Insert Row
  - Insert Column
  - Generate Chart Summary (simulated assistant insight)
- **Format**
  - Quick format actions
- **Help**
  - Usage tip
  - Reset app state
- **Feedback**
  - Quick feedback capture

## 5) Save and Export Behavior

- **Top Save button**:
  - Tries native save dialog using File System Access API (`showSaveFilePicker`) where supported
  - Lets you choose where to save on your PC
  - Falls back to browser download if unsupported
- **Save in Browser**:
  - Persists project state to `localStorage`
- **Export CSV**:
  - Downloads current grid as `.csv`

## 6) AI Chat Panel (Simulated, Data-Aware)

- Sends and displays chat messages
- Suggestions autofill user input
- Responses are generated using current sheet metrics
  - Filled cells, numeric cells, averages, min/max, etc.
- File upload UI:
  - Simulates parsing workflow for CSV/XLS/XLSX/PDF
  - Provides next-step suggestions

## Run Locally

### Prerequisites

- Node.js 18+
- npm

### Commands

```bash
npm install
npm run dev
```

Then open the Vite URL shown in terminal (usually `http://localhost:5173`).

### Production Build

```bash
npm run build
npm run preview
```

## Data Persistence

State is stored in browser `localStorage` under key:

- `ai_spreadsheet_data`

Saved payload includes:

- Grid data
- Per-cell style map
- Zoom value

## Frontend-Only Scope

Current app intentionally runs with no server:

- No API calls
- No database
- No real model inference
- No real spreadsheet formula engine
- Upload parsing is simulated (not actual file ingestion)

## Notes

- Best experience in Chromium-based browsers for native save dialog support.
- If native save dialog is not available, save/export still works through downloads.

