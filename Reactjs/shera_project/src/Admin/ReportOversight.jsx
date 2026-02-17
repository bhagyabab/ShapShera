import React, { useState, useEffect } from 'react';
import { 
  Search, 
  Download, 
  Trash2, 
  Filter,
  Mail,
  Eye,
  AlertCircle,
  Loader,
  FileText,
  Calendar
} from 'lucide-react';
import axios from 'axios';

const ReportOversight = () => {
  const [filterRole, setFilterRole] = useState('all');
  const [filterType, setFilterType] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [reports, setReports] = useState([]);
  const [stats, setStats] = useState({
    total: 0,
    studentReports: 0,
    researcherReports: 0,
    detailedReports: 0,
    summaryReports: 0,
    standardReports: 0
  });
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(null);

  useEffect(() => {
    fetchReports();
  }, []);

  const fetchReports = async () => {
    setLoading(true);
    try {
      const response = await axios.get('http://localhost:8080/api/reports/all');
      const reportsData = response.data;
      
      console.log('✅ Fetched reports:', reportsData);
      
      // Log first report to see actual role field
      if (reportsData.length > 0) {
        console.log('📊 Sample report data:', reportsData[0]);
        console.log('📊 Role field value:', reportsData[0].role);
      }
      
      setReports(reportsData);

      // Calculate real stats with case-insensitive comparison
      const studentReports = reportsData.filter(r => 
        r.role?.toUpperCase() === 'STUDENT'
      ).length;
      
      const researcherReports = reportsData.filter(r => 
        r.role?.toUpperCase() === 'RESEARCHER'
      ).length;
      
      const detailedReports = reportsData.filter(r => 
        r.reportType?.toUpperCase() === 'DETAILED'
      ).length;
      
      const summaryReports = reportsData.filter(r => 
        r.reportType?.toUpperCase() === 'SUMMARY'
      ).length;
      
      const standardReports = reportsData.filter(r => 
        r.reportType?.toUpperCase() === 'STANDARD'
      ).length;

      console.log('📊 Stats:', {
        total: reportsData.length,
        studentReports,
        researcherReports,
        detailedReports,
        summaryReports,
        standardReports
      });

      setStats({
        total: reportsData.length,
        studentReports,
        researcherReports,
        detailedReports,
        summaryReports,
        standardReports
      });

    } catch (error) {
      console.error('❌ Error fetching reports:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleView = async (reportId) => {
    setActionLoading(`view-${reportId}`);
    try {
      // Find report in local state first
      const report = reports.find(r => r.reportId === reportId);
      
      if (report && report.s3Url) {
        window.open(report.s3Url, '_blank');
      } else if (report && report.localCsvPath) {
        // Try to view via backend endpoint
        const viewUrl = `http://localhost:8080/api/reports/${reportId}/view`;
        window.open(viewUrl, '_blank');
      } else {
        alert('Report URL not available');
      }
    } catch (error) {
      console.error('❌ Error viewing report:', error);
      alert('Error viewing report');
    } finally {
      setActionLoading(null);
    }
  };

  const handleDownload = async (reportId, reportName) => {
    setActionLoading(`download-${reportId}`);
    try {
      // Find report in local state
      const report = reports.find(r => r.reportId === reportId);
      
      if (report && report.s3Url) {
        // Download from S3
        const link = document.createElement('a');
        link.href = report.s3Url;
        link.download = reportName || 'report.csv';
        link.target = '_blank';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      } else if (report) {
        // Try backend download endpoint
        const downloadUrl = `http://localhost:8080/api/reports/${reportId}/download`;
        window.open(downloadUrl, '_blank');
      } else {
        alert('Report download URL not available');
      }
    } catch (error) {
      console.error('❌ Error downloading report:', error);
      alert('Error downloading report');
    } finally {
      setActionLoading(null);
    }
  };

  const handleDelete = async (reportId) => {
    if (!window.confirm('Are you sure you want to delete this report?')) return;
    
    setActionLoading(`delete-${reportId}`);
    try {
      await axios.delete(`http://localhost:8080/api/reports/${reportId}`);
      
      console.log('✅ Report deleted successfully');
      
      // Refresh reports list
      fetchReports();
      
      // Show success message
      alert('Report deleted successfully');
      
    } catch (error) {
      console.error('❌ Error deleting report:', error);
      alert('Failed to delete report: ' + (error.response?.data?.message || error.message));
    } finally {
      setActionLoading(null);
    }
  };

  const filteredReports = () => {
    let filtered = reports;

    if (filterRole !== 'all') {
      filtered = filtered.filter(r => 
        r.role?.toUpperCase() === filterRole.toUpperCase()
      );
    }

    if (filterType !== 'all') {
      filtered = filtered.filter(r => 
        r.reportType?.toUpperCase() === filterType.toUpperCase()
      );
    }

    if (searchQuery) {
      filtered = filtered.filter(r => 
        r.reportName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        r.generatedBy?.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    return filtered;
  };

  const ReportRow = ({ report }) => (
    <tr className="border-b border-slate-800 hover:bg-slate-800/30 transition-colors">
      <td className="px-6 py-4">
        <div>
          <p className="font-semibold text-white">{report.reportName}</p>
          <div className="flex items-center space-x-2 mt-1">
            <span className={`px-2 py-0.5 rounded text-xs font-semibold ${
              report.reportType === 'DETAILED' 
                ? 'bg-purple-500/20 text-purple-400'
                : report.reportType === 'SUMMARY'
                ? 'bg-blue-500/20 text-blue-400'
                : 'bg-emerald-500/20 text-emerald-400'
            }`}>
              {report.reportType || 'STANDARD'}
            </span>
          </div>
        </div>
      </td>
      <td className="px-6 py-4">
        <div className="flex items-center space-x-1 text-sm text-slate-300">
          <Mail className="w-3 h-3 text-slate-400" />
          <span className="truncate max-w-[150px]">{report.generatedBy}</span>
        </div>
      </td>
      <td className="px-6 py-4">
        <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold ${
          report.role === 'STUDENT' 
            ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30'
            : report.role === 'RESEARCHER'
            ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
            : 'bg-purple-500/20 text-purple-400 border border-purple-500/30'
        }`}>
          {report.role || 'UNKNOWN'}
        </span>
      </td>
      <td className="px-6 py-4">
        <div className="flex items-center space-x-1 text-sm text-slate-400">
          <Calendar className="w-3 h-3" />
          <span>{new Date(report.generatedAt).toLocaleDateString()}</span>
        </div>
      </td>
      <td className="px-6 py-4 text-sm text-slate-400">
        {report.s3Url ? (
          <a 
            href={report.s3Url} 
            target="_blank" 
            rel="noopener noreferrer"
            className="text-emerald-400 hover:text-emerald-300 truncate block max-w-[150px]"
          >
            View S3 Link
          </a>
        ) : (
          <span className="text-slate-600">Not available</span>
        )}
      </td>
      <td className="px-6 py-4">
        <div className="flex items-center space-x-2">
          <button
            onClick={() => handleView(report.reportId)}
            disabled={actionLoading === `view-${report.reportId}` || !report.s3Url}
            className="p-2 bg-blue-500/10 hover:bg-blue-500/20 text-blue-400 rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            title="View Report"
          >
            {actionLoading === `view-${report.reportId}` ? (
              <Loader className="w-4 h-4 animate-spin" />
            ) : (
              <Eye className="w-4 h-4" />
            )}
          </button>
          <button
            onClick={() => handleDownload(report.reportId, report.reportName)}
            disabled={actionLoading === `download-${report.reportId}` || !report.s3Url}
            className="p-2 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            title="Download Report"
          >
            {actionLoading === `download-${report.reportId}` ? (
              <Loader className="w-4 h-4 animate-spin" />
            ) : (
              <Download className="w-4 h-4" />
            )}
          </button>
          <button
            onClick={() => handleDelete(report.reportId)}
            disabled={actionLoading === `delete-${report.reportId}`}
            className="p-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 rounded-lg transition-all disabled:opacity-50"
            title="Delete Report"
          >
            {actionLoading === `delete-${report.reportId}` ? (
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
      {/* Header */}
      <div>
        <h1 className="text-4xl font-black mb-2">
          <span className="bg-gradient-to-r from-emerald-400 to-blue-400 bg-clip-text text-transparent">
            Report Oversight
          </span>
        </h1>
        <p className="text-slate-400">Real-time report management from database</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="relative group">
          <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-2xl blur-xl opacity-20 group-hover:opacity-40 transition-opacity"></div>
          <div className="relative bg-slate-900/50 backdrop-blur-sm border border-blue-500/20 rounded-2xl p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-400 text-sm mb-1">Total Reports</p>
                {loading ? (
                  <div className="w-16 h-8 bg-slate-800 animate-pulse rounded"></div>
                ) : (
                  <p className="text-3xl font-black text-white">{stats.total}</p>
                )}
              </div>
              <FileText className="w-10 h-10 text-blue-400" />
            </div>
          </div>
        </div>

        <div className="relative group">
          <div className="absolute inset-0 bg-gradient-to-r from-emerald-500 to-teal-500 rounded-2xl blur-xl opacity-20 group-hover:opacity-40 transition-opacity"></div>
          <div className="relative bg-slate-900/50 backdrop-blur-sm border border-emerald-500/20 rounded-2xl p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-400 text-sm mb-1">Researcher Reports</p>
                {loading ? (
                  <div className="w-16 h-8 bg-slate-800 animate-pulse rounded"></div>
                ) : (
                  <p className="text-3xl font-black text-white">{stats.researcherReports}</p>
                )}
              </div>
              <FileText className="w-10 h-10 text-emerald-400" />
            </div>
          </div>
        </div>

        <div className="relative group">
          <div className="absolute inset-0 bg-gradient-to-r from-purple-500 to-pink-500 rounded-2xl blur-xl opacity-20 group-hover:opacity-40 transition-opacity"></div>
          <div className="relative bg-slate-900/50 backdrop-blur-sm border border-purple-500/20 rounded-2xl p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-400 text-sm mb-1">Student Reports</p>
                {loading ? (
                  <div className="w-16 h-8 bg-slate-800 animate-pulse rounded"></div>
                ) : (
                  <p className="text-3xl font-black text-white">{stats.studentReports}</p>
                )}
              </div>
              <FileText className="w-10 h-10 text-purple-400" />
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0 gap-4">
        <div className="flex items-center space-x-2 flex-wrap gap-2">
          <Filter className="w-5 h-5 text-slate-400" />
          <select
            value={filterRole}
            onChange={(e) => setFilterRole(e.target.value)}
            className="px-4 py-2 bg-slate-800/50 border border-slate-700 rounded-lg text-white focus:outline-none focus:border-emerald-500"
          >
            <option value="all">All Roles</option>
            <option value="student">Student</option>
            <option value="researcher">Researcher</option>
          </select>
          
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="px-4 py-2 bg-slate-800/50 border border-slate-700 rounded-lg text-white focus:outline-none focus:border-emerald-500"
          >
            <option value="all">All Types</option>
            <option value="detailed">Detailed</option>
            <option value="summary">Summary</option>
            <option value="standard">Standard</option>
          </select>
        </div>

        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search reports..."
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
          ) : filteredReports().length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20">
              <AlertCircle className="w-12 h-12 text-slate-600 mb-4" />
              <p className="text-slate-400">No reports found</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-slate-800/50">
                  <tr>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">
                      Report Name
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">
                      Creator
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">
                      Role
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">
                      Date
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">
                      S3 URL
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {filteredReports().map((report) => (
                    <ReportRow key={report.reportId} report={report} />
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

export default ReportOversight;