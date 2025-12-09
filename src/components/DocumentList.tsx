import React from 'react';
import { FileText, Calendar, CheckCircle, Clock, Trash2, Eye, BarChart3 } from 'lucide-react';
import { Document } from '../types';

interface DocumentListProps {
  documents: Document[];
  onDeleteDocument: (id: string) => void;
  onViewAnalysis: (document: Document) => void;
}

export const DocumentList: React.FC<DocumentListProps> = ({ 
  documents, 
  onDeleteDocument, 
  onViewAnalysis 
}) => {
  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const formatDate = (date: Date): string => {
    return new Intl.DateTimeFormat('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(date);
  };

  const getUrgencyColor = (level?: string) => {
    switch (level) {
      case 'high': return 'text-red-600 bg-red-50';
      case 'medium': return 'text-yellow-600 bg-yellow-50';
      case 'low': return 'text-green-600 bg-green-50';
      default: return 'text-gray-600 bg-gray-50';
    }
  };

  if (documents.length === 0) {
    return (
      <div className="text-center py-12 text-gray-500 dark:text-gray-400 animate-fade-in">
        <div className="relative">
          <FileText className="w-16 h-16 mx-auto mb-4 text-gray-300 dark:text-gray-600" />
          <div className="absolute inset-0 w-16 h-16 mx-auto border-2 border-gray-200 dark:border-gray-700 rounded-full animate-pulse"></div>
        </div>
        <p>No documents uploaded yet</p>
        <p className="text-sm">Upload medical documents to get started</p>
      </div>
    );
  }

  return (
    <div className="space-y-4 animate-fade-in">
      <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
        Uploaded Documents ({documents.length})
      </h3>
      
      <div className="space-y-3">
        {documents.map((doc) => (
          <div
            key={doc.id}
            className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4 hover:shadow-medium transition-all duration-200 shadow-soft animate-slide-up"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3 flex-1">
                <div className="relative">
                  <FileText className="w-8 h-8 text-primary-500 flex-shrink-0" />
                  {doc.processed && (
                    <div className="absolute -top-1 -right-1 w-3 h-3 bg-success-500 rounded-full animate-pulse"></div>
                  )}
                </div>
                
                <div className="flex-1 min-w-0">
                  <h4 className="font-medium text-gray-900 dark:text-white truncate">
                    {doc.name}
                  </h4>
                  <div className="flex items-center gap-4 mt-1 text-sm text-gray-500 dark:text-gray-400">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      {formatDate(doc.uploadedAt)}
                    </span>
                    <span>{formatFileSize(doc.size)}</span>
                    {doc.analysis && (
                      <span className="flex items-center gap-1">
                        <BarChart3 className="w-3 h-3" />
                        {doc.analysis.documentType}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {/* Processing Status */}
                <div className="flex items-center gap-1 text-sm">
                  {doc.processed ? (
                    <div className="flex items-center gap-1 animate-fade-in">
                      <CheckCircle className="w-4 h-4 text-success-500" />
                      <span className="text-success-600 dark:text-success-400">Analyzed</span>
                    </div>
                  ) : (
                    <div className="flex items-center gap-1 animate-pulse">
                      <Clock className="w-4 h-4 text-warning-500" />
                      <span className="text-warning-600 dark:text-warning-400">Processing</span>
                    </div>
                  )}
                </div>

                {/* Urgency Level */}
                {doc.analysis && (
                  <span className={`px-3 py-1 rounded-full text-xs font-medium shadow-soft ${getUrgencyColor(doc.analysis.urgencyLevel)}`}>
                    {doc.analysis.urgencyLevel} priority
                  </span>
                )}
                
                {/* Action Buttons */}
                <div className="flex items-center gap-1">
                  {doc.processed && doc.analysis && (
                    <button
                      onClick={() => onViewAnalysis(doc)}
                      className="p-2 text-primary-500 hover:text-primary-700 dark:text-primary-400 dark:hover:text-primary-300 transition-all duration-200 rounded-lg hover:bg-primary-50 dark:hover:bg-primary-900/20"
                      title="View analysis"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                  )}
                  
                  <button
                    onClick={() => onDeleteDocument(doc.id)}
                    className="p-2 text-gray-400 hover:text-error-500 dark:text-gray-500 dark:hover:text-error-400 transition-all duration-200 rounded-lg hover:bg-error-50 dark:hover:bg-error-900/20"
                    title="Delete document"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>

            {/* Document Preview */}
            <div className="mt-3 p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg shadow-soft">
              <p className="text-sm text-gray-600 dark:text-gray-300 line-clamp-2">
                {doc.content.substring(0, 150)}...
              </p>
            </div>

            {/* Analysis Summary */}
            {doc.analysis && (
              <div className="mt-3 p-3 bg-primary-50 dark:bg-primary-900/20 border border-primary-200 dark:border-primary-800 rounded-lg shadow-soft">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <h5 className="text-sm font-medium text-primary-900 dark:text-primary-100 mb-1">Analysis Summary</h5>
                    <p className="text-sm text-primary-800 dark:text-primary-200 line-clamp-2">
                      {doc.analysis.summary}
                    </p>
                  </div>
                  <button
                    onClick={() => onViewAnalysis(doc)}
                    className="ml-2 text-primary-600 hover:text-primary-800 dark:text-primary-400 dark:hover:text-primary-300 text-sm font-medium transition-colors duration-200"
                  >
                    View Details
                  </button>
                </div>
                
                {/* Quick Stats */}
                <div className="flex items-center gap-4 mt-2 text-xs text-primary-700 dark:text-primary-300">
                  {doc.analysis.medications.length > 0 && (
                    <span>{doc.analysis.medications.length} medication(s)</span>
                  )}
                  {doc.analysis.vitals.length > 0 && (
                    <span>{doc.analysis.vitals.length} vital sign(s)</span>
                  )}
                  {doc.analysis.diagnoses.length > 0 && (
                    <span>{doc.analysis.diagnoses.length} diagnosis(es)</span>
                  )}
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};