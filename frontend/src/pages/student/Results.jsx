import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import api from "../../api/axios";
import { Bar } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Tooltip,
  Legend,
  Title,
} from "chart.js";
import { Loader2, FileDown, Filter } from "lucide-react";
import toast, { Toaster } from "react-hot-toast";

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip, Legend, Title);

export default function Results() {
  const [results, setResults] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedYear, setSelectedYear] = useState("All");

  useEffect(() => {
    fetchResults();
  }, []);

  const fetchResults = async () => {
    try {
      const res = await api.get("/student/results");
      setResults(res.data.results || []);
      setFiltered(res.data.results || []);
    } catch (err) {
      console.error("❌ Fetch Error:", err);
      toast.error("Failed to load results");
    } finally {
      setLoading(false);
    }
  };

  const handleFilter = (year) => {
    setSelectedYear(year);
    if (year === "All") setFiltered(results);
    else {
      setFiltered(
        results.filter(
          (r) => new Date(r.examDate).getFullYear().toString() === year
        )
      );
    }
  };

  const downloadCSV = () => {
    if (!filtered.length) return toast.error("No data to export!");
    const rows = [
      ["Subject", "Marks", "Max Marks", "Percentage", "Exam Date"],
      ...filtered.map((r) => [
        r.subject,
        r.marks,
        r.maxMarks,
        ((r.marks / r.maxMarks) * 100).toFixed(1) + "%",
        new Date(r.examDate).toLocaleDateString(),
      ]),
    ];
    const blob = new Blob([rows.map((r) => r.join(",")).join("\n")], {
      type: "text/csv",
    });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "results.csv";
    link.click();
  };

  if (loading)
    return (
      <div className="flex justify-center items-center h-64">
        <Loader2 className="animate-spin w-10 h-10 text-blue-600" />
      </div>
    );

  const labels = filtered.map((r) => r.subject);
  const data = {
    labels,
    datasets: [
      {
        label: "Marks",
        data: filtered.map((r) => r.marks),
        backgroundColor: filtered.map((r) =>
          r.marks / r.maxMarks >= 0.75
            ? "rgba(34,197,94,0.8)"
            : r.marks / r.maxMarks >= 0.5
            ? "rgba(234,179,8,0.8)"
            : "rgba(239,68,68,0.8)"
        ),
        borderRadius: 6,
      },
    ],
  };

  const avg =
    filtered.length > 0
      ? (
          filtered.reduce((sum, r) => sum + (r.marks / r.maxMarks) * 100, 0) /
          filtered.length
        ).toFixed(1)
      : 0;

  const high =
    filtered.length > 0
      ? Math.max(...filtered.map((r) => r.marks))
      : 0;

  const low =
    filtered.length > 0
      ? Math.min(...filtered.map((r) => r.marks))
      : 0;

  const uniqueYears = [
    "All",
    ...new Set(results.map((r) => new Date(r.examDate).getFullYear().toString())),
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="max-w-6xl mx-auto bg-white rounded-2xl shadow-lg p-8"
    >
      <Toaster position="top-right" />

      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:justify-between md:items-center mb-8">
        <h1 className="text-3xl font-extrabold text-blue-700">📊 Academic Results</h1>

        <div className="flex gap-3 mt-4 md:mt-0">
          <div className="flex items-center border rounded-lg px-3 py-2">
            <Filter size={18} className="text-gray-600 mr-2" />
            <select
              value={selectedYear}
              onChange={(e) => handleFilter(e.target.value)}
              className="outline-none bg-transparent text-gray-700"
            >
              {uniqueYears.map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>
          </div>
          <button
            onClick={downloadCSV}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg shadow transition"
          >
            <FileDown size={18} /> Export CSV
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-8">
        <StatCard title="Average Score" value={`${avg}%`} color="indigo" />
        <StatCard title="Highest Marks" value={high} color="green" />
        <StatCard title="Lowest Marks" value={low} color="red" />
      </div>

      {/* Chart */}
      <div className="bg-gray-50 p-6 rounded-xl mb-8 shadow-inner">
        <Bar
          data={data}
          options={{
            responsive: true,
            plugins: {
              legend: { display: false },
              title: {
                display: true,
                text: "Marks by Subject",
                color: "#1e3a8a",
                font: { size: 18, weight: "bold" },
              },
            },
          }}
        />
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="min-w-full border-collapse">
          <thead className="bg-blue-100 text-gray-700">
            <tr>
              <th className="p-3 text-left">Subject</th>
              <th className="p-3 text-left">Marks</th>
              <th className="p-3 text-left">Max Marks</th>
              <th className="p-3 text-left">Percentage</th>
              <th className="p-3 text-left">Exam Date</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((r) => {
              const percent = ((r.marks / r.maxMarks) * 100).toFixed(1);
              const color =
                percent >= 75
                  ? "bg-green-50"
                  : percent >= 50
                  ? "bg-yellow-50"
                  : "bg-red-50";
              return (
                <tr
                  key={r._id}
                  className={`${color} border-b hover:bg-gray-100 transition`}
                >
                  <td className="p-3 font-medium text-gray-700">{r.subject}</td>
                  <td className="p-3 text-gray-700">{r.marks}</td>
                  <td className="p-3 text-gray-700">{r.maxMarks}</td>
                  <td className="p-3 text-gray-700">{percent}%</td>
                  <td className="p-3 text-gray-600">
                    {new Date(r.examDate).toLocaleDateString()}
                  </td>
                </tr>
              );
            })}
            {filtered.length === 0 && (
              <tr>
                <td colSpan="5" className="p-4 text-center text-gray-500">
                  No results found for selected year.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </motion.div>
  );
}

/* ✅ StatCard Component */
function StatCard({ title, value, color }) {
  return (
    <motion.div
      whileHover={{ scale: 1.05 }}
      className={`bg-gradient-to-br from-${color}-100 to-${color}-50 border-t-4 border-${color}-500 rounded-xl shadow p-5 text-center`}
    >
      <h3 className="text-gray-700 font-semibold text-lg">{title}</h3>
      <p className="text-3xl font-bold text-gray-800 mt-2">{value}</p>
    </motion.div>
  );
}
