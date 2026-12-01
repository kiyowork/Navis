import assert from "node:assert/strict";
import test from "node:test";
import { createCallerGate } from "./booking-gate.ts";
import { deskKeyMatches } from "./desk-key.ts";
import { redactSecrets } from "./redact.ts";
import { navisTerminalUrl } from "./navis-target.ts";

test("one caller cannot take another caller's booking slot", () => {
  const gate = createCallerGate(1, 8);
  assert.equal(gate.tryAcquire("10.0.0.1"), true);
  assert.equal(gate.tryAcquire("10.0.0.1"), false);
  assert.equal(gate.tryAcquire("10.0.0.2"), true);
  gate.release("10.0.0.1");
  assert.equal(gate.tryAcquire("10.0.0.1"), true);
});

test("log lines do not keep a password", () => {
  assert.equal(redactSecrets("signed in with hunter2", ["hunter2"]), "signed in with [redacted]");
});

test("a desk key must match the whole server key", () => {
  const previous = process.env.DESK_KEY;
  process.env.DESK_KEY = "desk-key-123";
  assert.equal(deskKeyMatches("desk-key-123"), true);
  assert.equal(deskKeyMatches("desk-key-124"), false);
  assert.equal(deskKeyMatches(""), false);
  if (previous === undefined) delete process.env.DESK_KEY;
  else process.env.DESK_KEY = previous;
});

test("the terminal address must be https and cannot carry a password", () => {
  const previous = process.env.NAVIS_URL;
  process.env.NAVIS_URL = "https://navis.example/apex";
  assert.equal(navisTerminalUrl(), "https://navis.example/apex");
  process.env.NAVIS_URL = "https://user:secret@navis.example/apex";
  assert.equal(navisTerminalUrl(), null);
  process.env.NAVIS_URL = "http://navis.example/apex";
  assert.equal(navisTerminalUrl(), null);
  if (previous === undefined) delete process.env.NAVIS_URL;
  else process.env.NAVIS_URL = previous;
});
