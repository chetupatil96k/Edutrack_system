import React from "react";
import { Navigate } from "react-router-dom";

export default function ProtectedRoute({ children, role }) {
  const userStr = localStorage.getItem("user");

  if (!userStr) {
    // No user in localStorage → redirect to appropriate login
    if (role === "teacher") return <Navigate to="/teacher-login" replace />;
    if (role === "student") return <Navigate to="/student-login" replace />;
    return <Navigate to="/" replace />;
  }

  let user;
  try {
    user = JSON.parse(userStr);
  } catch (err) {
    console.error("Failed to parse user from localStorage:", err);
    localStorage.removeItem("user");
    if (role === "teacher") return <Navigate to="/teacher-login" replace />;
    if (role === "student") return <Navigate to="/student-login" replace />;
    return <Navigate to="/" replace />;
  }

  if (role && user.role !== role) return <Navigate to="/" replace />;

  return children;
}
