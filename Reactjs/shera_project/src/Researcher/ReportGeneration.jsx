import React, { useState, useEffect } from 'react';
import {
  FileText,
  Download,
  Eye,
  Trash2,
  Plus,
  Loader,
  AlertCircle,
  CheckCircle,
  Search,
  Calendar
} from 'lucide-react';
import axios from 'axios';

const ReportGeneration = () => {
  const [reports, setReports] = useState([]);
  const [predictions, setPredictions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [showModal, setShowModal] = useState(false);

  const [newReport, setNewReport] = useState({
    reportName: '',
    reportType: 'STANDARD',
    predictionIds: []
  });

  const user = JSON.parse(sessionStorage.getItem('user'));

  useEffect(() => {
    fetchReports();
    fetchPredictions();
  }, []);

  const fetchReports = async () => {
    if (!user || !user.email) {
      setError('Please log in');
      setLoading(false);
      return;
    }

    try {
      const response = await axios.get(`http://localhost:8080/api/reports/user/${user.email}`);
      setReports(response.data);
      setLoading(false);
    } catch (err) {
      console.error('Error fetching reports:', err);
      setError('Failed to load reports');
      setLoading(false);
    }
  };

  const fetchPredictions = async () => {
    if (!user || !user.email) return;

    try {
      const response = await axios.get(`http://localhost:8080/api/predictions/user/${user.email}`);
      setPredictions(response.data);
    } catch (err) {
      console.error('Error fetching predictions:', err);
    }
  };

  const handleGenerate = async () => {
    if (!newReport.reportName) {
      setError('Report name is required');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await axios.post('http://localhost:8080/api/reports/generate', {
        reportName: newReport.reportName,
        reportType: newReport.reportType,
        email: user.email,
        role: 'RESEARCHER',
        predictionIds: newReport.predictionIds.join(',')
      });

      if (response.data.success) {
        setSuccess('Report generated successfully!');
        fetchReports();
        setShowModal(false);
        setNewReport({ reportName: '', reportType: 'STANDARD', predictionIds: [] });
      } else {
        setError(response.data.message || 'Failed to generate report');
      }
      setLoading(false);
    } catch (err) {
      console.error('Generate error:', err);
      setError(err.response?.data?.message || 'Failed to generate report');
      setLoading(false);
    }
  };

  const handleView = async (reportId) => {
    try {
      const response = await axios.get(`http://localhost:8080/api/reports/${reportId}`);
      if (response.data.s3Url) {
        window.open(response.data.s3Url, '_blank');
      } else {
        alert('Report URL not available');
      }
    } catch (err) {
      console.error('View error:', err);
      alert('Failed to view report');
    }
  };

  const handleDownload = async (reportId, reportName) => {
    try {
      const response = await axios.get(`http://localhost:8080/api/reports/${reportId}`);
      if (response.data.s3Url) {
        const link = document.createElement('a');
        link.href = response.data.s3Url;
        link.download = reportName || 'report.pdf';
        document.body.appendChild(link);
        link.click();
        link.remove();
      } else {
        alert('Download URL not available');
      }
    } catch (err) {
      console.error('Download error:', err);
      alert('Failed to download');
    }
  };

  const handleDelete = async (reportId) => {
    if (!window.confirm('Delete this report?')) return;

    try {
      await axios.delete(`http://localhost:8080/api/reports/${reportId}`);
      setSuccess('Report deleted');
      fetchReports();
    } catch (err) {
      console.error('Delete error:', err);
      setError('Failed to delete');
    }
  };

  const togglePrediction = (predId) => {
    setNewReport(prev => ({
      ...prev,
      predictionIds: prev.predictionIds.includes(predId)
        ? prev.predictionIds.filter(id => id !== predId)
        : [...prev.predictionIds, predId]
    }));
  };

  const filteredReports = reports.filter(r =>
    r.reportName?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-8">
      {/* HEADER */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-black mb-2">
            <span className="bg-gradient-to-r from-emerald-400 to-teal-400 bg-clip-text text-transparent">
              Report Generation
            </span>
          </h1>
          <p className="text-slate-400">Create research reports with SHAP insights</p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="flex items-center space-x-2 px-6 py-3 bg-gradient-to-r from-emerald-500 to-teal-500 text-white font-bold rounded-lg hover:shadow-xl transition"
        >
          <Plus className="w-5 h-5" />
          <span>Generate Report</span>
        </button>
      </div>

      {error && (
        <div className="p-4 bg-red-950/50 border border-red-500/50 rounded-xl flex items-center space-x-3">
          <AlertCircle className="w-5 h-5 text-red-400" />
          <p className="text-red-400">{error}</p>
        </div>
      )}

      {success && (
        <div className="p-4 bg-emerald-950/50 border border-emerald-500/50 rounded-xl flex items-center space-x-3">
          <CheckCircle className="w-5 h-5 text-emerald-400" />
          <p className="text-emerald-400">{success}</p>
        </div>
      )}

      {/* SEARCH */}
      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search reports..."
          className="w-full pl-10 pr-4 py-2 bg-slate-800/50 border border-slate-700 rounded-lg text-white focus:outline-none focus:border-emerald-500"
        />
      </div>

      {/* REPORTS LIST */}
      <div className="relative">
        <div className="absolute inset-0 bg-gradient-to-r from-emerald-500 to-teal-500 rounded-2xl blur-xl opacity-10"></div>
        <div className="relative bg-slate-900/50 backdrop-blur-sm border border-emerald-500/20 rounded-2xl overflow-hidden">
          {loading ? (
            <div className="flex items-center justify-center py-20">
              <Loader className="w-8 h-8 text-emerald-400 animate-spin" />
            </div>
          ) : filteredReports.length === 0 ? (
            <div className="text-center py-20">
              <FileText className="w-16 h-16 text-slate-600 mx-auto mb-4" />
              <p className="text-slate-400 text-lg mb-2">No reports yet</p>
              <p className="text-slate-500 text-sm">Generate your first report</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-slate-800/50">
                  <tr>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-slate-400 uppercase">Name</th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-slate-400 uppercase">Type</th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-slate-400 uppercase">Date</th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-slate-400 uppercase">S3 URL</th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-slate-400 uppercase">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredReports.map((report) => (
                    <tr key={report.reportId} className="border-b border-slate-800 hover:bg-slate-800/30 transition">
                      <td className="px-6 py-4">
                        <p className="font-semibold text-white">{report.reportName}</p>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-2 py-1 rounded text-xs font-semibold ${
                          report.reportType === 'DETAILED'
                            ? 'bg-purple-500/20 text-purple-400'
                            : report.reportType === 'SUMMARY'
                            ? 'bg-blue-500/20 text-blue-400'
                            : 'bg-emerald-500/20 text-emerald-400'
                        }`}>
                          {report.reportType}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center space-x-2 text-sm text-slate-400">
                          <Calendar className="w-4 h-4" />
                          <span>{new Date(report.generatedAt).toLocaleDateString()}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm">
                        {report.s3Url ? (
                          <a
                            href={report.s3Url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-emerald-400 hover:text-emerald-300 truncate block max-w-[200px]"
                          >
                            View S3
                          </a>
                        ) : (
                          <span className="text-slate-600">N/A</span>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center space-x-2">
                          <button
                            onClick={() => handleView(report.reportId)}
                            disabled={!report.s3Url}
                            className="p-2 bg-blue-500/10 hover:bg-blue-500/20 text-blue-400 rounded-lg transition disabled:opacity-50"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDownload(report.reportId, report.reportName)}
                            disabled={!report.s3Url}
                            className="p-2 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 rounded-lg transition disabled:opacity-50"
                          >
                            <Download className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(report.reportId)}
                            className="p-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 rounded-lg transition"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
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

      {/* MODAL */}
      {showModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="relative max-w-2xl w-full">
            <div className="absolute inset-0 bg-gradient-to-r from-emerald-500 to-teal-500 rounded-2xl blur-xl opacity-30"></div>
            <div className="relative bg-slate-900 border border-emerald-500/30 rounded-2xl p-8">
              <h2 className="text-2xl font-bold mb-6">Generate Report</h2>

              <div className="space-y-4 mb-6">
                <div>
                  <label className="block text-slate-300 font-semibold mb-2">Report Name</label>
                  <input
                    type="text"
                    value={newReport.reportName}
                    onChange={(e) => setNewReport({ ...newReport, reportName: e.target.value })}
                    placeholder="e.g., Q4 Energy Analysis"
                    className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-semibold mb-2">Type</label>
                  <select
                    value={newReport.reportType}
                    onChange={(e) => setNewReport({ ...newReport, reportType: e.target.value })}
                    className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none focus:border-emerald-500"
                  >
                    <option value="STANDARD">Standard</option>
                    <option value="DETAILED">Detailed</option>
                    <option value="SUMMARY">Summary</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-300 font-semibold mb-2">
                    Select Predictions ({newReport.predictionIds.length} selected)
                  </label>
                  <div className="max-h-48 overflow-y-auto bg-slate-800/50 rounded-lg p-4 border border-slate-700">
                    {predictions.length === 0 ? (
                      <p className="text-slate-400 text-sm">No predictions available</p>
                    ) : (
                      predictions.slice(0, 10).map((pred) => (
                        <label
                          key={pred.predictionId}
                          className="flex items-center space-x-3 py-2 cursor-pointer hover:bg-slate-700/50 rounded px-2"
                        >
                          <input
                            type="checkbox"
                            checked={newReport.predictionIds.includes(pred.predictionId)}
                            onChange={() => togglePrediction(pred.predictionId)}
                            className="w-4 h-4"
                          />
                          <span className="text-white text-sm">
                            Prediction #{pred.predictionId} - {pred.efficiencyLabel} ({new Date(pred.predictedAt).toLocaleDateString()})
                          </span>
                        </label>
                      ))
                    )}
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-end space-x-4">
                <button
                  onClick={() => {
                    setShowModal(false);
                    setNewReport({ reportName: '', reportType: 'STANDARD', predictionIds: [] });
                  }}
                  className="px-6 py-3 bg-slate-800 border border-slate-700 rounded-lg font-semibold hover:bg-slate-700 transition"
                >
                  Cancel
                </button>
                <button
                  onClick={handleGenerate}
                  disabled={loading || !newReport.reportName}
                  className="px-6 py-3 bg-gradient-to-r from-emerald-500 to-teal-500 text-white font-bold rounded-lg hover:shadow-xl transition disabled:opacity-50 flex items-center space-x-2"
                >
                  {loading ? (
                    <>
                      <Loader className="w-5 h-5 animate-spin" />
                      <span>Generating...</span>
                    </>
                  ) : (
                    <>
                      <FileText className="w-5 h-5" />
                      <span>Generate</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
export default ReportGeneration;