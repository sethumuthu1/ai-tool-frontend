import React, { useState, useEffect, useCallback } from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
  useNavigate,
} from "react-router-dom";
import Layout from "./components/Layout";
import Login from "./pages/Login";
import Register from "./pages/Register";
import OrganizationRegister from "./pages/OrganizationRegister";
import ForgetPassword from "./pages/ForgotPassword";
import Dashboard from "./pages/Dashboard";
import Reports from "./pages/Reports";
import SearchHistory from "./pages/SearchHistory";
import AdminApproval from "./pages/AdminApproval";
import "./styles/style.css";
import ResetPassword from "./pages/ResetPassword";
import OrganizationDashboard from "./pages/OrganizationDashboard";
import axios from "axios";
import UserManagementPage from "./pages/UserManagementPage";
import AuditLogs from "./pages/AuditLogs";
import ChatWindow from "./components/ChatWindow"; // ✅ Use ChatWindow here

// Attach token to all axios requests
axios.interceptors.request.use(
  (config) => {
    const token =
      localStorage.getItem("token") || sessionStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Handle user inactivity
const InactivityHandler = ({ onLogout }) => {
  const navigate = useNavigate();

  const logoutUser = useCallback(() => {
    onLogout();
    navigate("/login");
  }, [navigate, onLogout]);

  useEffect(() => {
    let timeoutId;

    const resetTimer = () => {
      if (timeoutId) clearTimeout(timeoutId);
      timeoutId = setTimeout(() => {
        logoutUser();
      }, 30 * 60 * 1000); // 30 min
    };

    const events = [
      "mousemove",
      "mousedown",
      "click",
      "scroll",
      "keypress",
      "touchstart",
    ];

    events.forEach((event) => window.addEventListener(event, resetTimer));
    resetTimer();

    return () => {
      if (timeoutId) clearTimeout(timeoutId);
      events.forEach((event) => window.removeEventListener(event, resetTimer));
    };
  }, [logoutUser]);

  return null;
};

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkAuthStatus();
  }, []);

  const checkAuthStatus = () => {
    try {
      const token =
        localStorage.getItem("token") || sessionStorage.getItem("token");
      const userData =
        localStorage.getItem("userData") || sessionStorage.getItem("userData");

      if (token && userData) {
        const parsedUserData = JSON.parse(userData);
        setUser(parsedUserData);
      }
    } catch (error) {
      console.error("Error parsing stored user data:", error);
      localStorage.clear();
      sessionStorage.clear();
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = (userData) => {
    setUser(userData);
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.clear();
    sessionStorage.clear();
  };

  const ProtectedRoute = ({ children }) =>
    user ? children : <Navigate to="/login" replace />;

  const RoleProtectedRoute = ({ allowedTypes, children }) => {
    if (!user) return <Navigate to="/login" replace />;
    const userType =
      user?.userType ||
      localStorage.getItem("userType") ||
      sessionStorage.getItem("userType");
    if (!allowedTypes.includes(userType)) {
      return <Navigate to="/dashboard" replace />;
    }
    return children;
  };

  if (loading) {
    return (
      <div className="app-loading">
        <div className="loading-container">
          <svg className="loading-spinner" viewBox="0 0 24 24">
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
            ></circle>
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 714 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
            ></path>
          </svg>
          <p>Loading application...</p>
        </div>
      </div>
    );
  }

  return (
    <Router>
      {user && <InactivityHandler onLogout={handleLogout} />}

      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<Navigate to="/login" />} />
        <Route path="/login" element={<Login onLogin={handleLogin} />} />
        <Route path="/register" element={<Register />} />
        <Route path="/register-organization" element={<OrganizationRegister />} />
        <Route path="/forgot-password" element={<ForgetPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />

        {/* Chat Window Route */}
       <Route
  path="/chat/:sessionId"
  element={
    <ProtectedRoute>
      <Layout user={user} onLogout={handleLogout}>
        <ChatWindow user={user} />
      </Layout>
    </ProtectedRoute>
  }
/>


        {/* Admin Approval (Public) */}
        <Route path="/admin/approve/:token" element={<AdminApproval />} />

        {/* Protected Routes */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Layout user={user} onLogout={handleLogout}>
                <Dashboard user={user} />
              </Layout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/report"
          element={
            <ProtectedRoute>
              <Layout user={user} onLogout={handleLogout}>
                <Reports user={user} />
              </Layout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/history"
          element={
            <ProtectedRoute>
              <Layout user={user} onLogout={handleLogout}>
                <SearchHistory user={user} />
              </Layout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/audit"
          element={
            <ProtectedRoute>
              <Layout user={user} onLogout={handleLogout}>
                <AuditLogs user={user} />
              </Layout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/organization/dashboard"
          element={
            <RoleProtectedRoute allowedTypes={["organization"]}>
              <Layout user={user} onLogout={handleLogout}>
                <OrganizationDashboard user={user} />
              </Layout>
            </RoleProtectedRoute>
          }
        />

        {/* 404 Fallback */}
        <Route
          path="*"
          element={
            <div className="not-found">
              <h2>404 - Page Not Found</h2>
              <p>The page you're looking for doesn't exist.</p>
              <a href="/login">Go to Login</a>
            </div>
          }
        />
      </Routes>
    </Router>
  );
}

export default App;
