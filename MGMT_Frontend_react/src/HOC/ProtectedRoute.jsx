

import React from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../Context/AuthContext"; // adjust path as needed
import { jwtDecode } from "jwt-decode";

const ProtectedRoute = ({ children }) => {
  const { user } = useAuth();

  const loginUlbId = localStorage.getItem("loginUlbId");
  const loginPath = loginUlbId ? `/?ulbid=${loginUlbId}` : "/";

  // If no user or expired token → redirect to login
  const token = localStorage.getItem("token");

  if (!token) return <Navigate to={loginPath} replace />;

  try {
    const decoded = jwtDecode(token);
    const isExpired = decoded.exp * 1000 < Date.now();
    if (isExpired) return <Navigate to={loginPath} replace />;
  } catch (err) {
    return <Navigate to={loginPath} replace />;
  }

  return children;
};

export default ProtectedRoute;
