import test from "node:test";
import assert from "node:assert/strict";
import { getAppInfo } from "../src/index.js";

test("getAppInfo devuelve la identidad inicial de TogetherPrice", () => {
  assert.deepEqual(getAppInfo(), {
    name: "TogetherPrice",
    status: "starter"
  });
});
