import React, { useEffect, useState } from "react";
import axios from "axios";
import toast, { Toaster } from "react-hot-toast";
import {
  Loader2,
  Bell,
  Trash2,
  CheckCircle2,
  Send,
} from "lucide-react";

export default function Notifications() {
  const [notifications, setNotifications] = useState([]);
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);

  const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";
  const token = localStorage.getItem("token");

  // ========================
  // Fetch Notifications
  // ========================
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

  // ========================
  // Create Notification
  // ========================
  const createNotification = async (e) => {
    e.preventDefault();
    if (!title || !message) return toast.error("All fields are required");
    setSending(true);
    try {
      const res = await axios.post(
        `${API_URL}/api/notifications`,
        { title, message },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast.success(res.data.message || "Notification sent successfully");
      setTitle("");
      setMessage("");
      fetchNotifications();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to send notification");
    } finally {
      setSending(false);
    }
  };

  // ========================
  // Mark as Read
  // ========================
  const markAsRead = async (id) => {
    try {
      await axios.put(`${API_URL}/api/notifications/${id}/read`, {}, {
        headers: { Authorization: `Bearer ${token}` },
      });
      fetchNotifications();
    } catch (err) {
      toast.error("Failed to mark as read");
    }
  };

  // ========================
  // Delete Notification
  // ========================
  const deleteNotification = async (id) => {
    try {
      await axios.delete(`${API_URL}/api/notifications/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      toast.success("Deleted successfully");
      fetchNotifications();
    } catch (err) {
      toast.error("Failed to delete notification");
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  // ========================
  // Render
  // ========================
  if (loading)
    return (
      <div className="flex justify-center items-center h-40">
        <Loader2 className="animate-spin w-10 h-10 text-blue-600" />
      </div>
    );

  return (
    <div className="bg-white p-6 rounded-2xl shadow-lg border border-gray-100">
      <Toaster position="top-right" />
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
          <Bell className="text-blue-600" /> Notifications
        </h2>
      </div>

      {/* ===== Create Notification ===== */}
      <form
        onSubmit={createNotification}
        className="space-y-3 bg-gray-50 p-4 rounded-xl border mb-6"
      >
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Notification Title"
          className="border p-2 w-full rounded focus:ring-2 focus:ring-blue-500 outline-none"
        />
        <textarea
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Notification Message"
          className="border p-2 w-full rounded focus:ring-2 focus:ring-blue-500 outline-none"
          rows="3"
        />
        <button
          type="submit"
          disabled={sending}
          className="flex items-center justify-center gap-2 bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition disabled:opacity-50"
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
      </form>

      {/* ===== Notification List ===== */}
      {notifications.length === 0 ? (
        <p className="text-gray-500 text-center italic">
          No notifications found.
        </p>
      ) : (
        <ul className="space-y-3">
          {notifications.map((n) => (
            <li
              key={n._id}
              className={`border p-4 rounded-xl shadow-sm transition hover:shadow-md ${
                n.read ? "bg-gray-50" : "bg-blue-50"
              }`}
            >
              <div className="flex justify-between items-center">
                <div>
                  <p className="font-semibold text-lg text-gray-800">{n.title}</p>
                  <p className="text-gray-700">{n.message}</p>
                  <p className="text-sm text-gray-500 mt-1">
                    {new Date(n.createdAt).toLocaleString()}
                  </p>
                </div>

                <div className="flex gap-2">
                  {!n.read && (
                    <button
                      onClick={() => markAsRead(n._id)}
                      className="text-green-600 hover:text-green-800"
                      title="Mark as Read"
                    >
                      <CheckCircle2 className="w-5 h-5" />
                    </button>
                  )}
                  <button
                    onClick={() => deleteNotification(n._id)}
                    className="text-red-600 hover:text-red-800"
                    title="Delete"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
