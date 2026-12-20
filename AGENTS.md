# AGENTS.md

## Code conventions

### No early returns

Do not use **early returns**, not even as guard clauses.

- Keep a single exit point per function where possible.
- Prefer `if / else` and linear control flow over intermediate `return` statements.
- Avoid `return` inside loops or conditional branches: assign the result to a variable and return it at the end.
- This applies to functions, methods, callbacks, and components.

## Documentation

### Keep README in sync

When changing any area covered by `README.md` — such as available scripts, environment variables, project structure, coding conventions, analytics events, custom events/shared stores, auth flows, testing setup, deployment, or Keystatic configuration — update the relevant README section in the same change with the essential, up-to-date information.
