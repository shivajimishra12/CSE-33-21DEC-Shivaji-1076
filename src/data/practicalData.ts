import type { HttpMethod } from "../lib/studentApiSimulator";

export interface ProjectFileEntry {
  id: "server" | "package" | "readme" | "gitignore";
  filename: string;
  language: string;
  description: string;
  content: string;
}

export const PROJECT_FILES: ProjectFileEntry[] = [
  {
    id: "server",
    filename: "server.js",
    language: "javascript",
    description: "Complete Express server, MongoDB connection, Student schema/model, and all 4 CRUD routes.",
    content: `// Import required packages using ES Modules
import express from "express";
import mongoose from "mongoose";

// Initialize Express application
const app = express();

// Define server port and local MongoDB connection URI
const PORT = 3000;
const MONGO_URI = "mongodb://127.0.0.1:27017/studentDB";

// Middleware to parse incoming JSON request bodies into req.body
app.use(express.json());

// Define the Mongoose schema for a Student record
const studentSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Student name is required"],
      trim: true,
    },
    age: {
      type: Number,
      required: [true, "Student age is required"],
      min: [1, "Age must be at least 1"],
      max: [120, "Age must be 120 or below"],
    },
    course: {
      type: String,
      required: [true, "Course is required"],
      trim: true,
    },
    branch: {
      type: String,
      required: [true, "Branch is required"],
      trim: true,
    },
  },
  {
    // Explicitly use the exact collection name "students"
    collection: "students",
  }
);

// Create the Mongoose model named "Student"
const Student = mongoose.model("Student", studentSchema);

// Helper function to validate MongoDB ObjectId format
function isValidObjectId(id) {
  return mongoose.Types.ObjectId.isValid(id);
}

// A. CREATE – Add a new student (POST /students)
app.post("/students", async (req, res) => {
  try {
    // Extract submitted fields from request body
    const { name, age, course, branch } = req.body;

    // Create a new Student document instance
    const newStudent = new Student({
      name,
      age,
      course,
      branch,
    });

    // Save the student document to MongoDB
    const savedStudent = await newStudent.save();

    // Return the created document with HTTP 201 (Created)
    return res.status(201).json(savedStudent);
  } catch (error) {
    // Handle Mongoose validation errors with HTTP 400 (Bad Request)
    if (error.name === "ValidationError") {
      return res.status(400).json({
        message: "Invalid student data",
        error: error.message,
      });
    }

    // Handle unexpected server errors with HTTP 500
    return res.status(500).json({
      message: "Internal server error while creating student",
      error: error.message,
    });
  }
});

// B. READ – Get all students (GET /students)
app.get("/students", async (req, res) => {
  try {
    // Retrieve all student documents from the collection
    const students = await Student.find();

    // Return all student records as JSON with HTTP 200 (OK)
    return res.status(200).json(students);
  } catch (error) {
    // Handle unexpected server errors with HTTP 500
    return res.status(500).json({
      message: "Internal server error while fetching students",
      error: error.message,
    });
  }
});

// C. UPDATE – Update an existing student by ID (PUT /students/:id)
app.put("/students/:id", async (req, res) => {
  try {
    // Access MongoDB document ID from URL parameter
    const { id } = req.params;

    // Reject malformed MongoDB IDs with HTTP 400
    if (!isValidObjectId(id)) {
      return res.status(400).json({
        message: "Invalid student ID format",
      });
    }

    // Update only the provided fields using $set and run schema validators
    const updatedStudent = await Student.findByIdAndUpdate(
      id,
      { $set: req.body },
      { new: true, runValidators: true }
    );

    // Return HTTP 404 if no matching student document exists
    if (!updatedStudent) {
      return res.status(404).json({
        message: "Student not found",
      });
    }

    // Return the updated document with HTTP 200 (OK)
    return res.status(200).json(updatedStudent);
  } catch (error) {
    // Handle invalid ID cast or validation errors with HTTP 400
    if (error.name === "ValidationError" || error.name === "CastError") {
      return res.status(400).json({
        message: "Invalid update data or student ID",
        error: error.message,
      });
    }

    // Handle unexpected server errors with HTTP 500
    return res.status(500).json({
      message: "Internal server error while updating student",
      error: error.message,
    });
  }
});

// D. DELETE – Delete an existing student by ID (DELETE /students/:id)
app.delete("/students/:id", async (req, res) => {
  try {
    // Access MongoDB document ID from URL parameter
    const { id } = req.params;

    // Reject malformed MongoDB IDs with HTTP 400
    if (!isValidObjectId(id)) {
      return res.status(400).json({
        message: "Invalid student ID format",
      });
    }

    // Delete the matching student document from MongoDB
    const deletedStudent = await Student.findByIdAndDelete(id);

    // Return HTTP 404 if no matching student document exists
    if (!deletedStudent) {
      return res.status(404).json({
        message: "Student not found",
      });
    }

    // Return a success JSON message with HTTP 200 (OK)
    return res.status(200).json({
      message: "Student deleted successfully",
      deletedStudent,
    });
  } catch (error) {
    // Handle cast error for malformed ID with HTTP 400
    if (error.name === "CastError") {
      return res.status(400).json({
        message: "Invalid student ID format",
        error: error.message,
      });
    }

    // Handle unexpected server errors with HTTP 500
    return res.status(500).json({
      message: "Internal server error while deleting student",
      error: error.message,
    });
  }
});

// Connect to MongoDB first, then start the Express server
async function startServer() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log("MongoDB Connected Successfully");

    app.listen(PORT, () => {
      console.log(\`Server running on http://localhost:\${PORT}\`);
    });
  } catch (error) {
    console.error("MongoDB Connection Failed:", error.message);
    process.exit(1);
  }
}

startServer();`,
  },
  {
    id: "package",
    filename: "package.json",
    language: "json",
    description: 'Configures ES Modules ("type": "module"), start script, Express, and Mongoose dependencies.',
    content: `{
  "name": "student-record-management-api",
  "version": "1.0.0",
  "description": "Student Record Management REST API using Node.js, Express, MongoDB, and Mongoose",
  "main": "server.js",
  "type": "module",
  "scripts": {
    "start": "node server.js"
  },
  "dependencies": {
    "express": "^4.21.2",
    "mongoose": "^8.10.0"
  }
}`,
  },
  {
    id: "readme",
    filename: "README.md",
    language: "markdown",
    description: "Submission-ready GitHub documentation with setup, endpoints, samples, and testing steps.",
    content: `# Student Record Management API

A beginner-friendly REST API built with **Node.js**, **Express.js**, **MongoDB**, and **Mongoose** (ES Modules) to perform full **CRUD** operations on student records. Created for the B.Tech Full Stack Development practical assessment.

## Technology Stack

- **Node.js** – JavaScript runtime environment
- **Express.js** – Web framework for building REST endpoints
- **MongoDB** – Local NoSQL document database
- **Mongoose** – ODM library for schema validation and MongoDB queries
- **JavaScript (ES Modules)** – Modern \`import\`/\`export\` syntax

## Features

- Create new student records (\`POST /students\`) with Mongoose validation
- Retrieve all student records (\`GET /students\`)
- Update existing student details (\`PUT /students/:id\`) using \`$set\` and validators
- Delete student records (\`DELETE /students/:id\`)
- Proper HTTP status codes (\`200\`, \`201\`, \`400\`, \`404\`, \`500\`)
- Clean \`async/await\` and \`try-catch\` error handling
- Validates MongoDB \`ObjectId\` format before update and delete operations

## Folder Structure

\`\`\`text
Student-Record-Management-API/
├── server.js
├── package.json
├── package-lock.json
├── README.md
└── .gitignore
\`\`\`

## Database Configuration

| Property | Value |
| --- | --- |
| Database name | \`studentDB\` |
| Mongoose model | \`Student\` |
| Collection name | \`students\` |
| MongoDB URI | \`mongodb://127.0.0.1:27017/studentDB\` |
| Server port | \`3000\` |

## Installation & Setup

1. Ensure Node.js and MongoDB Community Server are installed and MongoDB is running.
2. Run \`npm install\` inside the project folder.
3. Run \`node server.js\` to start the server.

## API Endpoints

| Operation | Method | Endpoint | Success Status |
| --- | --- | --- | --- |
| Add student | \`POST\` | \`/students\` | \`201 Created\` |
| Get all students | \`GET\` | \`/students\` | \`200 OK\` |
| Update student | \`PUT\` | \`/students/:id\` | \`200 OK\` |
| Delete student | \`DELETE\` | \`/students/:id\` | \`200 OK\` |`,
  },
  {
    id: "gitignore",
    filename: ".gitignore",
    language: "text",
    description: "Prevents uploading node_modules and local .env secrets to GitHub.",
    content: `node_modules/
.env
.DS_Store
npm-debug.log*`,
  },
];

