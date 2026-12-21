// Import required packages using ES Modules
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
      console.log(`Server running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("MongoDB Connection Failed:", error.message);
    process.exit(1);
  }
}

startServer();
