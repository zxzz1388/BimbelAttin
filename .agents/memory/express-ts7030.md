---
name: Express TS7030 pattern
description: How to write early-return guards in Express async route handlers without triggering TS7030
---

In async Express route handlers, `return res.json(...)` causes TS7030 ("Not all code paths return a value") in strict mode because the function returns Response in one path and void in another.

**Correct pattern:**
```ts
if (!row) {
  res.status(404).json({ error: "Not found" });
  return;
}
res.json(row);
```

**Wrong pattern (causes TS7030):**
```ts
if (!row) return res.status(404).json({ error: "Not found" });
res.json(row);
```

**Why:** TypeScript strict mode requires consistent return types. Using `return;` (void) is consistent with the implicit void return at the end of the handler.

**How to apply:** Whenever writing early-return guards in route handlers, always separate the `res.*()` call from the `return` statement.
