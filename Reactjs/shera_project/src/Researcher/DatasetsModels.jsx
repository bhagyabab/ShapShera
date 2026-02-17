import React, { useState, useEffect } from 'react';
import {
  Database,
  Upload,
  Download,
  Trash2,
  Eye,
  EyeOff,
  CheckCircle,
  Clock,
  XCircle,
  Loader,
  AlertCircle,
  Search,
  BarChart3,
  TrendingUp,
  Activity
} from 'lucide-react';
import axios from 'axios';

const DatasetsModels = () => {
  const [activeTab, setActiveTab] = useState('datasets');
  const [datasets, setDatasets] = useState([]);
  const [modelStats, setModelStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');

  const user = JSON.parse(sessionStorage.getItem('user') || '{}');

  useEffect(() => {
    if (activeTab === 'datasets') {
      fetchDatasets();
    } else {
      fetchModelStats();
    }
  }, [activeTab]);

  const fetchDatasets = async () => {
    if (!user || !user.email) {
      setError('Please log in to view datasets');
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);
    
    try {
      const [userDatasets, publicDatasets] = await Promise.all([
        axios.get(`http://localhost:8080/api/datasets/user/${user.email}`),
        axios.get('http://localhost:8080/api/datasets/public')
      ]);

      const combined = [
        ...userDatasets.data.map(d => ({ ...d, isOwner: true })),
        ...publicDatasets.data.filter(d => d.uploadedBy !== user.email).map(d => ({ ...d, isOwner: false }))
      ];

      setDatasets(combined);
      setLoading(false);
      
    } catch (err) {
      console.error('❌ Error fetching datasets:', err);
      setError('Failed to load datasets. Ensure backend is running.');
      setLoading(false);
    }
  };

  const fetchModelStats = async () => {
    setLoading(true);
    setError(null);
    
    try {
      // ✅ FIXED: Fetch from /api/datasets/model-stats
      const response = await axios.get('http://localhost:8080/api/datasets/model-stats');
      setModelStats(response.data);
      setLoading(false);
      
    } catch (err) {
      console.error('❌ Error fetching model stats:', err);
      setError('Failed to load model statistics');
      setLoading(false);
    }
  };

  const handleUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!file.name.endsWith('.csv')) {
      setError('Please upload a CSV file');
      return;
    }

    const datasetName = prompt('Enter dataset name:');
    if (!datasetName) return;

    const visibility = window.confirm('Make this dataset public? (Cancel for Private)') ? 'PUBLIC' : 'PRIVATE';
    
    const secretKey = prompt('Enter encryption key (remember this for downloads):');
    if (!secretKey) {
      alert('Encryption key is required');
      return;
    }

    setLoading(true);
    setError(null);
    
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('email', user.email);
      formData.append('role', user.role || 'RESEARCHER');
      formData.append('datasetName', datasetName);
      formData.append('description', `Uploaded by ${user.email}`);
      formData.append('visibility', visibility);
      formData.append('secretKey', secretKey);

      const response = await axios.post('http://localhost:8080/api/datasets/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      if (response.data.success) {
        alert('✅ Dataset uploaded successfully!');
        fetchDatasets();
      } else {
        setError(response.data.message);
        setLoading(false);
      }
      
    } catch (err) {
      console.error('❌ Upload error:', err);
      setError(err.response?.data?.message || 'Failed to upload dataset');
      setLoading(false);
    }
  };

  const handleDownload = async (datasetId, datasetName) => {
    const secretKey = prompt('Enter the encryption key:');
    if (!secretKey) return;

    try {
      const response = await axios.get(
        `http://localhost:8080/api/datasets/download/${datasetId}?secretKey=${secretKey}`,
        { responseType: 'blob' }
      );

      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.download = datasetName + '.csv';
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      
    } catch (err) {
      console.error('❌ Download error:', err);
      alert('Failed to download. Check your encryption key.');
    }
  };

  const handleDelete = async (datasetId) => {
    if (!window.confirm('Delete this dataset? This cannot be undone.')) return;

    try {
      const response = await axios.delete(`http://localhost:8080/api/datasets/${datasetId}`);
      
      if (response.data.success) {
        alert('✅ Dataset deleted successfully');
        fetchDatasets();
      } else {
        alert('❌ ' + response.data.message);
      }
      
    } catch (err) {
      console.error('❌ Delete error:', err);
      alert('Failed to delete dataset');
    }
  };

  const formatFileSize = (bytes) => {
    if (!bytes) return 'N/A';
    const mb = bytes / (1024 * 1024);
    return mb < 1 ? `${(bytes / 1024).toFixed(1)} KB` : `${mb.toFixed(2)} MB`;
  };

  const filteredDatasets = datasets.filter(d =>
    d.datasetName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    d.description?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-8">
      {/* HEADER */}
      <div>
        <h1 className="text-4xl font-black mb-2">
          <span className="bg-gradient-to-r from-cyan-400 to-purple-400 bg-clip-text text-transparent">
            Datasets & Models
          </span>
        </h1>
        <p className="text-slate-400">Manage datasets and view ML model performance</p>
      </div>

      {/* TABS */}
      <div className="flex space-x-4">
        <button
          onClick={() => setActiveTab('datasets')}
          className={`flex items-center space-x-2 px-6 py-3 rounded-lg font-bold transition ${
            activeTab === 'datasets'
              ? 'bg-gradient-to-r from-cyan-500 to-blue-500 text-white'
              : 'bg-slate-800/50 text-slate-400 hover:text-cyan-400'
          }`}
        >
          <Database size={20} />
          <span>My Datasets</span>
        </button>
        <button
          onClick={() => setActiveTab('models')}
          className={`flex items-center space-x-2 px-6 py-3 rounded-lg font-bold transition ${
            activeTab === 'models'
              ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white'
              : 'bg-slate-800/50 text-slate-400 hover:text-purple-400'
          }`}
        >
          <BarChart3 size={20} />
          <span>Model Stats</span>
        </button>
      </div>

      {/* ERROR */}
      {error && (
        <div className="p-4 bg-red-950/50 border border-red-500/50 rounded-xl flex items-center space-x-3">
          <AlertCircle className="w-5 h-5 text-red-400" />
          <p className="text-red-400">{error}</p>
        </div>
      )}

      {/* ==================== DATASETS TAB ==================== */}
      {activeTab === 'datasets' && (
        <div className="space-y-6">
          {/* UPLOAD */}
          <div className="relative group">
            <div className="absolute inset-0 bg-gradient-to-r from-cyan-500 to-blue-500 rounded-2xl blur-xl opacity-20"></div>
            <div className="relative bg-slate-900/50 backdrop-blur-sm border border-cyan-500/20 rounded-2xl p-8">
              <h2 className="text-xl font-bold mb-4 flex items-center space-x-2">
                <Upload className="w-6 h-6 text-cyan-400" />
                <span>Upload Dataset</span>
              </h2>

              <div className="border-2 border-dashed border-slate-700 rounded-xl p-8 text-center hover:border-cyan-500 transition">
                <Upload className="w-12 h-12 text-slate-600 mx-auto mb-3" />
                <p className="text-slate-300 mb-2">Upload CSV Dataset</p>
                <p className="text-slate-500 text-sm mb-4">Encrypted & stored in AWS S3 (Max 50 MB)</p>
                <input
                  type="file"
                  accept=".csv"
                  onChange={handleUpload}
                  className="hidden"
                  id="dataset-upload"
                  disabled={loading}
                />
                <label
                  htmlFor="dataset-upload"
                  className={`inline-block px-6 py-3 bg-gradient-to-r from-cyan-500 to-blue-500 text-white font-bold rounded-lg cursor-pointer hover:shadow-xl transition ${
                    loading ? 'opacity-50 cursor-not-allowed' : ''
                  }`}
                >
                  {loading ? 'Uploading...' : 'Choose File'}
                </label>
              </div>
            </div>
          </div>

          {/* SEARCH */}
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search datasets..."
              className="w-full pl-10 pr-4 py-2 bg-slate-800/50 border border-slate-700 rounded-lg text-white focus:outline-none focus:border-cyan-500"
            />
          </div>

          {/* DATASETS LIST */}
          <div className="relative">
            <div className="absolute inset-0 bg-gradient-to-r from-cyan-500 to-purple-500 rounded-2xl blur-xl opacity-10"></div>
            <div className="relative bg-slate-900/50 backdrop-blur-sm border border-cyan-500/20 rounded-2xl overflow-hidden">
              {loading ? (
                <div className="flex items-center justify-center py-20">
                  <Loader className="w-8 h-8 text-cyan-400 animate-spin" />
                </div>
              ) : filteredDatasets.length === 0 ? (
                <div className="text-center py-20">
                  <Database className="w-16 h-16 text-slate-600 mx-auto mb-4" />
                  <p className="text-slate-400">No datasets found</p>
                  <p className="text-slate-500 text-sm mt-2">Upload your first dataset to get started</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-slate-800/50">
                      <tr>
                        <th className="px-6 py-4 text-left text-xs font-semibold text-slate-400 uppercase">Name</th>
                        <th className="px-6 py-4 text-left text-xs font-semibold text-slate-400 uppercase">Size</th>
                        <th className="px-6 py-4 text-left text-xs font-semibold text-slate-400 uppercase">Owner</th>
                        <th className="px-6 py-4 text-left text-xs font-semibold text-slate-400 uppercase">Visibility</th>
                        <th className="px-6 py-4 text-left text-xs font-semibold text-slate-400 uppercase">Status</th>
                        <th className="px-6 py-4 text-left text-xs font-semibold text-slate-400 uppercase">Date</th>
                        <th className="px-6 py-4 text-left text-xs font-semibold text-slate-400 uppercase">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredDatasets.map((dataset) => (
                        <tr key={dataset.datasetId} className="border-b border-slate-800 hover:bg-slate-800/30 transition">
                          <td className="px-6 py-4">
                            <p className="font-semibold text-white">{dataset.datasetName}</p>
                            <p className="text-xs text-slate-400">{dataset.description}</p>
                          </td>
                          <td className="px-6 py-4 text-sm text-slate-300">
                            {formatFileSize(dataset.fileSizeBytes)}
                          </td>
                          <td className="px-6 py-4 text-sm text-slate-300">
                            {dataset.isOwner ? <span className="text-blue-400 font-semibold">You</span> : dataset.uploadedBy}
                          </td>
                          <td className="px-6 py-4">
                            <span className={`inline-flex items-center px-2 py-1 rounded text-xs font-semibold ${
                              dataset.visibility === 'PUBLIC'
                                ? 'bg-blue-500/20 text-blue-400'
                                : 'bg-purple-500/20 text-purple-400'
                            }`}>
                              {dataset.visibility === 'PUBLIC' ? <Eye className="w-3 h-3 mr-1" /> : <EyeOff className="w-3 h-3 mr-1" />}
                              {dataset.visibility}
                            </span>
                          </td>
                          <td className="px-6 py-4">
                            <span className={`inline-flex items-center px-2 py-1 rounded text-xs font-semibold ${
                              dataset.status === 'APPROVED'
                                ? 'bg-emerald-500/20 text-emerald-400'
                                : dataset.status === 'PENDING'
                                ? 'bg-yellow-500/20 text-yellow-400'
                                : 'bg-red-500/20 text-red-400'
                            }`}>
                              {dataset.status === 'APPROVED' && <CheckCircle className="w-3 h-3 mr-1" />}
                              {dataset.status === 'PENDING' && <Clock className="w-3 h-3 mr-1" />}
                              {dataset.status === 'REJECTED' && <XCircle className="w-3 h-3 mr-1" />}
                              {dataset.status}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-sm text-slate-400">
                            {new Date(dataset.uploadedAt).toLocaleDateString()}
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex items-center space-x-2">
                              <button
                                onClick={() => handleDownload(dataset.datasetId, dataset.datasetName)}
                                className="p-2 bg-blue-500/10 hover:bg-blue-500/20 text-blue-400 rounded-lg transition"
                                title="Download"
                              >
                                <Download className="w-4 h-4" />
                              </button>
                              {dataset.isOwner && (
                                <button
                                  onClick={() => handleDelete(dataset.datasetId)}
                                  className="p-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 rounded-lg transition"
                                  title="Delete"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ==================== MODELS TAB ==================== */}
      {activeTab === 'models' && (
        <div className="relative">
          <div className="absolute inset-0 bg-gradient-to-r from-purple-500 to-pink-500 rounded-2xl blur-xl opacity-20"></div>
          <div className="relative bg-slate-900/50 backdrop-blur-sm border border-purple-500/20 rounded-2xl p-8">
            <h2 className="text-2xl font-bold mb-6">Random Forest Model Performance</h2>

            {loading ? (
              <div className="flex items-center justify-center py-20">
                <Loader className="w-8 h-8 text-purple-400 animate-spin" />
              </div>
            ) : modelStats && modelStats.hasData ? (
              <div className="space-y-6">
                {/* KEY METRICS */}
                <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
                  <div className="p-6 bg-gradient-to-br from-blue-950/50 to-cyan-950/50 rounded-xl border border-blue-500/30">
                    <div className="flex items-center justify-between mb-2">
                      <p className="text-slate-400 text-sm">Total Predictions</p>
                      <Database className="w-5 h-5 text-blue-400" />
                    </div>
                    <p className="text-4xl font-black text-blue-400">{modelStats.totalPredictions}</p>
                  </div>

                  <div className="p-6 bg-gradient-to-br from-emerald-950/50 to-teal-950/50 rounded-xl border border-emerald-500/30">
                    <div className="flex items-center justify-between mb-2">
                      <p className="text-slate-400 text-sm">Avg Confidence</p>
                      <TrendingUp className="w-5 h-5 text-emerald-400" />
                    </div>
                    <p className="text-4xl font-black text-emerald-400">{modelStats.avgAccuracy}%</p>
                  </div>

                  <div className="p-6 bg-gradient-to-br from-purple-950/50 to-pink-950/50 rounded-xl border border-purple-500/30">
                    <div className="flex items-center justify-between mb-2">
                      <p className="text-slate-400 text-sm">Avg VMs</p>
                      <Activity className="w-5 h-5 text-purple-400" />
                    </div>
                    <p className="text-4xl font-black text-purple-400">{modelStats.avgVMs}</p>
                  </div>

                  <div className="p-6 bg-gradient-to-br from-orange-950/50 to-red-950/50 rounded-xl border border-orange-500/30">
                    <div className="flex items-center justify-between mb-2">
                      <p className="text-slate-400 text-sm">Response Time</p>
                      <Clock className="w-5 h-5 text-orange-400" />
                    </div>
                    <p className="text-4xl font-black text-orange-400">{modelStats.avgResponseTime}s</p>
                  </div>
                </div>

                {/* SECONDARY METRICS */}
                <div className="grid md:grid-cols-2 gap-6">
                  <div className="p-6 bg-gradient-to-r from-blue-950/30 to-cyan-950/30 rounded-xl border border-blue-500/20">
                    <h3 className="text-lg font-bold text-blue-400 mb-4">Performance Metrics</h3>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-slate-400">Avg Power Consumption:</span>
                        <span className="text-white font-mono">{modelStats.avgPowerConsumption} W</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">Model Variance (RMSE):</span>
                        <span className="text-white font-mono">{modelStats.rmse}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">Model Status:</span>
                        <span className="text-emerald-400 font-bold">✓ Active</span>
                      </div>
                    </div>
                  </div>

                  <div className="p-6 bg-gradient-to-r from-purple-950/30 to-pink-950/30 rounded-xl border border-purple-500/20">
                    <h3 className="text-lg font-bold text-purple-400 mb-4">Model Information</h3>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-slate-400">Algorithm:</span>
                        <span className="text-white font-mono">{modelStats.modelInfo.algorithm}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">Framework:</span>
                        <span className="text-white font-mono">{modelStats.modelInfo.framework}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">Explainability:</span>
                        <span className="text-white font-mono">{modelStats.modelInfo.explainability}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-center py-20">
                <BarChart3 className="w-16 h-16 text-slate-600 mx-auto mb-4" />
                <p className="text-slate-400 mb-2">No predictions yet</p>
                <p className="text-slate-500 text-sm">Make some predictions to see model statistics</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default DatasetsModels;