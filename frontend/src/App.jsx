import React, { useState } from 'react';
import UploadZone from './components/UploadZone';
import ComparisonSlider from './components/ComparisonSlider';
import StatsPanel from './components/StatsPanel';
import { Satellite, RefreshCw, AlertCircle, Loader2 } from 'lucide-react';

function App() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [originalImages, setOriginalImages] = useState({ before: null, after: null });

  const handleUpload = async (file1, file2) => {
    setLoading(true);
    setError(null);
    setData(null);

    // Create object URLs for immediate preview in the slider (better UX)
    setOriginalImages({
      before: URL.createObjectURL(file1),
      after: URL.createObjectURL(file2)
    });

    const formData = new FormData();
    formData.append("image_t1", file1);
    formData.append("image_t2", file2);

    try {
      const apiUrl = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";
      const response = await fetch(`${apiUrl}/analyze`, {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        throw new Error(`Server error: ${response.status}`);
      }

      const result = await response.json();
      setData(result);
    } catch (err) {
      console.error(err);
      setError("Failed to analyze images. Ensure the backend server is running on port 8000.");
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setData(null);
    setError(null);
    setOriginalImages({ before: null, after: null });
  };

  return (
    <div className="min-h-screen pb-20">

      {/* Header */}
      <header className="border-b border-gray-800 bg-bg-secondary/50 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-accent-primary/20 p-2.5 rounded-lg">
              <Satellite className="w-6 h-6 text-accent-primary" />
            </div>
            <div>
              <h1 className="text-xl font-bold bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent">
                Orbital Insight
              </h1>
              <p className="text-xs text-gray-500 font-medium tracking-wide">AI-POWERED CHANGE DETECTION</p>
            </div>
          </div>

          {(data || originalImages.before) && (
            <button
              onClick={handleReset}
              className="flex items-center gap-2 text-sm font-medium text-gray-400 hover:text-white transition-colors"
            >
              <RefreshCw className="w-4 h-4" />
              Reset Analysis
            </button>
          )}
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-6 py-12">

        {error && (
          <div className="mb-8 p-4 rounded-lg bg-red-500/10 border border-red-500/20 text-red-200 flex items-center gap-3">
            <AlertCircle className="w-5 h-5" />
            {error}
          </div>
        )}

        {/* Phase 1: Upload */}
        {!data && !loading && (
          <div className="animate-in fade-in zoom-in duration-500">
            <div className="text-center mb-12 space-y-4">
              <h2 className="text-4xl md:text-5xl font-bold text-white">
                Detect Planetary Changes <br />
                <span className="text-accent-primary">in Seconds</span>
              </h2>
              <p className="text-gray-400 text-lg max-w-2xl mx-auto">
                Upload temporal satellite imagery to visualize urban expansion, deforestation, or flood impact using our advanced computer vision pipeline.
              </p>
            </div>
            <UploadZone onUploadReady={handleUpload} />
          </div>
        )}

        {/* Phase 2: Loading */}
        {loading && (
          <div className="flex flex-col items-center justify-center py-32 space-y-6">
            <div className="relative">
              <div className="w-16 h-16 border-4 border-gray-700 border-t-accent-primary rounded-full animate-spin"></div>
              <div className="absolute inset-0 flex items-center justify-center">
                <Satellite className="w-6 h-6 text-gray-600 animate-pulse" />
              </div>
            </div>
            <p className="text-lg text-gray-300 animate-pulse">Processing satellite telemetry...</p>
          </div>
        )}

        {/* Phase 3: Results */}
        {data && (
          <div className="space-y-12 animate-in slide-in-from-bottom-10 fade-in duration-700">

            {/* Interactive Comparison */}
            <section className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold text-white">Interactive Comparison</h2>
                <span className="text-sm text-gray-500">Drag slider to compare states</span>
              </div>
              {/* Note: We use the base64 from backend to ensure we are seeing exactly what the backend processed, 
                   or we can use originalImages for high fidelity. Let's use backend return to align with other data.
                   Actually, backend returns "before" and "after" encodings too. 
               */}
              <ComparisonSlider
                beforeImage={`data:image/png;base64,${data.before}`}
                afterImage={`data:image/png;base64,${data.after}`}
              />
            </section>

            {/* Stats & Visualizations */}
            <StatsPanel data={data} />
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
