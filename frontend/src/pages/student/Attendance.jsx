// frontend/src/pages/student/Attendance.jsx
import React, { useEffect, useState } from "react";
import api from "../../api/axios";

export default function Attendance() {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/student/attendance")
      .then(res => setRecords(res.data.attendance))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div>Loading attendance...</div>;

  const total = records.length;
  const present = records.filter(r => r.status === "present").length;
  const percent = total ? Math.round((present / total) * 100) : 0;

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">Attendance</h1>
      <div className="bg-white p-6 rounded-xl shadow-md">
        <p className="mb-3">Attendance percentage: <strong>{percent}%</strong></p>

        <table className="w-full text-left">
          <thead className="bg-gray-50">
            <tr><th className="p-2">Date</th><th className="p-2">Status</th></tr>
          </thead>
          <tbody>
            {records.map(r => (
              <tr key={r._id} className="border-b">
                <td className="p-2">{new Date(r.date).toLocaleDateString()}</td>
                <td className="p-2">{r.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
