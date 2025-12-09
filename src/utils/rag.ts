import { Document, DocumentAnalysis } from '../types';
import { GeminiService } from './gemini';

export class RAGService {
  private static instance: RAGService;
  private geminiService: GeminiService;
  
  static getInstance(): RAGService {
    if (!RAGService.instance) {
      RAGService.instance = new RAGService();
    }
    return RAGService.instance;
  }

  constructor() {
    this.geminiService = GeminiService.getInstance();
  }

  // Calculate cosine similarity between two vectors
  private cosineSimilarity(a: number[], b: number[]): number {
    if (a.length !== b.length) return 0;
    
    let dotProduct = 0;
    let normA = 0;
    let normB = 0;
    
    for (let i = 0; i < a.length; i++) {
      dotProduct += a[i] * b[i];
      normA += a[i] * a[i];
      normB += b[i] * b[i];
    }
    
    return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
  }

  // Process document and generate embedding and analysis
  async processDocument(document: Document): Promise<Document> {
    console.log('Processing document:', document.name);
    
    try {
      // Generate embedding for semantic search
      console.log('Generating embedding...');
      const embedding = await this.geminiService.generateEmbedding(document.content);
      
      // Generate comprehensive document analysis
      console.log('Analyzing document content...');
      const analysis = await this.geminiService.analyzeDocument(document.content, document.name);
      
      console.log('Document processed successfully:', {
        name: document.name,
        hasEmbedding: embedding.length > 0,
        hasAnalysis: !!analysis,
        analysisType: analysis?.documentType
      });
      
      return {
        ...document,
        embedding,
        analysis,
        processed: true
      };
    } catch (error) {
      console.error('Error processing document:', error);
      return {
        ...document,
        processed: false
      };
    }
  }

  // Retrieve relevant documents based on query
  async retrieveRelevantDocuments(query: string, documents: Document[], topK: number = 3): Promise<Document[]> {
    console.log('Retrieving relevant documents for query:', query);
    console.log('Available documents:', documents.length);
    
    if (documents.length === 0) return [];

    const processedDocs = documents.filter(doc => doc.embedding && doc.processed);
    console.log('Processed documents available:', processedDocs.length);
    
    if (processedDocs.length === 0) {
      console.log('No processed documents available, returning all documents');
      return documents.slice(0, topK);
    }

    try {
      const queryEmbedding = await this.geminiService.generateEmbedding(query);
      
      const similarities = processedDocs
        .map(doc => ({
          document: doc,
          similarity: this.cosineSimilarity(queryEmbedding, doc.embedding!)
        }))
        .sort((a, b) => b.similarity - a.similarity)
        .slice(0, topK);

      console.log('Document similarities:', similarities.map(s => ({
        name: s.document.name,
        similarity: s.similarity.toFixed(3)
      })));

      return similarities.map(item => item.document);
    } catch (error) {
      console.error('Error retrieving relevant documents:', error);
      return documents.slice(0, topK);
    }
  }

  // Generate answer using RAG with document analysis
  async generateAnswer(query: string, documents: Document[]): Promise<{ response: string; sources: string[] }> {
    console.log('Generating answer for query:', query);
    console.log('Total documents available:', documents.length);
    
    const relevantDocs = await this.retrieveRelevantDocuments(query, documents);
    console.log('Relevant documents found:', relevantDocs.length);
    
    if (relevantDocs.length === 0) {
      return {
        response: documents.length === 0 
          ? "I don't have any medical documents to reference. Please upload some medical documents first, then I can provide personalized assistance based on your health information."
          : "I'm still processing your uploaded documents. Please wait a moment for the analysis to complete, then try asking your question again.",
        sources: []
      };
    }

    const documentAnalyses = relevantDocs
      .map(doc => doc.analysis)
      .filter((analysis): analysis is DocumentAnalysis => analysis !== undefined);
    
    const documentNames = relevantDocs.map(doc => doc.name);

    console.log('Generating response with analyses:', documentAnalyses.length);
    
    const response = await this.geminiService.generateResponse(query, documentAnalyses, documentNames);
    const sources = relevantDocs.map(doc => doc.name);

    console.log('Generated response length:', response.length);
    console.log('Sources:', sources);

    return { response, sources };
  }
}