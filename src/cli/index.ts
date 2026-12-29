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
    description: "Print the TypeScript source of a spell or helper",
  },
  args: {
    id: {
      type: "positional",
      required: false,
      description: "Export ID to print",
    },
    list: {
      type: "boolean",
      alias: "l",
      description: "List available source IDs",
    },
  },
  run({ args }) {
    if (args.list || !args.id) {
      console.log(listSources(ARCANA_SOURCES))
      return
    }
    console.log(getSource(ARCANA_SOURCES, args.id))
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
