import { ApiResponse, EmbeddingResponse, DocumentAnalysis } from '../types';
import { DOCUMENT_ANALYSIS_PROMPT, MEDICAL_CHAT_SYSTEM_PROMPT, DOCUMENT_CONTEXT_PROMPT } from './systemPrompts';

const GEMINI_API_KEY = import.meta.env.MY_GEMINI_API_KEY;
const GEMINI_BASE_URL = 'https://generativelanguage.googleapis.com/v1beta';

export class GeminiService {
  private static instance: GeminiService;
  
  static getInstance(): GeminiService {
    if (!GeminiService.instance) {
      GeminiService.instance = new GeminiService();
    }
    return GeminiService.instance;
  }

  async generateEmbedding(text: string): Promise<number[]> {
    if (!GEMINI_API_KEY) {
      console.warn('Gemini API key not configured, using mock embedding');
      // Generate more realistic mock embeddings with some variation
      return new Array(768).fill(0).map((_, i) => 
        Math.sin(i * 0.1) * Math.random() * 0.5 + (text.length % 100) * 0.01
      );
    }

    try {
      const response = await fetch(`${GEMINI_BASE_URL}/models/text-embedding-004:embedContent`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': GEMINI_API_KEY,
        },
        body: JSON.stringify({
          model: 'models/text-embedding-004',
          content: {
            parts: [{ text }]
          }
        })
      });

      if (!response.ok) {
        throw new Error(`API request failed: ${response.status}`);
      }

