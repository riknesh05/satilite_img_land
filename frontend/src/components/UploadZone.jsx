import React, { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { UploadCloud, FileImage, X } from 'lucide-react';

export default function UploadZone({ onUploadReady }) {
  const [beforeFile, setBeforeFile] = useState(null);
  const [afterFile, setAfterFile] = useState(null);
  const [beforePreview, setBeforePreview] = useState(null);
  const [afterPreview, setAfterPreview] = useState(null);
  const [isDragging, setIsDragging] = useState(false);

  // Helper to handle file selection
  const handleFile = (file, type) => {
    if (!file || !file.type.startsWith('image/')) return;
    
    const preview = URL.createObjectURL(file);
    if (type === 'before') {
      setBeforeFile(file);
      setBeforePreview(preview);
    } else {
      setAfterFile(file);
      setAfterPreview(preview);
    }
    
    // Check if both are ready
    if ((type === 'before' && afterFile) || (type === 'after' && beforeFile)) {
      // Defer slightly to ensure state update
      // Handled by useEffect or parent button usually, but here we can pass data up
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => setIsDragging(false);

  const handleDrop = (e, type) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files?.[0]) {
      handleFile(e.dataTransfer.files[0], type);
    }
  };

  const reset = () => {
    setBeforeFile(null);
    setAfterFile(null);
    setBeforePreview(null);
    setAfterPreview(null);
  };

  const handleAnalyzeClick = () => {
    if (beforeFile && afterFile) {
      onUploadReady(beforeFile, afterFile);
    }
  };

  return (
    <div className="w-full max-w-4xl mx-auto p-6 space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Before Upload */}
        <div className="space-y-2">
          <h3 className="text-lg font-semibold text-gray-300 flex items-center gap-2">
            <span className="bg-blue-500/20 text-blue-400 px-2 py-1 rounded text-xs font-bold">1</span> 
            Before Image
          </h3>
          <div 
            className={`relative h-64 rounded-xl border-2 border-dashed transition-all duration-200 overflow-hidden group
              ${isDragging ? 'border-accent-primary bg-accent-primary/10' : 'border-gray-600 bg-bg-secondary'}
              ${beforePreview ? 'border-solid border-accent-primary/50' : ''}`}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={(e) => handleDrop(e, 'before')}
          >
            {beforePreview ? (
              <div className="relative h-full w-full">
                <img src={beforePreview} alt="Before" className="h-full w-full object-cover" />
                <button 
                  onClick={(e) => { e.stopPropagation(); setBeforeFile(null); setBeforePreview(null); }}
                  className="absolute top-2 right-2 p-1 bg-black/60 rounded-full hover:bg-red-500/80 transition-colors"
                >
                  <X className="w-4 h-4 text-white" />
                </button>
              </div>
            ) : (
              <label className="flex flex-col items-center justify-center h-full cursor-pointer hover:bg-gray-700/30 transition-colors">
                <UploadCloud className="w-12 h-12 text-gray-400 mb-4 group-hover:text-accent-primary transition-colors" />
                <span className="text-sm text-gray-400">Drag & drop or click to upload</span>
                <input type="file" className="hidden" onChange={(e) => handleFile(e.target.files[0], 'before')} accept="image/*" />
              </label>
            )}
          </div>
        </div>

        {/* After Upload */}
        <div className="space-y-2">
          <h3 className="text-lg font-semibold text-gray-300 flex items-center gap-2">
            <span className="bg-purple-500/20 text-purple-400 px-2 py-1 rounded text-xs font-bold">2</span> 
            After Image
          </h3>
          <div 
            className={`relative h-64 rounded-xl border-2 border-dashed transition-all duration-200 overflow-hidden group
              ${isDragging ? 'border-accent-primary bg-accent-primary/10' : 'border-gray-600 bg-bg-secondary'}
              ${afterPreview ? 'border-solid border-accent-primary/50' : ''}`}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={(e) => handleDrop(e, 'after')}
          >
            {afterPreview ? (
              <div className="relative h-full w-full">
                <img src={afterPreview} alt="After" className="h-full w-full object-cover" />
                <button 
                  onClick={(e) => { e.stopPropagation(); setAfterFile(null); setAfterPreview(null); }}
                  className="absolute top-2 right-2 p-1 bg-black/60 rounded-full hover:bg-red-500/80 transition-colors"
                >
                  <X className="w-4 h-4 text-white" />
                </button>
              </div>
            ) : (
              <label className="flex flex-col items-center justify-center h-full cursor-pointer hover:bg-gray-700/30 transition-colors">
                <UploadCloud className="w-12 h-12 text-gray-400 mb-4 group-hover:text-purple-400 transition-colors" />
                <span className="text-sm text-gray-400">Drag & drop or click to upload</span>
                <input type="file" className="hidden" onChange={(e) => handleFile(e.target.files[0], 'after')} accept="image/*" />
              </label>
            )}
          </div>
        </div>
      </div>

      <div className="flex justify-center">
        <button 
          onClick={handleAnalyzeClick}
          disabled={!beforeFile || !afterFile}
          className={`btn-primary flex items-center gap-2 text-lg px-8 py-3 ${(!beforeFile || !afterFile) && 'opacity-50 cursor-not-allowed'}`}
        >
          <FileImage className="w-5 h-5" />
          <span>Start Detection Analysis</span>
        </button>
      </div>
    </div>
  );
}
