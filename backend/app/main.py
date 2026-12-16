from fastapi import FastAPI, HTTPException
from pydantic import BaseModel

from app.ingestion.rag_engine import generate_answer


app = FastAPI(
    title="FinDoc AI",
    description="An AI-powered financial knowledge assistant for Indian users",
    version="1.0.0"
)


class QuestionRequest(BaseModel):
    question: str


@app.get("/")
def home():
    return {
        "message": "Welcome to FinDoc AI!",
        "status": "running"
    }


@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "application": "FinDoc AI"
    }


@app.post("/ask")
async def ask_question(request: QuestionRequest):

    result = await generate_answer(request.question)

    if "error" in result:

        error_message = result["error"]

        if "Unable to connect to Ollama" in error_message:
            raise HTTPException(
                status_code=503,
                detail=error_message
            )

        raise HTTPException(
            status_code=502,
            detail=error_message
        )

    return result