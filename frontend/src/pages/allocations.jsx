import { useState, useEffect, useCallback } from "react";
import { toast } from "react-toastify";

export default function Allocations() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [view, setView] = useState("table");
  const [exams, setExams] = useState([]);
  const [selectedExam, setSelectedExam] = useState("");

  const token = localStorage.getItem("token");

  const authHeader = {
    Authorization: "Bearer " + token
  };

  /* -------- FETCH EXAMS -------- */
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

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchExams();
  }, [fetchExams]);

  /* -------- GENERATE -------- */
  const generate = async () => {
    if (!selectedExam) {
      toast.error("Select exam first ❌");
      return;
    }

    setLoading(true);

    try {
      const res = await fetch(
        `http://localhost:5000/allocate/${selectedExam}`,
        {
          method: "POST",
          headers: authHeader
        }
      );

      if (!res.ok) throw new Error();

      toast.success("Allocation Done ✅");
    } catch (err) {
      console.error(err);
      toast.error("Error generating allocation ❌");
    }

    setLoading(false);
  };

  /* -------- FETCH DATA -------- */
  const fetchData = async () => {
    if (!selectedExam) {
      toast.error("Select exam first ❌");
      return;
    }

    try {
      const res = await fetch(
        `http://localhost:5000/allocations/${selectedExam}`,
        {
          headers: authHeader
        }
      );

      const json = await res.json();
      setData(json);

      toast.success("Data Loaded 📊");
    } catch (err) {
      console.error(err);
      toast.error("Failed to load data ❌");
    }
  };

  const printPage = () => window.print();

  const downloadPDF = async () => {
    if (!selectedExam) {
      toast.error("Select exam first ❌");
      return;
    }

    try {
      const res = await fetch(`http://localhost:5000/download-report/${selectedExam}`, {
        headers: authHeader
      });

      if (!res.ok) throw new Error("Failed to generate PDF");

      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `Seating_Allocation_${selectedExam}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.parentNode.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error(err);
      toast.error("Failed to download PDF ❌");
    }
  };

  /* -------- GROUP -------- */
  const grouped = data.reduce((acc, item) => {
    const hall = item.hallId?.hallName || "Unknown";
    if (!acc[hall]) acc[hall] = [];
    acc[hall].push(item);
    return acc;
  }, {});

  return (
    <div style={styles.container}>
      <h2>📊 Seating Allocation System</h2>

      <select
        style={select}
        value={selectedExam}
        onChange={(e) => setSelectedExam(e.target.value)}
      >
        <option value="">Select Exam</option>
        {exams.map((e) => (
          <option key={e._id} value={e._id}>
            {e.examName}
          </option>
        ))}
      </select>

      <div style={styles.buttons}>
        <button style={btn} onClick={generate}>
          {loading ? "Generating..." : "Generate Seating"}
        </button>

        <button style={btn2} onClick={fetchData}>
          View Allocation
        </button>

        <button style={btn3} onClick={printPage}>
          🖨️ Print
        </button>

        <button style={btn4} onClick={downloadPDF}>
          📄 PDF
        </button>

        <button
          style={btn2}
          onClick={() =>
            setView(view === "table" ? "grid" : "table")
          }
        >
          🔄 Toggle View
        </button>
      </div>

      {data.length === 0 ? (
        <p style={{ color: "gray", marginTop: "20px" }}>
          No data loaded yet
        </p>
      ) : view === "table" ? (
        <div style={{ overflowX: "auto" }}>
          <table style={table}>
            <thead>
              <tr style={headRow}>
                <th>Student</th>
                <th>Roll</th>
                <th>Hall</th>
                <th>Seat</th>
              </tr>
            </thead>

            <tbody>
              {data.map((item, i) => (
                <tr key={i} style={row}>
                  <td>{item.studentId?.name}</td>
                  <td>{item.studentId?.rollNumber}</td>
                  <td>{item.hallId?.hallName}</td>
                  <td>
                    <span style={badge}>
                      {item.seatNumber}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div>
          {Object.keys(grouped).map((hall, i) => (
            <div key={i} style={hallBox}>
              <h3>🏫 {hall}</h3>

              <div style={grid}>
                {grouped[hall].map((item, idx) => (
                  <div key={idx} style={card}>
                    <h4>{item.studentId?.name}</h4>
                    <p>
                      Roll: {item.studentId?.rollNumber}
                    </p>

                    <div style={badgeBig}>
                      Seat {item.seatNumber}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ---------- STYLES ---------- */

const styles = {
  container: {
    padding: "40px",
    textAlign: "center",
    background: "#f4f6f9",
    minHeight: "100vh",
    fontFamily: "Arial"
  },
  buttons: {
    margin: "20px",
    display: "flex",
    justifyContent: "center",
    gap: "10px",
    flexWrap: "wrap"
  }
};

const select = {
  padding: "10px",
  borderRadius: "6px",
  marginTop: "10px"
};

const btn = {
  padding: "10px 15px",
  background: "#111",
  color: "white",
  border: "none",
  borderRadius: "6px",
  cursor: "pointer"
};

const btn2 = {
  padding: "10px 15px",
  background: "#444",
  color: "white",
  border: "none",
  borderRadius: "6px",
  cursor: "pointer"
};

const btn3 = {
  padding: "10px 15px",
  background: "green",
  color: "white",
  border: "none",
  borderRadius: "6px",
  cursor: "pointer"
};

const btn4 = {
  padding: "10px 15px",
  background: "#007bff",
  color: "white",
  border: "none",
  borderRadius: "6px",
  cursor: "pointer"
};

const table = {
  width: "100%",
  marginTop: "20px",
  background: "white",
  borderRadius: "10px",
  overflow: "hidden",
  boxShadow: "0 4px 10px rgba(0,0,0,0.1)"
};

const headRow = {
  background: "#111",
  color: "white"
};

const row = {
  textAlign: "center"
};

const badge = {
  background: "#111",
  color: "white",
  padding: "4px 8px",
  borderRadius: "6px"
};

const badgeBig = {
  marginTop: "5px",
  background: "#111",
  color: "white",
  padding: "6px",
  borderRadius: "8px",
  fontWeight: "bold"
};

const grid = {
  display: "flex",
  flexWrap: "wrap",
  justifyContent: "center",
  gap: "15px",
  marginTop: "10px"
};

const card = {
  width: "160px",
  padding: "10px",
  background: "white",
  borderRadius: "10px",
  boxShadow: "0 4px 10px rgba(0,0,0,0.1)",
  textAlign: "center"
};

const hallBox = {
  marginTop: "20px",
  background: "white",
  padding: "20px",
  borderRadius: "10px"
};