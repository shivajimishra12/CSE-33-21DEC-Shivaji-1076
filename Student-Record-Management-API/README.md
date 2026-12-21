# Student Record Management API

A beginner-friendly REST API built with **Node.js**, **Express.js**, **MongoDB**, and **Mongoose** (ES Modules) to perform full **CRUD** operations on student records. Created for the B.Tech Full Stack Development practical assessment.

## Technology Stack

- **Node.js** – JavaScript runtime environment
- **Express.js** – Web framework for building REST endpoints
- **MongoDB** – Local NoSQL document database
- **Mongoose** – ODM library for schema validation and MongoDB queries
- **JavaScript (ES Modules)** – Modern `import`/`export` syntax

## Features

- Create new student records (`POST /students`) with Mongoose validation
- Retrieve all student records (`GET /students`)
- Update existing student details (`PUT /students/:id`) using `$set` and validators
- Delete student records (`DELETE /students/:id`)
- Proper HTTP status codes (`200`, `201`, `400`, `404`, `500`)
- Clean `async/await` and `try-catch` error handling
- Validates MongoDB `ObjectId` format before update and delete operations

## Folder Structure

```text
Student-Record-Management-API/
├── server.js
├── package.json
├── package-lock.json
├── README.md
└── .gitignore
```

## Database Configuration

| Property | Value |
| --- | --- |
| Database name | `studentDB` |
| Mongoose model | `Student` |
| Collection name | `students` |
| MongoDB URI | `mongodb://127.0.0.1:27017/studentDB` |
| Server port | `3000` |

## Student Schema

| Field | Data Type | Validation |
| --- | --- | --- |
| `name` | String | Required, trimmed |
| `age` | Number | Required, min 1, max 120 |
| `course` | String | Required, trimmed |
| `branch` | String | Required, trimmed |

## Installation & Setup

1. Ensure **Node.js** and **MongoDB Community Server** are installed and MongoDB is running locally.
2. Clone the repository and open the folder:
   ```bash
   git clone https://github.com/<your-username>/Student-Record-Management-API.git
   cd Student-Record-Management-API
   ```
3. Install dependencies:
   ```bash
   npm install
   ```
4. Start the server:
   ```bash
   node server.js
   ```

Expected terminal output:

```text
MongoDB Connected Successfully
Server running on http://localhost:3000
```

## API Endpoints

| Operation | Method | Endpoint | Success Status |
| --- | --- | --- | --- |
| Add student | `POST` | `/students` | `201 Created` |
| Get all students | `GET` | `/students` | `200 OK` |
| Update student | `PUT` | `/students/:id` | `200 OK` |
| Delete student | `DELETE` | `/students/:id` | `200 OK` |

## Sample Request & Response

### POST `/students`

Request body:

```json
{
  "name": "Aarav Sharma",
  "age": 20,
  "course": "B.Tech",
  "branch": "CSE"
}
```

Expected response (`201 Created`):

```json
{
  "_id": "6765f1a2b3c4d5e6f7081920",
  "name": "Aarav Sharma",
  "age": 20,
  "course": "B.Tech",
  "branch": "CSE",
  "__v": 0
}
```

### PUT `/students/:id`

Request body:

```json
{
  "age": 21,
  "branch": "CSE-AI"
}
```

Expected response (`200 OK`):

```json
{
  "_id": "6765f1a2b3c4d5e6f7081920",
  "name": "Aarav Sharma",
  "age": 21,
  "course": "B.Tech",
  "branch": "CSE-AI",
  "__v": 0
}
```

### DELETE `/students/:id`

Expected response (`200 OK`):

```json
{
  "message": "Student deleted successfully",
  "deletedStudent": {
    "_id": "6765f1a2b3c4d5e6f7081920",
    "name": "Aarav Sharma",
    "age": 21,
    "course": "B.Tech",
    "branch": "CSE-AI",
    "__v": 0
  }
}
```

## Testing Instructions

1. Start MongoDB locally and run `node server.js`.
2. Open **Postman** or **Thunder Client** in VS Code.
3. Send a `POST` request to `http://localhost:3000/students` with JSON header `Content-Type: application/json` to insert at least 3 students.
4. Send a `GET` request to `http://localhost:3000/students` and copy one generated `_id`.
5. Test `PUT http://localhost:3000/students/<id>` with `{ "age": 21, "branch": "CSE-AI" }`.
6. Test `DELETE http://localhost:3000/students/<id>` to delete a record.
7. Verify invalid IDs return `400`, non-existing valid ObjectIds return `404`, and missing required fields on `POST` return `400`.
8. Open **MongoDB Compass**, connect to `mongodb://127.0.0.1:27017`, and confirm records inside `studentDB` → `students`.

## Conclusion

This project demonstrates how to connect an Express.js REST API to a local MongoDB database using Mongoose, validate data with schemas, perform all four CRUD operations, handle errors with proper HTTP status codes, and prepare a clean repository for GitHub submission.
