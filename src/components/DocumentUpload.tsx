import React, { useCallback, useState } from 'react';
import { Upload, FileText, AlertCircle, CheckCircle, Loader2 } from 'lucide-react';
import { Document } from '../types';
import { DocumentProcessor } from '../utils/documentProcessor';
import { RAGService } from '../utils/rag';

interface DocumentUploadProps {
  onDocumentProcessed: (document: Document) => void;
}

export const DocumentUpload: React.FC<DocumentUploadProps> = ({ onDocumentProcessed }) => {
  const [isDragging, setIsDragging] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [uploadStatus, setUploadStatus] = useState<{
    type: 'success' | 'error' | null;
    message: string;
  }>({ type: null, message: '' });

  const ragService = RAGService.getInstance();

  const handleFileUpload = useCallback(async (files: FileList) => {
    if (files.length === 0) return;

    console.log('Starting file upload for', files.length, 'files');

    setIsProcessing(true);
    setUploadStatus({ type: null, message: '' });

    try {
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        
        // Validate file type
        if (!file.type.startsWith('text/') && 
            !file.type.includes('pdf') && 
            !file.type.includes('image/')) {
          throw new Error(`Unsupported file type: ${file.type}`);
        }

        // Process the file
        const document = await DocumentProcessor.processFile(file);
        console.log('Document processed:', document.name, 'Content length:', document.content.length);
        
        // Generate embeddings using RAG
        console.log('Starting RAG processing...');
        const processedDocument = await ragService.processDocument(document);
        console.log('RAG processing complete:', processedDocument.processed);
        
        onDocumentProcessed(processedDocument);
      }

      setUploadStatus({
        type: 'success',
        message: `Successfully processed ${files.length} document(s)`
      });
    } catch (error) {
      setUploadStatus({
        type: 'error',
        message: `Error processing documents: ${error instanceof Error ? error.message : 'Unknown error'}`
      });
    } finally {
      setIsProcessing(false);
    }
  }, [onDocumentProcessed, ragService]);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    handleFileUpload(e.dataTransfer.files);
  }, [handleFileUpload]);

  const handleFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      handleFileUpload(e.target.files);
    }
  }, [handleFileUpload]);

  return (
    <div className="w-full max-w-2xl mx-auto">
      <div
        className={`
          relative border-2 border-dashed rounded-xl p-8 text-center transition-all duration-300 animate-fade-in
          ${isDragging 
            ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20 scale-105' 
            : 'border-gray-300 dark:border-gray-600 hover:border-gray-400 dark:hover:border-gray-500 bg-white dark:bg-gray-800'
          }
          ${isProcessing ? 'opacity-50 pointer-events-none' : ''}
        `}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        <input
          type="file"
          id="file-upload"
          className="hidden"
          accept=".txt,.pdf,.png,.jpg,.jpeg,.doc,.docx"
          multiple
          onChange={handleFileSelect}
          disabled={isProcessing}
        />

        <div className="space-y-4">
          <div className="flex justify-center">
            {isProcessing ? (
              <div className="relative">
                <Loader2 className="w-12 h-12 text-primary-500 animate-spin" />
                <div className="absolute inset-0 w-12 h-12 border-2 border-primary-200 dark:border-primary-800 rounded-full animate-pulse"></div>
              </div>
            ) : (
              <div className="relative group">
                <Upload className="w-12 h-12 text-gray-400 dark:text-gray-500 group-hover:text-primary-500 transition-colors duration-200" />
                <div className="absolute -inset-2 bg-primary-100 dark:bg-primary-900/30 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-200"></div>
              </div>
            )}
          </div>

          <div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
              {isProcessing ? 'Processing Documents...' : 'Upload Medical Documents'}
            </h3>
            <p className="text-gray-600 dark:text-gray-300 mb-4">
              Drag and drop your medical documents, prescriptions, or lab reports here
            </p>
            
            <label
              htmlFor="file-upload"
              className="inline-flex items-center gap-2 px-6 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 dark:bg-primary-500 dark:hover:bg-primary-600 transition-all duration-200 cursor-pointer shadow-soft hover:shadow-medium transform hover:scale-105"
            >
              <FileText className="w-4 h-4" />
              Choose Files
            </label>
          </div>

          <p className="text-sm text-gray-500 dark:text-gray-400">
            Supported formats: PDF, TXT, DOC, DOCX, JPG, PNG (up to 10MB each)
          </p>
        </div>
      </div>

      {uploadStatus.type && (
        <div className={`
          mt-4 p-4 rounded-lg flex items-center gap-2 animate-slide-up
          ${uploadStatus.type === 'success' 
            ? 'bg-success-50 dark:bg-success-900/20 text-success-700 dark:text-success-300 border border-success-200 dark:border-success-800' 
            : 'bg-error-50 dark:bg-error-900/20 text-error-700 dark:text-error-300 border border-error-200 dark:border-error-800'
          }
        `}>
          {uploadStatus.type === 'success' ? (
            <CheckCircle className="w-5 h-5 animate-pulse" />
          ) : (
            <AlertCircle className="w-5 h-5 animate-pulse" />
          )}
          <span className="font-medium">{uploadStatus.message}</span>
        </div>
      )}
    </div>
  );
};