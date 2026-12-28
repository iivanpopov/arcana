---
name: arcana
description: Select and apply @iivanpopov/arcana Svelte 5 rune classes (forms, fields, debounced callbacks, reactive utilities) by searching the offline arcana docs CLI.
license: ISC
metadata:
  author: iivanpopov
  version: "0.2.0"
---

# Arcana

Use the `arcana docs` CLI before writing code that uses `@iivanpopov/arcana` or replaces custom Svelte 5 rune utilities.

## Workflow

1. Search with a short English query for one primitive or behavior:

   ```sh
   arcana docs search "<query>"
   ```

2. Read the matching guide(s) by ID:

   ```sh
   arcana docs retrieve <id>
   ```

3. Browse all guides when the query returns no match:

   ```sh
   arcana docs list --categories
   arcana docs list -c <category>
   ```

4. Check every `@iivanpopov/arcana` import, option, and Svelte 5 binding pattern in your change against the retrieved guide.
