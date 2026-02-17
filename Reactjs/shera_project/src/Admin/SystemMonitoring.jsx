import React, { useState, useEffect } from 'react';
import {
  Activity,
  TrendingUp,
  Database,
  Zap,
  HardDrive,
  Users,
  FileText,
  BarChart3,
  Loader,
  Clock
} from 'lucide-react';

const SystemMonitoring = () => {
  const [stats, setStats] = useState({
    totalPredictions: 0,
    totalUsers: 0,
    totalDatasets: 0,
    totalReports: 0
  });

  const [loading, setLoading] = useState(true);
  const [activityLogs, setActivityLogs] = useState([]);
  const [systemMetrics, setSystemMetrics] = useState({
    avgResponseTime: 0,
    successRate: 0,
    energyEfficiency: 0,
    s3Usage: { used: 0, total: 0 },
    mlAccuracy: 0
  });

  // Fetch system metrics
  const fetchSystemMetrics = async () => {
    try {
      const metrics = await fetch('http://localhost:8080/api/system/metrics')
        .then(res => res.json())
        .catch(() => ({}));

      setSystemMetrics({
        avgResponseTime: metrics.avgResponseTime || 0,
        successRate: metrics.successRate || 0,
        energyEfficiency: metrics.energyEfficiency || 0,
        s3Usage: metrics.s3Usage || { used: 0, total: 0 },
        mlAccuracy: metrics.mlAccuracy || 0
      });
    } catch (error) {
      console.error('Error fetching system metrics:', error);
    }
  };
  useEffect(() => {
    fetchSystemStats();
    fetchSystemMetrics();
  }, []);



  const fetchSystemStats = async () => {
    setLoading(true);
    try {
      const [predictions, students, researchers, datasets, reports] = await Promise.all([
        fetch('http://localhost:8080/api/predictions/all').then(r => r.json()).catch(() => []),
        fetch('http://localhost:8080/api/admin/users/students').then(r => r.json()).catch(() => []),
        fetch('http://localhost:8080/api/admin/users/researchers').then(r => r.json()).catch(() => []),
        fetch('http://localhost:8080/api/datasets/all').then(r => r.json()).catch(() => []),
        fetch('http://localhost:8080/api/reports/all').then(r => r.json()).catch(() => [])
      ]);

      setStats({
        totalPredictions: predictions.length,
        totalUsers: students.length + researchers.length,
        totalDatasets: datasets.length,
        totalReports: reports.length
      });

      // Generate activity logs from recent data
      const logs = [
        ...predictions.slice(0, 3).map(p => ({
          type: 'prediction',
          message: `New prediction created`,
          user: p.email || 'Unknown',
          timestamp: p.createdAt || new Date().toISOString()
        })),
        ...datasets.slice(0, 3).map(d => ({
          type: 'dataset',
          message: `Dataset uploaded: ${d.datasetName}`,
          user: d.uploadedBy || 'Unknown',
          timestamp: d.uploadedAt || new Date().toISOString()
        })),
        ...reports.slice(0, 3).map(r => ({
          type: 'report',
          message: `Report generated: ${r.reportName}`,
          user: r.generatedBy || 'Unknown',
          timestamp: r.generatedAt || new Date().toISOString()
        }))
      ].sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp)).slice(0, 10);

      setActivityLogs(logs);
    } catch (error) {
      console.error('Error fetching system stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const StatCard = ({ icon: Icon, title, value, color, subtitle }) => (
    <div className="relative group">
      <div className={`absolute inset-0 bg-gradient-to-r ${color} rounded-2xl blur-xl opacity-20 group-hover:opacity-40 transition-opacity`}></div>
      <div className="relative bg-slate-900/50 backdrop-blur-sm border border-emerald-500/20 rounded-2xl p-6 hover:border-emerald-500/50 transition-all">
        <div className="flex items-start justify-between mb-4">
          <div className={`w-12 h-12 bg-gradient-to-r ${color} rounded-xl flex items-center justify-center`}>
            <Icon className="w-6 h-6 text-white" />
          </div>
          {loading ? (
            <div className="w-16 h-8 bg-slate-800 animate-pulse rounded"></div>
          ) : (
            <div className="text-3xl font-black text-white">{value}</div>
          )}
        </div>
        <h3 className="text-slate-400 font-semibold mb-1">{title}</h3>
        {subtitle && <p className="text-xs text-slate-500">{subtitle}</p>}
      </div>
    </div>
  );

  const getActivityIcon = (type) => {
    switch (type) {
      case 'prediction':
        return <Activity className="w-4 h-4 text-blue-400" />;
      case 'dataset':
        return <Database className="w-4 h-4 text-emerald-400" />;
      case 'report':
        return <FileText className="w-4 h-4 text-purple-400" />;
      default:
        return <Activity className="w-4 h-4 text-slate-400" />;
    }
  };

  const getActivityColor = (type) => {
    switch (type) {
      case 'prediction':
        return 'bg-blue-500/10 border-blue-500/30';
      case 'dataset':
        return 'bg-emerald-500/10 border-emerald-500/30';
      case 'report':
        return 'bg-purple-500/10 border-purple-500/30';
      default:
        return 'bg-slate-500/10 border-slate-500/30';
    }
  };

  const formatTimestamp = (timestamp) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diff = Math.floor((now - date) / 1000); // seconds

    if (diff < 60) return `${diff}s ago`;
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
    return date.toLocaleDateString();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-4xl font-black mb-2">
          <span className="bg-gradient-to-r from-emerald-400 to-blue-400 bg-clip-text text-transparent">
            System Monitoring
          </span>
        </h1>
        <p className="text-slate-400">Monitor system performance and activity</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          icon={Activity}
          title="Total Predictions"
          value={stats.totalPredictions}
          color="from-blue-500 to-cyan-500"
          subtitle="ML model executions"
        />
        <StatCard
          icon={Users}
          title="Total Users"
          value={stats.totalUsers}
          color="from-emerald-500 to-teal-500"
          subtitle="Active accounts"
        />
        <StatCard
          icon={Database}
          title="Total Datasets"
          value={stats.totalDatasets}
          color="from-purple-500 to-pink-500"
          subtitle="Uploaded files"
        />
        <StatCard
          icon={FileText}
          title="Total Reports"
          value={stats.totalReports}
          color="from-orange-500 to-red-500"
          subtitle="Generated reports"
        />
      </div>

      {/* Activity Logs */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Activity */}
        <div className="relative">
          <div className="absolute inset-0 bg-gradient-to-r from-emerald-500 to-blue-500 rounded-2xl blur-xl opacity-20"></div>
          <div className="relative bg-slate-900/50 backdrop-blur-sm border border-emerald-500/20 rounded-2xl p-6">
            <h2 className="text-2xl font-bold mb-4 flex items-center space-x-2">
              <Activity className="w-6 h-6 text-emerald-400" />
              <span>Recent Activity</span>
            </h2>

            {loading ? (
              <div className="flex items-center justify-center py-10">
                <Loader className="w-8 h-8 text-emerald-400 animate-spin" />
              </div>
            ) : activityLogs.length === 0 ? (
              <div className="text-center py-10 text-slate-400">
                No recent activity
              </div>
            ) : (
              <div className="space-y-3 max-h-96 overflow-y-auto">
                {activityLogs.map((log, index) => (
                  <div
                    key={index}
                    className={`p-4 rounded-xl border ${getActivityColor(log.type)} transition-all hover:bg-opacity-20`}
                  >
                    <div className="flex items-start space-x-3">
                      <div className="mt-0.5">
                        {getActivityIcon(log.type)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm text-white font-medium">{log.message}</p>
                        <div className="flex items-center space-x-2 mt-1">
                          <p className="text-xs text-slate-400 truncate">{log.user}</p>
                          <span className="text-xs text-slate-500">•</span>
                          <p className="text-xs text-slate-500">{formatTimestamp(log.timestamp)}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* System Health */}
        <div className="relative">
          <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-purple-500 rounded-2xl blur-xl opacity-20"></div>
          <div className="relative bg-slate-900/50 backdrop-blur-sm border border-blue-500/20 rounded-2xl p-6">
            <h2 className="text-2xl font-bold mb-4 flex items-center space-x-2">
              <BarChart3 className="w-6 h-6 text-blue-400" />
              <span>System Health</span>
            </h2>

            <div className="space-y-6">
              {/* API Status */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-slate-400">API Status</span>
                  <div className="flex items-center space-x-2">
                    <div className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse"></div>
                    <span className="text-emerald-400 font-semibold">Operational</span>
                  </div>
                </div>
                <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
                  <div className="h-full w-full bg-gradient-to-r from-emerald-500 to-teal-500"></div>
                </div>
              </div>

              {/* Database */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-slate-400">Database</span>
                  <div className="flex items-center space-x-2">
                    <div className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse"></div>
                    <span className="text-emerald-400 font-semibold">Connected</span>
                  </div>
                </div>
                <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
                  <div className="h-full w-full bg-gradient-to-r from-blue-500 to-cyan-500"></div>
                </div>
              </div>

              {/* S3 Storage */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-slate-400">S3 Storage</span>
                  <div className="flex items-center space-x-2">
                    <div className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse"></div>
                    <span className="text-emerald-400 font-semibold">Active</span>
                  </div>
                </div>
                <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
                  <div className="h-full w-[45%] bg-gradient-to-r from-purple-500 to-pink-500"></div>
                </div>
                <p className="text-xs text-slate-500 mt-1">2.4 GB / 5 GB used</p>
              </div>

              {/* ML Model */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-slate-400">ML Model</span>
                  <div className="flex items-center space-x-2">
                    <div className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse"></div>
                    <span className="text-emerald-400 font-semibold">96.8% Accuracy</span>
                  </div>
                </div>
                <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
                  <div className="h-full w-[97%] bg-gradient-to-r from-orange-500 to-red-500"></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Performance Metrics */}
      <div className="relative">
        <div className="absolute inset-0 bg-gradient-to-r from-purple-500 to-pink-500 rounded-2xl blur-xl opacity-20"></div>
        <div className="relative bg-slate-900/50 backdrop-blur-sm border border-purple-500/20 rounded-2xl p-6">
          <h2 className="text-2xl font-bold mb-4 flex items-center space-x-2">
            <TrendingUp className="w-6 h-6 text-purple-400" />
            <span>Performance Metrics</span>
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Avg Response Time */}
            <div className="p-4 bg-slate-800/50 rounded-xl">
              <div className="flex items-center justify-between mb-2">
                <span className="text-slate-400 text-sm">Avg Response Time</span>
                <Clock className="w-4 h-4 text-emerald-400" />
              </div>
              <p className="text-2xl font-black text-white">
                {systemMetrics.avgResponseTime}s
              </p>
              <p className="text-xs text-slate-500 mt-1">SHAP latency</p>
            </div>

            {/* Success Rate */}
            <div className="p-4 bg-slate-800/50 rounded-xl">
              <div className="flex items-center justify-between mb-2">
                <span className="text-slate-400 text-sm">Success Rate</span>
                <Activity className="w-4 h-4 text-blue-400" />
              </div>
              <p className="text-2xl font-black text-white">
                {systemMetrics.successRate}%
              </p>
              <p className="text-xs text-slate-500 mt-1">API calls</p>
            </div>

            {/* Energy Efficiency */}
            <div className="p-4 bg-slate-800/50 rounded-xl">
              <div className="flex items-center justify-between mb-2">
                <span className="text-slate-400 text-sm">Energy Efficiency</span>
                <Zap className="w-4 h-4 text-yellow-400" />
              </div>
              <p className="text-2xl font-black text-white">
                {systemMetrics.energyEfficiency}%
              </p>
              <p className="text-xs text-slate-500 mt-1">Reduction achieved</p>
            </div>

            {/* S3 Storage */}
            <div className="p-4 bg-slate-800/50 rounded-xl">
              <div className="flex items-center justify-between mb-2">
                <span className="text-slate-400 text-sm">S3 Storage</span>
              </div>
              <p className="text-2xl font-black text-white">
                {systemMetrics.s3Usage.used} GB / {systemMetrics.s3Usage.total} GB
              </p>
              <p className="text-xs text-slate-500 mt-1">Used / Total Storage</p>
            </div>

            {/* ML Model Accuracy */}
            <div className="p-4 bg-slate-800/50 rounded-xl">
              <div className="flex items-center justify-between mb-2">
                <span className="text-slate-400 text-sm">ML Model Accuracy</span>
              </div>
              <span className="text-2xl font-black text-white">
                {systemMetrics.mlAccuracy}%
              </span>
              <p className="text-xs text-slate-500 mt-1">Current accuracy</p>
            </div>
          </div>
        </div>
      </div>

    </div>
  );
};

export default SystemMonitoring;