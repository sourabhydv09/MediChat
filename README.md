# MediChat
A comprehensive medical AI assistant built with React, TypeScript, and Google's Gemini API. This application uses Retrieval-Augmented Generation (RAG) to help users upload medical documents and get contextual answers about their health information.

Features
Document Upload: Drag & drop interface for medical documents, prescriptions, and lab reports
RAG Processing: Advanced text processing with embedding generation for semantic search
AI Chat Interface: Interactive chat with context-aware responses using Gemini API
Document Management: View, manage, and delete uploaded documents
Medical Context: Specialized for medical information with appropriate disclaimers
Responsive Design: Beautiful, production-ready UI that works on all devices
Getting Started
Prerequisites
Node.js 18 or higher
Google Gemini API key
Installation
Clone the repository

Install dependencies:

npm install
Set up your environment variables:

cp .env.example .env
Add your Gemini API key to the .env file:

MY_GEMINI_API_KEY=your_gemini_api_key_here
Start the development server:

npm run dev
Getting a Gemini API Key
Go to Google AI Studio
Sign in with your Google account
Create a new API key
Copy the API key and add it to your .env file
Architecture
RAG Implementation
The application uses a custom RAG (Retrieval-Augmented Generation) system:

Document Processing: Uploaded files are processed to extract text content
Embedding Generation: Text is converted to embeddings using Gemini's embedding model
Vector Storage: Embeddings are stored locally for semantic search
Query Processing: User questions are embedded and matched against document embeddings
Context Retrieval: Most relevant documents are retrieved for context
Response Generation: Gemini API generates responses using retrieved context
Components
DocumentUpload: Handles file uploads with drag & drop
DocumentList: Displays and manages uploaded documents
ChatInterface: Interactive chat with AI assistant
RAGService: Core RAG implementation
GeminiService: API integration with Google Gemini
Usage
Upload Documents: Use the upload interface to add medical documents
Wait for Processing: Documents are processed and embeddings are generated
Ask Questions: Use the chat interface to ask questions about your documents
Get Contextual Answers: The AI provides responses based on your uploaded documents
Security & Privacy
All document processing happens locally
No documents are stored on external servers
API calls only send processed queries, not raw documents
Includes medical disclaimers and HIPAA compliance indicators
Supported File Types
Text files (.txt)
PDF documents (.pdf)
Image files (.jpg, .jpeg, .png)
Word documents (.doc, .docx)
Development
Project Structure
src/
├── components/         # React components
├── types/             # TypeScript type definitions
├── utils/             # Utility functions and services
└── App.tsx            # Main application component
Key Services
RAGService: Handles document processing and retrieval
GeminiService: Manages API interactions with Google Gemini
DocumentProcessor: Processes uploaded files and extracts text
Contributing
Fork the repository
Create a feature branch
Make your changes
Add tests if applicable
Submit a pull request
License
This project is licensed under the MIT License.

Disclaimer
This application is for informational purposes only and should not replace professional medical advice, diagnosis, or treatment. Always consult with qualified healthcare providers for medical concerns.
