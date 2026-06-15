import { test } from "node:test";
import assert from "node:assert/strict";
import { prompt, MissingVariablesError } from "./template.ts";
import { buildMessages } from "./messages.ts";

test("renders all variables", () => {
  const p = prompt("Hello {name}, you are a {role}.");
  assert.equal(p.render({ name: "Ada", role: "pioneer" }), "Hello Ada, you are a pioneer.");
});

test("lists unique variables in order", () => {
  const p = prompt("{a} {b} {a} {c}");
  assert.deepEqual(p.variables, ["a", "b", "c"]);
});

test("coerces numbers to strings", () => {
  const p = prompt("You have {count} messages.");
  assert.equal(p.render({ count: 3 }), "You have 3 messages.");
});

test("throws on a missing value at runtime", () => {
  const p = prompt("Hi {name}");
  assert.throws(
    // cast away the type to simulate a runtime-only mistake
    () => p.render({} as never),
    (err) => {
      assert.ok(err instanceof MissingVariablesError);
      assert.deepEqual((err as MissingVariablesError).variables, ["name"]);
      return true;
    },
  );
});

test("template with no variables renders verbatim", () => {
  const p = prompt("static text");
  assert.equal(p.render({}), "static text");
  assert.deepEqual(p.variables, []);
});

test("buildMessages produces a Messages-API payload", () => {
  const p = prompt("Summarize: {text}");
  const payload = buildMessages(p, { text: "..." }, "You are concise.");
  assert.equal(payload.system, "You are concise.");
  assert.deepEqual(payload.messages, [{ role: "user", content: "Summarize: ..." }]);
});
