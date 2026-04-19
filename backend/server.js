const express = require("express");
const mongoose = require("mongoose");
require("dotenv").config();
const cors = require("cors");

const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const multer = require("multer");
const csv = require("csv-parser");
const fs = require("fs");
const PDFDocument = require("pdfkit");

// Middleware
const auth = require("./middleware/auth");

// Models
const User = require("./models/User");
const Student = require("./models/Student");
const Hall = require("./models/Hall");
const Allocation = require("./models/Allocation");
const Exam = require("./models/Exam");

const app = express();

app.use(cors());
app.use(express.json());

/* ---------------- DB CONNECT ---------------- */
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB Connected"))
  .catch(err => console.log(err));

/* ---------------- TEST ROUTE ---------------- */
app.get("/", (req, res) => {
  res.send("Server running");
});

/* ---------------- AUTH ---------------- */

app.post("/register", async (req, res) => {
  try {
    const hashed = await bcrypt.hash(req.body.password, 10);

    const user = new User({
      username: req.body.username,
      password: hashed,
      role: "admin"
    });

    await user.save();
    res.json({ message: "Admin created" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post("/login", async (req, res) => {
  try {
    const user = await User.findOne({ username: req.body.username });

    if (!user)
      return res.status(400).json({ message: "User not found" });

    const valid = await bcrypt.compare(req.body.password, user.password);

    if (!valid)
      return res.status(400).json({ message: "Wrong password" });

    const token = jwt.sign(
      { id: user._id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    res.json({ token });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/* ---------------- STUDENTS ---------------- */

app.post("/students", auth, async (req, res) => {
  const student = new Student(req.body);
  await student.save();
  res.json(student);
});

app.get("/students", auth, async (req, res) => {
  const students = await Student.find();
  res.json(students);
});

app.put("/students/:id", auth, async (req, res) => {
  const updated = await Student.findByIdAndUpdate(
    req.params.id,
    req.body,
    { new: true }
  );
  res.json(updated);
});

app.delete("/students/:id", auth, async (req, res) => {
  await Student.findByIdAndDelete(req.params.id);
  res.json({ message: "Student deleted" });
});

/* ---------------- HALLS ---------------- */

app.post("/halls", auth, async (req, res) => {
  const hall = new Hall(req.body);
  await hall.save();
  res.json(hall);
});

app.get("/halls", auth, async (req, res) => {
  const halls = await Hall.find();
  res.json(halls);
});

app.put("/halls/:id", auth, async (req, res) => {
  const updated = await Hall.findByIdAndUpdate(
    req.params.id,
    req.body,
    { new: true }
  );
  res.json(updated);
});

app.delete("/halls/:id", auth, async (req, res) => {
  await Hall.findByIdAndDelete(req.params.id);
  res.json({ message: "Hall deleted" });
});

/* ---------------- EXAMS ---------------- */

app.post("/exams", auth, async (req, res) => {
  const exam = new Exam(req.body);
  await exam.save();
  res.json(exam);
});

app.get("/exams", auth, async (req, res) => {
  const exams = await Exam.find();
  res.json(exams);
});

app.put("/exams/:id", auth, async (req, res) => {
  const updated = await Exam.findByIdAndUpdate(
    req.params.id,
    req.body,
    { new: true }
  );
  res.json(updated);
});

app.delete("/exams/:id", auth, async (req, res) => {
  await Exam.findByIdAndDelete(req.params.id);
  res.json({ message: "Exam deleted" });
});

/* ---------------- ALLOCATION ---------------- */

app.post("/allocate/:examId", auth, async (req, res) => {
  const { examId } = req.params;

  // Retrieve students and halls
  const students = await Student.find().sort({ rollNumber: 1 });
  const halls = await Hall.find();

  // Group students by department to interleave them
  const studentsByDept = {};
  students.forEach((student) => {
    const dept = student.department || "Unknown";
    if (!studentsByDept[dept]) {
      studentsByDept[dept] = [];
    }
    studentsByDept[dept].push(student);
  });

  // Interleave students: pick one from each department consecutively
  const interleavedStudents = [];
  const departments = Object.keys(studentsByDept);
  let hasMoreStudents = true;

  while (hasMoreStudents) {
    hasMoreStudents = false;
    for (let dept of departments) {
      if (studentsByDept[dept].length > 0) {
        interleavedStudents.push(studentsByDept[dept].shift());
        hasMoreStudents = true;
      }
    }
  }

  let allocations = [];
  let studentIndex = 0;

  // Allocate interleaved students to halls
  for (let hall of halls) {
    for (let i = 1; i <= hall.capacity; i++) {
      if (studentIndex >= interleavedStudents.length) break;

      allocations.push({
        studentId: interleavedStudents[studentIndex]._id,
        hallId: hall._id,
        seatNumber: i,
        examId
      });

      studentIndex++;
    }
  }

  // Clear previous allocations and save new ones
  await Allocation.deleteMany({ examId });
  if (allocations.length > 0) {
    await Allocation.insertMany(allocations);
  }

  res.send("Allocation Done with interleaved seating to prevent clustering!");
});

app.get("/allocations/:examId", auth, async (req, res) => {
  const { examId } = req.params;

  const data = await Allocation.find({ examId })
    .populate("studentId", "name rollNumber")
    .populate("hallId", "hallName")
    .populate("examId", "examName examDate");

  res.json(data);
});

/* ---------------- CSV UPLOAD ---------------- */

const upload = multer({ dest: "uploads/" });

app.post("/upload-students", auth, upload.single("file"), async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ message: "No file uploaded ❌" });
  }

  const results = [];

  fs.createReadStream(req.file.path)
    .pipe(csv())
    .on("data", (data) => {
      if (data.name && data.rollNumber && data.department) {
        results.push({
          name: data.name.trim(),
          rollNumber: data.rollNumber.trim(),
          department: data.department.trim()
        });
      }
    })
    .on("end", async () => {
      try {
        if (results.length === 0) {
          return res.status(400).json({ message: "Invalid CSV format or empty file ❌" });
        }

        await Student.insertMany(results, { ordered: false });
        res.json({ message: "CSV uploaded successfully ✅" });
      } catch (err) {
        // If it's a bulk write error due to duplicates, we can still report success for the rest
        if (err.code === 11000) {
          return res.status(200).json({ message: "CSV uploaded. Duplicates were skipped ✅" });
        }
        console.error("CSV Upload Error:", err);
        return res.status(500).json({ message: "Server error during upload ❌" });
      } finally {
        // Cleanup the file
        fs.unlink(req.file.path, (e) => {
          if (e) console.error("Failed to delete temp file:", e);
        });
      }
    })
    .on("error", (err) => {
      console.error("CSV Read Error:", err);
      res.status(500).json({ message: "Error parsing CSV ❌" });
      fs.unlink(req.file.path, () => { });
    });
});

/* ---------------- PDF ---------------- */

app.get("/download-report/:examId", auth, async (req, res) => {
  const { examId } = req.params;

  const exam = await Exam.findById(examId);

  const data = await Allocation.find({ examId })
    .populate("studentId")
    .populate("hallId");

  const doc = new PDFDocument();

  res.setHeader("Content-Type", "application/pdf");
  doc.pipe(res);

  doc.fontSize(18).text(`Exam: ${exam.examName}`, { align: "center" });
  doc.fontSize(14).text(`Date: ${exam.examDate}`, { align: "center" });
  doc.moveDown();

  let currentHall = "";

  data.forEach((item) => {
    if (currentHall !== item.hallId.hallName) {
      currentHall = item.hallId.hallName;
      doc.moveDown();
      doc.fontSize(14).text(`Hall: ${currentHall}`, { underline: true });
    }

    doc.fontSize(12).text(
      `${item.studentId.name} | ${item.studentId.rollNumber} | Seat ${item.seatNumber}`
    );
  });

  doc.end();
});

/* ---------------- START ---------------- */

app.listen(5000, () => {
  console.log("Server started on port 5000");
});