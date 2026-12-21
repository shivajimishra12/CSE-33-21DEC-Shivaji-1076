import test from "node:test";
import assert from "node:assert/strict";
import {
  isValidObjectId,
  simulateStudentApiRequest,
  type StudentRecord,
} from "./studentApiSimulator";

const SAMPLE_ID = "6765f1a2b3c4d5e6f7081920";
const MISSING_ID = "6765f1a2b3c4d5e6f7089999";

test("isValidObjectId accepts 24-char hex strings and rejects malformed IDs", () => {
  assert.equal(isValidObjectId(SAMPLE_ID), true);
  assert.equal(isValidObjectId("12345"), false);
  assert.equal(isValidObjectId("not-a-valid-mongo-id-xyz"), false);
});

test("POST /students creates a valid student with status 201", () => {
  const res = simulateStudentApiRequest(
    [],
    {
      method: "POST",
      path: "/students",
      bodyText: JSON.stringify({
        name: "  Aarav Sharma  ",
        age: 20,
        course: "B.Tech",
        branch: "CSE",
      }),
    },
    () => SAMPLE_ID
  );

  assert.equal(res.status, 201);
  assert.equal(res.nextRecords.length, 1);
  assert.deepEqual(res.body, {
    _id: SAMPLE_ID,
    name: "Aarav Sharma",
    age: 20,
    course: "B.Tech",
    branch: "CSE",
    __v: 0,
  });
});

test("POST /students rejects missing required fields with status 400", () => {
  const res = simulateStudentApiRequest([], {
    method: "POST",
    path: "/students",
    bodyText: JSON.stringify({ name: "Rohan" }),
  });

  assert.equal(res.status, 400);
  assert.equal(res.nextRecords.length, 0);
  assert.equal((res.body as { message: string }).message, "Invalid student data");
});

test("POST /students rejects invalid age range with status 400", () => {
  const res = simulateStudentApiRequest([], {
    method: "POST",
    path: "/students",
    bodyText: JSON.stringify({
      name: "Meera",
      age: 0,
      course: "B.Tech",
      branch: "ECE",
    }),
  });

  assert.equal(res.status, 400);
  assert.equal(res.nextRecords.length, 0);
});

test("GET /students returns all student records with status 200", () => {
  const seed: StudentRecord[] = [
    { _id: SAMPLE_ID, name: "Aarav Sharma", age: 20, course: "B.Tech", branch: "CSE", __v: 0 },
  ];
  const res = simulateStudentApiRequest(seed, { method: "GET", path: "/students" });

  assert.equal(res.status, 200);
  assert.deepEqual(res.body, seed);
});

test("PUT /students/:id applies $set partial update and returns updated doc", () => {
  const seed: StudentRecord[] = [
    { _id: SAMPLE_ID, name: "Aarav Sharma", age: 20, course: "B.Tech", branch: "CSE", __v: 0 },
  ];
  const res = simulateStudentApiRequest(seed, {
    method: "PUT",
    path: `/students/${SAMPLE_ID}`,
    bodyText: JSON.stringify({ age: 21, branch: "CSE-AI" }),
  });

  assert.equal(res.status, 200);
  assert.deepEqual(res.body, {
    _id: SAMPLE_ID,
    name: "Aarav Sharma",
    age: 21,
    course: "B.Tech",
    branch: "CSE-AI",
    __v: 0,
  });
});

test("PUT and DELETE return 400 on invalid ID and 404 on valid non-existing ID", () => {
  const seed: StudentRecord[] = [
    { _id: SAMPLE_ID, name: "Aarav Sharma", age: 20, course: "B.Tech", branch: "CSE", __v: 0 },
  ];

  const putInvalid = simulateStudentApiRequest(seed, {
    method: "PUT",
    path: "/students/12345",
    bodyText: JSON.stringify({ age: 22 }),
  });
  assert.equal(putInvalid.status, 400);

  const putMissing = simulateStudentApiRequest(seed, {
    method: "PUT",
    path: `/students/${MISSING_ID}`,
    bodyText: JSON.stringify({ age: 22 }),
  });
  assert.equal(putMissing.status, 404);

  const deleteInvalid = simulateStudentApiRequest(seed, {
    method: "DELETE",
    path: "/students/bad-id",
  });
  assert.equal(deleteInvalid.status, 400);

  const deleteMissing = simulateStudentApiRequest(seed, {
    method: "DELETE",
    path: `/students/${MISSING_ID}`,
  });
  assert.equal(deleteMissing.status, 404);
});

test("DELETE /students/:id removes existing student and returns status 200", () => {
  const seed: StudentRecord[] = [
    { _id: SAMPLE_ID, name: "Aarav Sharma", age: 20, course: "B.Tech", branch: "CSE", __v: 0 },
  ];
  const res = simulateStudentApiRequest(seed, {
    method: "DELETE",
    path: `/students/${SAMPLE_ID}`,
  });

  assert.equal(res.status, 200);
  assert.equal(res.nextRecords.length, 0);
  assert.equal(
    (res.body as { message: string }).message,
    "Student deleted successfully"
  );
});