export interface LineExplanation {
  lines: string;
  code: string;
  explanation: string;
}

export const SERVER_EXPLANATION: LineExplanation[] = [
  {
    lines: "2–3",
    code: 'import express from "express";\nimport mongoose from "mongoose";',
    explanation: 'ES Modules syntax se Express aur Mongoose import kiya. Iske liye package.json mein "type": "module" zaroori hai.',
  },
  {
    lines: "6",
    code: "const app = express();",
    explanation: "Express app instance banaya jisme saare middlewares aur routes register honge.",
  },
  {
    lines: "9–10",
    code: 'const PORT = 3000;\nconst MONGO_URI = "mongodb://127.0.0.1:27017/studentDB";',
    explanation: "Server port 3000 aur local MongoDB URI set kiya. 127.0.0.1 use karna Windows 11 par localhost IPv6 issue avoid karta hai.",
  },
  {
    lines: "13",
    code: "app.use(express.json());",
    explanation: "Built-in middleware jo incoming JSON body ko parse karke req.body mein JS object bana deta hai. Routes se pehle likhna mandatory hai.",
  },
  {
    lines: "16–43",
    code: "const studentSchema = new mongoose.Schema({ ... }, { collection: 'students' });",
    explanation: "Blueprint define karta hai: name, age, course, branch sab required hain. min/max age check karta hai aur collection exact 'students' rakhta hai.",
  },
  {
    lines: "46",
    code: 'const Student = mongoose.model("Student", studentSchema);',
    explanation: "Schema se 'Student' model banaya jisse CRUD queries (save, find, findByIdAndUpdate, findByIdAndDelete) chalayi jaati hain.",
  },
  {
    lines: "49–51",
    code: "function isValidObjectId(id) { return mongoose.Types.ObjectId.isValid(id); }",
    explanation: "Check karta hai ki :id ek valid 24-character hex MongoDB ObjectId hai ya nahi — galat ID par turant 400 bhejta hai.",
  },
  {
    lines: "54–86",
    code: 'app.post("/students", async (req, res) => { ... });',
    explanation: "CREATE route: req.body se data nikal kar new Student().save() se MongoDB mein save karta hai aur 201 Created return karta hai. ValidationError par 400.",
  },
  {
    lines: "89–103",
    code: 'app.get("/students", async (req, res) => { ... });',
    explanation: "READ route: Student.find() se saare student records JSON array mein HTTP 200 ke saath bhejta hai.",
  },
  {
    lines: "106–146",
    code: 'app.put("/students/:id", async (req, res) => { ... });',
    explanation: "UPDATE route: req.params.id check karta hai, $set se sirf bheje gaye fields update karta hai, new: true updated doc lautata hai, runValidators: true schema rules check karta hai.",
  },
  {
    lines: "149–185",
    code: 'app.delete("/students/:id", async (req, res) => { ... });',
    explanation: "DELETE route: findByIdAndDelete(id) se matching document hata kar 200 message return karta hai; ID na mile to 404 aur invalid format par 400.",
  },
  {
    lines: "188–202",
    code: "async function startServer() { await mongoose.connect(MONGO_URI); app.listen(PORT, ...); }",
    explanation: "Pehle MongoDB connect hota hai, uske baad hi app.listen() se server start hota hai so API bina database ke requests na le.",
  },
];

