import { test } from "node:test";
import assert from "node:assert/strict";
import { homeRedirect } from "../web/src/lib/home";

test("a signed-in visitor of / sees the landing", () => {
  assert.equal(homeRedirect(true, ""), null);
  assert.equal(homeRedirect(true, "?utm_source=x"), null);
});
test("a signed-in visitor coming back with ?next= lands where they started", () => {
  assert.equal(homeRedirect(true, "?next=/connect"), "/connect");
  assert.equal(homeRedirect(true, "?next=%2Fconsent%3Fclient_id%3Da"), "/consent?client_id=a");
  assert.equal(homeRedirect(true, "?next=//evil.example"), "/skills");
});
test("a signed-out visitor always sees the landing", () => {
  assert.equal(homeRedirect(false, "?next=/connect"), null);
});
