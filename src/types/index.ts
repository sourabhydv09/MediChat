export interface Document {
  id: string;
  name: string;
  type: string;
  size: number;
  content: string;
  embedding?: number[];
  uploadedAt: Date;
  processed: boolean;
  analysis?: DocumentAnalysis;
}

export interface DocumentAnalysis {
  documentType: string;
  keyFindings: string[];
  medicalTerms: string[];
  dates: string[];
  medications: Medication[];
  vitals: Vital[];
  diagnoses: string[];
  recommendations: string[];
  urgencyLevel: 'low' | 'medium' | 'high';
  summary: string;
}

export interface Medication {
  name: string;
  dosage?: string;
  frequency?: string;
  duration?: string;
}

export interface Vital {
  type: string;
  value: string;
  unit?: string;
  status: 'normal' | 'abnormal' | 'critical';
}

export interface Message {
  id: string;
  text: string;
  isUser: boolean;
  timestamp: Date;
  sources?: string[];
}

export interface ApiResponse {
  response: string;
  sources: string[];
}

export interface EmbeddingResponse {
  embedding: number[];
}