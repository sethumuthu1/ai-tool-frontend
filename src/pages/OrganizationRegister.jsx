import React, { useState } from 'react';
import axios from "axios";
import "../styles/Register.css";
import { useNavigate } from "react-router-dom";

const OrganizationRegister = () => {
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    organizationDomain: "",
    phone: "",
    password: "",
    confirmPassword: "",
  });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
    setError("");
    setSuccess("");
  };

  const validateForm = () => {
    if (!formData.firstName.trim()) {
      setError("First name is required");
      return false;
    }
    if (!formData.lastName.trim()) {
      setError("Last name is required");
      return false;
    }
    if (!formData.email.trim()) {
      setError("Email is required");
      return false;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      setError("Please enter a valid email address");
      return false;
    }
    if (!formData.organizationDomain.trim()) {
      setError("Organization domain is required");
      return false;
    }
    if (formData.password.length < 6) {
      setError("Password must be at least 6 characters long");
      return false;
    }
    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match");
      return false;
    }
    return true;
  };

  const handleSubmit = async (e) => {
  e.preventDefault();

  if (!validateForm()) return;

  setLoading(true);
  setError("");
  setSuccess("");

  try {
    const response = await axios.post(
      "http://localhost:5000/api/organizations",
      {
        first_name: formData.firstName,
        last_name: formData.lastName,
        email: formData.email,
        organization_domain: formData.organizationDomain,
        phone: formData.phone,
        password: formData.password,
      }
    );

    if (response.data.success) {
      setSuccess("Organization registered successfully.");
      setFormData({
        firstName: "",
        lastName: "",
        email: "",
        organizationDomain: "",
        phone: "",
        password: "",
        confirmPassword: "",
      });

      // ⏳ Navigate to login after 3 seconds
      setTimeout(() => {
        navigate("/login");
      }, 3000);
    } else {
      setError("Registration failed. Please try again.");
    }
  } catch (error) {
    if (error.response && error.response.data) {
      setError(error.response.data.message || "Registration failed");
    } else {
      setError("Network error. Please try again.");
    }
  } finally {
    setLoading(false);
  }
};


  const switchToLogin = () => {
    navigate("/login");
  };

  return (
    <div className="register-container">
      <div className="register-form">
        <div className="register-header">
          <div className="register-icon">
            <svg
              className="icon"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z"
              />
            </svg>
          </div>
          <h2>Register Your Organization</h2>
          <p>Fill in the details below to register your organization</p>
        </div>

        {error && (
          <div className="message error-message">
            <svg
              className="message-icon"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div className="message success-message">
            <svg
              className="message-icon"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            <span>{success}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="form">

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="firstName">First name *</label>
              <input
                id="firstName"
                name="firstName"
                type="text"
                required
                value={formData.firstName}
                onChange={handleChange}
                placeholder="First name"
              />
            </div>
            <div className="form-group">
              <label htmlFor="lastName">Last name *</label>
              <input
                id="lastName"
                name="lastName"
                type="text"
                required
                value={formData.lastName}
                onChange={handleChange}
                placeholder="Last name"
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="email">Email address *</label>
            <input
              id="email"
              name="email"
              type="email"
              required
              value={formData.email}
              onChange={handleChange}
              placeholder="Enter your email"
            />
          </div>

          <div className="form-group">
            <label htmlFor="organizationDomain">Organization domain *</label>
            <input
              id="organizationDomain"
              name="organizationDomain"
              type="text"
              required
              value={formData.organizationDomain}
              onChange={handleChange}
              placeholder="example.com"
            />
          </div>

          <div className="form-group">
            <label htmlFor="phone">Phone</label>
            <input
              id="phone"
              name="phone"
              type="tel"
              value={formData.phone}
              onChange={handleChange}
              placeholder="Phone number"
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="password">Password *</label>
              <input
                id="password"
                name="password"
                type={showPassword ? "text" : "password"}
                required
                value={formData.password}
                onChange={handleChange}
                placeholder="Password (min 6 chars)"
              />
              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>

            <div className="form-group">
              <label htmlFor="confirmPassword">Confirm password *</label>
              <input
                id="confirmPassword"
                name="confirmPassword"
                type={showConfirmPassword ? "text" : "password"}
                required
                value={formData.confirmPassword}
                onChange={handleChange}
                placeholder="Confirm password"
              />
              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              >
                {showConfirmPassword ? "Hide" : "Show"}
              </button>
            </div>
          </div>

          <button type="submit" disabled={loading} className="submit-btn">
            {loading ? "Registering..." : "Register Organization"}
          </button>
        </form>

        <div className="form-footer">
          <p>
            Already have an account?{" "}
            <button onClick={switchToLogin} className="link-btn">
              Sign in
            </button>
          </p>
        </div>
      </div>
    </div>
  );
};

export default OrganizationRegister;
