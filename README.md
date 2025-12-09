# MediAI Assistant

A comprehensive medical AI assistant built with React, TypeScript, and Google's Gemini API. This application uses Retrieval-Augmented Generation (RAG) to help users upload medical documents and get contextual answers about their health information.

## Features

- **Document Upload**: Drag & drop interface for medical documents, prescriptions, and lab reports
- **RAG Processing**: Advanced text processing with embedding generation for semantic search
- **AI Chat Interface**: Interactive chat with context-aware responses using Gemini API
- **Document Management**: View, manage, and delete uploaded documents
- **Medical Context**: Specialized for medical information with appropriate disclaimers
- **Responsive Design**: Beautiful, production-ready UI that works on all devices

## Getting Started

### Prerequisites

- Node.js 18 or higher
- Google Gemini API key

### Installation

1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```

3. Set up your environment variables:
   ```bash
   cp .env.example .env
   ```

4. Add your Gemini API key to the `.env` file:
   ```
   MY_GEMINI_API_KEY=your_gemini_api_key_here
   ```

5. Start the development server:
   ```bash
   npm run dev
   ```

### Getting a Gemini API Key

1. Go to [Google AI Studio](https://aistudio.google.com/)
2. Sign in with your Google account
3. Create a new API key
4. Copy the API key and add it to your `.env` file

## Architecture

### RAG Implementation

The application uses a custom RAG (Retrieval-Augmented Generation) system:

1. **Document Processing**: Uploaded files are processed to extract text content
2. **Embedding Generation**: Text is converted to embeddings using Gemini's embedding model
3. **Vector Storage**: Embeddings are stored locally for semantic search
4. **Query Processing**: User questions are embedded and matched against document embeddings
5. **Context Retrieval**: Most relevant documents are retrieved for context
6. **Response Generation**: Gemini API generates responses using retrieved context

### Components

- **DocumentUpload**: Handles file uploads with drag & drop
- **DocumentList**: Displays and manages uploaded documents
- **ChatInterface**: Interactive chat with AI assistant
- **RAGService**: Core RAG implementation
- **GeminiService**: API integration with Google Gemini

## Usage

1. **Upload Documents**: Use the upload interface to add medical documents
2. **Wait for Processing**: Documents are processed and embeddings are generated
3. **Ask Questions**: Use the chat interface to ask questions about your documents
4. **Get Contextual Answers**: The AI provides responses based on your uploaded documents

## Security & Privacy

- All document processing happens locally
- No documents are stored on external servers
- API calls only send processed queries, not raw documents
- Includes medical disclaimers and HIPAA compliance indicators

## Supported File Types

- Text files (.txt)
- PDF documents (.pdf)
- Image files (.jpg, .jpeg, .png)
- Word documents (.doc, .docx)

## Development

### Project Structure

```
src/
├── components/         # React components
├── types/             # TypeScript type definitions
├── utils/             # Utility functions and services
└── App.tsx            # Main application component
```

### Key Services

- **RAGService**: Handles document processing and retrieval
- **GeminiService**: Manages API interactions with Google Gemini
- **DocumentProcessor**: Processes uploaded files and extracts text

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is licensed under the MIT License.

## Disclaimer

This application is for informational purposes only and should not replace professional medical advice, diagnosis, or treatment. Always consult with qualified healthcare providers for medical concerns.