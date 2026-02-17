import React, { useState } from 'react';
import {
  Zap,
  Cpu,
  HardDrive,
  Activity,
  Network,
  Server,
  Loader,
  AlertCircle,
  CheckCircle,
  TrendingUp,
  Eye,
  BarChart3
} from 'lucide-react';
import axios from 'axios';

const BasicPrediction = () => {
  const [formData, setFormData] = useState({
    cpuUsage: 50,
    memoryUsage: 16,
    diskIO: 200,
    networkTraffic: 300,
    workloadType: 'DATABASE'
  });

  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const user = JSON.parse(sessionStorage.getItem('user'));

  const workloadTypes = [
    { value: 'WEB_SERVER', label: 'Web', icon: '🌐' },
    { value: 'DATABASE', label: 'Database', icon: '💾' },
    { value: 'COMPUTE', label: 'Compute', icon: '🔬' },
    { value: 'API', label: 'API', icon: '🔌' },
    { value: 'BATCH', label: 'Batch', icon: '⚙️' },
    { value: 'MACHINE_LEARNING', label: 'ML', icon: '🤖' }
  ];

  const handlePredict = async () => {
    if (!user || !user.email) {
      setError('Please log in to make predictions');
      return;
    }

    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const response = await axios.post('http://localhost:8080/api/predictions/create', {
        userEmail: user.email,
        userRole: user.role || 'STUDENT',
        predictionType: formData.workloadType,
        cpuUsage: formData.cpuUsage,
        memoryUsage: formData.memoryUsage,
        diskIO: formData.diskIO,
        networkTraffic: formData.networkTraffic
      });

      console.log('✅ Prediction Response:', response.data);

      if (response.data.success) {
        setResult(response.data);
      } else {
        setError(response.data.message || 'Prediction failed');
      }
      setLoading(false);
    } catch (err) {
      console.error('❌ Prediction error:', err);
      setError(err.response?.data?.message || 'Failed to create prediction');
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* HEADER */}
      <div>
        <h1 className="text-4xl font-black mb-2">
          <span className="bg-gradient-to-r from-red-400 to-orange-400 bg-clip-text text-transparent">
            Energy Prediction
          </span>
        </h1>
        <p className="text-slate-400">ML-powered cloud energy prediction with SHERA ONNX models</p>
      </div>

      {/* MESSAGES */}
      {error && (
        <div className="p-4 bg-red-950/50 border border-red-500/50 rounded-xl flex items-center space-x-3">
          <AlertCircle className="w-5 h-5 text-red-400" />
          <p className="text-red-400">{error}</p>
        </div>
      )}

      {result && result.success && (
        <div className="p-4 bg-green-950/50 border border-green-500/50 rounded-xl flex items-center space-x-3">
          <CheckCircle className="w-5 h-5 text-green-400" />
          <p className="text-green-400">Prediction completed! (ID: {result.predictionId})</p>
        </div>
      )}

      <div className="grid lg:grid-cols-2 gap-8">
        {/* INPUT */}
        <div className="relative group">
          <div className="absolute inset-0 bg-gradient-to-r from-red-500 to-orange-500 rounded-2xl blur-xl opacity-20"></div>
          <div className="relative bg-slate-900/50 backdrop-blur-sm border border-red-500/20 rounded-2xl p-8">
            <h2 className="text-2xl font-bold mb-6 flex items-center space-x-3">
              <Zap className="w-7 h-7 text-red-400" />
              <span>Parameters</span>
            </h2>

            <div className="space-y-6">
              {/* WORKLOAD */}
              <div>
                <label className="text-slate-300 font-semibold mb-3 block">Workload Type</label>
                <div className="grid grid-cols-3 gap-2">
                  {workloadTypes.map((type) => (
                    <button
                      key={type.value}
                      onClick={() => setFormData({ ...formData, workloadType: type.value })}
                      className={`p-2 rounded-lg border-2 transition ${
                        formData.workloadType === type.value
                          ? 'border-red-500 bg-red-500/20 text-red-400'
                          : 'border-slate-700 bg-slate-800/50 text-slate-400'
                      }`}
                    >
                      <div className="text-xl">{type.icon}</div>
                      <div className="text-xs font-semibold mt-1">{type.label}</div>
                    </button>
                  ))}
                </div>
              </div>

              {/* CPU */}
              <div>
                <div className="flex justify-between mb-2">
                  <label className="text-slate-300 font-semibold flex items-center space-x-2">
                    <Cpu className="w-4 h-4 text-red-400" />
                    <span>CPU Usage</span>
                  </label>
                  <span className="text-red-400 font-mono text-lg">{formData.cpuUsage}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={formData.cpuUsage}
                  onChange={(e) => setFormData({ ...formData, cpuUsage: parseInt(e.target.value) })}
                  className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-red-500"
                />
              </div>

              {/* MEMORY */}
              <div>
                <div className="flex justify-between mb-2">
                  <label className="text-slate-300 font-semibold flex items-center space-x-2">
                    <HardDrive className="w-4 h-4 text-orange-400" />
                    <span>Memory</span>
                  </label>
                  <span className="text-orange-400 font-mono text-lg">{formData.memoryUsage} GB</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="128"
                  value={formData.memoryUsage}
                  onChange={(e) => setFormData({ ...formData, memoryUsage: parseInt(e.target.value) })}
                  className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-orange-500"
                />
              </div>

              {/* DISK */}
              <div>
                <div className="flex justify-between mb-2">
                  <label className="text-slate-300 font-semibold flex items-center space-x-2">
                    <Activity className="w-4 h-4 text-yellow-400" />
                    <span>Disk I/O</span>
                  </label>
                  <span className="text-yellow-400 font-mono text-lg">{formData.diskIO}</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="1000"
                  value={formData.diskIO}
                  onChange={(e) => setFormData({ ...formData, diskIO: parseInt(e.target.value) })}
                  className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-yellow-500"
                />
              </div>

              {/* NETWORK */}
              <div>
                <div className="flex justify-between mb-2">
                  <label className="text-slate-300 font-semibold flex items-center space-x-2">
                    <Network className="w-4 h-4 text-amber-400" />
                    <span>Network</span>
                  </label>
                  <span className="text-amber-400 font-mono text-lg">{formData.networkTraffic}</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="1000"
                  value={formData.networkTraffic}
                  onChange={(e) => setFormData({ ...formData, networkTraffic: parseInt(e.target.value) })}
                  className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-amber-500"
                />
              </div>

              {/* BUTTON */}
              <button
                onClick={handlePredict}
                disabled={loading}
                className="w-full px-6 py-4 bg-gradient-to-r from-red-500 to-orange-500 text-white font-bold rounded-lg hover:shadow-xl transition disabled:opacity-50 flex items-center justify-center space-x-2"
              >
                {loading ? (
                  <>
                    <Loader className="w-5 h-5 animate-spin" />
                    <span>Predicting...</span>
                  </>
                ) : (
                  <>
                    <Zap className="w-5 h-5" />
                    <span>Predict</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* RESULTS */}
        <div className="relative group">
          <div className="absolute inset-0 bg-gradient-to-r from-orange-500 to-yellow-500 rounded-2xl blur-xl opacity-20"></div>
          <div className="relative bg-slate-900/50 backdrop-blur-sm border border-orange-500/20 rounded-2xl p-8 max-h-[700px] overflow-y-auto custom-scrollbar">
            <h2 className="text-2xl font-bold mb-6">Results</h2>

            {result && result.data ? (
              <div className="space-y-4">
                {/* VMs */}
                <div className="p-6 bg-gradient-to-br from-blue-950/50 to-cyan-950/50 rounded-xl border border-blue-500/30">
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-slate-400 text-sm">Predicted VMs</p>
                    <Server className="w-5 h-5 text-blue-400" />
                  </div>
                  <p className="text-5xl font-black text-blue-400">{result.data.predictedVMs}</p>
                </div>

                {/* RATING */}
                <div className="p-6 bg-gradient-to-r from-red-950/50 to-orange-950/50 rounded-xl border border-red-500/20">
                  <p className="text-slate-400 text-sm mb-2">Energy Efficiency</p>
                  <div className="flex items-center justify-between">
                    <p className="text-5xl font-black text-red-400">{result.data.efficiencyRating}/5</p>
                    <p className="text-2xl">{'⭐'.repeat(result.data.efficiencyRating || 0)}</p>
                  </div>
                  <p className="text-white font-semibold mt-2">{result.data.efficiencyLabel}</p>
                </div>

                {/* POWER */}
                <div className="p-6 bg-slate-800/50 rounded-xl">
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-slate-400 text-sm">Power</p>
                    <Zap className="w-5 h-5 text-yellow-400" />
                  </div>
                  <p className="text-3xl font-black text-yellow-400">{result.data.predictedPower?.toFixed(2)} W</p>
                  <div className="mt-4 space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-slate-400">Confidence:</span>
                      <span className="text-green-400 font-mono">{result.data.confidenceScore?.toFixed(1)}%</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Time:</span>
                      <span className="text-cyan-400 font-mono">{result.data.responseTime?.toFixed(1)} ms</span>
                    </div>
                  </div>
                </div>

                {/* ENERGY */}
                {result.data.energyBefore && (
                  <div className="p-6 bg-slate-800/50 rounded-xl">
                    <p className="text-slate-400 text-sm mb-3 flex items-center space-x-2">
                      <TrendingUp className="w-4 h-4" />
                      <span>Energy Analysis</span>
                    </p>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span className="text-slate-300">Before:</span>
                        <span className="text-red-400 font-mono">{result.data.energyBefore?.toFixed(2)} W</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-300">After:</span>
                        <span className="text-green-400 font-mono">{result.data.energyAfter?.toFixed(2)} W</span>
                      </div>
                      <div className="pt-2 border-t border-slate-700 flex justify-between">
                        <span className="text-white font-semibold">Saved:</span>
                        <span className="text-emerald-400 font-black text-xl">{result.data.energySavings?.toFixed(2)} W</span>
                      </div>
                    </div>
                  </div>
                )}

                {/* SHAP */}
                {result.data.shapExplanation && (
                  <div className="p-6 bg-slate-800/50 rounded-xl">
                    <p className="text-slate-400 text-sm mb-4 flex items-center space-x-2">
                      <BarChart3 className="w-4 h-4" />
                      <span>SHAP Explanation</span>
                    </p>

                    {result.data.shapExplanation.vmShapExplanation && (
                      <div className="mb-4">
                        <p className="text-white font-semibold text-sm mb-2">VM Contributors:</p>
                        {result.data.shapExplanation.vmShapExplanation.topContributors?.map((c, i) => (
                          <div key={i} className="mb-3">
                            <div className="flex justify-between text-xs mb-1">
                              <span className="text-slate-300 capitalize">{c.feature?.replace('_', ' ')}</span>
                              <span className="text-blue-400 font-mono">{c.value?.toFixed(3)}</span>
                            </div>
                            <div className="h-2 bg-slate-700/50 rounded-full overflow-hidden">
                              <div className="h-full bg-gradient-to-r from-blue-500 to-cyan-500" style={{width: `${Math.min(c.value * 100, 100)}%`}}/>
                            </div>
                            <p className="text-xs text-slate-500 mt-1">{c.direction}</p>
                          </div>
                        ))}
                        <p className="text-xs text-slate-400 italic">{result.data.shapExplanation.vmShapExplanation.summary}</p>
                      </div>
                    )}

                    {result.data.shapExplanation.powerShapExplanation && (
                      <div className="pt-4 border-t border-slate-700">
                        <p className="text-white font-semibold text-sm mb-2">Power Contributors:</p>
                        {result.data.shapExplanation.powerShapExplanation.topContributors?.map((c, i) => (
                          <div key={i} className="mb-3">
                            <div className="flex justify-between text-xs mb-1">
                              <span className="text-slate-300 capitalize">{c.feature?.replace('_', ' ')}</span>
                              <span className="text-yellow-400 font-mono">{c.value?.toFixed(3)}</span>
                            </div>
                            <div className="h-2 bg-slate-700/50 rounded-full overflow-hidden">
                              <div className="h-full bg-gradient-to-r from-yellow-500 to-orange-500" style={{width: `${Math.min((c.value / 100) * 100, 100)}%`}}/>
                            </div>
                            <p className="text-xs text-slate-500 mt-1">{c.direction}</p>
                          </div>
                        ))}
                        <p className="text-xs text-slate-400 italic">{result.data.shapExplanation.powerShapExplanation.summary}</p>
                      </div>
                    )}

                    {result.data.shapExplanation.overallSummary && (
                      <div className="mt-4 p-3 bg-blue-950/30 border border-blue-500/20 rounded-lg">
                        <p className="text-xs text-blue-300">💡 {result.data.shapExplanation.overallSummary}</p>
                      </div>
                    )}
                  </div>
                )}

                <button
                  onClick={() => window.location.href = '/student/shap'}
                  className="w-full px-6 py-3 bg-slate-800 border border-orange-500/30 text-orange-400 font-bold rounded-lg hover:bg-slate-700 transition flex items-center justify-center space-x-2"
                >
                  <Eye className="w-5 h-5" />
                  <span>View Full SHAP</span>
                </button>
              </div>
            ) : (
              <div className="text-center py-12">
                <Zap className="w-16 h-16 text-slate-600 mx-auto mb-4" />
                <p className="text-slate-400 text-lg">No prediction yet</p>
              </div>
            )}
          </div>
        </div>
      </div>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 6px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: rgba(15, 23, 42, 0.5); border-radius: 10px; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: linear-gradient(to bottom, #f97316, #fb923c); border-radius: 10px; }
      `}</style>
    </div>
  );
};

export default BasicPrediction;