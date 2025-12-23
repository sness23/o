# O

A lightweight, web-based markdown editor with graph visualization for navigating interconnected notes. Think Obsidian, but in your browser.

## Features

- **File Tree Browser** - Collapsible tree view for navigating large vault directories
- **Markdown Editor** - CodeMirror 6-powered editor with syntax highlighting and dark theme
- **Auto-save** - Changes are automatically saved after 2 seconds of inactivity
- **Link Graph** - Interactive D3.js force-directed graph showing connections between notes
- **Wiki-style Links** - Parse and visualize `[[wikilinks]]` between documents
- **Adjustable Depth** - Control how many levels of connections to display in the graph

## Screenshots

```
┌─────────────┬──────────────────────────────┬─────────────┐
│  File Tree  │       Markdown Editor        │    Graph    │
│             │                              │             │
│  > vault/   │  # My Note                   │    ○──○     │
│    > docs/  │                              │   /│\       │
│      note1  │  This links to [[note2]]     │  ○ ○ ○      │
│      note2  │  and [[note3|another note]]  │             │
│             │                              │             │
└─────────────┴──────────────────────────────┴─────────────┘
```

## Tech Stack

- **Frontend**: React 19 + TypeScript + Vite
- **Editor**: CodeMirror 6 with markdown support
- **Graph**: D3.js force simulation
- **File Tree**: react-arborist
- **State**: Zustand
- **Backend**: Express 5
- **Parsing**: gray-matter for YAML frontmatter

## Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn

### Installation

```bash
git clone https://github.com/yourusername/o.git
cd o
npm install
```

### Configuration

By default, the app reads from `~/data/vaults`. Modify the vault path in `server/index.ts` if needed.

### Running

```bash
# Start both frontend and API server
npm start

# Or run separately:
npm run dev   # Frontend on port 9201
npm run api   # API server
```

Open [http://localhost:9201](http://localhost:9201) in your browser.

## Project Structure

```
o/
├── src/
│   ├── components/
│   │   ├── FileTree.tsx    # Collapsible file browser
│   │   ├── Editor.tsx      # CodeMirror markdown editor
│   │   ├── GraphPanel.tsx  # D3 link visualization
│   │   └── Layout.tsx      # Three-panel layout
│   ├── stores/
│   │   └── appStore.ts     # Zustand state management
│   └── App.tsx
├── server/
│   ├── routes/
│   │   ├── files.ts        # File CRUD operations
│   │   └── graph.ts        # Link graph generation
│   ├── services/
│   │   ├── fileService.ts  # File system operations
│   │   └── linkService.ts  # Wiki-link parsing
│   └── index.ts
└── package.json
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/tree` | Get file tree structure |
| GET | `/api/file?path=...` | Read file content |
| PUT | `/api/file?path=...` | Save file content |
| GET | `/api/graph?path=...&depth=3` | Get link graph for a file |

## License

MIT
