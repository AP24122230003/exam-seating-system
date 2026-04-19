# Automated Exam Hall Seating Allocation System

A comprehensive MERN stack application designed to automate and optimize the process of allocating students to exam halls based on their subjects and departments.

## 🚀 Features

- **User Authentication**: Secure login for administrators.
- **Student Management**: Bulk upload students via CSV or manual entry.
- **Hall Management**: Configure exam halls with capacity and layout.
- **Smart Allocation**: Algorithm to interleave students from different departments to prevent clustering.
- **Allocation Reports**: View and download seating arrangements as PDF.
- **Diagnostic Tools**: Built-in system health and database connection checks.

## 🛠️ Tech Stack

- **Frontend**: React, Vite, Vanilla CSS.
- **Backend**: Node.js, Express.
- **Database**: MongoDB (Mongoose).
- **Libraries**: 
  - `pdfkit` for report generation.
  - `multer` & `csv-parser` for data imports.
  - `bcryptjs` & `jsonwebtoken` for security.

## 📦 Project Structure

```text
exam-seating-system/
├── backend/        # Express server and database models
├── frontend/       # React application (Vite)
└── sample_students.csv  # Template for bulk student upload
```

## ⚙️ Setup and Installation

### Prerequisites
- Node.js (v16+)
- MongoDB (Local or Atlas)

### Backend Setup
1. Navigate to the `backend` directory.
2. Install dependencies: `npm install`.
3. Create a `.env` file with the following variables:
   ```env
   PORT=5000
   MONGO_URI=your_mongodb_connection_string
   JWT_SECRET=your_secret_key
   ```
4. Start the server: `npm start` (or `node server.js`).

### Frontend Setup
1. Navigate to the `frontend` directory.
2. Install dependencies: `npm install`.
3. Start the development server: `npm run dev`.

## 📖 Usage

1. **Login** with administrator credentials.
2. **Add Halls**: Define the seating capacity of each exam room.
3. **Upload Students**: Use the `sample_students.csv` format to import student data.
4. **Generate Allocations**: Select the exam category and run the allocation algorithm.
5. **Download PDF**: Get the final seating charts for printing.

---
Developed as a final year project for managing academic examinations efficiently.
