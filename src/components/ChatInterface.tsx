import React, { useState, useRef, useEffect } from 'react';
import { Send, Bot, User, FileText, Loader2 } from 'lucide-react';
import { Message, Document } from '../types';
import { RAGService } from '../utils/rag';

interface ChatInterfaceProps {
  documents: Document[];
}

export const ChatInterface: React.FC<ChatInterfaceProps> = ({ documents }) => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: crypto.randomUUID(),
      text: "Hello! I'm your medical AI assistant. I can help you understand your uploaded medical documents and answer questions about your health information. Please remember that I'm not a substitute for professional medical advice.",
      isUser: false,
      timestamp: new Date()
    }
  ]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const ragService = RAGService.getInstance();

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = async () => {
    if (!inputText.trim() || isLoading) return;

    console.log('Sending message:', inputText);
    console.log('Available documents:', documents.length);
    console.log('Processed documents:', documents.filter(d => d.processed).length);

    const userMessage: Message = {
      id: crypto.randomUUID(),
      text: inputText,
      isUser: true,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputText('');
    setIsLoading(true);

    try {
      console.log('Calling RAG service...');
      const { response, sources } = await ragService.generateAnswer(inputText, documents);
      console.log('Received response:', response.substring(0, 100) + '...');
      console.log('Sources:', sources);
      
      const assistantMessage: Message = {
        id: crypto.randomUUID(),
        text: response,
        isUser: false,
        timestamp: new Date(),
        sources: sources.length > 0 ? sources : undefined
      };

      setMessages(prev => [...prev, assistantMessage]);
    } catch (error) {
      console.error('Error in chat:', error);
      const errorMessage: Message = {
        id: crypto.randomUUID(),
        text: "I apologize, but I encountered an error while processing your request. Please try again or consult with a healthcare professional.",
        isUser: false,
        timestamp: new Date()
      };

      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const formatTime = (date: Date): string => {
    return new Intl.DateTimeFormat('en-US', {
      hour: '2-digit',
      minute: '2-digit'
    }).format(date);
  };

  return (
    <div className="flex flex-col h-full bg-white dark:bg-gray-800 rounded-lg shadow-strong border border-gray-200 dark:border-gray-700 transition-colors duration-200">
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((message) => (
          <div
            key={message.id}
            className={`flex gap-3 animate-fade-in ${message.isUser ? 'flex-row-reverse' : ''}`}
          >
            <div className={`
              flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center shadow-soft
              ${message.isUser 
                ? 'bg-primary-500 text-white' 
                : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300'
              }
            `}>
              {message.isUser ? (
                <User className="w-4 h-4" />
              ) : (
                <Bot className="w-4 h-4" />
              )}
            </div>

            <div className={`
              flex-1 max-w-3xl
              ${message.isUser ? 'text-right' : ''}
            `}>
              <div className={`
                inline-block p-3 rounded-lg shadow-soft
                ${message.isUser 
                  ? 'bg-primary-500 text-white' 
                  : 'bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-white'
                }
              `}>
                <p className="whitespace-pre-wrap">{message.text}</p>
              </div>

              {message.sources && message.sources.length > 0 && (
                <div className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                  <div className="flex items-center gap-1 mb-1">
                    <FileText className="w-3 h-3" />
                    <span>Sources:</span>
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {message.sources.map((source, index) => (
                      <span
                        key={index}
                        className="px-2 py-1 bg-gray-200 dark:bg-gray-600 text-gray-700 dark:text-gray-300 rounded text-xs shadow-soft"
                      >
                        {source}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <div className="text-xs text-gray-400 dark:text-gray-500 mt-1">
                {formatTime(message.timestamp)}
              </div>
            </div>
          </div>
        ))}

        {isLoading && (
          <div className="flex gap-3 animate-fade-in">
            <div className="flex-shrink-0 w-8 h-8 rounded-full bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 flex items-center justify-center shadow-soft">
              <Bot className="w-4 h-4" />
            </div>
            <div className="flex-1">
              <div className="inline-block p-3 rounded-lg bg-gray-100 dark:bg-gray-700 shadow-soft">
                <div className="flex items-center gap-2 text-gray-600 dark:text-gray-300">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Thinking...</span>
                </div>
              </div>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      <div className="border-t border-gray-200 dark:border-gray-700 p-4 bg-gray-50 dark:bg-gray-800/50">
        <div className="flex gap-2">
          <div className="flex-1">
            <textarea
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Ask about your medical documents..."
              className="w-full p-3 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all duration-200 shadow-soft"
              rows={1}
              style={{ minHeight: '44px', maxHeight: '120px' }}
              disabled={isLoading}
            />
          </div>
          <button
            onClick={handleSendMessage}
            disabled={!inputText.trim() || isLoading}
            className="px-4 py-2 bg-primary-500 text-white rounded-lg hover:bg-primary-600 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 shadow-soft hover:shadow-medium transform hover:scale-105 disabled:transform-none"
          >
            <Send className="w-5 h-5" />
          </button>
        </div>
        
        {documents.length === 0 && (
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
            Upload medical documents to get personalized answers
          </p>
        )}
        
        {documents.length > 0 && documents.filter(d => d.processed).length === 0 && (
          <p className="text-sm text-warning-600 dark:text-warning-400 mt-2">
            📄 Processing {documents.length} document(s)... Please wait for analysis to complete.
          </p>
        )}
        
        {documents.length > 0 && documents.filter(d => d.processed).length > 0 && (
          <p className="text-sm text-success-600 dark:text-success-400 mt-2">
            ✅ {documents.filter(d => d.processed).length} document(s) analyzed and ready for questions
          </p>
        )}
      </div>
    </div>
  );
};