def classify_question(question):

    question = question.lower().strip()

    calculation_keywords = [
        "calculate",
        "calculation",
        "compute",
        "estimate",
        "how much",
        "what will be"
    ]

    is_calculation = any(keyword in question for keyword in calculation_keywords)
    

    # EMI calculation
    if is_calculation and any(word in question for word in ["emi", "loan repayment"]):
        return "emi"

    # SIP calculation
    if is_calculation and any(word in question for word in ["sip", "systematic investment plan"]):
        return "sip"

    # Simple interest
    if is_calculation and "simple interest" in question:
        return "simple_interest"

    # Compound interest
    if is_calculation and "compound interest" in question:
        return "compound_interest"

    # Default: Search financial documents
    return "rag"

if __name__ == "__main__":

    questions = [
        "Calculate EMI for a home loan",
        "What is EMI?",
        "Calculate SIP returns",
        "What is a SIP?",
        "Calculate simple interest",
        "Explain simple interest",
        "Calculate compound interest",
        "Explain compound interest",
        "What is a mutual fund?"
    ]

    for question in questions:

        intent = classify_question(question)

        print(f"Question: {question}")
        print(f"Intent: {intent}")
        print("-" * 40)