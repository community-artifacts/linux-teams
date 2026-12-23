// Tests the regexes in boot.sys.mjs. The script only runs inside Firefox, so they are taken from
// its source instead of imported. Run with: node --test profile/boot.test.mjs
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

const source = readFileSync(new URL("boot.sys.mjs", import.meta.url), "utf8");
const evaluate = code => new Function(`return ${code}`)();

/** Evaluates the code captured by `pattern`, which must match exactly once. */
function extract(text, pattern) {
  const found = [...text.matchAll(new RegExp(pattern, "gm"))];
  assert.equal(found.length, 1, `expected one match for ${pattern}`);
  return evaluate(found[0][1]);
}

// Evaluating the template literal applies its escaping, giving the code Firefox really runs.
const frameScript = extract(source, /^const FRAME_SCRIPT = (`[^`]*`);$/);

test("the frame script is valid JavaScript", () => {
  assert.doesNotThrow(() => new Function(frameScript));
});

test("the unread count is read from the window title", () => {
  const re = extract(source, /title\.match\((\/.+\/)\)/);
  const count = title => Number(title.match(re)?.[1] ?? 0);
  assert.equal(count("(3) Chat | Microsoft Teams"), 3);
  assert.equal(count("(120) Microsoft Teams"), 120);
  assert.equal(count("Chat | Microsoft Teams"), 0);
  assert.equal(count("Chat (Project) | Microsoft Teams"), 0);
  assert.equal(count(""), 0);
});

for (const [name, text] of [["sign-in", frameScript], ["control", source.slice(source.indexOf("function controlFrame"))]]) {
  test(`the ${name} script only accepts Teams hosts`, () => {
    const re = extract(text, /^\s*const teams = (\/.+\/);$/);
    for (const host of ["teams.cloud.microsoft", "teams.microsoft.com", "teams.live.com", "eu.teams.microsoft.com"]) {
      assert.ok(re.test(host), host);
    }
    for (const host of ["evilteams.microsoft.com", "teams.microsoft.com.evil.com", "teamsxmicrosoft.com", "login.microsoftonline.com"]) {
      assert.ok(!re.test(host), host);
    }
  });
}

test("the signed-in address is read from the MSAL data", () => {
  const re = extract(frameScript, /^\s*const re = (\/.+\/i);$/);
  const email = data => data.match(re)?.[1];
  for (const key of ["username", "preferred_username", "email", "upn"]) {
    assert.equal(email(JSON.stringify({ id: 1, [key]: "me@example.com" })), "me@example.com", key);
  }
  assert.equal(email('{"username" : "me@example.com"}'), "me@example.com");
  assert.equal(email('{"username":"not an address"}'), undefined);
  assert.equal(email('{"contact":"other@example.com"}'), undefined);
});
