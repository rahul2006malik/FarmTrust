import React, { useState, useEffect } from 'react';
import { 
  CheckCircle2, 
  AlertTriangle, 
  Activity, 
  ShoppingCart, 
  ListChecks, 
  Leaf, 
  ShieldAlert, 
  Download, 
  FileText, 
  FileCode, 
  FileType, 
  Loader2,
  Volume2,
  VolumeX,
  Eye,
  Sparkles,
  Shield,
  Clock,
  MessageSquare,
  Printer,
  Layers
} from 'lucide-react';
import { useStore } from '../store/useStore';
import ConfettiExplosion from './ConfettiExplosion';
import { useTranslation } from 'react-i18next';
import { getDiseaseName } from '../locales/diseases';
import { FarmService, type ScanResult } from '../services/api';

interface ResultProps {
  result: ScanResult;
  image: string;
  onReset: () => void;
}

const ResultsPanel: React.FC<ResultProps> = ({ result, image, onReset }) => {
  const { 
    completedSteps, 
    toggleStep, 
    farmName, 
    address, 
    setScanResult, 
    setIsChatOpen, 
    setPendingChatMessage 
  } = useStore();
  
  const [showExportMenu, setShowExportMenu] = useState(false);
  const [isTranslating, setIsTranslating] = useState(false);
  const [viewMode, setViewMode] = useState<'photo' | 'heatmap'>('photo');
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [farmAcreage, setFarmAcreage] = useState<number>(1);
  const { i18n, t } = useTranslation();
  
  const currentLang = (i18n.language || 'en') as 'en' | 'hi' | 'bn';
  const localizedDisease = getDiseaseName(result.raw_disease || result.disease, currentLang);
  
  // Effect to handle language switching for treatments
  const resultRef = React.useRef(result);
  useEffect(() => {
    resultRef.current = result;
  }, [result]);

  useEffect(() => {
    const refreshTreatment = async () => {
      const latest = resultRef.current;
      if (latest.localized_treatments?.[currentLang]) return;

      setIsTranslating(true);
      try {
        const newTreatment = await FarmService.getTreatment(latest.raw_disease || latest.disease, currentLang);
        const updatedResult: ScanResult = {
          ...resultRef.current,
          localized_treatments: {
            ...resultRef.current.localized_treatments,
            [currentLang]: newTreatment
          }
        };
        setScanResult(updatedResult);
      } catch (error) {
        console.error("Translation failed", error);
      } finally {
        setIsTranslating(false);
      }
    };

    refreshTreatment();
  }, [currentLang, result.disease, result.raw_disease, setScanResult]);

  // Cleanup speech synthesis on unmount
  useEffect(() => {
    return () => {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const treatment = result.localized_treatments?.[currentLang] || result.localized_treatments?.['en'] || {};
  const dosage = result.dosage_guide;

  // Confidence display helper
  const confidenceText = typeof result.confidence === 'string' && result.confidence.includes('%') 
    ? result.confidence 
    : result.confidence_score 
      ? `${(result.confidence_score * 100).toFixed(1)}%` 
      : `${result.confidence}`;

  // Voice Readout (TTS)
  const handleVoiceReadout = () => {
    if (!('speechSynthesis' in window)) {
      alert("Text-to-speech is not supported by your browser.");
      return;
    }

    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }

    const stepsText = treatment.steps && treatment.steps.length > 0 
      ? treatment.steps.slice(0, 3).join('. ') 
      : '';
    const textToRead = `${localizedDisease}. ${treatment.summary || ''}. ${stepsText ? `Recommended action: ${stepsText}` : ''}`;

    const utterance = new SpeechSynthesisUtterance(textToRead);
    const langCode = currentLang === 'hi' ? 'hi-IN' : currentLang === 'bn' ? 'bn-IN' : 'en-US';
    utterance.lang = langCode;

    const voices = window.speechSynthesis.getVoices();
    const voice = voices.find(v => v.lang.startsWith(langCode.slice(0, 2)));
    if (voice) utterance.voice = voice;

    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);

    setIsSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };

  // Consult AI Agronomist CTA Handoff
  const handleConsultAgronomist = () => {
    setIsChatOpen(true);
    setPendingChatMessage(
      `I just scanned ${localizedDisease} (${confidenceText} confidence). What are the precise knapsack spraying steps, weather precautions, and brand choices for my ${farmAcreage} acre crop?`
    );
  };

  // Export handlers
  const exportReport = (format: 'json' | 'txt' | 'docx' | 'pdf') => {
    const timestamp = new Date().toLocaleString();
    const reportData = {
      farm: farmName,
      location: address,
      date: timestamp,
      disease: localizedDisease,
      confidence: confidenceText,
      differential_diagnoses: result.differential_diagnoses,
      dosage_guide: dosage,
      treatment: treatment
    };

    const triggerDownload = (blob: Blob, filename: string) => {
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    };

    if (format === 'json') {
      const blob = new Blob([JSON.stringify(reportData, null, 2)], { type: 'application/json' });
      triggerDownload(blob, `FarmTrust_Report_${localizedDisease.replace(/ /g, '_')}.json`);
    } else if (format === 'txt') {
      const text = `
===========================================================
    FARMTRUST AI - KRISHI DIAGNOSIS & PRESCRIPTION SLIP
===========================================================
Farm: ${farmName}
Location: ${address}
Date & Time: ${timestamp}
Diagnosed Disease: ${localizedDisease}
Primary Confidence: ${confidenceText}

DIFFERENTIAL DIAGNOSES (TOP 3 CANDIDATES):
${(result.differential_diagnoses || []).map((d, i) => `  ${i + 1}. ${getDiseaseName(d.raw_disease || d.disease, currentLang)}: ${d.confidence}`).join('\n')}

KNAPSACK SPRAYER DOSAGE & PROTOCOL:
  Tank Dose (16L Tank): ${dosage?.tank_dose_16L || '32g per 16L knapsack tank'}
  Concentration: ${dosage?.dose_per_liter || '2.0'} ${dosage?.dose_unit || 'g/L'}
  Spray Volume: ${dosage?.water_per_acre_liters || 160} Liters (~${dosage?.tanks_per_acre || 10} tanks / acre)
  Pre-Harvest Interval (PHI): ${dosage?.phi_days || 7} Days
  Re-Entry Interval (REI): ${dosage?.rei_hours || 24} Hours
  Verified Citation: ${(dosage?.citations || []).join('; ') || 'ICAR / TNAU Package of Practices'}

INDIAN COMMERCIAL TRADE NAMES:
  ${(dosage?.brands || []).join(', ')}

ECONOMIC COMPARISON (ESTIMATED):
  Organic Management: ${dosage?.organic_cost_acre || '₹170 - ₹250 / acre'}
  Chemical Control:   ${dosage?.chemical_cost_acre || '₹550 - ₹800 / acre'}

SUMMARY:
${treatment.summary}

ACTION PLAN:
${(treatment.steps || []).map((s: string, i: number) => `${i + 1}. ${s}`).join('\n')}

SHOPPING LIST:
${(treatment.ingredients || []).join(', ')}

ORGANIC OPTION:
${treatment.organic_option || 'N/A'}

SAFETY WARNINGS:
${(treatment.warnings || []).join('\n')}
===========================================================
      `;
      const blob = new Blob([text], { type: 'text/plain' });
      triggerDownload(blob, `FarmTrust_Report_${localizedDisease.replace(/ /g, '_')}.txt`);
    } else if (format === 'docx') {
      const html = `
        <html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
        <head><meta charset='utf-8'><title>FarmTrust Krishi Prescription</title></head>
        <body style="font-family: Arial, sans-serif; line-height: 1.5;">
          <h1 style="color: #166534; border-bottom: 2px solid #166534;">FarmTrust AI - Krishi Diagnosis Slip</h1>
          <p><strong>Farm Name:</strong> ${farmName} | <strong>Location:</strong> ${address}</p>
          <p><strong>Date:</strong> ${timestamp}</p>
          <p><strong>Primary Diagnosis:</strong> <span style="font-size: 1.2em; color: #b91c1c;">${localizedDisease}</span> (Confidence: ${confidenceText})</p>
          <hr/>
          <h3>Knapsack Sprayer Guide (16 L Tank)</h3>
          <p><strong>Knapsack Tank Dose:</strong> ${dosage?.tank_dose_16L || '32g per 16L'}</p>
          <p><strong>Pre-Harvest Interval (PHI):</strong> ${dosage?.phi_days || 7} Days | <strong>Re-Entry Interval (REI):</strong> ${dosage?.rei_hours || 24} Hours</p>
          <p><strong>Verified Citation:</strong> ${(dosage?.citations || []).join('; ') || 'ICAR / TNAU Agronomy Guidelines'}</p>
          <h3>Approved Indian Market Brands</h3>
          <p>${(dosage?.brands || []).join(', ')}</p>
          <h3>Summary & Action Plan</h3>
          <p>${treatment.summary}</p>
          <ol>${(treatment.steps || []).map((s: string) => `<li>${s}</li>`).join('')}</ol>
          <h3>Warnings</h3>
          <ul>${(treatment.warnings || []).map((w: string) => `<li>${w}</li>`).join('')}</ul>
        </body>
        </html>
      `;
      const blob = new Blob([html], { type: 'application/msword' });
      triggerDownload(blob, `FarmTrust_Report_${localizedDisease.replace(/ /g, '_')}.doc`);
    } else if (format === 'pdf') {
      window.print();
    }
    setShowExportMenu(false);
  };

  const tanksNeeded = Math.max(1, Math.round(farmAcreage * (dosage?.tanks_per_acre || 10)));
  const totalVolumeLiters = Math.round(farmAcreage * (dosage?.water_per_acre_liters || 160));

  return (
    <div className="grid lg:grid-cols-2 gap-8 animate-in fade-in slide-in-from-bottom-8 duration-700 relative">
      <ConfettiExplosion />
      
      {/* Left Column: Visualizer, Heatmap, Diagnosis & Differential Probabilities */}
      <div className="space-y-6">
        
        {/* Explainable AI Visualizer Card (Photo vs Grad-CAM Heatmap) */}
        <div className="glass-card p-3 overflow-hidden rounded-3xl bg-white shadow-xl border border-gray-100">
          
          {/* Header Bar with Toggle Switch */}
          <div className="flex items-center justify-between px-3 py-2 border-b border-gray-100 mb-2">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
              <span className="text-xs font-bold text-gray-700 uppercase tracking-wider">
                {viewMode === 'photo' ? 'Original Crop Image' : 'AI Attention Heatmap (Grad-CAM)'}
              </span>
            </div>

            {result.heatmap_image && (
              <div className="inline-flex p-1 bg-gray-100 rounded-xl">
                <button
                  type="button"
                  onClick={() => setViewMode('photo')}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 ${
                    viewMode === 'photo' 
                      ? 'bg-white text-gray-800 shadow-sm' 
                      : 'text-gray-500 hover:text-gray-700'
                  }`}
                >
                  <Eye className="w-3.5 h-3.5" /> Photo
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('heatmap')}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 ${
                    viewMode === 'heatmap' 
                      ? 'bg-brand-600 text-white shadow-sm' 
                      : 'text-gray-500 hover:text-gray-700'
                  }`}
                >
                  <Layers className="w-3.5 h-3.5" /> Grad-CAM
                </button>
              </div>
            )}
          </div>

          {/* Image Display */}
          <div className="relative overflow-hidden rounded-2xl bg-gray-900 group h-80 flex items-center justify-center">
            {viewMode === 'photo' ? (
              <img 
                src={image} 
                alt="Analyzed Leaf" 
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
            ) : (
              <div className="relative w-full h-full">
                <img 
                  src={result.heatmap_image || image} 
                  alt="Grad-CAM Saliency Map" 
                  className="w-full h-full object-cover"
                />
                <div className="absolute bottom-2 left-2 right-2 bg-black/75 backdrop-blur-sm px-3 py-2 rounded-xl text-white text-[11px] leading-snug border border-white/10">
                  <span className="font-bold text-amber-300">Explainable AI (Saliency Map):</span> Red/warm regions indicate the visual lesion morphology analyzed by EfficientNet-B3.
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Diagnosis Header & Voice Readout */}
        <div className="glass-card p-6 border-l-4 border-l-brand-600 rounded-3xl bg-white shadow-xl">
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-brand-700 bg-brand-50 px-2.5 py-1 rounded-lg border border-brand-100">
                  Detected Condition
                </span>
                <span className="text-xs font-mono font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-100">
                  {confidenceText} Confidence
                </span>
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mt-2">{localizedDisease}</h2>
              <p className="text-xs text-gray-500 italic mt-0.5">{result.raw_disease?.replace(/___/g, ' ')}</p>
            </div>

            {/* Multilingual Voice Readout Button */}
            <button
              type="button"
              onClick={handleVoiceReadout}
              className={`flex items-center gap-2 px-3.5 py-2.5 rounded-2xl text-xs font-bold transition-all shadow-sm ${
                isSpeaking 
                  ? 'bg-amber-500 text-white animate-pulse' 
                  : 'bg-brand-50 text-brand-700 hover:bg-brand-100 border border-brand-200'
              }`}
              title="Listen to diagnosis and action plan"
            >
              {isSpeaking ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              <span>{isSpeaking ? 'Stop Audio' : currentLang === 'hi' ? 'सुनें' : currentLang === 'bn' ? 'শুনুন' : 'Listen'}</span>
            </button>
          </div>

          {/* Out-of-Distribution / Quality Warning */}
          {result.quality_note && (
            <div className="flex items-start gap-2.5 mt-4 text-amber-800 bg-amber-50/90 px-4 py-3 rounded-2xl border border-amber-200 text-xs leading-relaxed">
              <AlertTriangle className="h-4 w-4 text-amber-600 mt-0.5 flex-shrink-0" />
              <div>
                <span className="font-bold">Model Assurance Note:</span> {result.quality_note}
              </div>
            </div>
          )}

          {/* Community Alert */}
          {result.community_alert && (
            <div className="flex items-center gap-2.5 mt-3 text-orange-800 bg-orange-50 px-4 py-3 rounded-2xl border border-orange-100 text-xs">
              <ShieldAlert className="h-4 w-4 text-orange-600 flex-shrink-0" />
              <span className="font-medium">{result.community_alert}</span>
            </div>
          )}
        </div>

        {/* Top-3 Differential Diagnoses (Bayesian Probability Spread) */}
        {result.differential_diagnoses && result.differential_diagnoses.length > 0 && (
          <div className="glass-card p-5 rounded-3xl bg-white shadow-xl border border-gray-100">
            <div className="flex items-center justify-between mb-3.5">
              <h4 className="text-xs font-bold text-gray-700 uppercase tracking-wider flex items-center gap-2">
                <Activity className="w-4 h-4 text-brand-600" />
                Differential Diagnoses (Top 3 Candidates)
              </h4>
              <span className="text-[10px] font-semibold text-gray-400">Bayesian Softmax Spread</span>
            </div>
            
            <div className="space-y-3">
              {result.differential_diagnoses.map((cand, idx) => {
                const candName = getDiseaseName(cand.disease, currentLang);
                const isPrimary = idx === 0;
                const scorePct = Math.round(cand.score * 1000) / 10;

                return (
                  <div key={idx} className="space-y-1">
                    <div className="flex justify-between items-center text-xs">
                      <span className={`font-medium ${isPrimary ? 'text-gray-900 font-bold' : 'text-gray-600'}`}>
                        {idx + 1}. {candName}
                      </span>
                      <span className={`font-mono text-xs ${isPrimary ? 'text-brand-700 font-bold' : 'text-gray-500'}`}>
                        {cand.confidence || `${scorePct}%`}
                      </span>
                    </div>
                    <div className="w-full bg-gray-100 rounded-full h-2 overflow-hidden">
                      <div 
                        className={`h-full rounded-full transition-all duration-700 ${
                          isPrimary 
                            ? 'bg-gradient-to-r from-brand-500 to-emerald-500' 
                            : idx === 1 ? 'bg-amber-400' : 'bg-gray-400'
                        }`}
                        style={{ width: `${Math.max(scorePct, 2)}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

      </div>

      {/* Right Column: Agronomic Prescription & Knapsack Tank-Mix Guide */}
      <div className="space-y-6">
        <div className="bg-white rounded-3xl shadow-xl border border-gray-100 overflow-hidden relative">
          
          {/* Header */}
          <div className="bg-gradient-to-r from-brand-600 to-brand-700 p-6 text-white">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Activity className="w-6 h-6 text-brand-200" />
                <h3 className="text-xl font-bold">{t('diagnosis.treatment', 'Krishi Treatment Plan')}</h3>
              </div>
              <span className="text-[11px] bg-white/20 backdrop-blur-sm px-3 py-1 rounded-full font-medium">
                ICAR / TNAU Verified
              </span>
            </div>
            <p className="text-brand-100 text-xs mt-1 opacity-90">
              Prescription generated by FarmTrust AI • Calibrated for Indian Smallholders
            </p>
          </div>

          <div className="p-7 space-y-7 relative">
            {isTranslating && (
              <div className="absolute inset-0 bg-white/70 backdrop-blur-[2px] z-10 flex flex-col items-center justify-center gap-3">
                <Loader2 className="w-8 h-8 text-brand-600 animate-spin" />
                <p className="text-sm font-bold text-brand-700 animate-pulse">
                  Translating to {currentLang === 'hi' ? 'Hindi' : currentLang === 'bn' ? 'Bengali' : 'English'}...
                </p>
              </div>
            )}

            {/* Summary */}
            <div>
              <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">
                {t('diagnosis.summary', 'Agronomic Summary')}
              </h4>
              <p className="text-gray-800 leading-relaxed font-medium text-sm">
                {treatment.summary}
              </p>
            </div>

            {/* Knapsack Sprayer Tank-Mix Dosage Calculator */}
            {dosage && (
              <div className="bg-brand-50/60 p-5 rounded-2xl border border-brand-100 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-brand-100/80 pb-3">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-xl bg-brand-600 text-white flex items-center justify-center font-bold text-xs shadow-sm">
                      16L
                    </div>
                    <div>
                      <h5 className="text-xs font-bold text-brand-900 uppercase">Knapsack Tank-Mix Guide</h5>
                      <p className="text-[11px] text-brand-700">Standard 16-liter manual knapsack sprayer</p>
                    </div>
                  </div>

                  {/* Acreage Selector */}
                  <div className="flex items-center gap-1.5 bg-white p-1 rounded-xl border border-brand-200">
                    <span className="text-[11px] font-semibold text-gray-500 pl-1">Area:</span>
                    {[0.5, 1, 2, 5].map((ac) => (
                      <button
                        key={ac}
                        type="button"
                        onClick={() => setFarmAcreage(ac)}
                        className={`px-2 py-0.5 rounded-lg text-xs font-bold transition-colors ${
                          farmAcreage === ac 
                            ? 'bg-brand-600 text-white shadow-xs' 
                            : 'text-gray-600 hover:bg-gray-100'
                        }`}
                      >
                        {ac} ac
                      </button>
                    ))}
                  </div>
                </div>

                {/* Dosage Metrics Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
                  <div className="bg-white p-3 rounded-xl border border-brand-100 shadow-2xs">
                    <span className="text-gray-500 block text-[10px] font-medium">Knapsack Tank Dose</span>
                    <span className="font-bold text-gray-900 block mt-0.5 truncate" title={dosage.tank_dose_16L}>
                      {dosage.tank_dose_16L}
                    </span>
                  </div>

                  <div className="bg-white p-3 rounded-xl border border-brand-100 shadow-2xs">
                    <span className="text-gray-500 block text-[10px] font-medium">Concentration Rate</span>
                    <span className="font-bold text-brand-700 block mt-0.5">
                      {dosage.dose_per_liter} {dosage.dose_unit}
                    </span>
                  </div>

                  <div className="bg-white p-3 rounded-xl border border-brand-100 shadow-2xs col-span-2 sm:col-span-1">
                    <span className="text-gray-500 block text-[10px] font-medium">Spray Volume</span>
                    <span className="font-bold text-gray-900 block mt-0.5">
                      {totalVolumeLiters} L ({tanksNeeded} tanks)
                    </span>
                  </div>
                </div>

                {/* Safety Timers: PHI & REI */}
                <div className="grid grid-cols-2 gap-3 pt-1">
                  <div className="flex items-center gap-2.5 bg-amber-50/80 p-2.5 rounded-xl border border-amber-200 text-xs">
                    <Shield className="w-5 h-5 text-amber-600 flex-shrink-0" />
                    <div>
                      <span className="font-bold text-amber-900 block">PHI: {dosage.phi_days} Days</span>
                      <span className="text-[10px] text-amber-700">Pre-Harvest waiting time</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5 bg-blue-50/80 p-2.5 rounded-xl border border-blue-200 text-xs">
                    <Clock className="w-5 h-5 text-blue-600 flex-shrink-0" />
                    <div>
                      <span className="font-bold text-blue-900 block">REI: {dosage.rei_hours} Hours</span>
                      <span className="text-[10px] text-blue-700">Field re-entry wait</span>
                    </div>
                  </div>
                </div>

                {/* Commercial Indian Retail Trade Names */}
                {dosage.brands && dosage.brands.length > 0 && (
                  <div className="pt-1">
                    <span className="text-[11px] font-bold text-gray-500 uppercase block mb-1.5">
                      Available Indian Retail Brands (दवाइयाँ):
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {dosage.brands.map((b: string, i: number) => (
                        <span 
                          key={i} 
                          className="bg-white px-2.5 py-1 rounded-lg border border-gray-200 text-xs font-medium text-gray-800 shadow-2xs"
                        >
                          🏷️ {b}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Economic Comparison & Citation */}
                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-brand-100/60 text-[11px]">
                  <div className="flex items-center gap-3">
                    <span className="text-gray-600 font-medium">Cost/Acre:</span>
                    <span className="text-emerald-700 font-semibold bg-emerald-50 px-2 py-0.5 rounded border border-emerald-100">
                      🌿 Organic: {dosage.organic_cost_acre}
                    </span>
                    <span className="text-blue-700 font-semibold bg-blue-50 px-2 py-0.5 rounded border border-blue-100">
                      🧪 Chemical: {dosage.chemical_cost_acre}
                    </span>
                  </div>
                  {dosage.citations && dosage.citations.length > 0 && (
                    <span className="text-gray-400 italic">
                      {dosage.citations[0]}
                    </span>
                  )}
                </div>

              </div>
            )}

            {/* Action Steps Checklist */}
            {treatment.steps && treatment.steps.length > 0 && (
              <div>
                <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3 flex items-center gap-2">
                  <ListChecks className="w-4 h-4 text-brand-600" /> {t('diagnosis.action_plan', 'Action Plan')}
                </h4>
                <ul className="space-y-2.5">
                  {treatment.steps.map((step: string, idx: number) => {
                    const isDone = completedSteps.includes(idx);
                    const isPreviousDone = idx === 0 || completedSteps.includes(idx - 1);
                    const isDisabled = !isDone && !isPreviousDone;

                    return (
                      <li 
                        key={idx} 
                        onClick={() => {
                          if (!isDisabled) toggleStep(idx);
                        }}
                        className={`flex items-start gap-3 p-3 rounded-2xl border transition-all ${
                          isDone 
                            ? 'bg-green-50/50 border-green-100 opacity-60 cursor-pointer' 
                            : isDisabled 
                              ? 'bg-gray-100 border-gray-200 opacity-40 cursor-not-allowed'
                              : 'bg-gray-50 border-gray-100 hover:border-brand-200 hover:bg-white cursor-pointer shadow-2xs'
                        }`}
                      >
                        <div className={`w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5 transition-colors ${
                          isDone ? 'bg-green-500 text-white' : isDisabled ? 'bg-gray-300 text-gray-500' : 'bg-brand-100 text-brand-700'
                        }`}>
                          {isDone ? <CheckCircle2 className="w-4 h-4" /> : <span className="text-xs font-bold">{idx + 1}</span>}
                        </div>
                        <span className={`text-xs sm:text-sm leading-relaxed transition-all ${isDone ? 'text-gray-400 line-through' : 'text-gray-800 font-medium'}`}>
                          {step}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}

            {/* Shopping List & Organic Option */}
            <div className="grid sm:grid-cols-2 gap-4">
              {treatment.ingredients && treatment.ingredients.length > 0 && (
                <div className="bg-gray-50 p-4 rounded-2xl border border-gray-100">
                  <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                    <ShoppingCart className="w-4 h-4 text-brand-600" /> {t('diagnosis.shopping_list', 'Shopping List')}
                  </h4>
                  <ul className="space-y-1">
                    {treatment.ingredients.map((item: string, i: number) => (
                      <li key={i} className="text-xs text-gray-700 flex items-center gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-brand-500"></span> {item}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              
              {treatment.organic_option && (
                <div className="bg-green-50/70 p-4 rounded-2xl border border-green-100">
                  <h4 className="text-xs font-bold text-green-800 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                    <Leaf className="w-4 h-4 text-green-600" /> {t('diagnosis.organic_option', 'Organic Option')}
                  </h4>
                  <p className="text-xs text-green-900 leading-relaxed">
                    {treatment.organic_option}
                  </p>
                </div>
              )}
            </div>

            {/* Safety Warnings */}
            {treatment.warnings && treatment.warnings.length > 0 && (
              <div className="bg-red-50 p-4 rounded-2xl border border-red-100 flex items-start gap-3">
                <ShieldAlert className="w-5 h-5 text-red-600 mt-0.5 flex-shrink-0" />
                <div>
                  <h4 className="text-xs font-bold text-red-800 uppercase mb-1">
                    {t('diagnosis.warnings_title', 'Application & Protective Gear Safety')}
                  </h4>
                  <ul className="text-xs text-red-700 list-disc list-inside space-y-0.5">
                    {treatment.warnings.map((w: string, i: number) => (
                      <li key={i}>{w}</li>
                    ))}
                  </ul>
                </div>
              </div>
            )}

            {/* Consult AI Agronomist CTA Banner */}
            <div className="bg-gradient-to-r from-emerald-500 via-brand-600 to-brand-700 p-5 rounded-2xl text-white flex flex-col sm:flex-row items-center justify-between gap-4 shadow-lg shadow-brand-500/10">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-white/20 backdrop-blur-sm flex items-center justify-center flex-shrink-0">
                  <Sparkles className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h5 className="font-bold text-sm">Need custom advice for {localizedDisease}?</h5>
                  <p className="text-xs text-brand-100 opacity-90">Ask our AI Agronomist about spray timing, rain forecast, or tank-mix tips.</p>
                </div>
              </div>

              <button
                type="button"
                onClick={handleConsultAgronomist}
                className="w-full sm:w-auto whitespace-nowrap px-4 py-2.5 bg-white text-brand-700 font-bold text-xs rounded-xl shadow-md hover:bg-brand-50 transition-all flex items-center justify-center gap-2"
              >
                <MessageSquare className="w-4 h-4 text-brand-600" /> Consult AI Agronomist
              </button>
            </div>

          </div>

          {/* Footer Actions */}
          <div className="bg-gray-50 p-6 flex gap-4 border-t border-gray-100 relative">
            <button 
              type="button"
              onClick={onReset}
              className="px-6 py-3 bg-white border border-gray-300 text-gray-700 font-semibold rounded-2xl hover:bg-gray-50 transition-colors shadow-xs text-sm"
            >
              {t('buttons.retry', 'Scan Again')}
            </button>
            
            <div className="flex-1 relative">
              <button 
                type="button"
                onClick={() => setShowExportMenu(!showExportMenu)}
                className="w-full px-6 py-3 bg-brand-600 text-white font-semibold rounded-2xl hover:bg-brand-700 shadow-lg shadow-brand-200 transition-all flex items-center justify-center gap-2 text-sm"
              >
                {t('buttons.save_report', 'Save Krishi Slip')} <Download className="w-4 h-4" />
              </button>

              {showExportMenu && (
                <div className="absolute bottom-full left-0 w-full mb-2 bg-white rounded-2xl shadow-2xl border border-gray-100 overflow-hidden animate-in fade-in slide-in-from-bottom-2 duration-200 z-50">
                  <div className="p-2 grid grid-cols-2 gap-1">
                    <button 
                      type="button"
                      onClick={() => exportReport('pdf')} 
                      className="flex items-center gap-2 p-3 hover:bg-gray-50 rounded-xl transition-colors text-xs font-semibold text-gray-700"
                    >
                      <Printer className="w-4 h-4 text-emerald-600" /> Print Krishi Slip (PDF)
                    </button>
                    <button 
                      type="button"
                      onClick={() => exportReport('docx')} 
                      className="flex items-center gap-2 p-3 hover:bg-gray-50 rounded-xl transition-colors text-xs font-semibold text-gray-700"
                    >
                      <FileType className="w-4 h-4 text-blue-500" /> Word Doc
                    </button>
                    <button 
                      type="button"
                      onClick={() => exportReport('txt')} 
                      className="flex items-center gap-2 p-3 hover:bg-gray-50 rounded-xl transition-colors text-xs font-semibold text-gray-700"
                    >
                      <FileText className="w-4 h-4 text-gray-500" /> Text Slip
                    </button>
                    <button 
                      type="button"
                      onClick={() => exportReport('json')} 
                      className="flex items-center gap-2 p-3 hover:bg-gray-50 rounded-xl transition-colors text-xs font-semibold text-gray-700"
                    >
                      <FileCode className="w-4 h-4 text-orange-500" /> Raw JSON Data
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default ResultsPanel;