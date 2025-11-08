import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Bell, CheckCircle2, Loader2, Inbox } from "lucide-react";
import toast, { Toaster } from "react-hot-toast";
import api from "../../api/axios";

export default function Notifications() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    fetchNotifications();
  }, []);

  const fetchNotifications = async () => {
    try {
      const res = await api.get("/student/notifications");
      setNotifications(res.data.notifications || []);
    } catch (err) {
      toast.error("Failed to load notifications");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const markRead = async (id) => {
    try {
      await api.put(`/student/notifications/${id}/read`);
      setNotifications((prev) =>
        prev.map((n) => (n._id === id ? { ...n, read: true } : n))
      );
      toast.success("Marked as read");
    } catch (err) {
      console.error(err);
      toast.error("Failed to update");
    }
  };

  const filtered =
    filter === "all" ? notifications : notifications.filter((n) => !n.read);

  if (loading)
    return (
      <div className="flex justify-center items-center h-64">
        <Loader2 className="animate-spin w-10 h-10 text-blue-600" />
      </div>
    );

  return (
    <div className="max-w-5xl mx-auto bg-white p-6 rounded-2xl shadow-xl">
      <Toaster position="top-right" />
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-blue-700 flex items-center gap-2">
          <Bell className="w-7 h-7" /> Notifications
        </h1>

        {/* Filter Buttons */}
        <div className="flex gap-2 mt-4 md:mt-0">
          <button
            onClick={() => setFilter("all")}
            className={`px-4 py-2 rounded-lg font-medium transition ${
              filter === "all"
                ? "bg-blue-600 text-white"
                : "bg-blue-50 text-blue-700 hover:bg-blue-100"
            }`}
          >
            All
          </button>
          <button
            onClick={() => setFilter("unread")}
            className={`px-4 py-2 rounded-lg font-medium transition ${
              filter === "unread"
                ? "bg-indigo-600 text-white"
                : "bg-indigo-50 text-indigo-700 hover:bg-indigo-100"
            }`}
          >
            Unread
          </button>
        </div>
      </div>

      {/* Notifications List */}
      {filtered.length === 0 ? (
        <div className="text-center text-gray-500 py-12">
          <Inbox className="mx-auto w-12 h-12 text-gray-400 mb-3" />
          <p>No notifications found.</p>
        </div>
      ) : (
        <div className="space-y-4">
          <AnimatePresence>
            {filtered.map((n) => (
              <motion.div
                key={n._id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.3 }}
                className={`p-5 rounded-xl shadow-sm border-l-4 flex justify-between items-start ${
                  n.read
                    ? "border-gray-300 bg-gray-50 opacity-80"
                    : "border-blue-500 bg-blue-50"
                }`}
              >
                <div>
                  <h3
                    className={`font-semibold text-lg ${
                      n.read ? "text-gray-700" : "text-blue-700"
                    }`}
                  >
                    {n.title}
                  </h3>
                  <p className="text-gray-600 mt-1">{n.message}</p>
                  <p className="text-xs text-gray-400 mt-2">
                    {new Date(n.createdAt).toLocaleString()}
                  </p>
                </div>
                {!n.read && (
                  <button
                    onClick={() => markRead(n._id)}
                    className="text-blue-600 hover:text-blue-800 font-medium flex items-center gap-1 mt-1"
                  >
                    <CheckCircle2 size={16} /> Mark Read
                  </button>
                )}
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
