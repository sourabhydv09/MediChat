import { Document } from '../types';

export class DocumentProcessor {
  static async processFile(file: File): Promise<Document> {
    const content = await this.extractTextFromFile(file);
    
    return {
      id: crypto.randomUUID(),
      name: file.name,
      type: file.type,
      size: file.size,
      content,
      uploadedAt: new Date(),
      processed: false
    };
  }

  private static async extractTextFromFile(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      
      reader.onload = (e) => {
        const text = e.target?.result as string;
        
       
        if (file.type.startsWith('text/')) {
          resolve(text);
        } else {
         
          resolve(this.simulateTextExtraction(file.name));
        }
      };
      
      reader.onerror = () => reject(new Error('Failed to read file'));
      
      if (file.type.startsWith('text/')) {
        reader.readAsText(file);
      } else {
        reader.readAsDataURL(file);
      }
    });
  }

  private static simulateTextExtraction(fileName: string): string {
    
    if (fileName.toLowerCase().includes('prescription')) {
      return `PRESCRIPTION
      
Patient: John Doe
Date: ${new Date().toLocaleDateString()}
Doctor: Dr. Smith

Medications:
- Amoxicillin 500mg - Take 1 tablet twice daily for 7 days
- Ibuprofen 400mg - Take as needed for pain (max 3 times daily)
- Vitamin D3 1000 IU - Take 1 tablet daily

Instructions:
- Take medications with food
- Complete the full course of antibiotics
- Return for follow-up in 2 weeks

Diagnosis: Upper respiratory infection
Doctor's signature: Dr. Smith MD`;
    }

    if (fileName.toLowerCase().includes('lab') || fileName.toLowerCase().includes('test')) {
      return `LABORATORY REPORT
      
Patient: John Doe
Date: ${new Date().toLocaleDateString()}
Lab: City Medical Lab

Test Results:
- Complete Blood Count (CBC)
  - White Blood Cells: 6.5 x10³/μL (Normal: 4.5-11.0)
  - Red Blood Cells: 4.8 x10⁶/μL (Normal: 4.5-5.9)
  - Hemoglobin: 14.2 g/dL (Normal: 13.5-17.5)
  - Hematocrit: 42% (Normal: 41-50)

- Basic Metabolic Panel
  - Glucose: 92 mg/dL (Normal: 70-100)
  - Sodium: 140 mEq/L (Normal: 136-145)
  - Potassium: 4.2 mEq/L (Normal: 3.5-5.1)
  - Creatinine: 1.0 mg/dL (Normal: 0.7-1.3)

Overall: All values within normal ranges`;
    }

    return `Medical Document: ${fileName}
    
This is a sample medical document content. In a real implementation, this would be extracted text from the uploaded file using OCR or PDF parsing libraries.

The document contains medical information that would be processed and made searchable through the RAG system.

Content includes patient information, medical history, diagnoses, treatments, and other relevant medical data.`;
  }
}