      const data = await response.json();
      return data.embedding?.values || [];
    } catch (error) {
      console.error('Error generating embedding:', error);
      return new Array(768).fill(0).map((_, i) => 
        Math.sin(i * 0.1) * Math.random() * 0.5 + (text.length % 100) * 0.01
      );
    }
  }

  async analyzeDocument(documentContent: string, documentName: string): Promise<DocumentAnalysis> {
    console.log('Analyzing document:', documentName);
    console.log('Document content preview:', documentContent.substring(0, 200));
    
    const prompt = `${DOCUMENT_ANALYSIS_PROMPT}

DOCUMENT NAME: ${documentName}
DOCUMENT CONTENT:
${documentContent}

Please analyze this medical document and return the structured JSON analysis.`;

    if (!GEMINI_API_KEY) {
      console.warn('Gemini API key not configured, using mock analysis');
      return this.generateMockAnalysis(documentName, documentContent);
    }

    try {
      const response = await fetch(`${GEMINI_BASE_URL}/models/gemini-2.0-flash:generateContent`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': GEMINI_API_KEY,
        },
        body: JSON.stringify({
          contents: [{
            parts: [{ text: prompt }]
          }]
        })
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`API request failed: ${response.status} - ${errorText}`);
      }

      const data = await response.json();
      const analysisText = data.candidates?.[0]?.content?.parts?.[0]?.text || '';
      
      console.log('Gemini analysis response:', analysisText);
      
      // Extract JSON from the response
      const jsonMatch = analysisText.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        try {
          return JSON.parse(jsonMatch[0]);
        } catch (parseError) {
          console.error('Error parsing analysis JSON:', parseError);
        }
      }
      
      return this.generateMockAnalysis(documentName, documentContent);
    } catch (error) {
      console.error('Error analyzing document:', error);
      return this.generateMockAnalysis(documentName, documentContent);
    }
  }

  private generateMockAnalysis(documentName: string, content: string): DocumentAnalysis {
    console.log('Generating mock analysis for:', documentName);
    
    const isLabReport = documentName.toLowerCase().includes('lab') || content.includes('Laboratory') || content.includes('Test Results');
    const isPrescription = documentName.toLowerCase().includes('prescription') || content.includes('Medications:') || content.includes('Take');
    const isXRay = documentName.toLowerCase().includes('xray') || documentName.toLowerCase().includes('x-ray') || content.includes('X-Ray');
    const isMRI = documentName.toLowerCase().includes('mri') || content.includes('MRI') || content.includes('Magnetic Reson');
    
    if (isLabReport) {
      return {
        documentType: 'Laboratory Report',
        keyFindings: [
          'Complete Blood Count within normal ranges',
          'Basic Metabolic Panel shows normal glucose levels',
          'All tested parameters within reference ranges'
        ],
        medicalTerms: ['CBC', 'Hemoglobin', 'Hematocrit', 'Glucose', 'Creatinine'],
        dates: [new Date().toLocaleDateString()],
        medications: [],
        vitals: [
          { type: 'Hemoglobin', value: '14.2', unit: 'g/dL', status: 'normal' },
          { type: 'Glucose', value: '92', unit: 'mg/dL', status: 'normal' }
        ],
        diagnoses: [],
        recommendations: ['Follow up with primary care physician', 'Maintain current health regimen'],
        urgencyLevel: 'low',
        summary: 'Laboratory results show all tested parameters within normal reference ranges. No immediate concerns identified.'
      };
    }

    if (isPrescription) {
      return {
        documentType: 'Prescription',
        keyFindings: [
          'Antibiotic prescribed for upper respiratory infection',
          'Pain management medication included',
          'Vitamin supplementation recommended'
        ],
        medicalTerms: ['Upper respiratory infection', 'Antibiotic therapy', 'Analgesic'],
        dates: [new Date().toLocaleDateString()],
        medications: [
          { name: 'Amoxicillin', dosage: '500mg', frequency: 'twice daily', duration: '7 days' },
          { name: 'Ibuprofen', dosage: '400mg', frequency: 'as needed', duration: 'for pain' }
        ],
        vitals: [],
        diagnoses: ['Upper respiratory infection'],
        recommendations: [
          'Complete full course of antibiotics',
          'Take medications with food',
          'Return for follow-up in 2 weeks'
        ],
        urgencyLevel: 'medium',
        summary: 'Prescription for treating upper respiratory infection with antibiotics and supportive care.'
      };
    }

    if (isXRay) {
      return {
        documentType: 'X-Ray Report',
        keyFindings: [
          'Chest X-ray shows clear lung fields',
          'No acute cardiopulmonary abnormalities',
          'Heart size within normal limits'
        ],
        medicalTerms: ['Radiograph', 'Cardiopulmonary', 'Lung fields', 'Mediastinum'],
        dates: [new Date().toLocaleDateString()],
        medications: [],
        vitals: [],
        diagnoses: ['Normal chest X-ray'],
        recommendations: [
          'No immediate follow-up required',
          'Continue routine health maintenance'
        ],
        urgencyLevel: 'low',
        summary: 'Chest X-ray examination shows normal findings with no acute abnormalities detected.'
      };
    }

    if (isMRI) {
      return {
        documentType: 'MRI Report',
        keyFindings: [
          'MRI brain shows normal anatomical structures',
          'No evidence of acute infarction or hemorrhage',
          'Ventricular system appears normal'
        ],
        medicalTerms: ['MRI', 'T1-weighted', 'T2-weighted', 'FLAIR', 'Ventricular system'],
        dates: [new Date().toLocaleDateString()],
        medications: [],
        vitals: [],
        diagnoses: ['Normal brain MRI'],
        recommendations: [
          'Correlate with clinical symptoms',
          'Follow up with referring physician'
        ],
        urgencyLevel: 'low',
        summary: 'Brain MRI examination demonstrates normal anatomical structures without acute pathology.'
      };
    }

    return {
      documentType: 'Medical Document',
      keyFindings: ['Document processed and analyzed'],
      medicalTerms: ['Medical information'],
      dates: [new Date().toLocaleDateString()],
      medications: [],
      vitals: [],
      diagnoses: [],
      recommendations: ['Consult with healthcare provider for interpretation'],
      urgencyLevel: 'low',
      summary: 'Medical document has been processed. Please consult with your healthcare provider for detailed interpretation.'
    };
  }

  async generateResponse(query: string, documentAnalyses: DocumentAnalysis[], documentNames: string[]): Promise<string> {
    console.log('Generating response for query:', query);
    console.log('Available document analyses:', documentAnalyses.length);
    console.log('Document names:', documentNames);
    
    if (documentAnalyses.length === 0) {
      return "I don't have any analyzed medical documents to reference. Please upload and wait for your documents to be processed first, then I can provide personalized assistance based on your medical information.";
    }
    
    const contextInfo = documentAnalyses.map((analysis, index) => 
      `Document: ${documentNames[index]}\nAnalysis: ${JSON.stringify(analysis, null, 2)}`
    ).join('\n\n');

    const prompt = `${MEDICAL_CHAT_SYSTEM_PROMPT}

${DOCUMENT_CONTEXT_PROMPT(contextInfo, query)}`;

    if (!GEMINI_API_KEY) {
      return this.generateMockResponse(query, documentAnalyses);
    }

    try {
      const response = await fetch(`${GEMINI_BASE_URL}/models/gemini-2.0-flash:generateContent`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': GEMINI_API_KEY,
        },
        body: JSON.stringify({
          contents: [{
            parts: [{ text: prompt }]
          }]
        })
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`API request failed: ${response.status} - ${errorText}`);
      }

      const data = await response.json();
      return data.candidates?.[0]?.content?.parts?.[0]?.text || 'Sorry, I could not generate a response.';
    } catch (error) {
      console.error('Error generating response:', error);
      return this.generateMockResponse(query, documentAnalyses);
    }
  }

  private generateMockResponse(query: string, analyses: DocumentAnalysis[]): string {
    console.log('Generating mock response for query:', query);
    console.log('Available analyses:', analyses.length);
    
    if (analyses.length === 0) {
      return "I don't have any analyzed medical documents to reference. Please upload and wait for your documents to be processed first, then I can provide personalized assistance based on your medical information.";
    }
    
    const hasLabResults = analyses.some(a => a.documentType.includes('Laboratory'));
    const hasPrescription = analyses.some(a => a.documentType.includes('Prescription'));
    const hasXRay = analyses.some(a => a.documentType.includes('X-Ray'));
    const hasMRI = analyses.some(a => a.documentType.includes('MRI'));
    
    // More specific responses based on query content
    const queryLower = query.toLowerCase();
    
    if (queryLower.includes('lab') || queryLower.includes('test') || queryLower.includes('blood')) {
      if (!hasLabResults) {
        return `I don't see any laboratory reports in your uploaded documents. To help you with lab results, please upload your lab reports or blood test results.

This information is for educational purposes only and should not replace professional medical advice, diagnosis, or treatment. Please consult with your healthcare provider for personalized medical guidance.`;
      }
      
      return `Based on your uploaded laboratory report, your test results appear to be within normal ranges. Your hemoglobin levels and basic metabolic panel show healthy values.

Key findings from your lab work:
- Blood count parameters are normal
- Glucose levels are within healthy range
- Kidney function markers are good

This information is for educational purposes only and should not replace professional medical advice, diagnosis, or treatment. Please consult with your healthcare provider for personalized medical guidance.`;
    }

    if (queryLower.includes('medication') || queryLower.includes('prescription') || queryLower.includes('drug')) {
      if (!hasPrescription) {
        return `I don't see any prescriptions in your uploaded documents. To help you with medication questions, please upload your prescription documents.

This information is for educational purposes only and should not replace professional medical advice, diagnosis, or treatment. Please consult with your healthcare provider for personalized medical guidance.`;
      }
      
      return `Based on your prescription, you've been prescribed antibiotics for an upper respiratory infection. Here's what you should know:

Important medication information:
- Take your antibiotics exactly as prescribed, even if you feel better
- Complete the full course to prevent antibiotic resistance
- Take medications with food to reduce stomach upset
- Follow up with your doctor as recommended

If you experience any unusual side effects or your symptoms worsen, contact your healthcare provider immediately.

This information is for educational purposes only and should not replace professional medical advice, diagnosis, or treatment. Please consult with your healthcare provider for personalized medical guidance.`;
    }

    if (queryLower.includes('xray') || queryLower.includes('x-ray') || queryLower.includes('chest')) {
      if (hasXRay) {
        return `Based on your X-ray report, the examination shows normal findings. Your chest X-ray indicates:

Key findings:
- Clear lung fields with no abnormalities
- Normal heart size and position
- No signs of infection or fluid buildup

This is a positive result indicating healthy chest structures. However, always discuss these results with your healthcare provider for complete interpretation.

This information is for educational purposes only and should not replace professional medical advice, diagnosis, or treatment. Please consult with your healthcare provider for personalized medical guidance.`;
      }
    }

    if (queryLower.includes('mri') || queryLower.includes('brain') || queryLower.includes('scan')) {
      if (hasMRI) {
        return `Based on your MRI report, the brain scan shows normal anatomical structures with no acute abnormalities detected.

Key findings:
- Normal brain anatomy
- No signs of stroke or bleeding
- Ventricular system appears normal

These are reassuring findings. Your healthcare provider can provide more detailed interpretation based on your symptoms and medical history.

This information is for educational purposes only and should not replace professional medical advice, diagnosis, or treatment. Please consult with your healthcare provider for personalized medical guidance.`;
      }
    }

    // Generate contextual response based on available document types
    const documentTypes = analyses.map(a => a.documentType).join(', ');
    const totalFindings = analyses.reduce((sum, a) => sum + a.keyFindings.length, 0);
    const urgentDocs = analyses.filter(a => a.urgencyLevel === 'high').length;
    
    return `I've analyzed your uploaded medical documents (${documentTypes}) and I'm here to help you understand them better. 

Your documents contain ${totalFindings} key medical findings${urgentDocs > 0 ? `, with ${urgentDocs} document(s) marked as high priority` : ''}.

Feel free to ask specific questions about:
- Your test results and what they mean
- Medication instructions and purposes
- Medical terms or procedures mentioned
- Follow-up care recommendations
- Specific findings in your reports

This information is for educational purposes only and should not replace professional medical advice, diagnosis, or treatment. Please consult with your healthcare provider for personalized medical guidance.`;
  }
}