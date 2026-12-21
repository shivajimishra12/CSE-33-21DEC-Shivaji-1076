export type HttpMethod = "GET" | "POST" | "PUT" | "DELETE";

export interface StudentRecord {
  _id: string;
  name: string;
  age: number;
  course: string;
  branch: string;
  __v: number;
}

export interface ApiRequest {
  method: HttpMethod;
  path: string;
  bodyText?: string;
}

export interface ApiResponse {
  status: number;
  statusText: string;
  body: unknown;
  nextRecords: StudentRecord[];
}

const OBJECT_ID_REGEX = /^[0-9a-fA-F]{24}$/;

export function isValidObjectId(id: string): boolean {
  return OBJECT_ID_REGEX.test(id.trim());
}

export function generateObjectId(seed?: number): string {
  const timestamp = Math.floor((seed ?? Date.now()) / 1000)
    .toString(16)
    .padStart(8, "0");
  let randomHex = "";
  for (let i = 0; i < 16; i += 1) {
    randomHex += Math.floor(Math.random() * 16).toString(16);
  }
  return (timestamp + randomHex).slice(0, 24);
}

const STATUS_TEXT: Record<number, string> = {
  200: "OK",
  201: "Created",
  400: "Bad Request",
  404: "Not Found",
  500: "Internal Server Error",
};

function makeResponse(
  status: number,
  body: unknown,
  nextRecords: StudentRecord[]
): ApiResponse {
  return {
    status,
    statusText: STATUS_TEXT[status] ?? "Unknown",
    body,
    nextRecords,
  };
}

function validateStringField(
  value: unknown,
  field: string,
  required: boolean
): { value?: string; error?: string } {
  if (value === undefined || value === null) {
    return required ? { error: `${field} is required` } : {};
  }
  if (typeof value !== "string") {
    return { error: `Cast to String failed for value at path "${field}"` };
  }
  const trimmed = value.trim();
  if (trimmed.length === 0) {
    return { error: `${field} is required` };
  }
  return { value: trimmed };
}

function validateAgeField(
  value: unknown,
  required: boolean
): { value?: number; error?: string } {
  if (value === undefined || value === null || value === "") {
    return required ? { error: "Student age is required" } : {};
  }
  const numericValue =
    typeof value === "number"
      ? value
      : typeof value === "string" && value.trim() !== ""
      ? Number(value)
      : NaN;

  if (Number.isNaN(numericValue)) {
    return { error: 'Cast to Number failed for value at path "age"' };
  }
  if (numericValue < 1) {
    return { error: "Age must be at least 1" };
  }
  if (numericValue > 120) {
    return { error: "Age must be 120 or below" };
  }
  return { value: numericValue };
}

function parseJsonBody(
  bodyText: string | undefined
): { data?: Record<string, unknown>; error?: string } {
  if (!bodyText || bodyText.trim() === "") {
    return { data: {} };
  }
  try {
    const parsed: unknown = JSON.parse(bodyText);
    if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
      return { error: "Request body must be a valid JSON object" };
    }
    return { data: parsed as Record<string, unknown> };
  } catch (err) {
    return {
      error: err instanceof Error ? `Invalid JSON: ${err.message}` : "Invalid JSON body",
    };
  }
}

