# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

UIGen is an AI-powered React component generator with live preview. Users describe components in natural language, and the AI generates React code using a virtual file system with real-time preview rendering. The app works with or without an Anthropic API key (falls back to a mock provider).

## Development Commands

**Setup (first time):**
```bash
npm run setup
```
This installs dependencies, generates Prisma client, and runs database migrations.

**Development server:**
```bash
npm run dev
```
Runs Next.js development server with Turbopack at http://localhost:3000

**Testing:**
```bash
npm test              # Run all tests with Vitest
npm test -- <file>    # Run specific test file
```

**Database:**
```bash
npm run db:reset      # Reset database (caution: destroys all data)
npx prisma studio     # Open Prisma Studio to view/edit database
npx prisma generate   # Regenerate Prisma client after schema changes
```

**Build:**
```bash
npm run build         # Production build
npm start             # Start production server
```

## Architecture

### Virtual File System

The core innovation is a **virtual file system** (`src/lib/file-system.ts`) that exists entirely in memory—no files are written to disk during component generation. The `VirtualFileSystem` class implements:

- File/directory CRUD operations with path normalization
- Tree structure using Maps for O(1) lookups
- Serialization/deserialization for database persistence
- Editor-style commands (view, create, str_replace, insert)

Files are stored in the database as JSON in the `Project.data` field and sent to/from the frontend as serialized objects.

### AI Component Generation

**Flow:**
1. User sends prompt → `src/app/api/chat/route.ts`
2. Vercel AI SDK calls Claude with two tools:
   - `str_replace_editor` (view, create, str_replace, insert) — `src/lib/tools/str-replace.ts`
   - `file_manager` (rename, delete) — `src/lib/tools/file-manager.ts`
3. AI operates on the VirtualFileSystem instance
4. Streaming response updates UI in real-time
5. On completion, messages and file state saved to database

**System prompt:** `src/lib/prompts/generation.tsx` instructs AI to:
- Create `/App.jsx` as the entrypoint (required)
- Use Tailwind CSS for styling
- Import local files with `@/` alias
- Keep responses brief

**Mock Provider:** When `ANTHROPIC_API_KEY` is not set, `src/lib/provider.ts` uses `MockLanguageModel` which generates static Counter/Form/Card components through a hardcoded multi-step flow. This allows the app to function without API access.

### Live Preview Rendering

**Flow:**
1. Files from VirtualFileSystem → `src/lib/transform/jsx-transformer.ts`
2. Babel transforms JSX/TSX to ES modules in browser
3. Creates blob URLs for each transformed file
4. Generates import map mapping `@/components/Foo` → `blob:...`
5. Injects import map + entrypoint into HTML template
6. React renders in iframe with Tailwind CSS from CDN

**Import resolution:**
- Third-party packages → `https://esm.sh/<package>`
- Local files → blob URLs with `@/` alias support
- Missing imports → placeholder modules to prevent crashes

**Error handling:** Syntax errors are caught during transformation and displayed in preview with file path and line number, preventing preview from breaking entirely.

### Authentication & Data Persistence

**Authentication:**
- JWT-based auth using `jose` library (`src/lib/auth.ts`)
- Tokens stored in HTTP-only cookies (7-day expiration)
- `server-only` import ensures auth code never bundles to client
- Middleware checks auth for protected routes

**Database (Prisma + SQLite):**
- Schema defined in `prisma/schema.prisma`
- Projects can be anonymous (userId = null) or user-owned
- File state stored as serialized VirtualFileSystem in `Project.data` field (JSON)
- Chat messages stored in `Project.messages` field (JSON array)
- Generated client: `src/generated/prisma/` (gitignored, regenerated via `prisma generate`)

### Context Providers

React contexts manage global state:
- `FileSystemContext` (`src/lib/contexts/file-system-context.tsx`): Current file tree, active file, file CRUD operations
- `ChatContext` (`src/lib/contexts/chat-context.tsx`): Messages, streaming state, send message handler

Both contexts wrap the main UI and sync with backend.

## File Structure

```
src/
├── app/
│   ├── api/chat/route.ts          # AI chat endpoint (POST)
│   ├── [projectId]/page.tsx       # Project editor page
│   ├── page.tsx                   # Home page (redirects to /main-content)
│   └── main-content.tsx           # Main editor UI
├── components/
│   ├── auth/                      # SignIn/SignUp forms, AuthDialog
│   ├── chat/                      # ChatInterface, MessageList, MessageInput
│   ├── editor/                    # CodeEditor (Monaco), FileTree
│   ├── preview/                   # PreviewFrame (iframe renderer)
│   └── ui/                        # shadcn components
├── lib/
│   ├── contexts/                  # React contexts
│   ├── tools/                     # AI tools (str-replace, file-manager)
│   ├── transform/                 # jsx-transformer (Babel + import maps)
│   ├── prompts/                   # AI system prompts
│   ├── file-system.ts             # VirtualFileSystem class
│   ├── provider.ts                # Language model (real/mock)
│   ├── auth.ts                    # JWT auth utilities
│   └── prisma.ts                  # Prisma client singleton
├── actions/                       # Server actions (create-project, get-project, etc.)
└── hooks/                         # React hooks
```

## Testing

Uses **Vitest** with React Testing Library and jsdom environment.

Tests are co-located with source files in `__tests__/` directories:
- `src/lib/__tests__/file-system.test.ts` — VirtualFileSystem unit tests
- `src/lib/transform/__tests__/jsx-transformer.test.ts` — Transformer tests
- `src/components/**/__tests__/*.test.tsx` — Component tests

## Important Conventions

**Import Aliases:**
- `@/` resolves to `src/` (defined in `tsconfig.json` and `components.json`)
- AI-generated code also uses `@/` for local imports (e.g., `@/components/Button`)
- Preview iframe resolves `@/` via import map

**Generated Components:**
- Must export a default React component
- Should use Tailwind CSS classes (not inline styles)
- Must have `/App.jsx` as root entrypoint
- No HTML files created (App.jsx is the entrypoint)

**Node Compatibility:**
- `node-compat.cjs` required for Next.js to work with certain Node.js APIs on Windows
- All npm scripts set `NODE_OPTIONS="--require ./node-compat.cjs"`

**Environment Variables:**
- `ANTHROPIC_API_KEY` (optional) — enables real Claude API; if missing, uses mock provider
- `JWT_SECRET` (optional) — defaults to `"development-secret-key"` if not set

## Working with This Codebase

**Adding a new AI tool:**
1. Create tool in `src/lib/tools/<tool-name>.ts`
2. Export function that takes `VirtualFileSystem` and returns tool definition
3. Add to tools object in `src/app/api/chat/route.ts`

**Modifying the file system:**
- Edit `VirtualFileSystem` class in `src/lib/file-system.ts`
- Update serialization methods if changing structure
- Update `FileNode` interface if changing node schema
- Run tests: `npm test src/lib/__tests__/file-system.test.ts`

**Changing the preview rendering:**
- JSX transformation logic: `src/lib/transform/jsx-transformer.ts`
- HTML template: `createPreviewHTML()` function
- Preview iframe: `src/components/preview/PreviewFrame.tsx`

**Updating the system prompt:**
- Edit `src/lib/prompts/generation.tsx`
- Use prompt caching (already configured with `cacheControl: { type: "ephemeral" }`)

**Database schema changes:**
1. Edit `prisma/schema.prisma`
2. Run `npx prisma migrate dev --name <migration-name>`
3. Commit both schema and migration files
