import { useState, useEffect } from 'react';

import { Header } from './components/Header';
import { DocumentUpload } from './components/DocumentUpload';
import { DocumentList } from './components/DocumentList';
import { DocumentAnalysis } from './components/DocumentAnalysis';
import { ChatInterface } from './components/ChatInterface';
import { Document } from './types';
import { useTheme } from './hooks/useTheme';

function App() {
  const { theme } = useTheme();
  const [documents, setDocuments] = useState<Document[]>([]);
  const [activeTab, setActiveTab] = useState<'upload' | 'documents' | 'analysis' | 'chat'>('upload');
  const [selectedDocument, setSelectedDocument] = useState<Document | null>(null);

  // Load documents from localStorage on component mount
  useEffect(() => {
    const savedDocuments = localStorage.getItem('mediai-documents');
    if (savedDocuments) {
      const parsedDocs = JSON.parse(savedDocuments);
      // Convert date strings back to Date objects
      const documentsWithDates = parsedDocs.map((doc: any) => ({
        ...doc,
        uploadedAt: new Date(doc.uploadedAt)
      }));
      setDocuments(documentsWithDates);
    }
  }, []);

  // Save documents to localStorage whenever documents change
  useEffect(() => {
    localStorage.setItem('mediai-documents', JSON.stringify(documents));
  }, [documents]);

  const handleDocumentProcessed = (document: Document) => {
    setDocuments(prev => [...prev, document]);
    // Auto-switch to documents tab to show the analysis
    setActiveTab('documents');
  };

  const handleDeleteDocument = (id: string) => {
    setDocuments(prev => prev.filter(doc => doc.id !== id));
    // If the deleted document was selected, clear selection
    if (selectedDocument?.id === id) {
      setSelectedDocument(null);
      setActiveTab('documents');
    }
  };

  const handleViewAnalysis = (document: Document) => {
    setSelectedDocument(document);
    setActiveTab('analysis');
  };

  const handleStartChat = () => {
    setActiveTab('chat');
  };

  const getTabCount = (tab: string): number => {
    switch (tab) {
      case 'documents':
        return documents.length;
      default:
        return 0;
    }
  };

  const getProcessedCount = (): number => {
    return documents.filter(doc => doc.processed).length;
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-200">
      <Header />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Sidebar */}
          <div className="lg:col-span-1 animate-fade-in">
            <nav className="space-y-2 bg-white dark:bg-gray-800 rounded-lg shadow-soft p-4 border border-gray-200 dark:border-gray-700">
              <button
                onClick={() => setActiveTab('upload')}
                className={`w-full text-left px-4 py-3 rounded-lg transition-colors ${
                  activeTab === 'upload'
                    ? 'bg-primary-50 dark:bg-primary-900/20 text-primary-700 dark:text-primary-300 border-l-4 border-primary-500 shadow-soft'
                    : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700/50'
                }`}
              >
                <div className="font-medium">Upload Documents</div>
                <div className="text-sm text-gray-500 dark:text-gray-400">Add medical files</div>
              </button>
              
              <button
                onClick={() => setActiveTab('documents')}
                className={`w-full text-left px-4 py-3 rounded-lg transition-colors ${
                  activeTab === 'documents'
                    ? 'bg-primary-50 dark:bg-primary-900/20 text-primary-700 dark:text-primary-300 border-l-4 border-primary-500 shadow-soft'
                    : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700/50'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-medium">My Documents</div>
                    <div className="text-sm text-gray-500 dark:text-gray-400">View analysis</div>
                  </div>
                  {getTabCount('documents') > 0 && (
                    <span className="bg-primary-100 dark:bg-primary-900/50 text-primary-800 dark:text-primary-300 text-xs font-medium px-2 py-1 rounded-full shadow-soft">
                      {getTabCount('documents')}
                    </span>
                  )}
                </div>
              </button>

              {selectedDocument && (
                <button
                  onClick={() => setActiveTab('analysis')}
                  className={`w-full text-left px-4 py-3 rounded-lg transition-colors ${
                    activeTab === 'analysis'
                      ? 'bg-primary-50 dark:bg-primary-900/20 text-primary-700 dark:text-primary-300 border-l-4 border-primary-500 shadow-soft'
                      : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700/50'
                  }`}
                >
                  <div className="font-medium">Document Analysis</div>
                  <div className="text-sm text-gray-500 dark:text-gray-400 truncate">{selectedDocument.name}</div>
                </button>
              )}
              
              <button
                onClick={() => setActiveTab('chat')}
                className={`w-full text-left px-4 py-3 rounded-lg transition-colors ${
                  activeTab === 'chat'
                    ? 'bg-primary-50 dark:bg-primary-900/20 text-primary-700 dark:text-primary-300 border-l-4 border-primary-500 shadow-soft'
                    : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700/50'
                }`}
              >
                <div className="font-medium">AI Chat Assistant</div>
                <div className="text-sm text-gray-500 dark:text-gray-400">Ask questions</div>
              </button>
            </nav>

            {/* Quick Stats */}
            <div className="mt-6 p-4 bg-white dark:bg-gray-800 rounded-lg shadow-soft border border-gray-200 dark:border-gray-700 animate-slide-up">
              <h3 className="font-medium text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                📊 Quick Stats
              </h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-300">Total Documents</span>
                  <span className="font-medium text-gray-900 dark:text-white">{documents.length}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-300">Analyzed</span>
                  <span className="font-medium text-success-600 dark:text-success-400">
                    {getProcessedCount()}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-300">Processing</span>
                  <span className="font-medium text-warning-600 dark:text-warning-400">
                    {documents.length - getProcessedCount()}
                  </span>
                </div>
                {documents.some(d => d.analysis?.urgencyLevel === 'high') && (
                  <div className="flex justify-between">
                    <span className="text-gray-600 dark:text-gray-300">High Priority</span>
                    <span className="font-medium text-error-600 dark:text-error-400">
                      {documents.filter(d => d.analysis?.urgencyLevel === 'high').length}
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Recent Analysis Summary */}
            {documents.length > 0 && getProcessedCount() > 0 && (
              <div className="mt-4 p-4 bg-white dark:bg-gray-800 rounded-lg shadow-soft border border-gray-200 dark:border-gray-700 animate-slide-up">
                <h3 className="font-medium text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                  🔬 Recent Analysis
                </h3>
                <div className="space-y-2 text-sm">
                  {documents
                    .filter(d => d.analysis)
                    .slice(0, 3)
                    .map(doc => (
                      <div key={doc.id} className="flex items-center gap-2">
                        <div className={`w-2 h-2 rounded-full ${
                          doc.analysis?.urgencyLevel === 'high' ? 'bg-error-500' :
                          doc.analysis?.urgencyLevel === 'medium' ? 'bg-warning-500' : 'bg-success-500'
                        }`} />
                        <span className="text-gray-600 dark:text-gray-300 truncate">{doc.name}</span>
                      </div>
                    ))}
                </div>
              </div>
            )}
          </div>

          {/* Main Content */}
          <div className="lg:col-span-2 animate-fade-in">
            {activeTab === 'upload' && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">📄 Upload Medical Documents</h2>
                  <p className="text-gray-600 dark:text-gray-300">
                    Upload your medical documents, prescriptions, and lab reports to get comprehensive AI analysis and assistance.
                  </p>
                </div>
                <DocumentUpload onDocumentProcessed={handleDocumentProcessed} />
              </div>
            )}

            {activeTab === 'documents' && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">📋 My Documents</h2>
                  <p className="text-gray-600 dark:text-gray-300">
                    View your uploaded medical documents, their analysis status, and detailed insights.
                  </p>
                </div>
                <div className="bg-white dark:bg-gray-800 rounded-lg shadow-soft p-6 border border-gray-200 dark:border-gray-700">
                  <DocumentList 
                    documents={documents} 
                    onDeleteDocument={handleDeleteDocument}
                    onViewAnalysis={handleViewAnalysis}
                  />
                </div>
              </div>
            )}

            {activeTab === 'analysis' && selectedDocument && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">🔍 Document Analysis</h2>
                  <p className="text-gray-600 dark:text-gray-300">
                    Comprehensive analysis of your medical document with key findings and insights.
                  </p>
                </div>
                <DocumentAnalysis 
                  document={selectedDocument} 
                  onStartChat={handleStartChat}
                />
              </div>
            )}

            {activeTab === 'chat' && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">🤖 AI Medical Assistant</h2>
                  <p className="text-gray-600 dark:text-gray-300">
                    Ask questions about your medical documents and get AI-powered insights and explanations.
                  </p>
                </div>
                <div className="h-[600px]">
                  <ChatInterface documents={documents} />
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;