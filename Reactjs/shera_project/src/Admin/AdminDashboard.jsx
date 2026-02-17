import React, { useState, useEffect } from 'react';
import {
  Users,
  Database,
  FileText,
  Activity,
  TrendingUp,
  CheckCircle,
  Clock,
  AlertCircle,
  Zap,
  BarChart3,
  Loader
} from 'lucide-react';
import axios from 'axios';

const AdminDashboard = () => {
  const [stats, setStats] = useState({
    students: { total: 0, approved: 0, pending: 0 },
    researchers: { total: 0, approved: 0, pending: 0 },
    datasets: { total: 0, approved: 0, pending: 0 },
    predictions: { total: 0, avgVMs: 0, avgPower: 0, avgConfidence: 0 },
    reports: { total: 0, studentReports: 0, researcherReports: 0 }
  });
  const [loading, setLoading] = useState(true);
  const [recentActivities, setRecentActivities] = useState([]);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      // Fetch all real data from backend
      const [
        studentsRes,
        researchersRes,
        datasetsRes,
        predictionsRes,
        reportsRes,
        recentPredictionsRes
      ] = await Promise.all([
        axios.get('http://localhost:8080/api/admin/users/students').catch(() => ({ data: [] })),
        axios.get('http://localhost:8080/api/admin/users/researchers').catch(() => ({ data: [] })),
        axios.get('http://localhost:8080/api/datasets/all').catch(() => ({ data: [] })),
        axios.get('http://localhost:8080/api/predictions/all').catch(() => ({ data: [] })),
        axios.get('http://localhost:8080/api/reports/all').catch(() => ({ data: [] })),
        axios.get('http://localhost:8080/api/predictions/recent').catch(() => ({ data: [] }))
      ]);

      const students = studentsRes.data;
      const researchers = researchersRes.data;
      const datasets = datasetsRes.data;
      const predictions = predictionsRes.data;
      const reports = reportsRes.data;
      const recentPredictions = recentPredictionsRes.data;

      // Calculate prediction stats
      const avgVMs = predictions.length > 0
        ? predictions.reduce((sum, p) => sum + (p.numberOfVMs || 0), 0) / predictions.length
        : 0;

      const avgPower = predictions.length > 0
        ? predictions.reduce((sum, p) => sum + (p.energyAfter || 0), 0) / predictions.length
        : 0;

      const avgConfidence = predictions.length > 0
        ? predictions.reduce((sum, p) => sum + (p.confidenceScore || 0), 0) / predictions.length
        : 0;

      // Set activities
      setRecentActivities(recentPredictions);

      // Set stats
      setStats({
        students: {
          total: students.length,
          approved: students.filter(s => s.status === 'APPROVED').length,
          pending: students.filter(s => s.status === 'PENDING').length
        },
        researchers: {
          total: researchers.length,
          approved: researchers.filter(r => r.status === 'APPROVED').length,
          pending: researchers.filter(r => r.status === 'PENDING').length
        },
        datasets: {
          total: datasets.length,
          approved: datasets.filter(d => d.status === 'APPROVED').length,
          pending: datasets.filter(d => d.status === 'PENDING').length
        },
        predictions: {
          total: predictions.length,
          avgVMs: Math.round(avgVMs * 10) / 10,
          avgPower: Math.round(avgPower * 10) / 10,
          avgConfidence: Math.round(avgConfidence * 10) / 10
        },
        reports: {
          total: reports.length,
          studentReports: reports.filter(r => r.role === 'STUDENT').length,
          researcherReports: reports.filter(r => r.role === 'RESEARCHER').length
        }
      });

    } catch (error) {
      console.error('❌ Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const StatCard = ({ icon: Icon, title, value, subStats, color, loading }) => (
    <div className="relative group">
      <div className={`absolute inset-0 bg-gradient-to-r ${color} rounded-2xl blur-xl opacity-20 group-hover:opacity-40 transition-opacity`}></div>
      <div className="relative bg-slate-900/50 backdrop-blur-sm border border-emerald-500/20 rounded-2xl p-6 hover:border-emerald-500/50 transition-all">
        <div className="flex items-start justify-between mb-4">
          <div className={`w-12 h-12 bg-gradient-to-r ${color} rounded-xl flex items-center justify-center`}>
            <Icon className="w-6 h-6 text-white" />
          </div>
          {loading ? (
            <div className="w-12 h-8 bg-slate-800 animate-pulse rounded"></div>
          ) : (
            <div className="text-3xl font-black text-white">{value}</div>
          )}
        </div>
        <h3 className="text-slate-400 font-semibold mb-3">{title}</h3>
        {subStats && !loading && (
          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center space-x-2 text-emerald-400">
              <CheckCircle className="w-4 h-4" />
              <span>{subStats.approved} Approved</span>
            </div>
            <div className="flex items-center space-x-2 text-yellow-400">
              <Clock className="w-4 h-4" />
              <span>{subStats.pending} Pending</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-4xl font-black mb-2">
          <span className="bg-gradient-to-r from-emerald-400 to-blue-400 bg-clip-text text-transparent">
            Dashboard
          </span>
        </h1>
        <p className="text-slate-400">Real-time SHERA system analytics</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <StatCard
          icon={Users}
          title="Total Students"
          value={stats.students.total}
          subStats={{ approved: stats.students.approved, pending: stats.students.pending }}
          color="from-blue-500 to-cyan-500"
          loading={loading}
        />
        <StatCard
          icon={Users}
          title="Total Researchers"
          value={stats.researchers.total}
          subStats={{ approved: stats.researchers.approved, pending: stats.researchers.pending }}
          color="from-emerald-500 to-teal-500"
          loading={loading}
        />
        <StatCard
          icon={Database}
          title="Total Datasets"
          value={stats.datasets.total}
          subStats={{ approved: stats.datasets.approved, pending: stats.datasets.pending }}
          color="from-purple-500 to-pink-500"
          loading={loading}
        />
        <StatCard
          icon={Activity}
          title="Total Predictions"
          value={stats.predictions.total}
          color="from-orange-500 to-red-500"
          loading={loading}
        />
        <StatCard
          icon={FileText}
          title="Total Reports"
          value={stats.reports.total}
          color="from-indigo-500 to-blue-500"
          loading={loading}
        />
        <StatCard
          icon={Zap}
          title="Avg Power (W)"
          value={stats.predictions.avgPower}
          color="from-yellow-500 to-orange-500"
          loading={loading}
        />
      </div>

      {/* Quick Actions */}
      <div className="relative">
        <div className="absolute inset-0 bg-gradient-to-r from-emerald-500 to-blue-500 rounded-2xl blur-xl opacity-20"></div>
        <div className="relative bg-slate-900/50 backdrop-blur-sm border border-emerald-500/20 rounded-2xl p-6">
          <h2 className="text-2xl font-bold mb-4 flex items-center space-x-2">
            <BarChart3 className="w-6 h-6 text-emerald-400" />
            <span>Quick Actions</span>
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {stats.students.pending > 0 && (
              <a
                href="/admin/users"
                className="p-4 bg-yellow-500/10 border border-yellow-500/30 rounded-xl hover:bg-yellow-500/20 transition-all group"
              >
                <div className="flex items-center justify-between mb-2">
                  <AlertCircle className="w-5 h-5 text-yellow-400" />
                  <span className="text-2xl font-black text-yellow-400">{stats.students.pending}</span>
                </div>
                <p className="text-sm text-slate-300 group-hover:text-white transition-colors">
                  Pending Students
                </p>
              </a>
            )}
            {stats.researchers.pending > 0 && (
              <a
                href="/admin/users"
                className="p-4 bg-yellow-500/10 border border-yellow-500/30 rounded-xl hover:bg-yellow-500/20 transition-all group"
              >
                <div className="flex items-center justify-between mb-2">
                  <AlertCircle className="w-5 h-5 text-yellow-400" />
                  <span className="text-2xl font-black text-yellow-400">{stats.researchers.pending}</span>
                </div>
                <p className="text-sm text-slate-300 group-hover:text-white transition-colors">
                  Pending Researchers
                </p>
              </a>
            )}
            {stats.datasets.pending > 0 && (
              <a
                href="/admin/content"
                className="p-4 bg-yellow-500/10 border border-yellow-500/30 rounded-xl hover:bg-yellow-500/20 transition-all group"
              >
                <div className="flex items-center justify-between mb-2">
                  <AlertCircle className="w-5 h-5 text-yellow-400" />
                  <span className="text-2xl font-black text-yellow-400">{stats.datasets.pending}</span>
                </div>
                <p className="text-sm text-slate-300 group-hover:text-white transition-colors">
                  Pending Datasets
                </p>
              </a>
            )}
            <a
              href="/admin/monitoring"
              className="p-4 bg-emerald-500/10 border border-emerald-500/30 rounded-xl hover:bg-emerald-500/20 transition-all group"
            >
              <div className="flex items-center justify-between mb-2">
                <TrendingUp className="w-5 h-5 text-emerald-400" />
                <span className="text-2xl font-black text-emerald-400">{stats.predictions.total}</span>
              </div>
              <p className="text-sm text-slate-300 group-hover:text-white transition-colors">
                View System Stats
              </p>
            </a>
          </div>
        </div>
      </div>

      {/* System Health & Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* System Health */}
        <div className="relative">
          <div className="absolute inset-0 bg-gradient-to-r from-emerald-500 to-teal-500 rounded-2xl blur-xl opacity-20"></div>
          <div className="relative bg-slate-900/50 backdrop-blur-sm border border-emerald-500/20 rounded-2xl p-6">
            <h3 className="text-xl font-bold mb-4 flex items-center space-x-2">
              <CheckCircle className="w-5 h-5 text-emerald-400" />
              <span>System Health</span>
            </h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-slate-400">ONNX Models</span>
                <div className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse"></div>
                  <span className="text-emerald-400 font-semibold">Active</span>
                </div>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Database</span>
                <div className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse"></div>
                  <span className="text-emerald-400 font-semibold">Connected</span>
                </div>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400">S3 Storage</span>
                <div className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse"></div>
                  <span className="text-emerald-400 font-semibold">Active</span>
                </div>
              </div>
              <div className="pt-3 border-t border-slate-700">
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">Avg Confidence</span>
                  <span className="text-white font-semibold">{stats.predictions.avgConfidence}%</span>
                </div>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Avg VMs</span>
                <span className="text-white font-semibold">{stats.predictions.avgVMs}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="relative">
          <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-purple-500 rounded-2xl blur-xl opacity-20"></div>
          <div className="relative bg-slate-900/50 backdrop-blur-sm border border-blue-500/20 rounded-2xl p-6">
            <h3 className="text-xl font-bold mb-4 flex items-center space-x-2">
              <Activity className="w-5 h-5 text-blue-400" />
              <span>Recent Activity</span>
            </h3>
            <div className="space-y-3 text-sm max-h-48 overflow-y-auto">
              {loading ? (
                <div className="flex items-center justify-center py-4">
                  <Loader className="w-6 h-6 text-blue-400 animate-spin" />
                </div>
              ) : recentActivities.length === 0 ? (
                <p className="text-slate-500 text-sm text-center py-4">No recent activity</p>
              ) : (
                recentActivities.map((activity, index) => (
                  <div key={activity.predictionId || index} className="flex items-start space-x-3 p-2 bg-slate-800/30 rounded-lg">
                    <div className="w-2 h-2 bg-blue-400 rounded-full mt-1.5"></div>
                    <div className="flex-1">
                      <p className="text-white">
                        Prediction #{activity.predictionId} - {activity.numberOfVMs} VMs
                      </p>
                      <div className="flex items-center space-x-2 mt-1">
                        <span className="text-xs text-slate-400">{activity.userEmail}</span>
                        <span className="text-xs text-slate-600">•</span>
                        <span className="text-xs text-blue-400">{activity.efficiencyLabel}</span>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>

      {/* ML Stats */}
      <div className="relative">
        <div className="absolute inset-0 bg-gradient-to-r from-purple-500 to-pink-500 rounded-2xl blur-xl opacity-20"></div>
        <div className="relative bg-slate-900/50 backdrop-blur-sm border border-purple-500/20 rounded-2xl p-6">
          <h3 className="text-xl font-bold mb-4">ONNX Model Performance</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center">
              <p className="text-slate-400 text-sm mb-1">Total Predictions</p>
              <p className="text-3xl font-black text-purple-400">{stats.predictions.total}</p>
            </div>
            <div className="text-center">
              <p className="text-slate-400 text-sm mb-1">Avg VMs</p>
              <p className="text-3xl font-black text-blue-400">{stats.predictions.avgVMs}</p>
            </div>
            <div className="text-center">
              <p className="text-slate-400 text-sm mb-1">Avg Power</p>
              <p className="text-3xl font-black text-yellow-400">{stats.predictions.avgPower}W</p>
            </div>
            <div className="text-center">
              <p className="text-slate-400 text-sm mb-1">Confidence</p>
              <p className="text-3xl font-black text-emerald-400">{stats.predictions.avgConfidence}%</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;