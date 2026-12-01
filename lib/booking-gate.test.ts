import assert from "node:assert/strict";
import test from "node:test";
import { createBookingGate } from "./booking-gate.ts";
import { redactSecrets } from "./redact.ts";
import { navisTerminalUrl } from "./navis-target.ts";

test("the booking gate allows two browsers and then waits", () => {
  const gate = createBookingGate(2, 4);
  assert.equal(gate.tryAcquire(0), true);
  assert.equal(gate.tryAcquire(1), true);
  assert.equal(gate.tryAcquire(2), false);
  gate.release();
  assert.equal(gate.tryAcquire(3), true);
});

test("the booking gate stops a burst inside one minute", () => {
  const gate = createBookingGate(2, 2);
  assert.equal(gate.tryAcquire(0), true);
  gate.release();
  assert.equal(gate.tryAcquire(1_000), true);
  gate.release();
  assert.equal(gate.tryAcquire(2_000), false);
  assert.equal(gate.tryAcquire(61_000), true);
});

test("log lines do not keep a password", () => {
  assert.equal(redactSecrets("signed in with hunter2", ["hunter2"]), "signed in with [redacted]");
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