export interface ApiTestPreset {
  id: string;
  label: string;
  description: string;
  method: HttpMethod;
  path: string;
  bodyText: string;
  expectedStatus: number;
  usesFirstRecordId?: boolean;
}

export const API_TEST_PRESETS: ApiTestPreset[] = [
  {
    id: "post-1",
    label: "Test 1A · POST Aarav",
    description: "Add first student record (valid JSON)",
    method: "POST",
    path: "/students",
    bodyText: JSON.stringify(
      { name: "Aarav Sharma", age: 20, course: "B.Tech", branch: "CSE" },
      null,
      2
    ),
    expectedStatus: 201,
  },
  {
    id: "post-2",
    label: "Test 1B · POST Diya",
    description: "Add second student record (valid JSON)",
    method: "POST",
    path: "/students",
    bodyText: JSON.stringify(
      { name: "Diya Nair", age: 19, course: "B.Tech", branch: "ECE" },
      null,
      2
    ),
    expectedStatus: 201,
  },
  {
    id: "post-3",
    label: "Test 1C · POST Kabir",
    description: "Add third student record (valid JSON)",
    method: "POST",
    path: "/students",
    bodyText: JSON.stringify(
      { name: "Kabir Verma", age: 21, course: "B.Tech", branch: "IT" },
      null,
      2
    ),
    expectedStatus: 201,
  },
  {
    id: "get-all",
    label: "Test 2 · GET All",
    description: "Retrieve all inserted student records",
    method: "GET",
    path: "/students",
    bodyText: "",
    expectedStatus: 200,
  },
  {
    id: "put-update",
    label: "Test 3 · PUT Update",
    description: "Update age & branch using an existing _id",
    method: "PUT",
    path: "/students/<id>",
    bodyText: JSON.stringify({ age: 21, branch: "CSE-AI" }, null, 2),
    expectedStatus: 200,
    usesFirstRecordId: true,
  },
  {
    id: "delete-one",
    label: "Test 4 · DELETE Record",
    description: "Delete an existing student using its _id",
    method: "DELETE",
    path: "/students/<id>",
    bodyText: "",
    expectedStatus: 200,
    usesFirstRecordId: true,
  },
  {
    id: "invalid-id",
    label: "Test 5 · Invalid ID",
    description: "Test PUT with malformed MongoDB ID",
    method: "PUT",
    path: "/students/12345-invalid",
    bodyText: JSON.stringify({ age: 22 }, null, 2),
    expectedStatus: 400,
  },
  {
    id: "missing-id",
    label: "Test 6 · Not Found ID",
    description: "Valid 24-hex ObjectId that does not exist",
    method: "DELETE",
    path: "/students/6765f1a2b3c4d5e6f7089999",
    bodyText: "",
    expectedStatus: 404,
  },
  {
    id: "invalid-input",
    label: "Test 7 · Missing Fields",
    description: "POST with missing age, course, and branch",
    method: "POST",
    path: "/students",
    bodyText: JSON.stringify({ name: "Rohan" }, null, 2),
    expectedStatus: 400,
  },
];

