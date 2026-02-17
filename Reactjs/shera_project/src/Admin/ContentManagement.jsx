import React, { useState, useEffect } from 'react';
import { 
  Search, 
  CheckCircle, 
  XCircle, 
  Trash2, 
  Download,
  Filter,
  Mail,
  Eye,
  EyeOff,
  AlertCircle,
  Loader,
  Database
} from 'lucide-react';

const ContentManagement = () => {
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterVisibility, setFilterVisibility] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [datasets, setDatasets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(null);

  useEffect(() => {
    fetchDatasets();
  }, []);

  const fetchDatasets = async () => {
    setLoading(true);
    try {
      const response = await fetch('http://localhost:8080/api/datasets/all');
      const data = await response.json();
      setDatasets(data);
    } catch (error) {
      console.error('Error fetching datasets:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (datasetId) => {
    setActionLoading(`approve-${datasetId}`);
    try {
      const response = await fetch(`http://localhost:8080/api/datasets/${datasetId}/approve`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ adminId: 1 })
      });

      const data = await response.json();
      if (data.success) {
        fetchDatasets();
      }
    } catch (error) {
      console.error('Error approving dataset:', error);
    } finally {
      setActionLoading(null);
    }
  };

  const handleReject = async (datasetId) => {
    const reason = prompt('Enter rejection reason:') || 'Quality control failed';
    
    setActionLoading(`reject-${datasetId}`);
    try {
      const response = await fetch(`http://localhost:8080/api/datasets/${datasetId}/reject`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ adminId: '1', reason })
      });

      const data = await response.json();
      if (data.success) {
        fetchDatasets();
      }
    } catch (error) {
      console.error('Error rejecting dataset:', error);
    } finally {
      setActionLoading(null);
    }
  };

  const handleDownload = async (datasetId, datasetName) => {
    setActionLoading(`download-${datasetId}`);
    try {
      const secretKey = prompt('Enter secret key to download:');
      if (!secretKey) return;

      const response = await fetch(
        `http://localhost:8080/api/datasets/download/${datasetId}?secretKey=${secretKey}`
      );

      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = datasetName || 'dataset.csv';
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
      } else {
        alert('Failed to download dataset. Check your secret key.');
      }
    } catch (error) {
      console.error('Error downloading dataset:', error);
      alert('Error downloading dataset');
    } finally {
      setActionLoading(null);
    }
  };

  const handleDelete = async (datasetId) => {
    if (!window.confirm('Are you sure you want to delete this dataset?')) return;
    
    setActionLoading(`delete-${datasetId}`);
    try {
      const response = await fetch(`http://localhost:8080/api/datasets/${datasetId}`, {
        method: 'DELETE'
      });

      const data = await response.json();
      if (data.success) {
        fetchDatasets();
      }
    } catch (error) {
      console.error('Error deleting dataset:', error);
    } finally {
      setActionLoading(null);
    }
  };

  const filteredDatasets = () => {
    let filtered = datasets;

    if (filterStatus !== 'all') {
      filtered = filtered.filter(d => d.approvalStatus === filterStatus.toUpperCase());
    }

    if (filterVisibility !== 'all') {
      filtered = filtered.filter(d => d.visibility === filterVisibility.toUpperCase());
    }

    if (searchQuery) {
      filtered = filtered.filter(d => 
        d.datasetName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        d.uploadedBy?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        d.description?.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    return filtered;
  };

  const DatasetRow = ({ dataset }) => (
    <tr className="border-b border-slate-800 hover:bg-slate-800/30 transition-colors">
      <td className="px-6 py-4">
        <div>
          <p className="font-semibold text-white">{dataset.datasetName}</p>
          <p className="text-xs text-slate-400 mt-1 line-clamp-1">{dataset.description || 'No description'}</p>
        </div>
      </td>
      <td className="px-6 py-4">
        <div className="flex items-center space-x-1 text-sm text-slate-300">
          <Mail className="w-3 h-3 text-slate-400" />
          <span className="truncate max-w-[150px]">{dataset.uploadedBy}</span>
        </div>
      </td>
      <td className="px-6 py-4">
        <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold ${
          dataset.visibility === 'PUBLIC' 
            ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30'
            : 'bg-purple-500/20 text-purple-400 border border-purple-500/30'
        }`}>
          {dataset.visibility === 'PUBLIC' ? (
            <><Eye className="w-3 h-3 mr-1" /> Public</>
          ) : (
            <><EyeOff className="w-3 h-3 mr-1" /> Private</>
          )}
        </span>
      </td>
      <td className="px-6 py-4">
        <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold ${
          dataset.status === 'APPROVED' 
            ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
            : (dataset.status || 'PENDING') === 'PENDING'
            ? 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30'
            : 'bg-red-500/20 text-red-400 border border-red-500/30'
        }`}>
          {dataset.status || 'PENDING'}
        </span>
      </td>
      <td className="px-6 py-4 text-sm text-slate-400">
        {new Date(dataset.uploadedAt).toLocaleDateString()}
      </td>
      <td className="px-6 py-4">
        <div className="flex items-center space-x-2">
          {(dataset.status || 'PENDING') === 'PENDING' && (
            <>
              <button
                onClick={() => handleApprove(dataset.datasetId)}
                disabled={actionLoading === `approve-${dataset.datasetId}`}
                className="p-2 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 rounded-lg transition-all disabled:opacity-50"
                title="Approve"
              >
                {actionLoading === `approve-${dataset.datasetId}` ? (
                  <Loader className="w-4 h-4 animate-spin" />
                ) : (
                  <CheckCircle className="w-4 h-4" />
                )}
              </button>
              <button
                onClick={() => handleReject(dataset.datasetId)}
                disabled={actionLoading === `reject-${dataset.datasetId}`}
                className="p-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 rounded-lg transition-all disabled:opacity-50"
                title="Reject"
              >
                {actionLoading === `reject-${dataset.datasetId}` ? (
                  <Loader className="w-4 h-4 animate-spin" />
                ) : (
                  <XCircle className="w-4 h-4" />
                )}
              </button>
            </>
          )}
          <button
            onClick={() => handleDownload(dataset.datasetId, dataset.datasetName)}
            disabled={actionLoading === `download-${dataset.datasetId}`}
            className="p-2 bg-blue-500/10 hover:bg-blue-500/20 text-blue-400 rounded-lg transition-all disabled:opacity-50"
            title="Download"
          >
            {actionLoading === `download-${dataset.datasetId}` ? (
              <Loader className="w-4 h-4 animate-spin" />
            ) : (
              <Download className="w-4 h-4" />
            )}
          </button>
          <button
            onClick={() => handleDelete(dataset.datasetId)}
            disabled={actionLoading === `delete-${dataset.datasetId}`}
            className="p-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 rounded-lg transition-all disabled:opacity-50"
            title="Delete"
          >
            {actionLoading === `delete-${dataset.datasetId}` ? (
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
            Content Management
          </span>
        </h1>
        <p className="text-slate-400">Manage and approve uploaded datasets</p>
      </div>

      {/* Filters */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0 gap-4">
        <div className="flex items-center space-x-2 flex-wrap gap-2">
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
          
          <select
            value={filterVisibility}
            onChange={(e) => setFilterVisibility(e.target.value)}
            className="px-4 py-2 bg-slate-800/50 border border-slate-700 rounded-lg text-white focus:outline-none focus:border-emerald-500"
          >
            <option value="all">All Visibility</option>
            <option value="public">Public</option>
            <option value="private">Private</option>
          </select>
        </div>

        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search datasets..."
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
          ) : filteredDatasets().length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20">
              <Database className="w-12 h-12 text-slate-600 mb-4" />
              <p className="text-slate-400">No datasets found</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-slate-800/50">
                  <tr>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">
                      Dataset
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">
                      Owner
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">
                      Visibility
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">
                      Upload Date
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {filteredDatasets().map((dataset) => (
                    <DatasetRow key={dataset.datasetId} dataset={dataset} />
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

export default ContentManagement;