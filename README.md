# Company Employees

Employee table with server-side pagination, sorting and filtering. There is no real
backend — a mock built on `axios-mock-adapter` plays the server, so the client only
ever holds one page of data at a time.

## Quick start

```bash
npm install
npm run dev      # http://localhost:5173
```

```bash
npm run build    # tsc -b + vite build -> dist/
npm test         # query-logic unit tests (Vitest)
npm run lint
```

Deploy: Vercel, Vite preset, output `dist`. SPA routing is handled by `vercel.json`.

## Requirements → code

| Requirement                                             | Where                                                       |
| ------------------------------------------------------- | ----------------------------------------------------------- |
| Columns ID, Name (first+last), Email, Role, Department  | `features/employees/columns.tsx` (`Name` via `valueGetter`) |
| Client never loads the full dataset                     | `api/mock/*`, `api/employeesApi.ts`                         |
| 10 rows by default, switch 10/20/30                     | `useEmployeeFilters.ts`, `EmployeesPage.tsx`                |
| Sorting only by Role and Department                     | `columns.tsx` (`sortable` on those two), `mock/query.ts`    |
| Filters button opens a modal                            | `filters/FiltersModal.tsx`                                  |
| Search across all columns                               | `FiltersModal.tsx` + `mock/query.ts`                        |
| Role = single-select dropdown, Department = multiselect | `FiltersModal.tsx`                                          |
| Apply closes the modal and resets to page 0             | `FiltersModal.tsx`, `useEmployeeFilters.ts`                 |
| Active filters as chips, removable one by one           | `filters/ActiveFiltersBar.tsx`                              |
| Reset all filters                                       | `ActiveFiltersBar.tsx`                                      |
| 110 mock records, request through Axios                 | `api/mock/data.ts`, `api/mock/server.ts`                    |
| Filtering + pagination on the "server"                  | `api/mock/query.ts`                                         |
| TS strict, no `any`                                     | `tsconfig.app.json`                                         |

The spec hides the role filter in the "Columns" section ("Role — dropdown in the
filter"), not under "Filters". It lives in the filters modal.

## Decisions worth calling out

- **Real server-side, not fake client filtering.** The full array lives only inside
  the mock; a response returns one page plus a `total`. Point the same URL at a real
  API and the client code doesn't change.
- **Query logic is pure and tested.** `applyFilters` / `applySort` / `paginate`
  (`mock/query.ts`) have no side effects, so they're unit-tested with no network
  (`mock/query.test.ts`).
- **MUI X DataGrid (Community) + custom filter modal.** Ready-made grid for
  paging/sorting; filters are our own UI, so the free tier's filter limits don't matter.
- **axios-mock-adapter, not MSW.** The task says "simulate the request through Axios";
  the adapter intercepts at the axios-instance level (`api/http.ts`).
- **TanStack Query** for server state: cached per `(page, pageSize, sort, filters)`,
  with `keepPreviousData` so the table doesn't flash empty on page change.
- **State lives in the URL** (`?page&pageSize&sort&order&q&role&dept`) — shareable and
  survives reload. History writes are debounced via `useDebouncedValue`.

## Structure

```
src/
├── api/
│   ├── http.ts            # axios instance (baseURL '/api')
│   ├── employeesApi.ts    # getEmployees(query) -> Paginated<Employee>
│   └── mock/
│       ├── data.ts        # 110 records (faker, fixed seed)
│       ├── query.ts       # pure: applyFilters / applySort / paginate
│       ├── query.test.ts
│       └── server.ts      # axios-mock-adapter: GET /api/employees
├── features/employees/
│   ├── EmployeesPage.tsx
│   ├── columns.tsx
│   ├── useEmployees.ts    # react-query wrapper
│   ├── types.ts
│   └── filters/
│       ├── FiltersModal.tsx
│       ├── ActiveFiltersBar.tsx
│       └── useEmployeeFilters.ts   # filter/sort/pagination state + URL sync
├── shared/
│   ├── types/api.ts
│   └── hooks/useDebouncedValue.ts
└── main.tsx               # QueryClientProvider + ThemeProvider + setupMockServer()
```

## Stack

React 18.2 · TypeScript 5.6 (strict) · Vite 5 · MUI v6 · MUI X DataGrid v7 ·
TanStack Query v5 · Axios + axios-mock-adapter · faker · Vitest