export interface VivaQuestion {
  id: number;
  category: "Node & Express" | "MongoDB & Mongoose" | "REST & HTTP" | "Async & ES Modules";
  question: string;
  answer: string;
}

export const VIVA_QUESTIONS: VivaQuestion[] = [
  {
    id: 1,
    category: "Node & Express",
    question: "What is Node.js?",
    answer: "Node.js is an open-source JavaScript runtime built on Chrome's V8 engine that lets us run JavaScript on the server side outside the browser.",
  },
  {
    id: 2,
    category: "Node & Express",
    question: "What is Express.js and why do we use it?",
    answer: "Express.js is a minimal web framework for Node.js that simplifies routing, middleware handling, and building REST APIs with much less boilerplate code.",
  },
  {
    id: 3,
    category: "Node & Express",
    question: "What is middleware in Express?",
    answer: "Middleware is a function that runs between receiving a request and sending a response. It can modify req/res or end the cycle, like express.json() which parses JSON bodies.",
  },
  {
    id: 4,
    category: "Node & Express",
    question: "Why must app.use(express.json()) be placed before routes?",
    answer: "Because Express runs middlewares in order. If routes are defined before express.json(), req.body will be undefined inside POST and PUT handlers.",
  },
  {
    id: 5,
    category: "Node & Express",
    question: "What is the difference between req.body and req.params?",
    answer: "req.body holds JSON data sent inside the HTTP request body (used in POST/PUT). req.params holds dynamic URL segments like :id in /students/:id.",
  },
  {
    id: 6,
    category: "Node & Express",
    question: "Why should we connect to MongoDB before calling app.listen()?",
    answer: "So the server only starts accepting client requests after the database is ready. Otherwise early requests could fail because MongoDB is not connected yet.",
  },
  {
    id: 7,
    category: "Node & Express",
    question: "Why do we use 127.0.0.1 instead of localhost in Windows 11?",
    answer: "On newer Node.js versions in Windows 11, localhost can resolve to IPv6 (::1), which may cause ECONNREFUSED if MongoDB only listens on IPv4 (127.0.0.1).",
  },
  {
    id: 8,
    category: "MongoDB & Mongoose",
    question: "What is MongoDB?",
    answer: "MongoDB is a NoSQL document-oriented database that stores data as flexible JSON-like documents (BSON) inside collections instead of rigid SQL tables.",
  },
  {
    id: 9,
    category: "MongoDB & Mongoose",
    question: "What is Mongoose?",
    answer: "Mongoose is an ODM (Object Data Modeling) library for MongoDB and Node.js. It adds schemas, validation, type casting, and clean query methods.",
  },
  {
    id: 10,
    category: "MongoDB & Mongoose",
    question: "What is a Mongoose Schema vs a Mongoose Model?",
    answer: "A Schema defines the structure, data types, and validation rules of a document. A Model is compiled from the schema and provides methods to create, read, update, and delete documents.",
  },
  {
    id: 11,
    category: "MongoDB & Mongoose",
    question: "What is an ObjectId in MongoDB?",
    answer: "ObjectId is MongoDB's default 12-byte unique primary key (_id), displayed as a 24-character hexadecimal string.",
  },
  {
    id: 12,
    category: "MongoDB & Mongoose",
    question: "How does Student.find() work?",
    answer: "Student.find() with no filter returns a Promise that resolves to an array of all documents in the students collection.",
  },
  {
    id: 13,
    category: "MongoDB & Mongoose",
    question: "What does findByIdAndUpdate() do?",
    answer: "It searches for a document by its _id, applies the update object, and updates it in MongoDB in a single atomic operation.",
  },
  {
    id: 14,
    category: "MongoDB & Mongoose",
    question: "Why do we use $set inside findByIdAndUpdate()?",
    answer: "$set tells MongoDB to update only the specified fields without overwriting or deleting the other existing fields in that document.",
  },
  {
    id: 15,
    category: "MongoDB & Mongoose",
    question: "What do { new: true, runValidators: true } mean?",
    answer: "new: true returns the updated document instead of the old one. runValidators: true forces Mongoose to enforce schema validation rules during updates.",
  },
  {
    id: 16,
    category: "MongoDB & Mongoose",
    question: "What does findByIdAndDelete() return if the ID does not exist?",
    answer: "It returns null, which lets us check if (!deletedStudent) and respond with HTTP 404 Not Found.",
  },
  {
    id: 17,
    category: "MongoDB & Mongoose",
    question: "How do we force a specific collection name in Mongoose?",
    answer: "By passing { collection: 'students' } as the second options argument to new mongoose.Schema().",
  },
  {
    id: 18,
    category: "REST & HTTP",
    question: "What is a REST API?",
    answer: "REST (Representational State Transfer) is an architectural style where resources like /students are accessed using standard HTTP methods (GET, POST, PUT, DELETE) and JSON.",
  },
  {
    id: 19,
    category: "REST & HTTP",
    question: "What are CRUD operations and their HTTP methods?",
    answer: "Create -> POST, Read -> GET, Update -> PUT (or PATCH), Delete -> DELETE.",
  },
  {
    id: 20,
    category: "REST & HTTP",
    question: "What is the difference between HTTP 200 and HTTP 201?",
    answer: "200 OK means a request succeeded (used for GET, PUT, DELETE). 201 Created means a new resource was successfully created (used for POST).",
  },
  {
    id: 21,
    category: "REST & HTTP",
    question: "What is the difference between HTTP 400 and HTTP 404?",
    answer: "400 Bad Request means invalid client input or malformed ID format. 404 Not Found means the request was valid, but the requested student record does not exist.",
  },
  {
    id: 22,
    category: "REST & HTTP",
    question: "When do we send HTTP 500?",
    answer: "500 Internal Server Error is returned when an unexpected server or database exception occurs inside our catch block.",
  },
  {
    id: 23,
    category: "REST & HTTP",
    question: "Why do we need Postman or Thunder Client?",
    answer: "A browser address bar only sends simple GET requests. Postman and Thunder Client let us send POST, PUT, DELETE requests with custom JSON bodies and inspect status codes.",
  },
  {
    id: 24,
    category: "Async & ES Modules",
    question: "What is async/await?",
    answer: "async marks a function that returns a Promise. await pauses execution inside that function until a Promise (like a MongoDB query) resolves or rejects, making async code read synchronously.",
  },
  {
    id: 25,
    category: "Async & ES Modules",
    question: "Why do we use try-catch with async/await?",
    answer: "If an awaited database call throws a validation, cast, or connection error, try-catch prevents the Node.js server from crashing and sends a clean JSON error response.",
  },
  {
    id: 26,
    category: "Async & ES Modules",
    question: "What are ES Modules and how do we enable them in Node.js?",
    answer: 'ES Modules use standard import/export syntax instead of require()/module.exports. We enable them by adding "type": "module" in package.json.',
  },
  {
    id: 27,
    category: "Async & ES Modules",
    question: "What is the difference between ValidationError and CastError?",
    answer: "ValidationError occurs when a schema rule fails (like missing required field or age < 1). CastError occurs when a value cannot be converted to the expected type (like an invalid ObjectId string).",
  },
  {
    id: 28,
    category: "Async & ES Modules",
    question: "Why should node_modules not be pushed to GitHub?",
    answer: "node_modules is huge and can be recreated anytime from package.json and package-lock.json by running npm install.",
  },
];

