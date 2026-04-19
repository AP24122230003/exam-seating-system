const mongoose = require("mongoose");

const allocationSchema = new mongoose.Schema(
  {
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Student",
      required: true,
      index: true
    },
    hallId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Hall",
      required: true,
      index: true
    },
    examId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Exam",
      required: true,
      index: true
    },
    seatNumber: {
      type: Number,
      required: true,
      min: 1
    }
  },
  { timestamps: true }
);

// prevent duplicate seat in same hall for same exam
allocationSchema.index(
  { examId: 1, hallId: 1, seatNumber: 1 },
  { unique: true }
);

// prevent same student getting multiple seats in same exam
allocationSchema.index(
  { examId: 1, studentId: 1 },
  { unique: true }
);

module.exports = mongoose.model("Allocation", allocationSchema);