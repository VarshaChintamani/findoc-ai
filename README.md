# FinDoc AI

An AI-powered financial knowledge assistant designed to help Indian users understand financial concepts and perform basic financial calculations.

## Overview

FinDoc AI combines Retrieval-Augmented Generation (RAG), a locally running Large Language Model (LLM), and financial calculators to provide document-grounded financial education.

## Features

- **Financial Q&A:** Ask questions about financial concepts using a document knowledge base.
- **RAG pipeline:** Extract, chunk, embed, retrieve, and reference relevant document content.
- **Source citations:** Display source document names and page references.
- **Insufficient information handling:** Avoid answering when the available documents do not support a response.
- **Financial calculators:**
  - EMI calculator
  - Simple interest calculator
  - Compound interest calculator
  - SIP calculator
- **REST API:** Backend built with FastAPI.

## Technology Stack

| Component | Technology |
|---|---|
| Backend | Python, FastAPI |
| LLM | Ollama, Llama 3.2 1B |
| Embeddings | Sentence Transformers |
| Vector Database | ChromaDB |
| PDF Processing | PyMuPDF |
| API Testing | Pytest, HTTPX |

## Project Structure

```text
findoc-ai/
├── backend/
│   ├── app/
│   │   ├── calculators/
│   │   ├── ingestion/
│   │   └── main.py
│   ├── tests/
│   └── requirements.txt
├── .gitignore
└── README.md
```

## Local Setup

### 1. Clone the repository

```bash
git clone https://github.com/VarshaChintamani/findoc-ai.git
cd findoc-ai
```

### 2. Create and activate a virtual environment

```bash
cd backend
python -m venv venv
```

Windows PowerShell:

```powershell
.\venv\Scripts\Activate.ps1
```

### 3. Install dependencies

```bash
pip install -r requirements.txt
```

### 4. Set up Ollama

Install Ollama and download the model:

```bash
ollama pull llama3.2:1b
```

Ensure Ollama is running locally.

### 5. Add financial knowledge documents

Place financial documents that you have permission to use under the appropriate folder in:

```text
backend/data/
```

The source documents are intentionally excluded from Git.

### 6. Build the vector database

From the backend directory:

```bash
python -m app.ingestion.vector_store
```

### 7. Start the API server

```bash
python -m uvicorn app.main:app --reload
```

API documentation:

```text
http://127.0.0.1:8000/docs
```

Health endpoint:

```text
http://127.0.0.1:8000/health
```

## API Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/` | Application welcome |
| GET | `/health` | Health check |
| POST | `/ask` | Financial Q&A and calculator routing |
| POST | `/calculators/emi` | EMI calculation |
| POST | `/calculators/simple-interest` | Simple interest |
| POST | `/calculators/compound-interest` | Compound interest |
| POST | `/calculators/sip` | SIP estimation |

## Running Tests

From the backend directory:

```bash
python -m pytest -v
```

## Important Disclaimer

FinDoc AI is an educational project. It provides general financial information and mathematical estimates, not personalized investment, tax, or legal advice.

SIP returns are estimates and are not guaranteed.

Use only financial documents that you have the right to process and distribute. Verify that information is current before relying on it, especially for tax rules and regulatory requirements.

## Current Project Status

- Backend API implemented.
- RAG ingestion and retrieval implemented.
- Financial calculators implemented.
- Automated backend tests passing.
- React frontend planned as a future development phase.