export function simulateStudentApiRequest(
  records: StudentRecord[],
  request: ApiRequest,
  idGenerator: () => string = generateObjectId
): ApiResponse {
  const cleanPath = request.path.trim().replace(/\/+$/, "") || "/";
  const method = request.method;

  // Match /students
  if (cleanPath === "/students") {
    if (method === "GET") {
      return makeResponse(200, [...records], records);
    }

    if (method === "POST") {
      const parsed = parseJsonBody(request.bodyText);
      if (parsed.error || !parsed.data) {
        return makeResponse(
          400,
          { message: "Invalid JSON request body", error: parsed.error },
          records
        );
      }

      const data = parsed.data;
      const errors: string[] = [];

      const nameRes = validateStringField(data.name, "Student name", true);
      if (nameRes.error) errors.push(`name: ${nameRes.error}`);

      const ageRes = validateAgeField(data.age, true);
      if (ageRes.error) errors.push(`age: ${ageRes.error}`);

      const courseRes = validateStringField(data.course, "Course", true);
      if (courseRes.error) errors.push(`course: ${courseRes.error}`);

      const branchRes = validateStringField(data.branch, "Branch", true);
      if (branchRes.error) errors.push(`branch: ${branchRes.error}`);

      if (errors.length > 0) {
        return makeResponse(
          400,
          {
            message: "Invalid student data",
            error: `Student validation failed: ${errors.join(", ")}`,
          },
          records
        );
      }

      const newStudent: StudentRecord = {
        _id: idGenerator(),
        name: nameRes.value!,
        age: ageRes.value!,
        course: courseRes.value!,
        branch: branchRes.value!,
        __v: 0,
      };

      const nextRecords = [...records, newStudent];
      return makeResponse(201, newStudent, nextRecords);
    }

    return makeResponse(
      400,
      { message: `Method ${method} is not supported on /students. Use GET or POST.` },
      records
    );
  }

  // Match /students/:id
  const idMatch = cleanPath.match(/^\/students\/([^/]+)$/);
  if (idMatch) {
    const id = decodeURIComponent(idMatch[1]);

    if (method === "PUT") {
      if (!isValidObjectId(id)) {
        return makeResponse(400, { message: "Invalid student ID format" }, records);
      }

      const parsed = parseJsonBody(request.bodyText);
      if (parsed.error || !parsed.data) {
        return makeResponse(
          400,
          { message: "Invalid JSON request body", error: parsed.error },
          records
        );
      }

      const updates = parsed.data;
      const errors: string[] = [];
      const sanitizedUpdate: Partial<Pick<StudentRecord, "name" | "age" | "course" | "branch">> = {};

      if ("name" in updates) {
        const nameRes = validateStringField(updates.name, "Student name", true);
        if (nameRes.error) errors.push(`name: ${nameRes.error}`);
        else sanitizedUpdate.name = nameRes.value;
      }

      if ("age" in updates) {
        const ageRes = validateAgeField(updates.age, true);
        if (ageRes.error) errors.push(`age: ${ageRes.error}`);
        else sanitizedUpdate.age = ageRes.value;
      }

      if ("course" in updates) {
        const courseRes = validateStringField(updates.course, "Course", true);
        if (courseRes.error) errors.push(`course: ${courseRes.error}`);
        else sanitizedUpdate.course = courseRes.value;
      }

      if ("branch" in updates) {
        const branchRes = validateStringField(updates.branch, "Branch", true);
        if (branchRes.error) errors.push(`branch: ${branchRes.error}`);
        else sanitizedUpdate.branch = branchRes.value;
      }

      if (errors.length > 0) {
        return makeResponse(
          400,
          {
            message: "Invalid update data or student ID",
            error: `Validation failed: ${errors.join(", ")}`,
          },
          records
        );
      }

      const targetIndex = records.findIndex((student) => student._id === id);
      if (targetIndex === -1) {
        return makeResponse(404, { message: "Student not found" }, records);
      }

      const updatedStudent: StudentRecord = {
        ...records[targetIndex],
        ...sanitizedUpdate,
      };
      const nextRecords = records.map((student, idx) =>
        idx === targetIndex ? updatedStudent : student
      );

      return makeResponse(200, updatedStudent, nextRecords);
    }

    if (method === "DELETE") {
      if (!isValidObjectId(id)) {
        return makeResponse(400, { message: "Invalid student ID format" }, records);
      }

      const target = records.find((student) => student._id === id);
      if (!target) {
        return makeResponse(404, { message: "Student not found" }, records);
      }

      const nextRecords = records.filter((student) => student._id !== id);
      return makeResponse(
        200,
        {
          message: "Student deleted successfully",
          deletedStudent: target,
        },
        nextRecords
      );
    }

    return makeResponse(
      400,
      { message: `Method ${method} is not supported on /students/:id. Use PUT or DELETE.` },
      records
    );
  }

  return makeResponse(
    404,
    { message: `Route ${method} ${cleanPath} not found. Valid endpoints: /students and /students/:id` },
    records
  );
}

export const INITIAL_DEMO_STUDENTS: StudentRecord[] = [
  {
    _id: "6765f1a2b3c4d5e6f7081901",
    name: "Ananya Patel",
    age: 20,
    course: "B.Tech",
    branch: "CSE",
    __v: 0,
  },
  {
    _id: "6765f1a2b3c4d5e6f7081902",
    name: "Priya Verma",
    age: 19,
    course: "B.Tech",
    branch: "IT",
    __v: 0,
  },
];
