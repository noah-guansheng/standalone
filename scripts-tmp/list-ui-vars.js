const s = require("fs").readFileSync(
  "E:/codes/standalone/node_modules/@medusajs/ui-preset/dist/index.js",
  "utf8"
)
const names = [...s.matchAll(/"(--[a-z0-9-]+)":\s*"/g)].map((m) => m[1])
console.log([...new Set(names)].join("\n"))
