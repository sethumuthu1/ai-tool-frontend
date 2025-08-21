import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/style.css";

const Header = ({ user, onLogout }) => {
  const [username, setUsername] = useState("");
  const navigate = useNavigate();
  const [showPopup, setShowPopup] = useState(false);
  const profileRef = useRef(null);

  const handleLogout = () => {
    // Clear all stored data
    localStorage.removeItem("authToken");
    localStorage.removeItem("userData");
    localStorage.removeItem("token");
    localStorage.removeItem("userToken");
    sessionStorage.clear();
    
    // Call parent logout handler
    if (onLogout) {
      onLogout();
    }
    
    navigate("/login");
  };

  useEffect(() => {
  const fetchUserData = async () => {
    if (user) {
      setUsername(`${user.first_name} ${user.last_name}` || "User");
      return;
    }

    const userData = localStorage.getItem("userData");
    const userType = localStorage.getItem("userType");

    if (userData) {
      try {
        const parsedUser = JSON.parse(userData);
        const name = `${parsedUser.first_name || ""} ${parsedUser.last_name || ""}`.trim();
        setUsername(name || "User");
        return;
      } catch (err) {
        console.error("Error parsing user data:", err);
      }
    }

    // If userType is "user", try fetching from API
    if (userType === "user") {
      const token = localStorage.getItem("token");
      if (token) {
        try {
          const response = await fetch(`http://localhost:5000/api/user/profile`, {
            headers: {
              Authorization: `Bearer ${token}`,
              'Content-Type': 'application/json',
            },
          });

          if (!response.ok) throw new Error("Failed to fetch user data");

          const result = await response.json();
          if (result.success && result.user) {
            const name = `${result.user.first_name || ""} ${result.user.last_name || ""}`.trim();
            setUsername(name || "User");
          }
        } catch (err) {
          console.error("Error fetching user data:", err);
          navigate("/login");
        }
      } else {
        navigate("/login");
      }
    }
  };

  fetchUserData();
}, [navigate, user]);



  useEffect(() => {
    const handleClickOutside = (event) => {
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setShowPopup(false);
      }
    };

    if (showPopup) {
      document.addEventListener("mousedown", handleClickOutside);
    } else {
      document.removeEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [showPopup]);

  return (
    <div className="header">
      <div
        className="user-profile"
        onClick={() => setShowPopup(!showPopup)}
        ref={profileRef}
      >
        <div className="avatar">{username.charAt(0)}</div>
        <span className="username">{username.split(" ")[0]}</span>

        {showPopup && (
          <div className="dropdown-menu" onClick={(e) => e.stopPropagation()}>
            <button className="dropdown-item logout" onClick={handleLogout}>
              Logout
            </button>
            <button
              className="dropdown-item cancel"
              onClick={() => setShowPopup(false)}
            >
              Cancel
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Header;