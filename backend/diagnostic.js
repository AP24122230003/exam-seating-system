const mongoose = require("mongoose");
require("dotenv").config();
const fs = require("fs");
const csv = require("csv-parser");
const Student = require("./models/Student");

async function run() {
  await mongoose.connect(process.env.MONGO_URI);
  console.log("DB Connected");
  
  const count = await Student.countDocuments();
  console.log("Current Students Count:", count);

  const results = [];
  fs.createReadStream("../sample_students.csv")
    .pipe(csv())
    .on("data", (data) => {
      // console.log("Row:", data);
      if (data.name && data.rollNumber && data.department) {
        results.push({
          name: data.name,
          rollNumber: data.rollNumber,
          department: data.department
        });
      }
    })
    .on("end", async () => {
      console.log(`Parsed ${results.length} valid rows from CSV.`);
      if (results.length > 0) {
        try {
          await Student.insertMany(results);
          console.log("insertMany SUCCESS");
        } catch (e) {
          console.error("insertMany FAILED:", e.message);
        }
      }
      mongoose.connection.close();
    });
}
run();
