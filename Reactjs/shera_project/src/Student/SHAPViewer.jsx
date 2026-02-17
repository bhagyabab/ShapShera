import React, { useState, useEffect } from 'react';
import {
  Eye,
  BarChart3,
  Cpu,
  HardDrive,
  Network,
  Activity,
  Server,
  Loader,
  AlertCircle,
  RefreshCw,
  TrendingUp,
  Zap
} from 'lucide-react';
import axios from 'axios';

const SHAPViewer = () => {
  const user = JSON.parse(sessionStorage.getItem('user'));

  const [predictions, setPredictions] = useState([]);
  const [selectedPrediction, setSelectedPrediction] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchPredictions();
  }, []);

  const fetchPredictions = async () => {
    if (!user || !user.email) {
      setError('Please log in to view SHAP analysis');
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      const response = await axios.get(`http://localhost:8080/api/predictions/user/${user.email}`);
      console.log('✅ Fetched predictions:', response.data);
      setPredictions(response.data);

      if (response.data.length > 0) {
        setSelectedPrediction(response.data[0]);
      }

      setLoading(false);
    } catch (err) {
      console.error('❌ Error fetching predictions:', err);
      setError('Failed to load predictions');
      setLoading(false);
    }
  };

  // Parse SHAP JSON from backend
  const parseShapData = (shapJson) => {
    try {
      if (!shapJson) return null;
      const parsed = typeof shapJson === 'string' ? JSON.parse(shapJson) : shapJson;
      console.log('📊 Parsed SHAP data:', parsed);
      return parsed;
    } catch (e) {
      console.error('❌ Error parsing SHAP data:', e);
      return null;
    }
  };

  const getFeatureIcon = (featureName) => {
    const name = featureName.toLowerCase();
    if (name.includes('cpu')) return Cpu;
    if (name.includes('memory')) return HardDrive;
    if (name.includes('network')) return Network;
    if (name.includes('disk')) return Activity;
    if (name.includes('vm')) return Server;
    return BarChart3;
  };

  const getFeatureColor = (index) => {
    const colors = [
      { bg: 'from-red-500 to-orange-500', text: 'text-red-400', bar: 'bg-gradient-to-r from-red-500 to-orange-500' },
      { bg: 'from-orange-500 to-yellow-500', text: 'text-orange-400', bar: 'bg-gradient-to-r from-orange-500 to-yellow-500' },
      { bg: 'from-yellow-500 to-amber-500', text: 'text-yellow-400', bar: 'bg-gradient-to-r from-yellow-500 to-amber-500' },
      { bg: 'from-amber-500 to-orange-500', text: 'text-amber-400', bar: 'bg-gradient-to-r from-amber-500 to-orange-500' },
      { bg: 'from-rose-500 to-red-500', text: 'text-rose-400', bar: 'bg-gradient-to-r from-rose-500 to-red-500' }
    ];
    return colors[index % colors.length];
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Loader className="w-12 h-12 text-red-400 animate-spin mx-auto mb-4" />
          <p className="text-slate-400">Loading SHAP Analysis...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="bg-red-950/50 border border-red-500/50 rounded-xl p-8 max-w-md">
          <AlertCircle className="w-12 h-12 text-red-400 mx-auto mb-4" />
          <h3 className="text-xl font-bold text-red-400 text-center mb-2">Error</h3>
          <p className="text-slate-300 text-center mb-4">{error}</p>
          <button
            onClick={fetchPredictions}
            className="w-full px-4 py-2 bg-red-500 hover:bg-red-600 rounded-lg font-semibold transition"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  if (predictions.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center max-w-md">
          <Eye className="w-16 h-16 text-slate-600 mx-auto mb-4" />
          <h3 className="text-2xl font-bold text-white mb-2">No Predictions Yet</h3>
          <p className="text-slate-400 mb-6">Create predictions to see SHAP explanations</p>
          <button
            onClick={() => window.location.href = '/student/predict'}
            className="px-6 py-3 bg-gradient-to-r from-red-500 to-orange-500 text-white font-bold rounded-lg hover:shadow-xl transition"
          >
            Create Prediction
          </button>
        </div>
      </div>
    );
  }

  const shapData = selectedPrediction ? parseShapData(selectedPrediction.shapValues) : null;

  return (
    <div className="space-y-8">
      {/* HEADER */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-black mb-2">
            <span className="bg-gradient-to-r from-red-400 to-orange-400 bg-clip-text text-transparent">
              SHAP Viewer
            </span>
          </h1>
          <p className="text-slate-400">Real SHAP explanations from ONNX ML models</p>
        </div>
        <button
          onClick={fetchPredictions}
          className="flex items-center space-x-2 px-4 py-2 bg-red-500/20 border border-red-500/30 rounded-lg hover:bg-red-500/30 transition"
        >
          <RefreshCw className="w-4 h-4 text-red-400" />
          <span className="text-red-400 font-semibold">Refresh</span>
        </button>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* LEFT: PREDICTION SELECTOR */}
        <div className="lg:col-span-1">
          <div className="relative group">
            <div className="absolute inset-0 bg-gradient-to-r from-red-500 to-orange-500 rounded-2xl blur-xl opacity-20"></div>
            <div className="relative bg-slate-900/50 backdrop-blur-sm border border-red-500/20 rounded-2xl p-6">
              <h2 className="text-xl font-bold mb-4 flex items-center space-x-2">
                <BarChart3 className="w-5 h-5 text-red-400" />
                <span>Your Predictions</span>
              </h2>

              <div className="space-y-2 max-h-[600px] overflow-y-auto custom-scrollbar">
                {predictions.map((pred) => (
                  <button
                    key={pred.predictionId}
                    onClick={() => setSelectedPrediction(pred)}
                    className={`w-full p-4 rounded-xl text-left transition ${
                      selectedPrediction?.predictionId === pred.predictionId
                        ? 'bg-red-500/20 border border-red-500/50'
                        : 'bg-slate-800/30 border border-slate-700/50 hover:border-red-500/30'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-white font-semibold">Prediction #{pred.predictionId}</span>
                      <span className={`px-2 py-0.5 rounded text-xs font-bold ${
                        pred.energyEfficiencyRating >= 4
                          ? 'bg-green-500/20 text-green-400'
                          : pred.energyEfficiencyRating >= 3
                          ? 'bg-yellow-500/20 text-yellow-400'
                          : 'bg-red-500/20 text-red-400'
                      }`}>
                        {pred.energyEfficiencyRating}/5
                      </span>
                    </div>
                    <p className="text-slate-400 text-xs">{pred.efficiencyLabel}</p>
                    <div className="flex items-center justify-between mt-2">
                      <p className="text-slate-500 text-xs">
                        {new Date(pred.predictedAt).toLocaleDateString()}
                      </p>
                      <p className="text-blue-400 text-xs font-mono">{pred.numberOfVMs} VMs</p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT: SHAP ANALYSIS */}
        <div className="lg:col-span-2 space-y-6">
          {/* VM SHAP EXPLANATION */}
          {shapData?.vmShapExplanation && (
            <div className="relative group">
              <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-2xl blur-xl opacity-20"></div>
              <div className="relative bg-slate-900/50 backdrop-blur-sm border border-blue-500/20 rounded-2xl p-6">
                <h2 className="text-2xl font-bold mb-6 flex items-center space-x-2">
                  <Server className="w-6 h-6 text-blue-400" />
                  <span>VM Allocation Analysis</span>
                </h2>

                {/* Base Value vs Predicted */}
                <div className="grid grid-cols-2 gap-4 mb-6">
                  <div className="p-4 bg-slate-800/50 rounded-xl">
                    <p className="text-slate-400 text-xs mb-1">Base Value</p>
                    <p className="text-2xl font-bold text-slate-300">
                      {shapData.vmShapExplanation.baseValue?.toFixed(1) || 'N/A'}
                    </p>
                  </div>
                  <div className="p-4 bg-slate-800/50 rounded-xl">
                    <p className="text-slate-400 text-xs mb-1">Predicted VMs</p>
                    <p className="text-2xl font-bold text-blue-400">
                      {shapData.vmShapExplanation.predictedValue?.toFixed(0) || selectedPrediction.numberOfVMs}
                    </p>
                  </div>
                </div>

                {/* Top Contributors */}
                <div className="space-y-4">
                  <p className="text-white font-semibold text-sm">Top Contributors:</p>
                  {shapData.vmShapExplanation.topContributors?.map((contributor, idx) => {
                    const Icon = getFeatureIcon(contributor.feature);
                    const colors = getFeatureColor(idx);
                    const maxValue = Math.max(...shapData.vmShapExplanation.topContributors.map(c => Math.abs(c.value)));
                    const widthPercent = (Math.abs(contributor.value) / maxValue) * 100;

                    return (
                      <div key={idx} className="space-y-2">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-2">
                            <Icon className={`w-4 h-4 ${colors.text}`} />
                            <span className="text-slate-300 font-medium capitalize">
                              {contributor.feature?.replace('_', ' ')}
                            </span>
                          </div>
                          <span className={`${colors.text} font-mono text-sm font-bold`}>
                            {contributor.value?.toFixed(3)}
                          </span>
                        </div>
                        <div className="h-3 bg-slate-800 rounded-full overflow-hidden">
                          <div
                            className={`h-full ${colors.bar} transition-all duration-500`}
                            style={{ width: `${widthPercent}%` }}
                          />
                        </div>
                        <p className="text-xs text-slate-500 italic">{contributor.direction}</p>
                      </div>
                    );
                  })}
                </div>

                {/* Summary */}
                {shapData.vmShapExplanation.summary && (
                  <div className="mt-6 p-4 bg-blue-950/30 border border-blue-500/20 rounded-lg">
                    <p className="text-sm text-blue-300">💡 {shapData.vmShapExplanation.summary}</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* POWER SHAP EXPLANATION */}
          {shapData?.powerShapExplanation && (
            <div className="relative group">
              <div className="absolute inset-0 bg-gradient-to-r from-yellow-500 to-orange-500 rounded-2xl blur-xl opacity-20"></div>
              <div className="relative bg-slate-900/50 backdrop-blur-sm border border-yellow-500/20 rounded-2xl p-6">
                <h2 className="text-2xl font-bold mb-6 flex items-center space-x-2">
                  <Zap className="w-6 h-6 text-yellow-400" />
                  <span>Power Consumption Analysis</span>
                </h2>

                {/* Base Value vs Predicted */}
                <div className="grid grid-cols-2 gap-4 mb-6">
                  <div className="p-4 bg-slate-800/50 rounded-xl">
                    <p className="text-slate-400 text-xs mb-1">Base Value</p>
                    <p className="text-2xl font-bold text-slate-300">
                      {shapData.powerShapExplanation.baseValue?.toFixed(1) || 'N/A'} W
                    </p>
                  </div>
                  <div className="p-4 bg-slate-800/50 rounded-xl">
                    <p className="text-slate-400 text-xs mb-1">Predicted Power</p>
                    <p className="text-2xl font-bold text-yellow-400">
                      {shapData.powerShapExplanation.predictedValue?.toFixed(2) || selectedPrediction.energyAfter?.toFixed(2)} W
                    </p>
                  </div>
                </div>

                {/* Top Contributors */}
                <div className="space-y-4">
                  <p className="text-white font-semibold text-sm">Top Contributors:</p>
                  {shapData.powerShapExplanation.topContributors?.map((contributor, idx) => {
                    const Icon = getFeatureIcon(contributor.feature);
                    const colors = getFeatureColor(idx);
                    const maxValue = Math.max(...shapData.powerShapExplanation.topContributors.map(c => Math.abs(c.value)));
                    const widthPercent = (Math.abs(contributor.value) / maxValue) * 100;

                    return (
                      <div key={idx} className="space-y-2">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-2">
                            <Icon className={`w-4 h-4 ${colors.text}`} />
                            <span className="text-slate-300 font-medium capitalize">
                              {contributor.feature?.replace('_', ' ')}
                            </span>
                          </div>
                          <span className={`${colors.text} font-mono text-sm font-bold`}>
                            {contributor.value?.toFixed(3)}
                          </span>
                        </div>
                        <div className="h-3 bg-slate-800 rounded-full overflow-hidden">
                          <div
                            className={`h-full ${colors.bar} transition-all duration-500`}
                            style={{ width: `${widthPercent}%` }}
                          />
                        </div>
                        <p className="text-xs text-slate-500 italic">{contributor.direction}</p>
                      </div>
                    );
                  })}
                </div>

                {/* Summary */}
                {shapData.powerShapExplanation.summary && (
                  <div className="mt-6 p-4 bg-yellow-950/30 border border-yellow-500/20 rounded-lg">
                    <p className="text-sm text-yellow-300">💡 {shapData.powerShapExplanation.summary}</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* OVERALL SUMMARY */}
          {shapData?.overallSummary && (
            <div className="relative group">
              <div className="absolute inset-0 bg-gradient-to-r from-purple-500 to-pink-500 rounded-2xl blur-xl opacity-20"></div>
              <div className="relative bg-slate-900/50 backdrop-blur-sm border border-purple-500/20 rounded-2xl p-6">
                <h2 className="text-2xl font-bold mb-4 flex items-center space-x-2">
                  <BarChart3 className="w-6 h-6 text-purple-400" />
                  <span>Overall Summary</span>
                </h2>
                <p className="text-slate-300 leading-relaxed">
                  {shapData.overallSummary}
                </p>
              </div>
            </div>
          )}

          {/* PREDICTION DETAILS */}
          <div className="relative group">
            <div className="absolute inset-0 bg-gradient-to-r from-red-500 to-orange-500 rounded-2xl blur-xl opacity-20"></div>
            <div className="relative bg-slate-900/50 backdrop-blur-sm border border-red-500/20 rounded-2xl p-6">
              <h2 className="text-2xl font-bold mb-6">Prediction Details</h2>

              {selectedPrediction && (
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="p-4 bg-slate-800/50 rounded-xl">
                    <p className="text-slate-400 text-sm mb-1">Predicted VMs</p>
                    <p className="text-3xl font-black text-blue-400">{selectedPrediction.numberOfVMs}</p>
                  </div>

                  <div className="p-4 bg-slate-800/50 rounded-xl">
                    <p className="text-slate-400 text-sm mb-1">Efficiency Rating</p>
                    <div className="flex items-center space-x-2">
                      <p className="text-3xl font-black text-red-400">{selectedPrediction.energyEfficiencyRating}/5</p>
                      <span className="text-xl">{'⭐'.repeat(selectedPrediction.energyEfficiencyRating)}</span>
                    </div>
                    <p className="text-white text-sm mt-1">{selectedPrediction.efficiencyLabel}</p>
                  </div>

                  {selectedPrediction.energyBefore && (
                    <div className="p-4 bg-slate-800/50 rounded-xl">
                      <p className="text-slate-400 text-sm mb-1">Energy Before</p>
                      <p className="text-3xl font-black text-red-400">{selectedPrediction.energyBefore.toFixed(2)} W</p>
                    </div>
                  )}

                  {selectedPrediction.energyAfter && (
                    <div className="p-4 bg-slate-800/50 rounded-xl">
                      <p className="text-slate-400 text-sm mb-1">Energy After</p>
                      <p className="text-3xl font-black text-green-400">{selectedPrediction.energyAfter.toFixed(2)} W</p>
                    </div>
                  )}

                  {selectedPrediction.confidenceScore && (
                    <div className="p-4 bg-slate-800/50 rounded-xl">
                      <p className="text-slate-400 text-sm mb-1">Confidence</p>
                      <p className="text-3xl font-black text-cyan-400">{selectedPrediction.confidenceScore.toFixed(1)}%</p>
                    </div>
                  )}

                  {selectedPrediction.responseTime && (
                    <div className="p-4 bg-slate-800/50 rounded-xl">
                      <p className="text-slate-400 text-sm mb-1">Response Time</p>
                      <p className="text-3xl font-black text-yellow-400">{selectedPrediction.responseTime.toFixed(3)}s</p>
                    </div>
                  )}
                </div>
              )}

              {selectedPrediction?.energyBefore && selectedPrediction?.energyAfter && (
                <div className="mt-4 p-4 bg-gradient-to-r from-green-950/50 to-emerald-950/50 rounded-xl border border-green-500/20">
                  <p className="text-center text-green-400 font-bold text-lg">
                    💰 Energy Savings: {(
                      ((selectedPrediction.energyBefore - selectedPrediction.energyAfter) /
                        selectedPrediction.energyBefore) * 100
                    ).toFixed(1)}%
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* EDUCATION CARD */}
      <div className="relative group">
        <div className="absolute inset-0 bg-gradient-to-r from-red-500 to-orange-500 rounded-2xl blur-xl opacity-10"></div>
        <div className="relative bg-slate-900/50 backdrop-blur-sm border border-red-500/20 rounded-2xl p-6">
          <h3 className="text-lg font-bold text-red-400 mb-3">📚 Understanding SHAP Values</h3>
          <p className="text-slate-300 text-sm leading-relaxed">
            <strong>SHAP (SHapley Additive exPlanations)</strong> shows which features contribute most to your prediction.
            The backend ONNX models generate real SHAP values showing:
            <br/>• <strong>VM Contributors:</strong> Which resources drive VM allocation decisions
            <br/>• <strong>Power Contributors:</strong> Which factors increase energy consumption
            <br/>• <strong>Direction:</strong> How each feature impacts the final prediction
            <br/><br/>
            Higher SHAP values indicate stronger influence on the prediction outcome.
          </p>
        </div>
      </div>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 6px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: rgba(15, 23, 42, 0.5); border-radius: 10px; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: linear-gradient(to bottom, #ef4444, #f97316); border-radius: 10px; }
      `}</style>
    </div>
  );
};

export default SHAPViewer;