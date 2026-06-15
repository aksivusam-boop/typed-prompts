/**
 * Type-safe prompt templates.
 *
 * The headline trick: a template's required variables are inferred *at the type
 * level* from the template string itself, using TypeScript template-literal
 * types. Pass the wrong variable names to `render` and it's a compile error —
 * before you ever run the prompt.
 *
 *   const greet = prompt("Hello {name}, you are a {role}.");
 *   greet.render({ name: "Ada", role: "pioneer" });   // ✅ typechecks
 *   greet.render({ name: "Ada" });                     // ❌ missing 'role'
 *
 * At runtime the generic is erased, so the class also enforces variable
 * presence defensively and supports introspection via `variables`.
 */

/** Extract the `{var}` names from a template string as a union of literals. */
export type ExtractVars<S extends string> =
  S extends `${string}{${infer V}}${infer Rest}` ? V | ExtractVars<Rest> : never;

/** The argument object required to render a given template. */
export type RenderArgs<S extends string> = {
  [K in ExtractVars<S>]: string | number;
};

const VAR = /\{(\w+)\}/g;

export class MissingVariablesError extends Error {
  variables: string[];
  constructor(variables: string[]) {
    super(`missing template variables: ${variables.join(", ")}`);
    this.name = "MissingVariablesError";
    this.variables = variables;
  }
}

export class Prompt<S extends string> {
  readonly template: S;

  constructor(template: S) {
    this.template = template;
  }

  /** Unique variable names referenced by the template, in first-seen order. */
  get variables(): string[] {
    const seen = new Set<string>();
    for (const match of this.template.matchAll(VAR)) seen.add(match[1]!);
    return [...seen];
  }

  /** Render with a fully-typed argument object. Throws if a value is missing. */
  render(vars: RenderArgs<S>): string {
    const values = vars as Record<string, string | number>;
    const missing: string[] = [];
    const out = this.template.replace(VAR, (_, name: string) => {
      if (!(name in values) || values[name] === undefined) {
        missing.push(name);
        return "";
      }
      return String(values[name]);
    });
    if (missing.length) throw new MissingVariablesError([...new Set(missing)]);
    return out;
  }
}

/** Construct a typed prompt. `const` preserves the literal for type inference. */
export function prompt<const S extends string>(template: S): Prompt<S> {
  return new Prompt(template);
}
