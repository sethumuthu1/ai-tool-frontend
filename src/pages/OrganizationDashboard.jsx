// import React, { useEffect, useState } from "react";

// function OrganizationDashboard() {
//   const [users, setUsers] = useState([]);

//   useEffect(() => {
//     const fetchUsers = async () => {
//       const token = localStorage.getItem("token");

//       if (!token) {
//         console.log("No token found");
//         return;
//       }

//       try {
//         const res = await fetch("http://localhost:5000/api/organization/users", {
//           method: "GET",
//           headers: {
//             "Content-Type": "application/json",
//             "Authorization": `Bearer ${token}`,
//           },
//         });

//         const data = await res.json();
//         console.log("Fetched users:", data);

//         if (data.success) {
//           setUsers(data.users); // ✅ Set fetched users
//         }
//       } catch (err) {
//         console.error("Error fetching users:", err);
//       }
//     };

//     fetchUsers();
//   }, []);

//   return (
//     <div>
//       <h2>Organization Users</h2>
//       <table border="1" cellPadding="10">
//         <thead>
//           <tr>
//             <th>#</th>
//             <th>First</th>
//             <th>Last</th>
//             <th>Email</th>
//             <th>Phone</th>
//             <th>Organization</th>
//           </tr>
//         </thead>
//         <tbody>
//           {users.length > 0 ? (
//             users.map((user, idx) => (
//               <tr key={user.id}>
//                 <td>{idx + 1}</td>
//                 <td>{user.first_name}</td>
//                 <td>{user.last_name}</td>
//                 <td>{user.email}</td>
//                 <td>{user.phone}</td>
//                 <td>{user.organization}</td>
//               </tr>
//             ))
//           ) : (
//             <tr>
//               <td colSpan="6">No users found.</td>
//             </tr>
//           )}
//         </tbody>
//       </table>
//     </div>
//   );
// }

// export default OrganizationDashboard;







import React, { useEffect, useState } from "react";
import axios from "axios";

