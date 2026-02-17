import React, { useState } from 'react';
import {
  FlaskConical,
  Upload,
  AlertCircle,
  CheckCircle,
  Loader,
  TrendingUp,
  Zap,
  Server,
  Activity,
  BarChart3
} from 'lucide-react';
import axios from 'axios';

const AdvancedPrediction = () => {
  const [activeTab, setActiveTab] = useState('single');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  const user = JSON.parse(sessionStorage.getItem('user') || '{}');

  // Single Prediction State
  const [singleForm, setSingleForm] = useState({
    cpuUsage: 85.5,
    memoryUsage: 92.3,
    diskIO: 750,
    networkTraffic: 450,
    workloadType: 'DATABASE',
  });

  // Bulk Upload State
  const [bulkFile, setBulkFile] = useState(null);
  const [bulkProgress, setBulkProgress] = useState(0);

  const workloadTypes = [
    { value: 'WEB_SERVER', label: 'Web Server', icon: '🌐' },
    { value: 'DATABASE', label: 'Database', icon: '💾' },
    { value: 'COMPUTE', label: 'Compute', icon: '🔬' },
    { value: 'STORAGE', label: 'Storage', icon: '📦' },
    { value: 'API', label: 'API Server', icon: '🔌' },
    { value: 'BATCH', label: 'Batch Processing', icon: '⚙️' },
    { value: 'MACHINE_LEARNING', label: 'ML Training', icon: '🤖' },
    { value: 'CACHE', label: 'Cache Server', icon: '⚡' },
    { value: 'VIDEO_STREAMING', label: 'Video Streaming', icon: '📹' },
    { value: 'IOT_GATEWAY', label: 'IoT Gateway', icon: '📡' }
  ];

  // ==================== SINGLE PREDICTION ====================
  const handleSinglePrediction = async () => {
    if (!user || !user.email) {
      setError('Please log in to make predictions');
      return;
    }

    setLoading(true);
    setError(null);
    setResult(null);

    try {
      console.log('📤 Sending prediction request...');

      const requestData = {
        userEmail: user.email,
        userRole: user.role || 'RESEARCHER',
        predictionType: singleForm.workloadType,  // This is the workload type
        cpuUsage: parseFloat(singleForm.cpuUsage),
        memoryUsage: parseFloat(singleForm.memoryUsage),
        diskIO: parseFloat(singleForm.diskIO),
        networkTraffic: parseFloat(singleForm.networkTraffic)
      };

      console.log('📦 Request payload:', requestData);

      const response = await axios.post(
        'http://localhost:8080/api/predictions/create',
        requestData,
        {
          headers: { 'Content-Type': 'application/json' },
          timeout: 30000
        }
      );

      console.log('✅ Server Response:', response.data);

      if (response.data.success) {
        setResult(response.data);
      } else {
        setError(response.data.message || 'Prediction failed');
      }

      setLoading(false);
      
    } catch (err) {
      console.error('❌ Prediction Error:', err);

      let errorMessage = 'Failed to create prediction';

      if (err.code === 'ERR_NETWORK' || err.code === 'ECONNREFUSED') {
        errorMessage = '🔌 Cannot connect to backend. Ensure Spring Boot server is running on localhost:8080';
      } else if (err.response) {
        errorMessage = err.response.data?.message || `Server error: ${err.response.status}`;
        console.error('Server error details:', err.response.data);
      } else if (err.request) {
        errorMessage = 'No response from server. Check backend status.';
      } else {
        errorMessage = err.message;
      }

      setError(errorMessage);
      setLoading(false);
    }
  };

  // ==================== BULK PREDICTION ====================
  const handleBulkUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!file.name.endsWith('.csv')) {
      setError('Please upload a CSV file');
      return;
    }

    setBulkFile(file);
    setLoading(true);
    setError(null);
    setBulkProgress(0);

    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('email', user.email);
      formData.append('role', user.role || 'RESEARCHER');
      formData.append('datasetName', `Batch Prediction - ${file.name}`);
      formData.append('description', 'Bulk prediction upload');
      formData.append('visibility', 'PRIVATE');

      const response = await axios.post(
        'http://localhost:8080/api/datasets/upload',
        formData,
        {
          headers: { 'Content-Type': 'multipart/form-data' },
          timeout: 60000,
          onUploadProgress: (progressEvent) => {
            const progress = Math.round((progressEvent.loaded * 100) / progressEvent.total);
            setBulkProgress(progress);
          }
        }
      );

      setResult({
        success: true,
        message: 'Bulk predictions uploaded successfully',
        fileName: file.name,
        data: response.data
      });
      setLoading(false);
      
    } catch (err) {
      console.error('❌ Bulk Upload Error:', err);

      let errorMessage = 'Failed to upload file';
      if (err.code === 'ERR_NETWORK') {
        errorMessage = 'Cannot connect to server.';
      } else if (err.response) {
        errorMessage = err.response.data?.message || 'Upload failed';
      }

      setError(errorMessage);
      setLoading(false);
    }
  };

  // ==================== RENDER SHAP EXPLANATION ====================
  const renderShapExplanation = (shapData) => {
    if (!shapData) {
      console.warn('No SHAP data available');
      return null;
    }

    console.log('📊 Rendering SHAP explanation:', shapData);

    return (
      <div className="mt-6 space-y-6">
        <div className="flex items-center space-x-2 mb-4">
          <BarChart3 className="w-6 h-6 text-cyan-400" />
          <h3 className="text-2xl font-bold text-white">SHAP Explainability</h3>
        </div>

        {/* VM SHAP Explanation */}
        {shapData.vmShapExplanation && (
          <div className="p-6 bg-gradient-to-br from-blue-950/50 to-cyan-950/50 rounded-xl border border-blue-500/30">
            <h4 className="text-lg font-bold text-blue-400 mb-4 flex items-center space-x-2">
              <Server className="w-5 h-5" />
              <span>VM Allocation Explanation</span>
            </h4>

            {/* Base vs Predicted */}
            <div className="grid grid-cols-2 gap-4 mb-4">
              <div className="p-3 bg-slate-800/50 rounded-lg">
                <p className="text-slate-400 text-xs mb-1">Base Value</p>
                <p className="text-2xl font-bold text-slate-300">
                  {shapData.vmShapExplanation.baseValue?.toFixed(2) || 'N/A'}
                </p>
              </div>
              <div className="p-3 bg-slate-800/50 rounded-lg">
                <p className="text-slate-400 text-xs mb-1">Predicted Value</p>
                <p className="text-2xl font-bold text-blue-400">
                  {shapData.vmShapExplanation.predictedValue?.toFixed(2) || 'N/A'}
                </p>
              </div>
            </div>

            {/* Top Contributors */}
            <div className="space-y-3">
              <p className="text-sm font-semibold text-slate-300">Top Contributors:</p>
              {shapData.vmShapExplanation.topContributors?.map((contrib, idx) => (
                <div key={idx} className="flex items-center justify-between p-3 bg-slate-800/30 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <div className={`w-2 h-2 rounded-full ${contrib.value > 0 ? 'bg-green-400' : 'bg-red-400'}`} />
                    <span className="text-slate-300 capitalize font-medium">
                      {contrib.feature?.replace(/_/g, ' ') || 'Unknown'}
                    </span>
                  </div>
                  <div className="text-right">
                    <span className={`font-mono font-bold ${contrib.value > 0 ? 'text-green-400' : 'text-red-400'}`}>
                      {contrib.value > 0 ? '+' : ''}{contrib.value?.toFixed(3) || '0.000'}
                    </span>
                    <p className="text-xs text-slate-500">{contrib.direction || ''}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Summary */}
            {shapData.vmShapExplanation.summary && (
              <div className="mt-4 p-3 bg-slate-800/50 rounded-lg">
                <p className="text-xs text-slate-400 font-mono">
                  {shapData.vmShapExplanation.summary}
                </p>
              </div>
            )}
          </div>
        )}

        {/* Power SHAP Explanation */}
        {shapData.powerShapExplanation && (
          <div className="p-6 bg-gradient-to-br from-purple-950/50 to-pink-950/50 rounded-xl border border-purple-500/30">
            <h4 className="text-lg font-bold text-purple-400 mb-4 flex items-center space-x-2">
              <Zap className="w-5 h-5" />
              <span>Power Consumption Explanation</span>
            </h4>

            {/* Base vs Predicted */}
            <div className="grid grid-cols-2 gap-4 mb-4">
              <div className="p-3 bg-slate-800/50 rounded-lg">
                <p className="text-slate-400 text-xs mb-1">Base Value</p>
                <p className="text-2xl font-bold text-slate-300">
                  {shapData.powerShapExplanation.baseValue?.toFixed(2) || 'N/A'} W
                </p>
              </div>
              <div className="p-3 bg-slate-800/50 rounded-lg">
                <p className="text-slate-400 text-xs mb-1">Predicted Value</p>
                <p className="text-2xl font-bold text-purple-400">
                  {shapData.powerShapExplanation.predictedValue?.toFixed(2) || 'N/A'} W
                </p>
              </div>
            </div>

            {/* Top Contributors */}
            <div className="space-y-3">
              <p className="text-sm font-semibold text-slate-300">Top Contributors:</p>
              {shapData.powerShapExplanation.topContributors?.map((contrib, idx) => (
                <div key={idx} className="flex items-center justify-between p-3 bg-slate-800/30 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <div className={`w-2 h-2 rounded-full ${contrib.value > 0 ? 'bg-green-400' : 'bg-red-400'}`} />
                    <span className="text-slate-300 capitalize font-medium">
                      {contrib.feature?.replace(/_/g, ' ') || 'Unknown'}
                    </span>
                  </div>
                  <div className="text-right">
                    <span className={`font-mono font-bold ${contrib.value > 0 ? 'text-green-400' : 'text-red-400'}`}>
                      {contrib.value > 0 ? '+' : ''}{contrib.value?.toFixed(3) || '0.000'}
                    </span>
                    <p className="text-xs text-slate-500">{contrib.direction || ''}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Summary */}
            {shapData.powerShapExplanation.summary && (
              <div className="mt-4 p-3 bg-slate-800/50 rounded-lg">
                <p className="text-xs text-slate-400 font-mono">
                  {shapData.powerShapExplanation.summary}
                </p>
              </div>
            )}
          </div>
        )}

        {/* Overall Summary */}
        {shapData.overallSummary && (
          <div className="p-6 bg-gradient-to-r from-blue-950/50 to-purple-950/50 rounded-xl border border-blue-500/20">
            <div className="flex items-center space-x-2 mb-3">
              <Activity className="w-5 h-5 text-cyan-400" />
              <h4 className="text-lg font-bold text-white">Overall Summary</h4>
            </div>
            <p className="text-slate-300 text-sm leading-relaxed">{shapData.overallSummary}</p>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-5xl font-black mb-2">
            <span className="bg-gradient-to-r from-blue-400 via-cyan-400 to-purple-400 bg-clip-text text-transparent">
              Advanced Prediction
            </span>
          </h1>
          <p className="text-slate-400 text-lg">SHERA ML-powered predictions with explainable AI</p>
        </div>

        {/* Tabs */}
        <div className="flex space-x-4 mb-8">
          {[
            { id: 'single', label: 'Single Prediction', icon: FlaskConical },
            { id: 'bulk', label: 'Bulk Upload', icon: Upload }
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => {
                  setActiveTab(tab.id);
                  setError(null);
                  setResult(null);
                }}
                className={`flex items-center space-x-3 px-8 py-4 rounded-xl font-bold transition-all ${activeTab === tab.id
                    ? 'bg-gradient-to-r from-blue-500 to-cyan-500 text-white shadow-lg shadow-blue-500/50'
                    : 'bg-slate-800/50 text-slate-400 hover:text-blue-400 hover:bg-slate-800'
                  }`}
              >
                <Icon size={20} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Error/Success Messages */}
        {error && (
          <div className="mb-6 p-6 bg-red-950/50 border border-red-500/50 rounded-xl">
            <div className="flex items-start space-x-3">
              <AlertCircle className="w-6 h-6 text-red-400 flex-shrink-0 mt-1" />
              <div>
                <p className="text-red-400 font-semibold mb-1">Error</p>
                <p className="text-red-300 text-sm">{error}</p>
              </div>
            </div>
          </div>
        )}

        {result && result.success && activeTab === 'bulk' && (
          <div className="mb-6 p-4 bg-green-950/50 border border-green-500/50 rounded-xl flex items-center space-x-3">
            <CheckCircle className="w-6 h-6 text-green-400" />
            <p className="text-green-400 font-semibold">{result.message}</p>
          </div>
        )}

        {/* ==================== SINGLE PREDICTION TAB ==================== */}
        {activeTab === 'single' && (
          <div className="grid lg:grid-cols-2 gap-8">
            {/* INPUT FORM */}
            <div className="relative group">
              <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-2xl blur-2xl opacity-20 group-hover:opacity-30 transition-opacity"></div>
              <div className="relative bg-slate-900/80 backdrop-blur-sm border border-blue-500/20 rounded-2xl p-8 shadow-2xl">
                <h2 className="text-2xl font-bold mb-6 flex items-center space-x-3">
                  <FlaskConical className="w-8 h-8 text-blue-400" />
                  <span>Input Parameters</span>
                </h2>

                <div className="space-y-6">
                  {/* Workload Type */}
                  <div>
                    <label className="text-slate-300 font-semibold mb-3 block">Workload Type</label>
                    <div className="grid grid-cols-2 gap-3">
                      {workloadTypes.map((type) => (
                        <button
                          key={type.value}
                          onClick={() => setSingleForm({ ...singleForm, workloadType: type.value })}
                          className={`p-3 rounded-lg border-2 transition-all ${singleForm.workloadType === type.value
                              ? 'border-blue-500 bg-blue-500/20 text-blue-400'
                              : 'border-slate-700 bg-slate-800/50 text-slate-400 hover:border-slate-600'
                            }`}
                        >
                          <div className="text-2xl mb-1">{type.icon}</div>
                          <div className="text-xs font-semibold">{type.label}</div>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* CPU Slider */}
                  <div>
                    <div className="flex justify-between mb-2">
                      <label className="text-slate-300 font-semibold">CPU Usage</label>
                      <span className="text-blue-400 font-mono text-xl font-bold">{singleForm.cpuUsage}%</span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="100"
                      step="0.5"
                      value={singleForm.cpuUsage}
                      onChange={(e) => setSingleForm({ ...singleForm, cpuUsage: parseFloat(e.target.value) })}
                      className="w-full h-3 bg-slate-700 rounded-full appearance-none cursor-pointer accent-blue-500"
                    />
                  </div>

                  {/* Memory Slider */}
                  <div>
                    <div className="flex justify-between mb-2">
                      <label className="text-slate-300 font-semibold">Memory Usage</label>
                      <span className="text-cyan-400 font-mono text-xl font-bold">{singleForm.memoryUsage}%</span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="100"
                      step="0.1"
                      value={singleForm.memoryUsage}
                      onChange={(e) => setSingleForm({ ...singleForm, memoryUsage: parseFloat(e.target.value) })}
                      className="w-full h-3 bg-slate-700 rounded-full appearance-none cursor-pointer accent-cyan-500"
                    />
                  </div>

                  {/* Disk I/O Slider */}
                  <div>
                    <div className="flex justify-between mb-2">
                      <label className="text-slate-300 font-semibold">Disk I/O</label>
                      <span className="text-purple-400 font-mono text-xl font-bold">{singleForm.diskIO} IOPS</span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="1000"
                      value={singleForm.diskIO}
                      onChange={(e) => setSingleForm({ ...singleForm, diskIO: parseInt(e.target.value) })}
                      className="w-full h-3 bg-slate-700 rounded-full appearance-none cursor-pointer accent-purple-500"
                    />
                  </div>

                  {/* Network Slider */}
                  <div>
                    <div className="flex justify-between mb-2">
                      <label className="text-slate-300 font-semibold">Network Traffic</label>
                      <span className="text-pink-400 font-mono text-xl font-bold">{singleForm.networkTraffic} Mbps</span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="1000"
                      value={singleForm.networkTraffic}
                      onChange={(e) => setSingleForm({ ...singleForm, networkTraffic: parseInt(e.target.value) })}
                      className="w-full h-3 bg-slate-700 rounded-full appearance-none cursor-pointer accent-pink-500"
                    />
                  </div>

                  {/* Predict Button */}
                  <button
                    onClick={handleSinglePrediction}
                    disabled={loading}
                    className="w-full px-6 py-5 bg-gradient-to-r from-blue-500 via-cyan-500 to-purple-500 text-white font-black text-lg rounded-xl hover:shadow-2xl hover:shadow-blue-500/50 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-3 group"
                  >
                    {loading ? (
                      <>
                        <Loader className="w-6 h-6 animate-spin" />
                        <span>Predicting with ML...</span>
                      </>
                    ) : (
                      <>
                        <FlaskConical className="w-6 h-6 group-hover:rotate-12 transition-transform" />
                        <span>Run Prediction</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>

            {/* RESULTS */}
            <div className="relative group">
              <div className="absolute inset-0 bg-gradient-to-r from-purple-500 to-pink-500 rounded-2xl blur-2xl opacity-20 group-hover:opacity-30 transition-opacity"></div>
              <div className="relative bg-slate-900/80 backdrop-blur-sm border border-purple-500/20 rounded-2xl p-8 shadow-2xl max-h-[900px] overflow-y-auto custom-scrollbar">
                <h2 className="text-2xl font-bold mb-6 flex items-center space-x-3 sticky top-0 bg-slate-900/90 backdrop-blur-sm pb-4 z-10">
                  <Server className="w-8 h-8 text-purple-400" />
                  <span>Prediction Results</span>
                </h2>

                {result && result.data ? (
                  <div className="space-y-6">
                    {/* Main Predictions Grid */}
                    <div className="grid grid-cols-2 gap-4">
                      {/* Predicted VMs */}
                      <div className="col-span-2 p-6 bg-gradient-to-br from-blue-950/50 to-cyan-950/50 rounded-xl border border-blue-500/30">
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center space-x-2">
                            <Server className="w-5 h-5 text-blue-400" />
                            <p className="text-slate-400 text-sm font-semibold">Predicted VMs</p>
                          </div>
                          <TrendingUp className="w-5 h-5 text-blue-400" />
                        </div>
                        <p className="text-5xl font-black text-blue-400">{result.data.predictedVMs || 'N/A'}</p>
                        <p className="text-slate-400 text-xs mt-2">Virtual Machines Required</p>
                      </div>

                      {/* Predicted Power */}
                      <div className="p-6 bg-gradient-to-br from-purple-950/50 to-pink-950/50 rounded-xl border border-purple-500/30">
                        <div className="flex items-center space-x-2 mb-2">
                          <Zap className="w-5 h-5 text-purple-400" />
                          <p className="text-slate-400 text-sm font-semibold">Power</p>
                        </div>
                        <p className="text-3xl font-black text-purple-400">
                          {result.data.predictedPower?.toFixed(2) || 'N/A'}
                        </p>
                        <p className="text-slate-400 text-xs mt-1">Watts</p>
                      </div>

                      {/* Efficiency Rating */}
                      <div className="p-6 bg-gradient-to-br from-green-950/50 to-teal-950/50 rounded-xl border border-green-500/30">
                        <div className="flex items-center space-x-2 mb-2">
                          <Activity className="w-5 h-5 text-green-400" />
                          <p className="text-slate-400 text-sm font-semibold">Efficiency</p>
                        </div>
                        <div className="flex items-center space-x-2">
                          <p className="text-3xl font-black text-green-400">{result.data.efficiencyRating || 'N/A'}</p>
                          <span className="text-yellow-400 text-2xl">
                            {'⭐'.repeat(result.data.efficiencyRating || 0)}
                          </span>
                        </div>
                        <p className="text-slate-400 text-xs mt-1">{result.data.efficiencyLabel || 'N/A'}</p>
                      </div>
                    </div>

                    {/* Energy Comparison */}
                    {result.data.energyBefore && (
                      <div className="p-6 bg-slate-800/50 rounded-xl border border-slate-700">
                        <h3 className="text-lg font-bold mb-4 text-slate-300">Energy Analysis</h3>
                        <div className="grid grid-cols-3 gap-4 text-center">
                          <div>
                            <p className="text-slate-400 text-xs mb-1">Before</p>
                            <p className="text-2xl font-bold text-red-400">
                              {result.data.energyBefore?.toFixed(2)} W
                            </p>
                          </div>
                          <div>
                            <p className="text-slate-400 text-xs mb-1">After</p>
                            <p className="text-2xl font-bold text-green-400">
                              {result.data.energyAfter?.toFixed(2)} W
                            </p>
                          </div>
                          <div>
                            <p className="text-slate-400 text-xs mb-1">Savings</p>
                            <p className="text-2xl font-bold text-blue-400">
                              {result.data.energySavings?.toFixed(2)} W
                            </p>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Additional Metrics */}
                    <div className="grid grid-cols-2 gap-4">
                      <div className="p-4 bg-slate-800/50 rounded-xl">
                        <p className="text-slate-400 text-xs mb-1">Confidence Score</p>
                        <p className="text-xl font-bold text-blue-400">
                          {result.data.confidenceScore?.toFixed(1) || 'N/A'}%
                        </p>
                      </div>
                      <div className="p-4 bg-slate-800/50 rounded-xl">
                        <p className="text-slate-400 text-xs mb-1">Response Time</p>
                        <p className="text-xl font-bold text-cyan-400">
                          {result.data.responseTime?.toFixed(0) || 'N/A'} ms
                        </p>
                      </div>
                    </div>

                    {/* SHAP Explanation */}
                    {result.data.shapExplanation && renderShapExplanation(result.data.shapExplanation)}
                  </div>
                ) : (
                  <div className="text-center py-16">
                    <FlaskConical className="w-20 h-20 text-slate-600 mx-auto mb-6 opacity-50" />
                    <p className="text-slate-400 text-lg mb-2">No prediction yet</p>
                    <p className="text-slate-500">Configure parameters and click "Run Prediction"</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ==================== BULK UPLOAD TAB ==================== */}
        {activeTab === 'bulk' && (
          <div className="max-w-4xl mx-auto">
            <div className="relative group">
              <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-2xl blur-2xl opacity-20"></div>
              <div className="relative bg-slate-900/80 backdrop-blur-sm border border-blue-500/20 rounded-2xl p-8">
                <h2 className="text-2xl font-bold mb-6 flex items-center space-x-3">
                  <Upload className="w-8 h-8 text-blue-400" />
                  <span>Bulk CSV Upload</span>
                </h2>

                <div className="border-2 border-dashed border-slate-700 rounded-xl p-16 text-center hover:border-blue-500 transition-colors cursor-pointer">
                  <Upload className="w-20 h-20 text-slate-600 mx-auto mb-6" />
                  <p className="text-slate-300 text-lg mb-2">Drop CSV file here or click to browse</p>
                  <p className="text-slate-500 text-sm mb-6">Max file size: 50MB</p>
                  <input
                    type="file"
                    accept=".csv"
                    onChange={handleBulkUpload}
                    className="hidden"
                    id="bulk-upload"
                  />
                  <label
                    htmlFor="bulk-upload"
                    className="inline-block px-8 py-4 bg-gradient-to-r from-blue-500 to-cyan-500 text-white font-bold text-lg rounded-xl cursor-pointer hover:shadow-xl hover:shadow-blue-500/50 transition-all"
                  >
                    Choose File
                  </label>
                </div>

                {bulkFile && (
                  <div className="mt-8 p-6 bg-slate-800/50 rounded-xl">
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-slate-300 font-semibold">{bulkFile.name}</span>
                      <span className="text-blue-400 font-mono text-xl font-bold">{bulkProgress}%</span>
                    </div>
                    <div className="h-3 bg-slate-700 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-blue-500 to-cyan-500 transition-all duration-300"
                        style={{ width: `${bulkProgress}%` }}
                      ></div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 8px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: rgba(15, 23, 42, 0.5);
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: linear-gradient(to bottom, #3b82f6, #06b6d4);
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: linear-gradient(to bottom, #2563eb, #0891b2);
        }
      `}</style>
    </div>
  );
};

export default AdvancedPrediction;