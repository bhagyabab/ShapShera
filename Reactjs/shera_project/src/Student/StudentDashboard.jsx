import React, { useState, useEffect } from 'react';
import {
  Zap,
  TrendingUp,
  Activity,
  BarChart3,
  Eye,
  AlertCircle,
  RefreshCw,
  Loader,
  Award
} from 'lucide-react';
import axios from 'axios';

const StudentDashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [lastUpdate, setLastUpdate] = useState(null);

  const user = JSON.parse(sessionStorage.getItem('user'));

  useEffect(() => {
    fetchDashboardData();
    const interval = setInterval(fetchDashboardData, 30000);
    return () => clearInterval(interval);
  }, []);

  const fetchDashboardData = async () => {
    if (!user || !user.email) {
      setError('Please log in to view dashboard');
      setLoading(false);
      return;
    }

    try {
      const response = await axios.get(`http://localhost:8080/api/stats/student/${user.email}`);
      setStats(response.data);
      setLastUpdate(new Date());
      setLoading(false);
      setError(null);
    } catch (err) {
      console.error('Dashboard fetch error:', err);
      setError('Failed to load dashboard data');
      setLoading(false);
    }
  };

  const handleRefresh = () => {
    setLoading(true);
    fetchDashboardData();
  };

  if (loading && !stats) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Loader className="w-16 h-16 text-red-400 animate-spin mx-auto mb-4" />
          <p className="text-red-400 font-mono">Loading Dashboard...</p>
        </div>
      </div>
    );
  }

  if (error && !stats) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="bg-red-950/50 border border-red-500/50 rounded-xl p-8 max-w-md">
          <AlertCircle className="w-12 h-12 text-red-400 mx-auto mb-4" />
          <h3 className="text-xl font-bold text-red-400 text-center mb-2">Error</h3>
          <p className="text-slate-300 text-center mb-4">{error}</p>
          <button
            onClick={handleRefresh}
            className="w-full px-4 py-2 bg-red-500 hover:bg-red-600 rounded-lg font-semibold transition"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* HEADER */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-black mb-2">
            <span className="bg-gradient-to-r from-red-400 to-orange-400 bg-clip-text text-transparent">
              Student Dashboard
            </span>
          </h1>
          <p className="text-slate-400 font-mono text-sm">Energy Prediction Learning</p>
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
            className="flex items-center space-x-2 px-4 py-2 bg-red-500/20 hover:bg-red-500/30 border border-red-500/30 rounded-lg transition disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 text-red-400 ${loading ? 'animate-spin' : ''}`} />
            <span className="text-red-400 font-mono text-sm">Refresh</span>
          </button>
        </div>
      </div>

      {/* STATS CARDS */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          icon={Zap}
          title="Total Predictions"
          value={stats?.totalPredictions || 0}
          subtitle={`${stats?.thisMonth || 0} this month`}
          gradient="from-red-500 to-orange-500"
        />
        <StatCard
          icon={TrendingUp}
          title="Energy Saved"
          value={stats?.energySaved || '0%'}
          subtitle="Average optimization"
          gradient="from-orange-500 to-yellow-500"
        />
        <StatCard
          icon={Award}
          title="Avg Rating"
          value={`${stats?.avgRating || '0.0'}/5`}
          subtitle="Efficiency score"
          gradient="from-yellow-500 to-amber-500"
        />
        <StatCard
          icon={Activity}
          title="Learning Progress"
          value={`${Math.min((stats?.totalPredictions || 0) * 10, 100)}%`}
          subtitle="Practice makes perfect"
          gradient="from-amber-500 to-red-500"
        />
      </div>

      {/* RECENT ACTIVITY */}
      <div className="grid lg:grid-cols-2 gap-6">
        <div className="relative group">
          <div className="absolute inset-0 bg-gradient-to-r from-red-500 to-orange-500 rounded-2xl blur-xl opacity-20 group-hover:opacity-30 transition"></div>
          <div className="relative bg-slate-900/50 backdrop-blur-sm border border-red-500/20 rounded-2xl p-6">
            <h2 className="text-2xl font-bold mb-6 flex items-center space-x-3">
              <Activity className="w-7 h-7 text-red-400" />
              <span>Recent Predictions</span>
            </h2>

            {stats?.recentPredictions?.length > 0 ? (
              <div className="space-y-3">
                {stats.recentPredictions.map((pred, idx) => (
                  <div key={idx} className="p-4 bg-slate-800/30 rounded-xl border border-slate-700/50 hover:border-red-500/50 transition">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-white font-semibold">Prediction #{pred.predictionId}</p>
                        <p className="text-slate-400 text-sm">{pred.efficiencyLabel || 'Unknown'}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-red-400 font-bold text-lg">{pred.energyEfficiencyRating}/5</p>
                        <p className="text-slate-500 text-xs">
                          {new Date(pred.predictedAt).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <Zap className="w-16 h-16 text-slate-600 mx-auto mb-4" />
                <p className="text-slate-400 text-lg mb-2">No predictions yet</p>
                <p className="text-slate-500 text-sm mb-4">Start making predictions to see your progress</p>
                <button
                  onClick={() => window.location.href = '/student/predict'}
                  className="px-6 py-3 bg-gradient-to-r from-red-500 to-orange-500 text-white font-bold rounded-lg hover:shadow-xl transition"
                >
                  Create Prediction
                </button>
              </div>
            )}
          </div>
        </div>

        {/* LEARNING TIPS */}
        <div className="relative group">
          <div className="absolute inset-0 bg-gradient-to-r from-orange-500 to-yellow-500 rounded-2xl blur-xl opacity-20 group-hover:opacity-30 transition"></div>
          <div className="relative bg-slate-900/50 backdrop-blur-sm border border-orange-500/20 rounded-2xl p-6">
            <h2 className="text-2xl font-bold mb-6 flex items-center space-x-3">
              <Eye className="w-7 h-7 text-orange-400" />
              <span>Learning Tips</span>
            </h2>

            <div className="space-y-4">
              <TipCard
                number="1"
                title="Understand SHAP"
                description="Use SHAP Viewer to see which features impact energy consumption most"
                color="red"
              />
              <TipCard
                number="2"
                title="Experiment"
                description="Try different CPU, Memory, and Network values to see how predictions change"
                color="orange"
              />
              <TipCard
                number="3"
                title="Compare Results"
                description="Check your prediction history to identify patterns"
                color="yellow"
              />
            </div>
          </div>
        </div>
      </div>

      {/* QUICK ACTIONS */}
      <div className="relative group">
        <div className="absolute inset-0 bg-gradient-to-r from-red-500 to-orange-500 rounded-2xl blur-xl opacity-20"></div>
        <div className="relative bg-slate-900/50 backdrop-blur-sm border border-red-500/20 rounded-2xl p-6">
          <h2 className="text-2xl font-bold mb-6 flex items-center space-x-3">
            <BarChart3 className="w-7 h-7 text-red-400" />
            <span>Quick Actions</span>
          </h2>

          <div className="grid md:grid-cols-3 gap-4">
            <QuickAction
              icon={Zap}
              title="New Prediction"
              description="Create energy prediction"
              onClick={() => window.location.href = '/student/predict'}
              color="red"
            />
            <QuickAction
              icon={Eye}
              title="View SHAP"
              description="Explore explanations"
              onClick={() => window.location.href = '/student/shap'}
              color="orange"
            />
            <QuickAction
              icon={Activity}
              title="History"
              description="View past predictions"
              onClick={() => window.location.href = '/student/history'}
              color="yellow"
            />
          </div>
        </div>
      </div>
    </div>
  );
};

const StatCard = ({ icon: Icon, title, value, subtitle, gradient }) => (
  <div className="relative group">
    <div className={`absolute inset-0 bg-gradient-to-r ${gradient} rounded-2xl blur-xl opacity-20 group-hover:opacity-30 transition`}></div>
    <div className="relative bg-slate-900/50 backdrop-blur-sm border border-slate-700/50 rounded-2xl p-6 hover:border-red-500/50 transition">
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

const TipCard = ({ number, title, description, color }) => {
  const colorMap = {
    red: 'text-red-400 border-red-500/30 bg-red-500/10',
    orange: 'text-orange-400 border-orange-500/30 bg-orange-500/10',
    yellow: 'text-yellow-400 border-yellow-500/30 bg-yellow-500/10'
  };

  return (
    <div className={`p-4 rounded-xl border ${colorMap[color]}`}>
      <div className="flex items-start space-x-3">
        <div className={`w-8 h-8 rounded-full ${colorMap[color]} flex items-center justify-center font-bold`}>
          {number}
        </div>
        <div>
          <h3 className="text-white font-semibold mb-1">{title}</h3>
          <p className="text-slate-400 text-sm">{description}</p>
        </div>
      </div>
    </div>
  );
};

const QuickAction = ({ icon: Icon, title, description, onClick, color }) => {
  const colorMap = {
    red: 'from-red-500 to-orange-500',
    orange: 'from-orange-500 to-yellow-500',
    yellow: 'from-yellow-500 to-amber-500'
  };

  return (
    <button
      onClick={onClick}
      className="p-6 bg-slate-800/30 rounded-xl border border-slate-700/50 hover:border-red-500/50 transition text-left group"
    >
      <div className={`w-14 h-14 bg-gradient-to-r ${colorMap[color]} rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition`}>
        <Icon className="w-7 h-7 text-white" />
      </div>
      <h3 className="text-lg font-bold text-white mb-1">{title}</h3>
      <p className="text-slate-400 text-sm">{description}</p>
    </button>
  );
};

export default StudentDashboard;