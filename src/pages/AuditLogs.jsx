import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { saveAs } from 'file-saver';
import '../styles/AuditLog.css'; // Your CSS styles

const AuditLog = () => {
  const [logs, setLogs] = useState([]);
  const [filteredLogs, setFilteredLogs] = useState([]);
  const [filters, setFilters] = useState({
    email: '',
    eventType: '',
    date: '',
  });
  const [currentPage, setCurrentPage] = useState(1);
  const recordsPerPage = 10;
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchAuditLogs = async () => {
      try {
        const response = await axios.get('/api/audit/logs');
        const data = response.data.logs || [];
        setLogs(data);
        setFilteredLogs(data);
      } catch (err) {
        setError('Error fetching audit logs');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchAuditLogs();
  }, []);

  useEffect(() => {
    const filtered = logs.filter((log) => {
      const matchesEmail = log.user_email
        .toLowerCase()
        .includes(filters.email.toLowerCase());
      const matchesEventType = filters.eventType
        ? log.event_type === filters.eventType
        : true;

      const logDate = new Date(log.timestamp).toISOString().split('T')[0];
      const matchesDate = filters.date ? filters.date === logDate : true;

      return matchesEmail && matchesEventType && matchesDate;
    });

    setFilteredLogs(filtered);
    setCurrentPage(1); // Reset to first page on filter change
  }, [filters, logs]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFilters((prev) => ({ ...prev, [name]: value }));
  };

  const clearFilters = () => {
    setFilters({ email: '', eventType: '', date: '' });
  };

  const totalPages = Math.ceil(filteredLogs.length / recordsPerPage);
  const indexOfLastRecord = currentPage * recordsPerPage;
  const indexOfFirstRecord = indexOfLastRecord - recordsPerPage;
  const currentLogs = filteredLogs.slice(indexOfFirstRecord, indexOfLastRecord);

  const handlePageChange = (page) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
    }
  };

  const exportToCSV = () => {
    if (!logs.length) return;

    const headers = Object.keys(logs[0]).join(',');
    const rows = logs.map(log =>
      Object.values(log).map((value) => `"${value}"`).join(',')
    );
    const csv = [headers, ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    saveAs(blob, 'audit_logs.csv');
  };

  const exportToJSON = () => {
    if (!logs.length) return;

    const blob = new Blob([JSON.stringify(logs, null, 2)], { type: 'application/json' });
    saveAs(blob, 'audit_logs.json');
  };

  if (loading) return <p>Loading audit logs...</p>;
  if (error) return <p>{error}</p>;

  return (
    <div className="audit-log-container">
      <h2>Audit History</h2>

      {/* Filters */}
      <div className="filters">
        <input
          type="text"
          name="email"
          placeholder="Search by Email"
          value={filters.email}
          onChange={handleInputChange}
        />
        <select
          name="eventType"
          value={filters.eventType}
          onChange={handleInputChange}
        >
          <option value="">All Events</option>
          <option value="login">Login</option>
          <option value="send_otp">Send OTP</option>
          <option value="verify_otp">Verify OTP</option>
          <option value="reset_password">Reset Password</option>
        </select>
        <input
          type="date"
          name="date"
          value={filters.date}
          onChange={handleInputChange}
        />
        <button onClick={clearFilters}>Clear</button>

        {/* Export Dropdown */}
        <div className="export-dropdown">
          <button className="export-button">Export All ▾</button>
          <div className="export-options">
            <button onClick={exportToCSV}>Export as CSV</button>
            <button onClick={exportToJSON}>Export as JSON</button>
          </div>
        </div>
      </div>

      {/* Table */}
      {filteredLogs.length === 0 ? (
        <p>No audit logs found.</p>
      ) : (
        <div className="table-wrapper">
          <table className="audit-log-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Event</th>
                <th>Email</th>
                <th>User Type</th>
                <th>Success</th>
                <th>Message</th>
                <th>Timestamp</th>
              </tr>
            </thead>
            <tbody>
              {currentLogs.map((log) => (
                <tr key={log.id}>
                  <td>{log.id}</td>
                  <td>{log.event_type}</td>
                  <td>{log.user_email}</td>
                  <td>{log.user_type}</td>
                  <td>{log.success ? '✅' : '❌'}</td>
                  <td>{log.message}</td>
                  <td>{new Date(log.timestamp).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* Pagination */}
          <div className="pagination">
            <button onClick={() => handlePageChange(currentPage - 1)} disabled={currentPage === 1}>
              &laquo; Prev
            </button>
            <span>
              Page {currentPage} of {totalPages}
            </span>
            <button
              onClick={() => handlePageChange(currentPage + 1)}
              disabled={currentPage === totalPages}
            >
              Next &raquo;
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default AuditLog;
