import { Routes, Route, Link, Navigate } from "react-router-dom";
import { useState } from "react";

import Students from "./pages/Students";
import Halls from "./pages/Halls";
import Allocations from "./pages/Allocations";
import Exams from "./pages/Exams";
import Login from "./pages/Login";

function Layout({ setToken }) {
  const logout = () => {
    localStorage.removeItem("token");
    setToken(null);
  };

  return (
    <div>
      {/* NAVBAR */}
      <div style={nav}>
        <h3>🎓 Exam System</h3>

        <div style={navLinks}>
          <Link to="/" style={link}>Home</Link>
          <Link to="/students" style={link}>Students</Link>
          <Link to="/halls" style={link}>Halls</Link>
          <Link to="/exams" style={link}>Exams</Link>
          <Link to="/allocations" style={link}>Allocations</Link>
        </div>

        <button onClick={logout} style={logoutBtn}>
          Logout
        </button>
      </div>

      {/* CONTENT */}
      <div style={{ padding: "20px" }}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/students" element={<Students />} />
          <Route path="/halls" element={<Halls />} />
          <Route path="/exams" element={<Exams />} />
          <Route path="/allocations" element={<Allocations />} />
        </Routes>
      </div>
    </div>
  );
}

function Home() {
  return (
    <div style={styles.container}>
      <h1 style={styles.title}>🎓 Exam Seating System</h1>
      <p style={styles.sub}>Admin Dashboard</p>

      <div style={styles.grid}>
        <Link to="/students" style={styles.card}>➕ Students</Link>
        <Link to="/halls" style={styles.card}>🏫 Halls</Link>
        <Link to="/exams" style={styles.card}>📝 Exams</Link>
        <Link to="/allocations" style={styles.card}>📊 Allocation</Link>
      </div>
    </div>
  );
}

export default function App() {
  const [token, setToken] = useState(localStorage.getItem("token"));

  return (
    <Routes>
      <Route path="/login" element={<Login setToken={setToken} />} />

      <Route
        path="/*"
        element={
          token ? <Layout setToken={setToken} /> : <Navigate to="/login" />
        }
      />
    </Routes>
  );
}

/* ---------------- STYLES ---------------- */

const nav = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  padding: "15px 20px",
  background: "#111",
  color: "white"
};

const navLinks = {
  display: "flex",
  gap: "15px"
};

const link = {
  color: "white",
  textDecoration: "none"
};

const logoutBtn = {
  background: "red",
  color: "white",
  border: "none",
  padding: "8px 12px",
  borderRadius: "5px",
  cursor: "pointer"
};

const styles = {
  container: {
    textAlign: "center",
    padding: "60px",
    fontFamily: "sans-serif",
    background: "#f4f6f9",
    minHeight: "100vh"
  },
  title: {
    fontSize: "32px",
    marginBottom: "10px"
  },
  sub: {
    color: "gray",
    marginBottom: "40px"
  },
  grid: {
    display: "flex",
    justifyContent: "center",
    gap: "20px"
  },
  card: {
    padding: "20px",
    background: "white",
    borderRadius: "10px",
    width: "150px",
    textDecoration: "none",
    color: "black",
    fontWeight: "bold",
    boxShadow: "0 4px 10px rgba(0,0,0,0.1)"
  }
};