import assert from "node:assert/strict";
import test from "node:test";
import { readApiError } from "../src/lib/api/client.ts";

test("readApiError keeps the Laravel envelope", async () => {
  const response = new Response(
    JSON.stringify({
      code: "validation_error",
      message: "The given data was invalid.",
      errors: { name: ["The name field is required."] },
      request_id: "01ARZ3NDEKTSV4RRFFQ69G5FAV",
    }),
    { status: 422, headers: { "Content-Type": "application/json" } },
  );

  const error = await readApiError(response);

  assert.equal(error.status, 422);
  assert.equal(error.code, "validation_error");
  assert.equal(error.message, "The given data was invalid.");
  assert.equal(error.requestId, "01ARZ3NDEKTSV4RRFFQ69G5FAV");
  assert.deepEqual(error.fieldErrors, { name: ["The name field is required."] });
});

test("readApiError hides a non-JSON failure", async () => {
  const response = new Response("upstream exploded", { status: 500 });
  const error = await readApiError(response);

  assert.equal(error.code, "http_error");
  assert.equal(error.message, "The request could not be completed.");
  assert.equal(error.message.includes("exploded"), false);
});