export interface RubricItem {
  id: string;
  title: string;
  marks: number;
  details: string;
}

export const RUBRIC_ITEMS: RubricItem[] = [
  {
    id: "setup",
    title: "Project setup, Express and MongoDB connection",
    marks: 3,
    details: 'package.json has "type": "module", express & mongoose installed, connects to mongodb://127.0.0.1:27017/studentDB before app.listen(3000).',
  },
  {
    id: "schema",
    title: "Mongoose schema and model",
    marks: 3,
    details: "Student model on collection 'students' with required name, age (Number), course, branch and validation.",
  },
  {
    id: "create",
    title: "CREATE – POST /students endpoint",
    marks: 4,
    details: "Reads req.body, saves student in MongoDB, returns 201 with created document, 400 on missing/invalid input.",
  },
  {
    id: "read",
    title: "READ – GET /students endpoint",
    marks: 3,
    details: "Uses Student.find() and returns all records in JSON array format with HTTP 200.",
  },
  {
    id: "update",
    title: "UPDATE – PUT /students/:id endpoint",
    marks: 3,
    details: "Uses req.params.id, findByIdAndUpdate with $set and { new: true, runValidators: true }. Returns 200, 404, or 400.",
  },
  {
    id: "delete",
    title: "DELETE – DELETE /students/:id endpoint",
    marks: 2,
    details: "Uses findByIdAndDelete, returns success JSON with 200, 404 if missing, 400 if invalid ID.",
  },
  {
    id: "testing-git",
    title: "Error handling, testing and GitHub submission",
    marks: 2,
    details: "async/await + try-catch, tested 7 cases in Postman/Thunder Client, verified in Compass, pushed with README.md & .gitignore.",
  },
];

