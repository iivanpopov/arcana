#!/usr/bin/env node
import type { Catalog } from "@iivanpopov/guidance"
import { cittyAdapter, guidance } from "@iivanpopov/guidance"
import { defineCommand, runMain } from "citty"

import type { SourceEntry } from "./sources.ts"
import { getSource, listSources } from "./sources.ts"

declare const ARCANA_GUIDES: Catalog
declare const ARCANA_SOURCES: SourceEntry[]

const source = defineCommand({
  meta: {
    name: "source",
    description: "List available source IDs or print the TypeScript source of a spell or helper",
  },
  args: {
    id: {
      type: "positional",
      required: false,
      description: "Export ID to print (omit to list available source IDs)",
    },
  },
  run({ args }) {
    console.log(args.id ? getSource(ARCANA_SOURCES, args.id) : listSources(ARCANA_SOURCES))
  },
})

const main = defineCommand({
  meta: {
    name: "arcana",
    description: "Arcana CLI",
  },
  subCommands: {
    docs: guidance(cittyAdapter("arcana"), ARCANA_GUIDES),
    source,
  },
})

void runMain(main)
