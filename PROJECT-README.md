# Campus Flow

A React and TypeScript student productivity website and application backed by JSON Server. The home page introduces the product through live data and leads into the dedicated dashboard and working course, task, search, and profile sections.

Repository: https://github.com/kazem-mohamed/Hci

## Run locally

Requires Node.js 20.19+ and npm.

```powershell
npm install
npm run api
```

Open a second terminal in this folder:

```powershell
npm run dev
```

Open `http://127.0.0.1:5173`. JSON Server runs at `http://localhost:3001`. Run `npm run build` before submission. Copy `.env.example` to `.env` only if you need a different API URL.

With the API running, `npm run check:api` verifies all four HTTP methods, relationships, stable IDs, and cleanup using temporary records.

The local preview uses Thmanyah Sans in `public/fonts/`. Those files are intentionally excluded from Git. For a new machine, obtain the font from the [official Thmanyah source](https://font.thmanyah.com/) under its license and place the Regular, Medium, Bold, and Black WOFF2 files in `public/fonts/` with the filenames used by `src/styles/app.css`. The interface has a system sans fallback until the font is installed.

## Routes

| Route | Purpose |
| --- | --- |
| `/` | Campus Flow website with a live product preview, course and task chapters, and paths into the workspace |
| `/login`, `/signup` | Local prototype account entry and registration |
| `/dashboard` | Overview with task-derived weekly workload chart, progress, course workload, deadlines, and recent work |
| `/courses`, `/courses/:courseId` | Course list and detail, including related tasks |
| `/tasks`, `/tasks/:taskId` | Task list, combined search/filter/sort, and task detail |
| `/search` | Global course and task search with combined filters, ranking, sorting, and shareable URL state |
| `/profile` | Student identity, academic details, progress, and saved profile and cover photos |
| `/settings` | Account details, password change, and independent language/theme preferences |
| `/explore/courses`, `/explore/courses/:courseId` | Standalone course collection and richer course details |
| `/explore/tasks`, `/explore/tasks/:taskId` | Standalone task planning and richer task details |
| `/explore/search`, `/explore/profile`, `/explore/settings` | Standalone search, profile, and account settings pages |
| `/design-system` | Interactive laboratory of all reusable input patterns |
| Other paths | Not Found page |

## API and data

`db.json` contains `courses`, `tasks`, `profiles`, and `authRecords`. Task `courseId` references a course `id`; optional `ownerId` links course and task records to a profile. Legacy records without `ownerId` belong to the original Kazem profile. Axios calls live under `src/api/`; route components use Context actions. JSON Server 0.17.4 preserves caller-supplied string IDs. Deleting a course removes its tasks first. The UI refreshes affected collections after mutations.

The dashboard navigation search opens with `Ctrl+K` or `Cmd+K`. It searches titles, descriptions, course names and codes, and instructors in English and Arabic. The advanced search page adds result type, course, status, priority, due-date range, and sorting controls. Dashboard pages and standalone pages use the same JSON Server records and actions; links within a page family keep you in that family.

This is a local course-project data source, with no server-side authentication or separate file-storage backend. Profile photos are checked and center-cropped to 320px WebP; optional cover photos are cropped to 1400 × 520 WebP. Both are saved as data URLs in the JSON Server profile record. Without a cover photo, the profile shows its default orbital pattern. The file input in the component lab demonstrates a separate input pattern and does not upload files.

The demo sign-in flow opens the seeded student account. Sign-up creates a profile and a separate salted PBKDF2 credential record in JSON Server. A session pointer stays in the browser, while the same account can sign in from another browser connected to the same JSON Server. Each profile sees its own course and task records. JSON Server has no server-side authorization, so this remains a local prototype and is not suitable for real credentials or private data.

## Project documents

- [Requirements checklist](./REQUIREMENTS.md) — every PDF requirement and both bonuses.
- [Implementation plan](./IMPLEMENTATION_PLAN.md) — phases, dependencies, design contract, and review gates.
- [Architecture](./ARCHITECTURE.md) — modules and state boundaries.
- [Design guide](./DESIGN.md) and [brand sheet](./brand.html) — approved visual identity.
- [Input system](./INPUT_SYSTEM.md) — field anatomy, types, states, and keyboard behavior.

## Team submission

The PDF requires a GitHub repository with contributions from five students. The repository above is the shared starting point. Team members still need to make individual, reviewable contributions under their own accounts. Suggested ownership: app shell and routing; courses; tasks; input/design system; data, testing, and documentation. Integrate through pull requests and run `npm run build` before merging.
