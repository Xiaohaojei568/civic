import { rename } from "node:fs/promises";
await rename("icons-dist/index.d.ts", "icons-dist/civic-icons.d.ts");
