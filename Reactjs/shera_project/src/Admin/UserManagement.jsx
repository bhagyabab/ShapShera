import React, { useState, useEffect } from 'react';
import {
  Search,
  CheckCircle,
  XCircle,
  Trash2,
  Power,
  Filter,
  Mail,
  Building,
  BookOpen,
  AlertCircle,
  Loader
} from 'lucide-react';

const UserManagement = () => {
  const [activeTab, setActiveTab] = useState('students');
  const [filterStatus, setFilterStatus] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [students, setStudents] = useState([]);
  const [researchers, setResearchers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(null);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const [studentsRes, researchersRes] = await Promise.all([
        fetch('http://localhost:8080/api/admin/users/students'),
        fetch('http://localhost:8080/api/admin/users/researchers')
      ]);

      const studentsData = await studentsRes.json();
      const researchersData = await researchersRes.json();

      setStudents(studentsData);
      setResearchers(researchersData);
    } catch (error) {
      console.error('Error fetching users:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (userId, type) => {
    setActionLoading(`approve-${userId}`);
    try {
      const endpoint = type === 'student'
        ? `http://localhost:8080/api/admin/users/students/${userId}/approve`
        : `http://localhost:8080/api/admin/users/researchers/${userId}/approve`;

      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ adminId: 1 })
      });

      const data = await response.json();
      if (data.success) {
        fetchUsers();
      }
    } catch (error) {
      console.error('Error approving user:', error);
    } finally {
      setActionLoading(null);
    }
  };

  const handleReject = async (userId, type) => {
    setActionLoading(`reject-${userId}`);
    try {
      const endpoint = type === 'student'
        ? `http://localhost:8080/api/admin/users/students/${userId}/reject`
        : `http://localhost:8080/api/admin/users/researchers/${userId}/reject`;

      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ adminId: 1 })
      });

      const data = await response.json();
      if (data.success) {
        fetchUsers();
      }
    } catch (error) {
      console.error('Error rejecting user:', error);
    } finally {
      setActionLoading(null);
    }
  };

  const handleToggleStatus = async (userId, type) => {
    setActionLoading(`toggle-${userId}`);
    try {
      const endpoint = type === 'student'
        ? `http://localhost:8080/api/admin/users/students/${userId}/toggle`
        : `http://localhost:8080/api/admin/users/researchers/${userId}/toggle`;

      const response = await fetch(endpoint, { method: 'PUT' });
      const data = await response.json();
      if (data.success) {
        fetchUsers();
      }
    } catch (error) {
      console.error('Error toggling status:', error);
    } finally {
      setActionLoading(null);
    }
  };

  const handleDelete = async (userId, type) => {
    if (!window.confirm('Are you sure you want to delete this user?')) return;

    setActionLoading(`delete-${userId}`);
    try {
      const endpoint = type === 'student'
        ? `http://localhost:8080/api/admin/users/students/${userId}`
        : `http://localhost:8080/api/admin/users/researchers/${userId}`;

      const response = await fetch(endpoint, { method: 'DELETE' });
      const data = await response.json();
      if (data.success) {
        fetchUsers();
      }
    } catch (error) {
      console.error('Error deleting user:', error);
    } finally {
      setActionLoading(null);
    }
  };

  const filteredUsers = () => {
    const users = activeTab === 'students' ? students : researchers;

    let filtered = users;

    if (filterStatus !== 'all') {
      filtered = filtered.filter(
        u => u.status === filterStatus.toUpperCase()
      );
    }


    if (searchQuery) {
      filtered = filtered.filter(u =>
        u.fullName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        u.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        u.institution?.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    return filtered;
  };

  const UserRow = ({ user, type }) => (
    <tr className="border-b border-slate-800 hover:bg-slate-800/30 transition-colors">
      <td className="px-6 py-4">
        <div>
          <p className="font-semibold text-white">{user.fullName}</p>
          <div className="flex items-center space-x-1 text-xs text-slate-400 mt-1">
            <Mail className="w-3 h-3" />
            <span>{user.email}</span>
          </div>
        </div>
      </td>
      <td className="px-6 py-4">
        <div className="flex items-center space-x-2 text-sm text-slate-300">
          <Building className="w-4 h-4 text-slate-400" />
          <span>{user.institution || 'N/A'}</span>
        </div>
      </td>
      <td className="px-6 py-4">
        <div className="flex items-center space-x-2 text-sm text-slate-300">
          <BookOpen className="w-4 h-4 text-slate-400" />
          <span>{user.department || 'N/A'}</span>
        </div>
      </td>
      <td className="px-6 py-4">
        <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold ${user.status === 'APPROVED'
          ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
          : user.status === 'PENDING'
            ? 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30'
            : 'bg-red-500/20 text-red-400 border border-red-500/30'
          }`}>
          {user.status || 'PENDING'}
        </span>
      </td>
      <td className="px-6 py-4">
        <div className="flex items-center space-x-2">
          {user.status === 'PENDING' && (
            <>
              <button
                onClick={() => handleApprove(user.id
                  , type)}
                disabled={actionLoading === `approve-${user.id}`}
                className="p-2 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 rounded-lg transition-all disabled:opacity-50"
                title="Approve"
              >
                {actionLoading === `approve-${user.id}` ? (
                  <Loader className="w-4 h-4 animate-spin" />
                ) : (
                  <CheckCircle className="w-4 h-4" />
                )}
              </button>
              <button
                onClick={() => handleReject(user.id, type)}
                disabled={actionLoading === `reject-${user.id}`}
                className="p-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 rounded-lg transition-all disabled:opacity-50"
                title="Reject"
              >
                {actionLoading === `reject-${user.id}` ? (
                  <Loader className="w-4 h-4 animate-spin" />
                ) : (
                  <XCircle className="w-4 h-4" />
                )}
              </button>
            </>
          )}
          {user.status === 'APPROVED' && (
            <button
              onClick={() => handleToggleStatus(user.id, type)}
              disabled={actionLoading === `toggle-${user.id}`}
              className="p-2 bg-blue-500/10 hover:bg-blue-500/20 text-blue-400 rounded-lg transition-all disabled:opacity-50"
              title="Toggle Active Status"
            >
              {actionLoading === `toggle-${user.id}` ? (
                <Loader className="w-4 h-4 animate-spin" />
              ) : (
                <Power className="w-4 h-4" />
              )}
            </button>
          )}
          <button
            onClick={() => handleDelete(user.id, type)}
            disabled={actionLoading === `delete-${user.id}`}
            className="p-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 rounded-lg transition-all disabled:opacity-50"
            title="Delete User"
          >
            {actionLoading === `delete-${user.id}` ? (
              <Loader className="w-4 h-4 animate-spin" />
            ) : (
              <Trash2 className="w-4 h-4" />
            )}
          </button>
        </div>
      </td>
    </tr>
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-4xl font-black mb-2">
          <span className="bg-gradient-to-r from-emerald-400 to-blue-400 bg-clip-text text-transparent">
            User Management
          </span>
        </h1>
        <p className="text-slate-400">Manage student and researcher accounts</p>
      </div>

      {/* Tabs */}
      <div className="flex space-x-2 border-b border-slate-800">
        <button
          onClick={() => setActiveTab('students')}
          className={`px-6 py-3 font-semibold transition-all ${activeTab === 'students'
            ? 'border-b-2 border-emerald-400 text-emerald-400'
            : 'text-slate-400 hover:text-white'
            }`}
        >
          Students ({students.length})
        </button>
        <button
          onClick={() => setActiveTab('researchers')}
          className={`px-6 py-3 font-semibold transition-all ${activeTab === 'researchers'
            ? 'border-b-2 border-emerald-400 text-emerald-400'
            : 'text-slate-400 hover:text-white'
            }`}
        >
          Researchers ({researchers.length})
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0">
        <div className="flex items-center space-x-2">
          <Filter className="w-5 h-5 text-slate-400" />
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="px-4 py-2 bg-slate-800/50 border border-slate-700 rounded-lg text-white focus:outline-none focus:border-emerald-500"
          >
            <option value="all">All Status</option>
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
          </select>
        </div>

        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search users..."
            className="pl-10 pr-4 py-2 bg-slate-800/50 border border-slate-700 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 w-full md:w-64"
          />
        </div>
      </div>

      {/* Table */}
      <div className="relative">
        <div className="absolute inset-0 bg-gradient-to-r from-emerald-500 to-blue-500 rounded-2xl blur-xl opacity-10"></div>
        <div className="relative bg-slate-900/50 backdrop-blur-sm border border-emerald-500/20 rounded-2xl overflow-hidden">
          {loading ? (
            <div className="flex items-center justify-center py-20">
              <Loader className="w-8 h-8 text-emerald-400 animate-spin" />
            </div>
          ) : filteredUsers().length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20">
              <AlertCircle className="w-12 h-12 text-slate-600 mb-4" />
              <p className="text-slate-400">No users found</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-slate-800/50">
                  <tr>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">
                      User
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">
                      Institution
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">
                      Department
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {filteredUsers().map((user) => (
                    <UserRow
                      key={user.id}
                      user={user}
                      type={activeTab === 'students' ? 'student' : 'researcher'}
                    />
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default UserManagement;