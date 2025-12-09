import React from 'react';
import { Brain, Shield, AlertTriangle } from 'lucide-react';
import { ThemeToggle } from './ThemeToggle';

export const Header: React.FC = () => {
  return (
    <header className="bg-white dark:bg-gray-900 shadow-sm border-b border-gray-200 dark:border-gray-800 transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <div className="relative">
                <Brain className="w-8 h-8 text-primary-600 dark:text-primary-400" />
                <div className="absolute -top-1 -right-1 w-3 h-3 bg-success-500 rounded-full animate-pulse-slow"></div>
              </div>
              <h1 className="text-xl font-bold text-gray-900 dark:text-white">MediAI Assistant</h1>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300">
              <Shield className="w-4 h-4 text-success-500" />
            </div>
            <ThemeToggle />
          </div>
        </div>
      </div>
      
      <div className="bg-warning-50 dark:bg-warning-900/20 border-b border-warning-200 dark:border-warning-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2 py-2 text-sm text-warning-800 dark:text-warning-200">
            <AlertTriangle className="w-4 h-4 animate-pulse" />
            <span>
              This AI assistant is for informational purposes only and should not replace professional medical advice, diagnosis, or treatment.
            </span>
          </div>
        </div>
      </div>
    </header>
  );
};