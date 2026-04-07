# Angular Rick & Morty SPA

Angular port of the React challenge with equivalent behavior:
- Resource list: characters / episodes / locations
- Filters, pagination, and page-level sorting
- Detail page + related items carousel (incremental load on scroll)
- Back button preserves previous list query state

## Tech
- Angular standalone APIs
- RxJS Observables for data streams
- Signals (`signal`, `computed`, `toSignal`) for view state

## Notes
- Sorting remains page-level (the API has no server-side sort params).
