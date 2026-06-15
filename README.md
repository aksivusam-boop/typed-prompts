# typed-prompts

Type-safe prompt templates whose **required variables are inferred at the type
level** from the template string itself, using TypeScript template-literal types.
Pass the wrong variables and it's a *compile error* — before the prompt ever
runs (or costs a token).

## The idea

```ts
import { prompt } from "typed-prompts";

const greet = prompt("Hello {name}, you are a {role}.");

greet.render({ name: "Ada", role: "pioneer" }); // ✅ "Hello Ada, you are a pioneer."
greet.render({ name: "Ada" });                  // ❌ TS error: missing 'role'
greet.render({ name: "Ada", title: "x" });      // ❌ TS error: unknown 'title'
```

The inference is driven by a recursive template-literal type:

```ts
type ExtractVars<S extends string> =
  S extends `${string}{${infer V}}${infer Rest}` ? V | ExtractVars<Rest> : never;
```

## Messages API helper

```ts
import { prompt, buildMessages } from "typed-prompts";

const summarize = prompt("Summarize this for a {audience}:\n\n{text}");
const payload = buildMessages(summarize, { audience: "child", text }, "You are concise.");
// -> { system: "You are concise.", messages: [{ role: "user", content: "..." }] }
```

## Runtime safety too

Types are erased at runtime, so `render` also validates defensively and throws
`MissingVariablesError` (with the offending names) if a value is absent — useful
when templates come from untyped data.

## Install / build

```bash
npm install
npm run build       # tsc -> dist/
npm test            # node --test (runtime behavior)
npm run typecheck   # tsc --noEmit (verifies the type-level guarantees)
```

> Tests require Node 22.6+.

## License

MIT — see [LICENSE](LICENSE).
