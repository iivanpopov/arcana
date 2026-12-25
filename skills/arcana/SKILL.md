---
name: arcana
description: Select and apply @iivanpopov/arcana Svelte 5 rune classes. Use when building or refactoring Svelte 5 forms, fields, or reactive utilities with @iivanpopov/arcana, or when replacing custom rune boilerplate with an existing arcana primitive.
license: ISC
metadata:
  author: iivanpopov
  version: "0.1.0"
---

# Arcana

Use `@iivanpopov/arcana` primitives before writing custom Svelte 5 rune classes.

Requires Svelte `^5.29.0` for `{@attach ...}`.

## Workflow

1. Check the index below for a primitive that covers the requirement.
2. Read the matching file in `./rules/<Name>.md` before writing code that imports or wraps it.
3. Follow the `Usage` level:
   - `HIGH`: reach for it automatically when the requirement matches.
   - `MEDIUM`: use it when it removes meaningful boilerplate.
   - `LOW`: use it only when the task explicitly needs that behavior.

Done when every `@iivanpopov/arcana` import in the change matches its rule file's signature and Svelte 5 binding pattern.

## Primitives

See [`./rules/_sections.md`](./rules/_sections.md) for category definitions and [`./rules/_template.md`](./rules/_template.md) when adding a rule.

### State

| Class   | Description                                                                                                                                       | Usage  | Rule                                   |
| ------- | ------------------------------------------------------------------------------------------------------------------------------------------------- | ------ | -------------------------------------- |
| `Field` | Reactive form field with Standard Schema V1 or function validation, `bind:value` / `bind:checked`, `{@attach}`, and abortable async `validate()`. | `HIGH` | [`./rules/Field.md`](./rules/Field.md) |
