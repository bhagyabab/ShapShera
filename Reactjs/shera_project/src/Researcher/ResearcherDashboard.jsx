import React, { useEffect, useState } from 'react';
import {
  FlaskConical,
  Database,
  Eye,
  TrendingUp,
  Zap,
  Activity,
  AlertCircle,
  RefreshCw,
  Cpu,
  HardDrive,
  Network,
  BarChart3
} from 'lucide-react';
import axios from 'axios';

const ResearcherDashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [lastUpdate, setLastUpdate] = useState(null);

  const user = JSON.parse(sessionStorage.getItem('user') || '{}');

  useEffect(() => {
    fetchDashboardStats();
    const interval = setInterval(fetchDashboardStats, 30000);
    return () => clearInterval(interval);
  }, []);

  const fetchDashboardStats = async () => {
    if (!user || !user.email) {
      setError('Please log in to view dashboard');
      setLoading(false);
      return;
    }

    try {
      const response = await axios.get(`http://localhost:8080/api/stats/researcher/${user.email}`);
      setStats(response.data);
      setLastUpdate(new Date());
      setLoading(false);
      setError(null);
    } catch (err) {
      console.error('❌ Dashboard fetch error:', err);
      setError('Failed to load dashboard data');
      setLoading(false);
    }
  };

  const handleRefresh = () => {
    setLoading(true);
    fetchDashboardStats();
  };

  if (loading && !stats) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-blue-400 font-mono">Loading Dashboard...</p>
        </div>
      </div>
    );
  }

  if (error && !stats) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="bg-red-950/50 border border-red-500/50 rounded-xl p-8 max-w-md">
          <AlertCircle className="w-12 h-12 text-red-400 mx-auto mb-4" />
          <h3 className="text-xl font-bold text-red-400 text-center mb-2">Error Loading Dashboard</h3>
          <p className="text-slate-300 text-center mb-4">{error}</p>
          <button
            onClick={handleRefresh}
            className="w-full px-4 py-2 bg-blue-500 hover:bg-blue-600 rounded-lg font-semibold transition-colors"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black p-8">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-black mb-2">
            <span className="bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent">
              Researcher Dashboard
            </span>
          </h1>
          <p className="text-slate-400 font-mono text-sm">ML Research & SHAP Analysis</p>
        </div>
        <div className="flex items-center space-x-4">
          {lastUpdate && (
            <span className="text-slate-500 text-sm font-mono">
              Last updated: {lastUpdate.toLocaleTimeString()}
            </span>
          )}
          <button
            onClick={handleRefresh}
            disabled={loading}
            className="flex items-center space-x-2 px-4 py-2 bg-blue-500/20 hover:bg-blue-500/30 border border-blue-500/30 rounded-lg transition-colors disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 text-blue-400 ${loading ? 'animate-spin' : ''}`} />
            <span className="text-blue-400 font-mono text-sm">Refresh</span>
          </button>
        </div>
      </div>

      {/* STATS CARDS */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatCard
          icon={FlaskConical}
          title="Total Predictions"
          value={stats?.predictions?.totalPredictions || 0}
          subtitle={`${stats?.predictions?.thisMonth || 0} this month`}
          gradient="from-blue-500 to-cyan-500"
        />
        <StatCard
          icon={Database}
          title="My Datasets"
          value={stats?.datasets?.length || 0}
          subtitle={`${stats?.approvedDatasets || 0} approved`}
          gradient="from-cyan-500 to-purple-500"
        />
        <StatCard
          icon={Eye}
          title="SHAP Analyses"
          value={stats?.predictions?.totalPredictions || 0}
          subtitle="Generated explanations"
          gradient="from-purple-500 to-pink-500"
        />
        <StatCard
          icon={TrendingUp}
          title="Avg Accuracy"
          value={`${stats?.predictions?.avgAccuracy || 0}%`}
          subtitle="Model performance"
          gradient="from-pink-500 to-blue-500"
        />
      </div>

      {/* RECENT ACTIVITY & SHAP INSIGHTS */}
      <div className="grid lg:grid-cols-2 gap-6 mb-8">
        {/* RECENT PREDICTIONS */}
        <div className="relative group">
          <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-2xl blur-xl opacity-20 group-hover:opacity-30 transition-opacity"></div>
          <div className="relative bg-slate-900/50 backdrop-blur-sm border border-blue-500/20 rounded-2xl p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold flex items-center space-x-3">
                <Activity className="w-7 h-7 text-blue-400" />
                <span>Recent Activity</span>
              </h2>
            </div>

            {stats?.predictions?.recentPredictions?.length > 0 ? (
              <div className="space-y-3">
                {stats.predictions.recentPredictions.map((pred, idx) => (
                  <div key={idx} className="p-4 bg-slate-800/30 rounded-xl border border-slate-700/50">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-white font-semibold">Prediction #{pred.predictionId}</p>
                        <p className="text-slate-400 text-sm">{pred.workloadType}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-blue-400 font-bold">{pred.predictedPower?.toFixed(1)}W</p>
                        <p className="text-slate-500 text-xs">{pred.efficiencyRating}/5 ⭐</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <FlaskConical className="w-16 h-16 text-slate-600 mx-auto mb-4" />
                <p className="text-slate-400 text-lg mb-2">No predictions yet</p>
                <p className="text-slate-500 text-sm">Start making predictions to see activity here</p>
              </div>
            )}
          </div>
        </div>

        {/* SHAP FEATURE IMPORTANCE */}
        <div className="relative group">
          <div className="absolute inset-0 bg-gradient-to-r from-purple-500 to-pink-500 rounded-2xl blur-xl opacity-20 group-hover:opacity-30 transition-opacity"></div>
          <div className="relative bg-slate-900/50 backdrop-blur-sm border border-purple-500/20 rounded-2xl p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold flex items-center space-x-3">
                <BarChart3 className="w-7 h-7 text-purple-400" />
                <span>SHAP Importance</span>
              </h2>
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-purple-400 rounded-full animate-pulse"></div>
                <span className="text-purple-400 text-sm font-mono">Global</span>
              </div>
            </div>

            <div className="space-y-4">
              <FeatureBar
                icon={Cpu}
                label="CPU Usage"
                value={stats?.predictions?.featureImportance?.cpu || 45}
                color="blue"
              />
              <FeatureBar
                icon={HardDrive}
                label="Memory Consumption"
                value={stats?.predictions?.featureImportance?.memory || 35}
                color="cyan"
              />
              <FeatureBar
                icon={Network}
                label="Network Traffic"
                value={stats?.predictions?.featureImportance?.network || 20}
                color="purple"
              />
            </div>

            <div className="mt-6 p-4 bg-gradient-to-r from-blue-950/50 to-purple-950/50 rounded-xl border border-blue-500/20">
              <p className="text-slate-300 text-sm text-center">
                <span className="font-mono text-blue-400">Random Forest</span> - {stats?.predictions?.avgAccuracy || 96.8}% Accuracy
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* QUICK ACTIONS */}
      <div className="relative group">
        <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-2xl blur-xl opacity-20"></div>
        <div className="relative bg-slate-900/50 backdrop-blur-sm border border-blue-500/20 rounded-2xl p-6">
          <h2 className="text-2xl font-bold mb-6 flex items-center space-x-3">
            <Zap className="w-7 h-7 text-blue-400" />
            <span>Quick Actions</span>
          </h2>

          <div className="grid md:grid-cols-3 gap-4">
            <QuickAction
              icon={FlaskConical}
              title="New Prediction"
              description="Start advanced prediction"
              onClick={() => window.location.href = '/researcher/predict'}
              color="blue"
            />
            <QuickAction
              icon={Database}
              title="Upload Dataset"
              description="Add custom dataset"
              onClick={() => window.location.href = '/researcher/datasets-models'}
              color="cyan"
            />
            <QuickAction
              icon={Eye}
              title="SHAP Analysis"
              description="Explore feature importance"
              onClick={() => window.location.href = '/researcher/shap-explorer'}
              color="purple"
            />
          </div>
        </div>
      </div>
    </div>
  );
};

const StatCard = ({ icon: Icon, title, value, subtitle, gradient }) => (
  <div className="relative group">
    <div className={`absolute inset-0 bg-gradient-to-r ${gradient} rounded-2xl blur-xl opacity-20 group-hover:opacity-30 transition-opacity`}></div>
    <div className="relative bg-slate-900/50 backdrop-blur-sm border border-slate-700/50 rounded-2xl p-6 hover:border-blue-500/50 transition-all">
      <div className="flex items-start justify-between mb-4">
        <div className={`w-12 h-12 bg-gradient-to-r ${gradient} rounded-xl flex items-center justify-center`}>
          <Icon className="w-6 h-6 text-white" />
        </div>
      </div>
      <h3 className="text-3xl font-black text-white mb-1">{value}</h3>
      <p className="text-slate-400 text-sm">{title}</p>
      <p className="text-xs text-slate-500 mt-1">{subtitle}</p>
    </div>
  </div>
);

const FeatureBar = ({ icon: Icon, label, value, color }) => {
  const colorMap = {
    blue: { bg: 'bg-blue-500', text: 'text-blue-400' },
    cyan: { bg: 'bg-cyan-500', text: 'text-cyan-400' },
    purple: { bg: 'bg-purple-500', text: 'text-purple-400' }
  };

  const colors = colorMap[color];

  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center space-x-3">
          <Icon className={`w-5 h-5 ${colors.text}`} />
          <span className="text-slate-300">{label}</span>
        </div>
        <span className={`text-xl font-black ${colors.text} font-mono`}>{value}%</span>
      </div>
      <div className="h-3 bg-slate-800 rounded-full overflow-hidden">
        <div
          className={`h-full ${colors.bg} rounded-full transition-all duration-1000`}
          style={{ width: `${value}%` }}
        ></div>
      </div>
    </div>
  );
};

const QuickAction = ({ icon: Icon, title, description, onClick, color }) => {
  const colorMap = {
    blue: 'from-blue-500 to-cyan-500',
    cyan: 'from-cyan-500 to-purple-500',
    purple: 'from-purple-500 to-pink-500'
  };

  return (
    <button
      onClick={onClick}
      className="p-6 bg-slate-800/30 rounded-xl border border-slate-700/50 hover:border-blue-500/50 transition-all text-left group"
    >
      <div className={`w-14 h-14 bg-gradient-to-r ${colorMap[color]} rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
        <Icon className="w-7 h-7 text-white" />
      </div>
      <h3 className="text-lg font-bold text-white mb-1">{title}</h3>
      <p className="text-slate-400 text-sm">{description}</p>
    </button>
  );
};

export default ResearcherDashboard;