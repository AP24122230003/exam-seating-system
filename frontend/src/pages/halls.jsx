import { useEffect, useState, useCallback } from "react";
import { toast } from "react-toastify";

export default function Halls() {
  const [form, setForm] = useState({
    hallName: "",
    capacity: ""
  });

  const [halls, setHalls] = useState([]);

  const token = localStorage.getItem("token");

  const authHeaders = {
    "Content-Type": "application/json",
    Authorization: "Bearer " + token
  };

  const fetchHalls = useCallback(async () => {
    try {
      const res = await fetch("http://localhost:5000/halls", {
        headers: {
          Authorization: "Bearer " + token
        }
      });

      const data = await res.json();
      setHalls(data);
    } catch (err) {
      console.error(err);
      toast.error("Failed to load halls ❌");
    }
  }, [token]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchHalls();
  }, [fetchHalls]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async () => {
    if (!form.hallName || !form.capacity) {
      toast.error("Please fill all fields ❌");
      return;
    }

    try {
      const res = await fetch("http://localhost:5000/halls", {
        method: "POST",
        headers: authHeaders,
        body: JSON.stringify({
          ...form,
          capacity: Number(form.capacity)
        })
      });

      if (!res.ok) throw new Error();

      toast.success("Hall Added ✅");

      setForm({ hallName: "", capacity: "" });
      fetchHalls();
    } catch (err) {
      console.error(err);
      toast.error("Error adding hall ❌");
    }
  };

  const deleteHall = async (id) => {
    try {
      await fetch(`http://localhost:5000/halls/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: "Bearer " + token
        }
      });

      toast.success("Hall Deleted 🗑️");
      fetchHalls();
    } catch (err) {
      console.error(err);
      toast.error("Delete failed ❌");
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <h2>🏫 Add Exam Hall</h2>

        <input
          style={input}
          name="hallName"
          placeholder="Hall Name (e.g. Hall A)"
          value={form.hallName}
          onChange={handleChange}
        />

        <input
          style={input}
          name="capacity"
          placeholder="Capacity (e.g. 60)"
          value={form.capacity}
          onChange={handleChange}
        />

        <button style={button} onClick={handleSubmit}>
          Add Hall
        </button>
      </div>

      <div style={listBox}>
        <h3>🏫 Hall List</h3>

        {halls.map((h) => (
          <div key={h._id} style={row}>
            <div>
              <b>{h.hallName}</b> | Capacity: {h.capacity}
              <div style={{ fontSize: "10px", color: "gray" }}>
                ID: {h._id}
              </div>
            </div>

            <button style={delBtn} onClick={() => deleteHall(h._id)}>
              ❌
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
    fontFamily: "sans-serif"
  },
  card: {
    background: "white",
    padding: "30px",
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
  marginTop: "10px",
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