export const SUBMISSION_CHECKLIST = [
  "MongoDB local service is running (mongod active on 127.0.0.1:27017)",
  "node server.js prints both success lines in terminal",
  "Inserted at least 3 different students using POST /students",
  "Verified documents inside MongoDB Compass (studentDB → students)",
  "Tested GET, PUT, DELETE, invalid ID (400), missing ID (404), and missing fields (400)",
  ".gitignore excludes node_modules/ and .env",
  "GitHub repo contains server.js, package.json, package-lock.json, README.md, and .gitignore",
  "Ready to explain middleware, $set, ObjectId, and status codes in viva",
];

export const TERMINAL_STEPS = [
  {
    title: "1. Create project folder and open in VS Code",
    command: `mkdir Student-Record-Management-API
cd Student-Record-Management-API
code .`,
  },
  {
    title: "2. Initialize npm and install Express + Mongoose",
    command: `npm init -y
npm install express mongoose`,
  },
  {
    title: '3. Enable ES Modules in package.json, then create server.js',
    command: `npm pkg set type="module"
node server.js`,
  },
  {
    title: "4. Git commands to push project to GitHub",
    command: `git init
git add .
git commit -m "Complete Student Record Management API"
git branch -M main
git remote add origin https://github.com/<your-username>/Student-Record-Management-API.git
git push -u origin main`,
  },
];

