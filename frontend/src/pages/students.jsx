import { useEffect, useState, useCallback } from "react";
import { toast } from "react-toastify";

export default function Students() {
  const [students, setStudents] = useState([]);
  const [form, setForm] = useState({
    name: "",
    rollNumber: "",
    department: ""
  });
  const [editId, setEditId] = useState(null);

  const token = localStorage.getItem("token");

  const authHeaders = {
    "Content-Type": "application/json",
    Authorization: "Bearer " + token
  };

  /* ---------------- FETCH STUDENTS ---------------- */
  const fetchStudents = useCallback(async () => {
    try {
      const res = await fetch("http://localhost:5000/students", {
        headers: {
          Authorization: "Bearer " + token
        }
      });
      const data = await res.json();
      setStudents(data);
    } catch (err) {
      console.error(err);
      toast.error("Failed to load students ❌");
    }
  }, [token]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchStudents();
  }, [fetchStudents]);

  /* ---------------- INPUT CHANGE ---------------- */
  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  /* ---------------- ADD / UPDATE ---------------- */
  const handleSubmit = async () => {
    if (!form.name || !form.rollNumber || !form.department) {
      toast.error("Please fill all fields ❌");
      return;
    }

    try {
      const url = editId
        ? `http://localhost:5000/students/${editId}`
        : "http://localhost:5000/students";

      const method = editId ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: authHeaders,
        body: JSON.stringify(form)
      });

      if (!res.ok) throw new Error();

      toast.success(editId ? "Updated ✅" : "Student Added ✅");

      setForm({ name: "", rollNumber: "", department: "" });
      setEditId(null);
      fetchStudents();
    } catch (err) {
      console.error(err);
      toast.error("Error ❌");
    }
  };

  /* ---------------- DELETE ---------------- */
  const deleteStudent = async (id) => {
    try {
      await fetch(`http://localhost:5000/students/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: "Bearer " + token
        }
      });

      toast.success("Student Deleted 🗑️");
      fetchStudents();
    } catch (err) {
      console.error(err);
      toast.error("Delete failed ❌");
    }
  };

  /* ---------------- EDIT ---------------- */
  const editStudent = (s) => {
    setForm({
      name: s.name,
      rollNumber: s.rollNumber,
      department: s.department
    });
    setEditId(s._id);
  };

  /* ---------------- CSV UPLOAD ---------------- */
  const uploadCSV = async (e) => {
    const file = e.target.files[0];

    if (!file) {
      toast.error("No file selected ❌");
      return;
    }

    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await fetch("http://localhost:5000/upload-students", {
        method: "POST",
        headers: {
          Authorization: "Bearer " + token
        },
        body: formData
      });

      if (!res.ok) throw new Error();

      toast.success("CSV Uploaded ✅");
      fetchStudents();
    } catch (err) {
      console.error(err);
      toast.error("CSV Upload Failed ❌");
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <h2>{editId ? "✏️ Edit Student" : "➕ Add Student"}</h2>

        <input
          style={input}
          name="name"
          placeholder="Student Name"
          value={form.name}
          onChange={handleChange}
        />

        <input
          style={input}
          name="rollNumber"
          placeholder="Roll Number"
          value={form.rollNumber}
          onChange={handleChange}
        />

        <input
          style={input}
          name="department"
          placeholder="Department"
          value={form.department}
          onChange={handleChange}
        />

        <input type="file" accept=".csv" onChange={uploadCSV} />

        <button style={button} onClick={handleSubmit}>
          {editId ? "Update Student" : "Add Student"}
        </button>
      </div>

      <div style={listBox}>
        <h3>📋 Student List</h3>

        {students.map((s) => (
          <div key={s._id} style={row}>
            <div>
              <b>{s.name}</b> | {s.rollNumber} | {s.department}
              <div style={{ fontSize: "10px", color: "gray" }}>
                ID: {s._id}
              </div>
            </div>

            <div style={{ display: "flex", gap: "10px" }}>
              <button style={editBtn} onClick={() => editStudent(s)}>
                ✏️
              </button>

              <button style={delBtn} onClick={() => deleteStudent(s._id)}>
                ❌
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ---------- STYLES ---------- */

const styles = {
  container: {
    background: "#f4f6f9",
    minHeight: "100vh",
    padding: "30px",
    fontFamily: "Arial"
  },
  card: {
    background: "white",
    padding: "20px",
    borderRadius: "12px",
    width: "350px",
    textAlign: "center",
    boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
    margin: "auto"
  }
};

const input = {
  width: "90%",
  padding: "10px",
  margin: "10px 0",
  borderRadius: "6px",
  border: "1px solid #ccc"
};

const button = {
  width: "95%",
  padding: "10px",
  background: "#111",
  color: "white",
  border: "none",
  borderRadius: "6px",
  cursor: "pointer"
};

const listBox = {
  marginTop: "30px",
  background: "white",
  padding: "20px",
  borderRadius: "10px"
};

const row = {
  display: "flex",
  justifyContent: "space-between",
  padding: "10px",
  borderBottom: "1px solid #eee"
};

const delBtn = {
  background: "red",
  color: "white",
  border: "none",
  padding: "5px 10px",
  borderRadius: "5px",
  cursor: "pointer"
};

const editBtn = {
  background: "#007bff",
  color: "white",
  border: "none",
  padding: "5px 10px",
  borderRadius: "5px",
  cursor: "pointer"
};