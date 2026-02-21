import React, { useState, useEffect } from 'react';
import { CheckCircle2, AlertTriangle, Activity, ShoppingCart, ListChecks, Leaf, ShieldAlert, Download, FileText, FileCode, FileType, Loader2 } from 'lucide-react';
import { useStore } from '../store/useStore';
import ConfettiExplosion from './ConfettiExplosion';
import { useTranslation } from 'react-i18next';
import { getDiseaseName } from '../locales/diseases';
import { FarmService } from '../services/api';

interface ResultProps {
  result: any;
  image: string;
  onReset: () => void;
}

const ResultsPanel: React.FC<ResultProps> = ({ result, image, onReset }) => {
  const { completedSteps, toggleStep, farmName, setScanResult } = useStore();
  const [showExportMenu, setShowExportMenu] = useState(false);
  const [isTranslating, setIsTranslating] = useState(false);
  const { i18n, t } = useTranslation();
  
  const currentLang = i18n.language || 'en';
  const localizedDisease = getDiseaseName(result.raw_disease || result.disease, currentLang as any);
  
  // Effect to handle language switching for treatments
  useEffect(() => {
    const refreshTreatment = async () => {
      // If we already have this language in cache, don't refetch
      if (result.localized_treatments?.[currentLang]) return;

      setIsTranslating(true);
      try {
        const newTreatment = await FarmService.getTreatment(result.raw_disease || result.disease, currentLang);
        // Update the store with the new localized treatment
        const updatedResult = {
          ...result,
          localized_treatments: {
            ...result.localized_treatments,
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
  }, [currentLang, result.disease, result.raw_disease]);

  const treatment = result.localized_treatments?.[currentLang] || result.localized_treatments?.['en'] || {};

  const exportReport = (format: 'json' | 'txt' | 'docx' | 'pdf') => {
    const timestamp = new Date().toLocaleString();
    const reportData = {
      farm: farmName,
      date: timestamp,
      disease: localizedDisease,
      confidence: result.confidence,
      treatment: treatment
    };

    if (format === 'json') {
      const blob = new Blob([JSON.stringify(reportData, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `FarmTrust_Report_${localizedDisease.replace(/ /g, '_')}.json`;
      a.click();
    } else if (format === 'txt') {
      const text = `
FARMTRUST AI - DIAGNOSIS REPORT
-------------------------------
Farm: ${farmName}
Date: ${timestamp}
Disease: ${localizedDisease}
Confidence: ${result.confidence}

SUMMARY:
${treatment.summary}

ACTION PLAN:
${treatment.steps.map((s: string, i: number) => `${i + 1}. ${s}`).join('\n')}

SHOPPING LIST:
${treatment.ingredients.join(', ')}

ORGANIC OPTION:
${treatment.organic_option}

WARNINGS:
${treatment.warnings.join('\n')}
      `;
      const blob = new Blob([text], { type: 'text/plain' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `FarmTrust_Report_${localizedDisease.replace(/ /g, '_')}.txt`;
      a.click();
    } else if (format === 'docx') {
      // Simple HTML-based DOC file
      const html = `
        <html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
        <head><meta charset='utf-8'><title>FarmTrust Report</title></head>
        <body>
          <h1>FarmTrust AI Diagnosis Report</h1>
          <p><strong>Farm:</strong> ${farmName}</p>
          <p><strong>Date:</strong> ${timestamp}</p>
          <p><strong>Disease:</strong> ${localizedDisease}</p>
          <hr/>
          <h2>Summary</h2>
          <p>${treatment.summary}</p>
          <h2>Action Plan</h2>
          <ol>${treatment.steps.map((s: string) => `<li>${s}</li>`).join('')}</ol>
          <h2>Shopping List</h2>
          <ul>${treatment.ingredients.map((s: string) => `<li>${s}</li>`).join('')}</ul>
          <h2>Organic Option</h2>
          <p>${treatment.organic_option}</p>
          <h2>Warnings</h2>
          <ul>${treatment.warnings.map((s: string) => `<li>${s}</li>`).join('')}</ul>
        </body>
        </html>
      `;
      const blob = new Blob([html], { type: 'application/msword' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `FarmTrust_Report_${localizedDisease.replace(/ /g, '_')}.doc`;
      a.click();
    } else if (format === 'pdf') {
      window.print();
    }
    setShowExportMenu(false);
  };

  return (
    <div className="grid lg:grid-cols-2 gap-8 animate-in fade-in slide-in-from-bottom-8 duration-700 relative">
      <ConfettiExplosion />
      
      {/* Left Column: Image & Diagnosis */}
      <div className="space-y-6">
        <div className="glass-card p-2 overflow-hidden relative group">
          <img 
            src={image} 
            alt="Analyzed Leaf" 
            className="w-full h-80 object-cover rounded-2xl shadow-inner group-hover:scale-105 transition-transform duration-500"
          />
        </div>

        <div className="glass-card p-6 border-l-4 border-l-red-500">
          <h2 className="text-2xl font-bold text-gray-800 mb-2">{localizedDisease}</h2>
          <div className="flex items-center gap-2 mt-4 text-amber-700 bg-amber-50 px-4 py-3 rounded-xl border border-amber-100">
             <AlertTriangle className="h-5 w-5 flex-shrink-0" />
             <span className="font-medium">{result.community_alert}</span>
          </div>
        </div>
      </div>

      {/* Right Column: Prescription Card */}
      <div className="space-y-6">
        <div className="bg-white rounded-3xl shadow-xl border border-gray-100 overflow-hidden relative">
           {/* Header */}
           <div className="bg-brand-600 p-6 text-white">
              <div className="flex items-center gap-3 mb-1">
                 <Activity className="w-6 h-6" />
                 <h3 className="text-xl font-bold">{t('diagnosis.treatment')}</h3>
              </div>
              <p className="text-brand-100 text-sm opacity-90">Generated by FarmTrust AI • Verified Database</p>
           </div>

           <div className="p-8 space-y-8 relative">
              {isTranslating && (
                <div className="absolute inset-0 bg-white/60 backdrop-blur-[1px] z-10 flex flex-col items-center justify-center gap-3">
                   <Loader2 className="w-8 h-8 text-brand-600 animate-spin" />
                   <p className="text-sm font-bold text-brand-700 animate-pulse">Translating to {currentLang === 'hi' ? 'Hindi' : currentLang === 'bn' ? 'Bengali' : 'English'}...</p>
                </div>
              )}
              {/* Summary */}
              <div>
                 <h4 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-2">{t('diagnosis.summary', 'Summary')}</h4>
                 <p className="text-gray-700 leading-relaxed font-medium">{treatment.summary}</p>
              </div>

              {/* Action Steps */}
              {treatment.steps && treatment.steps.length > 0 && (
                <div>
                   <h4 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-3 flex items-center gap-2">
                      <ListChecks className="w-4 h-4" /> {t('diagnosis.action_plan', 'Action Plan')}
                   </h4>
                   <ul className="space-y-3">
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
                            className={`flex items-start gap-3 p-3 rounded-xl border transition-all ${
                              isDone 
                                ? 'bg-green-50/50 border-green-100 opacity-60 cursor-pointer' 
                                : isDisabled 
                                  ? 'bg-gray-100 border-gray-200 opacity-40 cursor-not-allowed'
                                  : 'bg-gray-50 border-gray-100 hover:border-brand-200 cursor-pointer'
                            }`}
                          >
                             <div className={`w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5 transition-colors ${
                               isDone ? 'bg-green-500 text-white' : isDisabled ? 'bg-gray-300 text-gray-500' : 'bg-brand-100 text-brand-700'
                             }`}>
                                {isDone ? <CheckCircle2 className="w-4 h-4" /> : <span className="text-xs font-bold">{idx + 1}</span>}
                             </div>
                             <span className={`text-sm transition-all ${isDone ? 'text-gray-400 line-through' : 'text-gray-700 font-medium'}`}>
                                {step}
                             </span>
                          </li>
                        );
                      })}
                   </ul>
                </div>
              )}

              {/* Shopping List & Organic */}
              <div className="grid grid-cols-2 gap-6">
                 {treatment.ingredients && treatment.ingredients.length > 0 && (
                   <div>
                      <h4 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-3 flex items-center gap-2">
                         <ShoppingCart className="w-4 h-4" /> {t('diagnosis.shopping_list', 'Shopping List')}
                      </h4>
                      <ul className="space-y-1">
                         {treatment.ingredients.map((item: string, i: number) => (
                           <li key={i} className="text-sm text-gray-700 flex items-center gap-2">
                              <span className="w-1.5 h-1.5 rounded-full bg-brand-400"></span> {item}
                           </li>
                         ))}
                      </ul>
                   </div>
                 )}
                 
                 {treatment.organic_option && (
                   <div>
                      <h4 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-3 flex items-center gap-2">
                         <Leaf className="w-4 h-4" /> {t('diagnosis.organic_option', 'Organic Option')}
                      </h4>
                      <p className="text-sm text-gray-700 bg-green-50 p-2 rounded-lg border border-green-100">
                         {treatment.organic_option}
                      </p>
                   </div>
                 )}
              </div>

              {/* Warnings */}
              {treatment.warnings && treatment.warnings.length > 0 && (
                 <div className="bg-red-50 p-4 rounded-xl border border-red-100 flex items-start gap-3">
                    <ShieldAlert className="w-5 h-5 text-red-600 mt-0.5 flex-shrink-0" />
                    <div>
                       <h4 className="text-xs font-bold text-red-800 uppercase mb-1">{t('diagnosis.warnings_title', 'Safety Warnings')}</h4>
                       <ul className="text-sm text-red-700 list-disc list-inside">
                          {treatment.warnings.map((w: string, i: number) => (
                             <li key={i}>{w}</li>
                          ))}
                       </ul>
                    </div>
                 </div>
              )}
           </div>

           {/* Footer Actions */}
           <div className="bg-gray-50 p-6 flex gap-4 border-t border-gray-100 relative">
              <button 
                 onClick={onReset}
                 className="px-6 py-3 bg-white border border-gray-300 text-gray-700 font-semibold rounded-xl hover:bg-gray-50 transition-colors shadow-sm"
              >
                 {t('buttons.retry', 'Scan Again')}
              </button>
              
              <div className="flex-1 relative">
                <button 
                   onClick={() => setShowExportMenu(!showExportMenu)}
                   className="w-full px-6 py-3 bg-brand-600 text-white font-semibold rounded-xl hover:bg-brand-700 shadow-lg shadow-brand-200 transition-all flex items-center justify-center gap-2"
                >
                   {t('buttons.save_report', 'Save Report')} <Download className="w-4 h-4" />
                </button>

                {showExportMenu && (
                  <div className="absolute bottom-full left-0 w-full mb-2 bg-white rounded-2xl shadow-2xl border border-gray-100 overflow-hidden animate-in fade-in slide-in-from-bottom-2 duration-200 z-50">
                    <div className="p-2 grid grid-cols-2 gap-1">
                      <button onClick={() => exportReport('pdf')} className="flex items-center gap-2 p-3 hover:bg-gray-50 rounded-xl transition-colors text-sm font-medium text-gray-700">
                        <FileType className="w-4 h-4 text-red-500" /> {t('export.pdf', 'PDF Report')}
                      </button>
                      <button onClick={() => exportReport('docx')} className="flex items-center gap-2 p-3 hover:bg-gray-50 rounded-xl transition-colors text-sm font-medium text-gray-700">
                        <FileType className="w-4 h-4 text-blue-500" /> {t('export.docx', 'Word Doc')}
                      </button>
                      <button onClick={() => exportReport('txt')} className="flex items-center gap-2 p-3 hover:bg-gray-50 rounded-xl transition-colors text-sm font-medium text-gray-700">
                        <FileText className="w-4 h-4 text-gray-500" /> {t('export.txt', 'Text File')}
                      </button>
                      <button onClick={() => exportReport('json')} className="flex items-center gap-2 p-3 hover:bg-gray-50 rounded-xl transition-colors text-sm font-medium text-gray-700">
                        <FileCode className="w-4 h-4 text-orange-500" /> {t('export.json', 'JSON Data')}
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