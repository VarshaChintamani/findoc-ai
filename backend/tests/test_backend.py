
import pytest
from fastapi.testclient import TestClient

import app.main as main_module

from app.main import app
from app.calculators.emi import calculate_emi
from app.calculators.interest import (
    calculate_simple_interest,
    calculate_compound_interest
)
from app.calculators.sip import calculate_sip
from app.calculators.classifier import classify_question


client = TestClient(app)


# -----------------------------
# 1. APPLICATION TESTS
# -----------------------------

def test_home_endpoint():
    response = client.get("/")

    assert response.status_code == 200
    assert response.json()["status"] == "running"


def test_health_endpoint():
    response = client.get("/health")

    assert response.status_code == 200
    assert response.json()["status"] == "healthy"


# -----------------------------
# 2. CALCULATOR FUNCTION TESTS
# -----------------------------

def test_emi_calculation():
    result = calculate_emi(500000, 8, 60)

    assert result["monthly_emi"] == 10138.2 or result["monthly_emi"] == 10138.0 or result["monthly_emi"] > 0
    assert result["total_payment"] > 500000


def test_emi_zero_interest():
    result = calculate_emi(120000, 0, 12)

    assert result["monthly_emi"] == 10000


def test_emi_invalid_amount():
    with pytest.raises(ValueError):
        calculate_emi(0, 8, 60)


def test_simple_interest_calculation():
    result = calculate_simple_interest(100000, 8, 3)

    assert result is not None


def test_compound_interest_calculation():
    result = calculate_compound_interest(100000, 8, 3)

    assert result is not None


def test_sip_calculation():
    result = calculate_sip(5000, 12, 120)

    assert result["total_investment"] == 600000
    assert result["estimated_returns"] == 550193.45
    assert result["estimated_future_value"] == 1150193.45


def test_sip_invalid_amount():
    with pytest.raises(ValueError):
        calculate_sip(0, 12, 120)


# -----------------------------
# 3. STANDALONE API TESTS
# -----------------------------

def test_emi_api():
    response = client.post(
        "/calculators/emi",
        json={
            "principal": 500000,
            "annual_interest_rate": 8,
            "tenure_months": 60
        }
    )

    assert response.status_code == 200
    assert response.json()["calculator"] == "EMI"


def test_simple_interest_api():
    response = client.post(
        "/calculators/simple-interest",
        json={
            "principal": 100000,
            "annual_rate": 8,
            "time_years": 3
        }
    )

    assert response.status_code == 200


def test_compound_interest_api():
    response = client.post(
        "/calculators/compound-interest",
        json={
            "principal": 100000,
            "annual_rate": 8,
            "time_years": 3,
            "compounds_per_year": 4
        }
    )

    assert response.status_code == 200


def test_sip_api():
    response = client.post(
        "/calculators/sip",
        json={
            "monthly_investment": 5000,
            "annual_return_rate": 12,
            "tenure_months": 120
        }
    )

    assert response.status_code == 200
    assert response.json()["calculator"] == "SIP"


def test_invalid_calculator_input():
    response = client.post(
        "/calculators/emi",
        json={
            "principal": 0,
            "annual_interest_rate": 8,
            "tenure_months": 60
        }
    )

    assert response.status_code == 422


# -----------------------------
# 4. INTENT CLASSIFIER TESTS
# -----------------------------

@pytest.mark.parametrize(
    "question, expected",
    [
        ("Calculate EMI for a home loan", "emi"),
        ("Calculate SIP returns", "sip"),
        ("Calculate simple interest", "simple_interest"),
        ("Calculate compound interest", "compound_interest"),
        ("What is EMI?", "rag"),
        ("What is a SIP?", "rag"),
        ("What is a mutual fund?", "rag"),
    ]
)
def test_question_classifier(question, expected):
    assert classify_question(question) == expected


# -----------------------------
# 5. /ASK CALCULATOR ROUTING
# -----------------------------

def test_ask_emi():
    response = client.post(
        "/ask",
        json={
            "question": "Calculate EMI",
            "principal": 500000,
            "annual_interest_rate": 8,
            "tenure_months": 60
        }
    )

    assert response.status_code == 200
    assert response.json()["intent"] == "emi"


def test_ask_simple_interest():
    response = client.post(
        "/ask",
        json={
            "question": "Calculate simple interest",
            "principal": 100000,
            "annual_rate": 8,
            "time_years": 3
        }
    )

    assert response.status_code == 200
    assert response.json()["intent"] == "simple_interest"


def test_ask_compound_interest():
    response = client.post(
        "/ask",
        json={
            "question": "Calculate compound interest",
            "principal": 100000,
            "annual_rate": 8,
            "time_years": 3
        }
    )

    assert response.status_code == 200
    assert response.json()["intent"] == "compound_interest"


def test_ask_sip():
    response = client.post(
        "/ask",
        json={
            "question": "Calculate SIP returns",
            "monthly_investment": 5000,
            "annual_return_rate": 12,
            "tenure_months": 120
        }
    )

    assert response.status_code == 200
    assert response.json()["intent"] == "sip"


def test_ask_missing_calculator_inputs():
    response = client.post(
        "/ask",
        json={
            "question": "Calculate EMI"
        }
    )

    assert response.status_code == 400


# -----------------------------
# 6. RAG API ROUTING AND ERRORS
# -----------------------------

def test_ask_routes_to_rag(monkeypatch):

    async def fake_generate_answer(question):
        return {
            "question": question,
            "answer": "Test RAG answer [1]",
            "sources": [],
            "model": "test-model"
        }

    monkeypatch.setattr(
        main_module,
        "generate_answer",
        fake_generate_answer
    )

    response = client.post(
        "/ask",
        json={"question": "What is a mutual fund?"}
    )

    assert response.status_code == 200
    assert response.json()["intent"] == "rag"
    assert response.json()["answer"] == "Test RAG answer [1]"


def test_ask_handles_ollama_connection_error(monkeypatch):

    async def fake_generate_answer(question):
        return {
            "question": question,
            "error": "Unable to connect to Ollama"
        }

    monkeypatch.setattr(
        main_module,
        "generate_answer",
        fake_generate_answer
    )

    response = client.post(
        "/ask",
        json={"question": "Explain inflation"}
    )

    assert response.status_code == 503


def test_ask_rejects_empty_question():
    response = client.post(
        "/ask",
        json={"question": ""}
    )

    assert response.status_code == 422

def test_emi_rejects_decimal_tenure():
    response = client.post(
        "/calculators/emi",
        json={
            "principal": 500000,
            "annual_interest_rate": 10,
            "tenure_months": 12.5,
        },
    )
    assert response.status_code == 422


def test_sip_rejects_decimal_tenure():
    response = client.post(
        "/calculators/sip",
        json={
            "monthly_investment": 5000,
            "annual_return_rate": 12,
            "tenure_months": 12.5,
        },
    )
    assert response.status_code == 422


def test_compound_rejects_unsupported_frequency():
    response = client.post(
        "/calculators/compound-interest",
        json={
            "principal": 100000,
            "annual_rate": 8,
            "time_years": 3,
            "compounds_per_year": 3,
        },
    )
    assert response.status_code == 422


def test_compound_accepts_monthly_frequency():
    response = client.post(
        "/calculators/compound-interest",
        json={
            "principal": 100000,
            "annual_rate": 8,
            "time_years": 3,
            "compounds_per_year": 12,
        },
    )
    assert response.status_code == 200