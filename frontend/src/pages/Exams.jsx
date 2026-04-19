import { useState, useEffect, useCallback } from "react";
import { toast } from "react-toastify";

export default function Exams() {
  const [form, setForm] = useState({
    examName: "",
    subject: "",
    examDate: ""
  });

  const [exams, setExams] = useState([]);

  const token = localStorage.getItem("token");

  const authHeaders = {
    "Content-Type": "application/json",
    Authorization: "Bearer " + token
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const fetchExams = useCallback(async () => {
    try {
      const res = await fetch("http://localhost:5000/exams", {
        headers: {
          Authorization: "Bearer " + token
        }
      });

      const data = await res.json();
      setExams(data);
    } catch (err) {
      console.error(err);
      toast.error("Failed to load exams ❌");
    }
  }, [token]);

  const addExam = async () => {
    if (!form.examName || !form.subject || !form.examDate) {
      toast.error("Please fill all fields ❌");
      return;
    }

    try {
      const res = await fetch("http://localhost:5000/exams", {
        method: "POST",
        headers: authHeaders,
        body: JSON.stringify(form)
      });

      if (!res.ok) throw new Error();

      toast.success("Exam Added ✅");

      setForm({ examName: "", subject: "", examDate: "" });
      fetchExams();
    } catch (err) {
      console.error(err);
      toast.error("Error adding exam ❌");
    }
  };

  const deleteExam = async (id) => {
    try {
      await fetch(`http://localhost:5000/exams/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: "Bearer " + token
        }
      });

      toast.success("Exam Deleted 🗑️");
      fetchExams();
    } catch (err) {
      console.error(err);
      toast.error("Delete failed ❌");
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchExams();
  }, [fetchExams]);

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <h2>📝 Add Exam</h2>

        <input
          name="examName"
          placeholder="Exam Name"
          value={form.examName}
          onChange={handleChange}
          style={input}
        />

        <input
          name="subject"
          placeholder="Subject"
          value={form.subject}
          onChange={handleChange}
          style={input}
        />

        <input
          name="examDate"
          type="date"
          value={form.examDate}
          onChange={handleChange}
          style={input}
        />

        <button style={button} onClick={addExam}>
          Add Exam
        </button>
      </div>

      <h3 style={{ marginTop: "30px" }}>📋 All Exams</h3>

      <div style={grid}>
        {exams.map((e) => (
          <div key={e._id} style={examCard}>
            <div style={{ fontSize: "10px", color: "gray" }}>
              ID: {e._id}
            </div>

            <h3>{e.examName}</h3>
            <p>{e.subject}</p>
            <p>{new Date(e.examDate).toLocaleDateString()}</p>

            <button onClick={() => deleteExam(e._id)} style={deleteBtn}>
              Delete
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

const styles = {
  container: {
    background: "#f4f6f9",
    minHeight: "100vh",
    padding: "30px",
    textAlign: "center",
    fontFamily: "Arial"
  },
  card: {
    background: "white",
    padding: "25px",
    borderRadius: "12px",
    width: "350px",
    margin: "0 auto",
    boxShadow: "0 4px 12px rgba(0,0,0,0.1)"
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

const grid = {
  display: "flex",
  justifyContent: "center",
  flexWrap: "wrap",
  gap: "15px",
  marginTop: "20px"
};

const examCard = {
  background: "white",
  padding: "15px",
  width: "200px",
  borderRadius: "10px",
  boxShadow: "0 4px 10px rgba(0,0,0,0.1)"
};

const deleteBtn = {
  marginTop: "10px",
  background: "red",
  color: "white",
  border: "none",
  padding: "6px 10px",
  borderRadius: "5px",
  cursor: "pointer"
};