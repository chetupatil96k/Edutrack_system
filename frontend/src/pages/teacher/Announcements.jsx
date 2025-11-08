import React, { useEffect, useState } from "react";
import axios from "axios";
import toast, { Toaster } from "react-hot-toast";
import { motion } from "framer-motion";
import {
  Loader2,
  Bell,
  Trash2,
  CheckCircle2,
  Send,
  Filter,
  Search,
  Megaphone,
  Inbox,
} from "lucide-react";

export default function Announcements() {
  const [notifications, setNotifications] = useState([]);
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [category, setCategory] = useState("General");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [showForm, setShowForm] = useState(false);

  const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";
  const token = localStorage.getItem("token");

  // Fetch notifications
  const fetchNotifications = async () => {
    try {
      const res = await axios.get(`${API_URL}/api/notifications`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setNotifications(res.data.notifications || []);
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to load notifications");
    } finally {
      setLoading(false);
    }
  };

  // Create notification
  const createNotification = async (e) => {
    e.preventDefault();
    if (!title || !message) return toast.error("All fields are required");
    setSending(true);
    try {
      const res = await axios.post(
        `${API_URL}/api/notifications`,
        { title, message, category },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast.success(res.data.message || "Notification sent successfully");
      setTitle("");
      setMessage("");
      setCategory("General");
      fetchNotifications();
      setShowForm(false);
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to send notification");
    } finally {
      setSending(false);
    }
  };

  // Mark as read
  const markAsRead = async (id) => {
    try {
      await axios.put(`${API_URL}/api/notifications/${id}/read`, {}, {
        headers: { Authorization: `Bearer ${token}` },
      });
      fetchNotifications();
    } catch {
      toast.error("Failed to mark as read");
    }
  };

  // Mark all as read
  const markAllAsRead = async () => {
    for (const n of notifications.filter((n) => !n.read)) {
      await markAsRead(n._id);
    }
    toast.success("All notifications marked as read");
  };

  // Delete notification
  const deleteNotification = async (id) => {
    if (!confirm("Are you sure you want to delete this notification?")) return;
    try {
      await axios.delete(`${API_URL}/api/notifications/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      toast.success("Deleted successfully");
      fetchNotifications();
    } catch {
      toast.error("Failed to delete notification");
    }
  };

  // Clear all
  const clearAll = async () => {
    if (!confirm("Delete all notifications?")) return;
    for (const n of notifications) {
      await deleteNotification(n._id);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  const filtered = notifications.filter(
    (n) =>
      (filter === "All" || n.category === filter) &&
      (n.title.toLowerCase().includes(search.toLowerCase()) ||
        n.message.toLowerCase().includes(search.toLowerCase()))
  );

  const categoryColors = {
    Alert: "bg-red-100 text-red-700",
    Reminder: "bg-yellow-100 text-yellow-700",
    Info: "bg-blue-100 text-blue-700",
    General: "bg-gray-100 text-gray-700",
  };

  if (loading)
    return (
      <div className="flex justify-center items-center h-40">
        <Loader2 className="animate-spin w-10 h-10 text-blue-600" />
      </div>
    );

  return (
    <div className="p-6 bg-gradient-to-b from-blue-50 to-white rounded-2xl shadow-lg border border-gray-100">
      <Toaster position="top-right" />

      {/* ===== Header ===== */}
      <div className="flex flex-col sm:flex-row justify-between items-center mb-6 gap-3">
        <h2 className="text-3xl font-bold text-blue-700 flex items-center gap-2">
          <Megaphone className="w-7 h-7 text-blue-600" /> Announcements
        </h2>

        <div className="flex items-center bg-white border rounded-full px-4 py-2 shadow-sm w-full sm:w-72">
          <Search className="w-5 h-5 text-gray-500 mr-2" />
          <input
            type="text"
            placeholder="Search..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="outline-none w-full text-gray-700"
          />
        </div>
      </div>

      {/* ===== Toolbar ===== */}
      <div className="flex flex-wrap justify-between items-center mb-6 gap-3">
        <div className="flex gap-2">
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="border rounded-lg px-3 py-1 focus:ring-2 focus:ring-blue-500 outline-none"
          >
            <option value="All">All</option>
            <option value="Alert">Alerts</option>
            <option value="Info">Information</option>
            <option value="Reminder">Reminders</option>
          </select>
          <button
            onClick={markAllAsRead}
            className="bg-green-600 text-white px-3 py-1 rounded-lg hover:bg-green-700 text-sm"
          >
            Mark All Read
          </button>
          <button
            onClick={clearAll}
            className="bg-red-500 text-white px-3 py-1 rounded-lg hover:bg-red-600 text-sm"
          >
            Clear All
          </button>
        </div>

        <button
          onClick={() => setShowForm(!showForm)}
          className={`px-4 py-2 rounded-lg flex items-center gap-2 text-white transition ${
            showForm ? "bg-red-500 hover:bg-red-600" : "bg-blue-600 hover:bg-blue-700"
          }`}
        >
          {showForm ? <Inbox className="w-5 h-5" /> : <Bell className="w-5 h-5" />}
          {showForm ? "Close Form" : "Create Announcement"}
        </button>
      </div>

      {/* ===== Create Notification Form ===== */}
      {showForm && (
        <motion.form
          onSubmit={createNotification}
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gray-50 p-4 rounded-xl border mb-6 grid sm:grid-cols-2 lg:grid-cols-3 gap-3"
        >
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Title"
            className="border p-2 w-full rounded focus:ring-2 focus:ring-blue-500 outline-none"
          />
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="border p-2 w-full rounded focus:ring-2 focus:ring-blue-500 outline-none"
          >
            <option value="General">General</option>
            <option value="Info">Information</option>
            <option value="Alert">Alert</option>
            <option value="Reminder">Reminder</option>
          </select>
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Message"
            className="border p-2 w-full rounded focus:ring-2 focus:ring-blue-500 outline-none sm:col-span-2 lg:col-span-3"
            rows="3"
          />
          <button
            type="submit"
            disabled={sending}
            className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition flex items-center justify-center gap-2 sm:col-span-2 lg:col-span-3"
          >
            {sending ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" /> Sending...
              </>
            ) : (
              <>
                <Send className="w-4 h-4" /> Send Notification
              </>
            )}
          </button>
        </motion.form>
      )}

      {/* ===== Notifications List ===== */}
      {filtered.length === 0 ? (
        <p className="text-gray-500 text-center italic">No notifications found.</p>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((n, i) => (
            <motion.div
              key={n._id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              whileHover={{ scale: 1.03 }}
              className={`p-4 rounded-xl border shadow-sm transition ${
                n.read ? "bg-white" : "bg-blue-50 border-blue-200"
              }`}
            >
              <div className="flex justify-between items-start mb-2">
                <span
                  className={`text-xs px-2 py-1 rounded-full font-medium ${
                    categoryColors[n.category] || categoryColors.General
                  }`}
                >
                  {n.category || "General"}
                </span>
                {!n.read && (
                  <button
                    onClick={() => markAsRead(n._id)}
                    className="text-green-600 hover:text-green-700"
                    title="Mark as Read"
                  >
                    <CheckCircle2 className="w-5 h-5" />
                  </button>
                )}
              </div>

              <h3 className="font-semibold text-lg text-gray-800">{n.title}</h3>
              <p className="text-gray-700 text-sm mt-1">{n.message}</p>
              <p className="text-xs text-gray-500 mt-2">
                {new Date(n.createdAt).toLocaleString()}
              </p>

              <div className="flex justify-end mt-3">
                <button
                  onClick={() => deleteNotification(n._id)}
                  className="text-red-600 hover:text-red-700 flex items-center gap-1 text-sm"
                >
                  <Trash2 className="w-4 h-4" /> Delete
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
