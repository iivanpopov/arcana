#!/usr/bin/env node
import type { Catalog } from "@iivanpopov/guidance"
import { cittyAdapter, guidance } from "@iivanpopov/guidance"
import { defineCommand, runMain } from "citty"

declare const ARCANA_GUIDES: Catalog

const main = defineCommand({
  meta: {
    name: "arcana",
    description: "Arcana CLI",
  },
  subCommands: {
    docs: guidance(cittyAdapter("arcana"), ARCANA_GUIDES),
  },
})

void runMain(main)
