from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field

from app.calculators.emi import calculate_emi
from app.calculators.interest import calculate_simple_interest, calculate_compound_interest
from app.calculators.sip import calculate_sip 
router = APIRouter(
    prefix="/calculators",
    tags=["Financial Calculators"]
)

class EMICalculationRequest(BaseModel):
    principal: float = Field(gt=0)
    annual_interest_rate: float = Field(ge=0)
    tenure_months: int = Field(gt=0)

class SimpleInterestRequest(BaseModel):
    principal: float = Field(gt=0)
    annual_rate: float = Field(ge=0)
    time_years: float = Field(gt=0) 

@router.post("/emi")
def calculate_emi_api(request: EMICalculationRequest):

    try:

        result = calculate_emi(
            principal=request.principal,
            annual_interest_rate=request.annual_interest_rate,
            tenure_months=request.tenure_months
        )

        return {
            "calculator": "EMI",
            "result": result
        }

    except ValueError as error:

        raise HTTPException(
            status_code=400,
            detail=str(error)
        )

@router.post("/simple-interest")
def calculate_simple_interest_api(request: SimpleInterestRequest):

    try:

        result = calculate_simple_interest(
            principal=request.principal,
            annual_rate=request.annual_rate,
            time_years=request.time_years
        )

        return {
            "calculator": "Simple Interest",
            "result": result
        }

    except ValueError as error:

        raise HTTPException(
            status_code=400,
            detail=str(error)
        )

class CompoundInterestRequest(BaseModel):

    principal: float = Field(gt=0)
    annual_rate: float = Field(ge=0)
    time_years: float = Field(gt=0)
    compounds_per_year: int = Field(gt=0, default=1)


@router.post("/compound-interest")
def calculate_compound_interest_api(
    request: CompoundInterestRequest
):

    try:

        result = calculate_compound_interest(
            principal=request.principal,
            annual_rate=request.annual_rate,
            time_years=request.time_years,
            compounds_per_year=request.compounds_per_year
        )

        return {
            "calculator": "Compound Interest",
            "result": result
        }

    except ValueError as error:

        raise HTTPException(
            status_code=400,
            detail=str(error)
        )

class SIPRequest(BaseModel):

    monthly_investment: float = Field(gt=0)
    annual_return_rate: float = Field(ge=0)
    tenure_months: int = Field(gt=0)


@router.post("/sip")
def calculate_sip_api(request: SIPRequest):

    try:

        result = calculate_sip(
            monthly_investment=request.monthly_investment,
            annual_return_rate=request.annual_return_rate,
            tenure_months=request.tenure_months
        )

        return {
            "calculator": "SIP",
            "result": result
        }

    except ValueError as error:

        raise HTTPException(
            status_code=400,
            detail=str(error)
        )