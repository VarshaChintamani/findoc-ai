from fastapi.middleware.cors import CORSMiddleware
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field

from app.ingestion.rag_engine import generate_answer
from app.calculators.router import router as calculators_router
from app.calculators.classifier import classify_question

from app.calculators.emi import calculate_emi
from app.calculators.interest import (
    calculate_simple_interest,
    calculate_compound_interest
)
from app.calculators.sip import calculate_sip

app = FastAPI(
    title="FinDoc AI",
    description="An AI-powered financial knowledge assistant for Indian users",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(calculators_router)  


class QuestionRequest(BaseModel):

    question: str = Field(min_length=1)

    principal: float | None = Field(default=None, gt=0)
    annual_interest_rate: float | None = Field(default=None, ge=0)
    tenure_months: int | None = Field(default=None, gt=0)

    annual_rate: float | None = Field(default=None, ge=0)
    time_years: float | None = Field(default=None, gt=0)
    compounds_per_year: int = Field(default=1, gt=0)

    monthly_investment: float | None = Field(default=None, gt=0)
    annual_return_rate: float | None = Field(default=None, ge=0)
    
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

    # Step 1: Identify the user's intent
    intent = classify_question(request.question)

    # Step 2: Route to the EMI calculator
    if intent == "emi":

        if (
            request.principal is None
            or request.annual_interest_rate is None
            or request.tenure_months is None
        ):
            raise HTTPException(
                status_code=400,
                detail="EMI calculation requires principal, annual_interest_rate and tenure_months."
            )

        result = calculate_emi(
            principal=request.principal,
            annual_interest_rate=request.annual_interest_rate,
            tenure_months=request.tenure_months
        )

        return {
            "question": request.question,
            "intent": intent,
            "calculator": "EMI",
            "result": result
        }

    # Step 3: Route to the Simple Interest calculator
    elif intent == "simple_interest":

        if (
            request.principal is None
            or request.annual_rate is None
            or request.time_years is None
        ):
            raise HTTPException(
                status_code=400,
                detail="Simple interest requires principal, annual_rate and time_years."
            )

        result = calculate_simple_interest(
            principal=request.principal,
            annual_rate=request.annual_rate,
            time_years=request.time_years
        )

        return {
            "question": request.question,
            "intent": intent,
            "calculator": "Simple Interest",
            "result": result
        }

    # Step 4: Route to the Compound Interest calculator
    elif intent == "compound_interest":

        if (
            request.principal is None
            or request.annual_rate is None
            or request.time_years is None
        ):
            raise HTTPException(
                status_code=400,
                detail="Compound interest requires principal, annual_rate and time_years."
            )

        result = calculate_compound_interest(
            principal=request.principal,
            annual_rate=request.annual_rate,
            time_years=request.time_years,
            compounds_per_year=request.compounds_per_year
        )

        return {
            "question": request.question,
            "intent": intent,
            "calculator": "Compound Interest",
            "result": result
        }

    # Step 5: Route to the SIP calculator
    elif intent == "sip":

        if (
            request.monthly_investment is None
            or request.annual_return_rate is None
            or request.tenure_months is None
        ):
            raise HTTPException(
                status_code=400,
                detail="SIP calculation requires monthly_investment, annual_return_rate and tenure_months."
            )

        result = calculate_sip(
            monthly_investment=request.monthly_investment,
            annual_return_rate=request.annual_return_rate,
            tenure_months=request.tenure_months
        )

        return {
            "question": request.question,
            "intent": intent,
            "calculator": "SIP",
            "result": result
        }

    # Step 6: Default to RAG for financial knowledge questions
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

    return {
        **result,
        "intent": "rag"
    }
