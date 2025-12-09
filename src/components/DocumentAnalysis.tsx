import React from 'react';
import { 
  FileText, 
  Calendar, 
  AlertTriangle, 
  CheckCircle, 
  Clock,
  Pill,
  Activity,
  Stethoscope,
  MessageCircle,
  ArrowRight
} from 'lucide-react';
import { Document, DocumentAnalysis as DocumentAnalysisType, Vital } from '../types';

interface DocumentAnalysisProps {
  document: Document;
  onStartChat: () => void;
}

export const DocumentAnalysis: React.FC<DocumentAnalysisProps> = ({ document, onStartChat }) => {
  const analysis = document.analysis;

  if (!analysis) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-strong p-6 animate-fade-in border border-gray-200 dark:border-gray-700">
        <div className="text-center py-8">
          <div className="relative">
            <Clock className="w-16 h-16 mx-auto mb-4 text-gray-300 dark:text-gray-600 animate-pulse" />
            <div className="absolute inset-0 w-16 h-16 mx-auto border-2 border-primary-200 dark:border-primary-800 rounded-full animate-spin"></div>
          </div>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">Analysis in Progress</h3>
          <p className="text-gray-600 dark:text-gray-300">Your document is being processed and analyzed...</p>
        </div>
      </div>
    );
  }

  const getUrgencyColor = (level: string) => {
    switch (level) {
      case 'high': return 'text-error-600 dark:text-error-400 bg-error-50 dark:bg-error-900/20 border-error-200 dark:border-error-800';
      case 'medium': return 'text-warning-600 dark:text-warning-400 bg-warning-50 dark:bg-warning-900/20 border-warning-200 dark:border-warning-800';
      default: return 'text-success-600 dark:text-success-400 bg-success-50 dark:bg-success-900/20 border-success-200 dark:border-success-800';
    }
  };

  const getUrgencyIcon = (level: string) => {
    switch (level) {
      case 'high': return <AlertTriangle className="w-4 h-4" />;
      case 'medium': return <Clock className="w-4 h-4" />;
      default: return <CheckCircle className="w-4 h-4" />;
    }
  };

  const getVitalStatusColor = (status: string) => {
    switch (status) {
      case 'critical': return 'text-error-600 dark:text-error-400 bg-error-50 dark:bg-error-900/20';
      case 'abnormal': return 'text-warning-600 dark:text-warning-400 bg-warning-50 dark:bg-warning-900/20';
      default: return 'text-success-600 dark:text-success-400 bg-success-50 dark:bg-success-900/20';
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Document Header */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-strong p-6 border border-gray-200 dark:border-gray-700 transition-colors duration-200">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="relative">
              <FileText className="w-8 h-8 text-primary-500" />
              <div className="absolute -top-1 -right-1 w-3 h-3 bg-success-500 rounded-full animate-pulse"></div>
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">{document.name}</h2>
              <p className="text-gray-600 dark:text-gray-300">{analysis.documentType}</p>
            </div>
          </div>
          
          <div className={`flex items-center gap-2 px-3 py-2 rounded-full border shadow-soft ${getUrgencyColor(analysis.urgencyLevel)}`}>
            {getUrgencyIcon(analysis.urgencyLevel)}
            <span className="text-sm font-medium capitalize">{analysis.urgencyLevel} Priority</span>
          </div>
        </div>

        <div className="bg-primary-50 dark:bg-primary-900/20 border border-primary-200 dark:border-primary-800 rounded-lg p-4 shadow-soft">
          <h3 className="font-semibold text-primary-900 dark:text-primary-100 mb-2">Document Summary</h3>
          <p className="text-primary-800 dark:text-primary-200">{analysis.summary}</p>
        </div>
      </div>

      {/* Key Findings */}
      {analysis.keyFindings.length > 0 && (
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-strong p-6 border border-gray-200 dark:border-gray-700 transition-colors duration-200">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
            <Stethoscope className="w-5 h-5 text-primary-500" />
            Key Medical Findings
          </h3>
          <div className="space-y-2">
            {analysis.keyFindings.map((finding, index) => (
              <div key={index} className="flex items-start gap-2 p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg shadow-soft animate-slide-up" style={{ animationDelay: `${index * 0.1}s` }}>
                <CheckCircle className="w-4 h-4 text-success-500 mt-0.5 flex-shrink-0" />
                <span className="text-gray-700 dark:text-gray-300">{finding}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Medications */}
      {analysis.medications.length > 0 && (
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-strong p-6 border border-gray-200 dark:border-gray-700 transition-colors duration-200">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
            <Pill className="w-5 h-5 text-success-500" />
            Medications
          </h3>
          <div className="grid gap-4">
            {analysis.medications.map((medication, index) => (
              <div key={index} className="border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700/50 rounded-lg p-4 shadow-soft animate-slide-up" style={{ animationDelay: `${index * 0.1}s` }}>
                <h4 className="font-semibold text-gray-900 dark:text-white mb-2">{medication.name}</h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-2 text-sm text-gray-600 dark:text-gray-300">
                  {medication.dosage && (
                    <div>
                      <span className="font-medium">Dosage:</span> {medication.dosage}
                    </div>
                  )}
                  {medication.frequency && (
                    <div>
                      <span className="font-medium">Frequency:</span> {medication.frequency}
                    </div>
                  )}
                  {medication.duration && (
                    <div>
                      <span className="font-medium">Duration:</span> {medication.duration}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Vital Signs & Lab Values */}
      {analysis.vitals.length > 0 && (
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-strong p-6 border border-gray-200 dark:border-gray-700 transition-colors duration-200">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
            <Activity className="w-5 h-5 text-error-500" />
            Vital Signs & Lab Values
          </h3>
          <div className="grid gap-3">
            {analysis.vitals.map((vital, index) => (
              <div key={index} className="flex items-center justify-between p-3 border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700/50 rounded-lg shadow-soft animate-slide-up" style={{ animationDelay: `${index * 0.1}s` }}>
                <div>
                  <span className="font-medium text-gray-900 dark:text-white">{vital.type}</span>
                  <div className="text-sm text-gray-600 dark:text-gray-300">
                    {vital.value} {vital.unit}
                  </div>
                </div>
                <span className={`px-3 py-1 rounded-full text-xs font-medium shadow-soft ${getVitalStatusColor(vital.status)}`}>
                  {vital.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Diagnoses */}
      {analysis.diagnoses.length > 0 && (
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-strong p-6 border border-gray-200 dark:border-gray-700 transition-colors duration-200">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Diagnoses</h3>
          <div className="space-y-2">
            {analysis.diagnoses.map((diagnosis, index) => (
              <div key={index} className="p-3 bg-purple-50 dark:bg-purple-900/20 border border-purple-200 dark:border-purple-800 rounded-lg shadow-soft animate-slide-up" style={{ animationDelay: `${index * 0.1}s` }}>
                <span className="text-purple-800 dark:text-purple-300 font-medium">{diagnosis}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Recommendations */}
      {analysis.recommendations.length > 0 && (
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-strong p-6 border border-gray-200 dark:border-gray-700 transition-colors duration-200">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Recommendations</h3>
          <div className="space-y-2">
            {analysis.recommendations.map((recommendation, index) => (
              <div key={index} className="flex items-start gap-2 p-3 bg-primary-50 dark:bg-primary-900/20 border border-primary-200 dark:border-primary-800 rounded-lg shadow-soft animate-slide-up" style={{ animationDelay: `${index * 0.1}s` }}>
                <ArrowRight className="w-4 h-4 text-primary-500 mt-0.5 flex-shrink-0" />
                <span className="text-primary-800 dark:text-primary-200">{recommendation}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Medical Terms */}
      {analysis.medicalTerms.length > 0 && (
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-strong p-6 border border-gray-200 dark:border-gray-700 transition-colors duration-200">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Medical Terms</h3>
          <div className="flex flex-wrap gap-2">
            {analysis.medicalTerms.map((term, index) => (
              <span
                key={index}
                className="px-3 py-1 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-full text-sm shadow-soft hover:shadow-medium transition-all duration-200 animate-fade-in"
                style={{ animationDelay: `${index * 0.05}s` }}
              >
                {term}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Important Dates */}
      {analysis.dates.length > 0 && (
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-strong p-6 border border-gray-200 dark:border-gray-700 transition-colors duration-200">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
            <Calendar className="w-5 h-5 text-primary-500" />
            Important Dates
          </h3>
          <div className="space-y-2">
            {analysis.dates.map((date, index) => (
              <div key={index} className="p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg text-gray-700 dark:text-gray-300 shadow-soft animate-slide-up" style={{ animationDelay: `${index * 0.1}s` }}>
                {date}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Chat Button */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-strong p-6 border border-gray-200 dark:border-gray-700 transition-colors duration-200">
        <div className="text-center">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">Need More Information?</h3>
          <p className="text-gray-600 dark:text-gray-300 mb-4">
            Chat with our AI assistant to get detailed explanations about your medical document
          </p>
          <button
            onClick={onStartChat}
            className="inline-flex items-center gap-2 px-6 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 dark:bg-primary-500 dark:hover:bg-primary-600 transition-all duration-200 font-medium shadow-soft hover:shadow-medium transform hover:scale-105"
          >
            <MessageCircle className="w-5 h-5" />
            Start AI Chat Assistant
          </button>
        </div>
      </div>

      {/* Medical Disclaimer */}
      <div className="bg-warning-50 dark:bg-warning-900/20 border border-warning-200 dark:border-warning-800 rounded-lg p-4 shadow-soft">
        <div className="flex items-start gap-2">
          <AlertTriangle className="w-5 h-5 text-warning-600 dark:text-warning-400 mt-0.5 flex-shrink-0 animate-pulse" />
          <div className="text-sm text-warning-800 dark:text-warning-200">
            <p className="font-medium mb-1">Important Medical Disclaimer</p>
            <p>
              This analysis is for informational purposes only and should not replace professional 
              medical advice, diagnosis, or treatment. Always consult with qualified healthcare 
              providers for medical concerns and before making any changes to your treatment plan.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};