const UserManagementPage = () => {
  const [activeTab, setActiveTab] = useState("pending");
  const [pendingUsers, setPendingUsers] = useState([]);
  const [approvedUsers, setApprovedUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [showModal, setShowModal] = useState(false);

  // Load lists on mount
  useEffect(() => {
    fetchPendingUsers();
    fetchApprovedUsers();
  }, []);

  const fetchPendingUsers = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/admin/pending-users");
      setPendingUsers(res.data.users);
    } catch (err) {
      console.error("Error fetching pending users:", err);
    }
  };

  const fetchApprovedUsers = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/admin/approved-users");
      setApprovedUsers(res.data.users);
    } catch (err) {
      console.error("Error fetching approved users:", err);
    }
  };

  const approveUser = async (email) => {
  const organizationEmail = localStorage.getItem("organizationEmail"); // updated from adminEmail

  if (!organizationEmail) {
    alert("Organization identity not found. Please log in again.");
    return;
  }

  try {
    await axios.post("http://localhost:5000/api/admin/approve-user", {
      email,
      organizationEmail, // renamed to match backend expectation
    });
    fetchPendingUsers();
    fetchApprovedUsers();
  } catch (err) {
    console.error("Error approving user:", err);
    alert("Failed to approve user");
  }
};



  const deleteUser = async (email, type) => {
    try {
      await axios.delete("http://localhost:5000/api/admin/delete-user", {
        data: { email, type },
      });
      if (type === "pending") fetchPendingUsers();
      else fetchApprovedUsers();
    } catch (err) {
      console.error("Error deleting user:", err);
      alert("Failed to delete user");
    }
  };

  const viewDetails = async (email) => {
  console.log("Loading details for email:", email);
  try {
    const res = await axios.get(`http://localhost:5000/api/admin/user-details?email=${encodeURIComponent(email)}`);
    setSelectedUser(res.data.user);
    setShowModal(true);
  } catch (err) {
    console.error("Error fetching details:", err);
    alert("Could not load user details");
  }
};


  const renderTable = (users, isPending) => (
    <table className="user-table">
      <thead>
        <tr><th>Email</th><th>Actions</th></tr>
      </thead>
      <tbody>
        {users.map(u => (
          <tr key={u.email}>
            <td>{u.email}</td>
            <td>
            {/* <button className="view-btn" onClick={() => viewDetails(u.email)}>View Details</button> */}



              {isPending && <button className="approve-btn" onClick={() => approveUser(u.email)}>Approve</button>}
              <button className="delete-btn" onClick={() => deleteUser(u.email, isPending ? "pending" : "approved")}>Delete</button>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );

  return (
    <div className="um-container">
      <h2>User Management</h2>
      <div className="tabs">
        <button className={`tab ${activeTab==="pending" ? "active":""}`} onClick={()=>setActiveTab("pending")}>Pending Users</button>
        <button className={`tab ${activeTab==="approved" ? "active":""}`} onClick={()=>setActiveTab("approved")}>Approved Users</button>
      </div>

      {activeTab === "pending" ? renderTable(pendingUsers, true) : renderTable(approvedUsers, false)}

      {showModal && selectedUser && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h3>User Details</h3>
            <p><strong>Name:</strong> {selectedUser.first_name} {selectedUser.last_name}</p>
            <p><strong>Email:</strong> {selectedUser.email}</p>
            <p><strong>Phone:</strong> {selectedUser.phone}</p>
            <p><strong>Org:</strong> {selectedUser.organization}</p>
            <p><strong>Registered:</strong> {new Date(selectedUser.registered_at).toLocaleString()}</p>
            {selectedUser.approved_at && <p><strong>Approved:</strong> {new Date(selectedUser.approved_at).toLocaleString()}</p>}
            <button className="close-btn" onClick={() => setShowModal(false)}>Close</button>
          </div>
        </div>
      )}

      <style jsx>{`
        .um-container {
          font-family: Arial, sans-serif;
          max-width: 900px;
          margin: 2rem auto;
          padding: 2rem;
          background: #ffffff;
          border-radius: 8px;
          box-shadow: 0 0 16px rgba(0,0,0,0.05);
        }
        h2 { text-align: center; margin-bottom: 1.5rem; color: #444; }
        .tabs { text-align: center; margin-bottom: 1.5rem; }
        .tab {
          margin: 0 0.5rem;
          padding: 0.5rem 1.2rem;
          border: 1px solid #ccc;
          background: #f8f8f8;
          border-radius: 25px;
          cursor: pointer;
          transition: background 0.2s;
        }
        .tab.active {
          background: #007bff;
          color: #fff;
          border-color: #007bff;
        }
        .tab:hover { background: #e2e6ea; }
        .user-table {
          width: 100%;
          border-collapse: collapse;
        }
        .user-table th, .user-table td {
          padding: 0.8rem 1rem;
          border-bottom: 1px solid #eee;
          text-align: left;
        }
        .user-table th {
          background: #f5f5f5;
          color: #333;
        }
        button {
          margin-right: 0.5rem;
          padding: 0.4rem 0.8rem;
          border: none;
          border-radius: 4px;
          cursor: pointer;
        }
        .view-btn { background: #17a2b8; color: white; }
        .approve-btn { background: #28a745; color: white; }
        .delete-btn { background: #dc3545; color: white; }
        .view-btn:hover { background: #138496; }
        .approve-btn:hover { background: #218838; }
        .delete-btn:hover { background: #c82333; }
        .modal-overlay {
          position: fixed; top:0; left:0; right:0; bottom:0;
          background: rgba(0,0,0,0.5);
          display: flex; justify-content:center; align-items:center;
        }
        .modal {
          background: white;
          padding: 2rem;
          border-radius: 6px;
          max-width: 400px;
          width: 90%;
          box-shadow: 0 4px 24px rgba(0,0,0,0.15);
        }
        .close-btn {
          background: #6c757d;
          color: white;
          margin-top: 1rem;
        }
        .close-btn:hover { background: #5a6268; }
      `}</style>
    </div>
  );
};

export default UserManagementPage;