export const COMMON_ERRORS = [
  {
    error: "MongooseServerSelectionError: connect ECONNREFUSED 127.0.0.1:27017",
    cause: "Local MongoDB service is stopped or not installed.",
    fix: "On Windows 11 press Win + R → services.msc → find 'MongoDB Server (MongoDB)' → click Start. Always use 127.0.0.1 instead of localhost.",
  },
  {
    error: "SyntaxError: Cannot use import statement outside a module",
    cause: 'Missing "type": "module" in package.json.',
    fix: 'Add "type": "module" at the top level of package.json and save the file before running node server.js.',
  },
  {
    error: "TypeError: Cannot destructure property 'name' of 'req.body' as it is undefined",
    cause: "express.json() middleware is missing or placed after routes, OR Content-Type header is not JSON in Postman.",
    fix: "Ensure app.use(express.json()) is above all routes, and in Postman choose Body → raw → JSON.",
  },
  {
    error: "Error: listen EADDRINUSE: address already in use :::3000",
    cause: "Another terminal is already running node server.js on port 3000.",
    fix: "Press Ctrl + C in the old terminal to stop it, or restart VS Code terminal and run node server.js again.",
  },
  {
    error: "400 Invalid student ID format on PUT / DELETE",
    cause: "The :id in URL is not a valid 24-character MongoDB ObjectId (e.g., /students/1).",
    fix: "Send GET /students first, copy a real _id string like 6765f1a2b3c4d5e6f7081920, and paste it after /students/.",
  },
];
