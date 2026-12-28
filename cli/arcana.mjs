import { cittyAdapter, guidance } from "@iivanpopov/guidance"
import { defineCommand, runMain } from "citty"

import data from "./guides-data.js"

const main = defineCommand({
  meta: {
    name: "arcana",
    description: "Arcana CLI",
  },
  subCommands: {
    docs: guidance(cittyAdapter("arcana"), data),
  },
})

void runMain(main)
