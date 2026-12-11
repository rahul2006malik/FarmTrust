import React, { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { UploadCloud, X, Scan } from 'lucide-react';
import ResultsPanel from './ResultsPanel';
import { useTranslation } from 'react-i18next';
import { useStore } from '../store/useStore';
import { compressImage } from '../utils/imageOptimizer';
import { FarmService } from '../services/api';
import { useToast } from '../hooks/useToast';

const DiagnosisTool: React.FC = () => {
  const { 
    file, setFile, 
    preview, setPreview, 
    loading, setLoading, 
    setScanResult, scanResult, 
    setMapData, location 
  } = useStore();
  const [scanStep, setScanStep] = useState<string>('');
  const { showToast } = useToast();
  const { t, i18n } = useTranslation();

  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles.length > 0) {
      const selectedFile = acceptedFiles[0];
      setFile(selectedFile);
      setPreview(URL.createObjectURL(selectedFile));
      setScanResult(null);
    }
  }, [setFile, setPreview, setScanResult]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'image/*': [] },
    multiple: false
  });

  const clearFiles = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    setFile(null);
    setPreview(null);
    setScanResult(null);
  };

  const simulateProgress = async () => {
    const steps = t('diagnosis.loading_steps', { returnObjects: true }) as string[];
    // Fallback to English if steps are not found or not an array
    const displaySteps = Array.isArray(steps) ? steps : [
      "Optimizing Image...",
      "Analyzing Leaf Structure...",
      "Detecting Anomalies...",
      "Matching Disease Patterns...",
      "Generating Treatment Plan..."
    ];
    
    for (const step of displaySteps) {
      setScanStep(step);
      await new Promise(r => setTimeout(r, 400));
    }
  };

  const handleAnalyze = async () => {
    if (!file) return;

    setLoading(true);
    setScanStep("Initializing AI...");

    try {
      // Start simulated progress in parallel with actual request
      const progressPromise = simulateProgress();
      
      const optimizedFile = await compressImage(file);
      
      const apiPromise = FarmService.predictDisease(
        optimizedFile, 
        location?.lat, 
        location?.lon, 
        i18n.language
      );

      // Wait for both animation and API
      const [, result] = await Promise.all([progressPromise, apiPromise]);
      
      setScanResult(result);
      
      // Update map silently
      FarmService.getMapData().then(setMapData);
      
      showToast("Diagnosis Complete!", "success");

    } catch (err) {
      console.error(err);
      showToast(t('upload.error_failed'), "error");
    } finally {
      setLoading(false);
      setScanStep('');
    }
  };

  return (
    <div className="space-y-8">
      {/* Upload Zone */}
      {!scanResult && (
        <div className="max-w-3xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div
            {...getRootProps()}
            className={`relative group border-2 border-dashed rounded-3xl p-12 text-center cursor-pointer transition-all duration-300 glass-card ${
              isDragActive 
                ? 'border-brand-500 bg-brand-50/50' 
                : file
                  ? 'border-brand-200 ring-4 ring-brand-50/50' 
                  : 'border-white/40 hover:border-brand-400 hover:bg-white/70'
            }`}
          >
            <input {...getInputProps()} />

            {file && preview ? (
              <div className="relative">
                 <div className="flex flex-wrap justify-center gap-4">
                    <div className="relative rounded-xl overflow-hidden shadow-lg w-64 h-64">
                       <img src={preview} alt="preview" className="w-full h-full object-cover" />
                    </div>
                 </div>
                 
                 {/* Scanning Animation Overlay */}
                 {loading && (
                  <div className="absolute inset-0 bg-black/60 backdrop-blur-sm z-10 flex flex-col items-center justify-center rounded-3xl overflow-hidden text-white">
                     <div className="w-16 h-16 border-4 border-brand-500 border-t-transparent rounded-full animate-spin mb-4"></div>
                     <h3 className="text-xl font-bold animate-pulse">{scanStep}</h3>
                     <p className="text-brand-200 text-sm mt-2">Please wait while our Neural Engine analyzes your crop.</p>
                  </div>
                )}

                {!loading && (
                  <button 
                    onClick={clearFiles}
                    className="absolute -top-8 -right-8 bg-white/90 p-2 rounded-full hover:bg-red-50 hover:text-red-600 shadow-sm transition-colors backdrop-blur-sm"
                  >
                    <X className="h-5 w-5" />
                  </button>
                )}
                 
                 <p className="mt-6 text-gray-600 font-medium">
                    {file.name}
                 </p>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="mx-auto bg-brand-50 w-20 h-20 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform duration-300 shadow-inner">
                  <UploadCloud className="h-10 w-10 text-brand-600" />
                </div>
                <div>
                  <p className="text-xl font-bold text-gray-900">
                    {t('upload.click_drag')}
                  </p>
                  <p className="text-gray-500 mt-2">
                    {t('upload.formats')}
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Action Button */}
          {file && !loading && (
            <div className="mt-8 flex justify-center">
              <button
                onClick={handleAnalyze}
                className="flex items-center gap-3 bg-brand-600 text-white px-8 py-4 rounded-xl text-lg font-semibold hover:bg-brand-700 transition-all shadow-xl hover:shadow-2xl hover:-translate-y-1"
              >
                <Scan className="h-6 w-6" />
                {t('upload.run_diagnosis')}
              </button>
            </div>
          )}
        </div>
      )}

      {/* Single Result View */}
      {scanResult && preview && <ResultsPanel result={scanResult} image={preview} onReset={clearFiles} />}
    </div>
  );
};

export default DiagnosisTool;
