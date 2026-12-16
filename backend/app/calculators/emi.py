import math

def calculate_emi(principal, annual_interest_rate, tenure_months):

    if not all(math.isfinite(value) for value in (
        principal, annual_interest_rate
    )):
        raise ValueError("Inputs must be finite numbers.")

    if isinstance(tenure_months, bool) or not isinstance(tenure_months, int):
        raise ValueError("Tenure must be a whole number of months.")

    if principal <= 0:
        raise ValueError("Loan amount must be greater than zero.")

    if annual_interest_rate < 0:
        raise ValueError("Interest rate cannot be negative.")
    
    if tenure_months <= 0:
        raise ValueError("Tenure must be greater than zero.")

    

    monthly_rate = annual_interest_rate / (12 * 100)

    if monthly_rate == 0:
        emi = principal / tenure_months
    else:
        rate_factor = (1 + monthly_rate) ** tenure_months

        emi = (
            principal * monthly_rate * rate_factor
            / (rate_factor - 1)
        )

    # Calculate totals for both zero and non-zero interest
    total_payment = emi * tenure_months
    total_interest = total_payment - principal

    return {
        "monthly_emi": round(emi, 2),
        "principal": round(principal, 2),
        "total_interest": round(total_interest, 2),
        "total_payment": round(total_payment, 2)
    }



if __name__ == "__main__":

    result = calculate_emi(
        principal=500000,
        annual_interest_rate=10,
        tenure_months=60
    )

    print("EMI Calculation Results")

    for key, value in result.items():
        print(f"{key}: ₹{value:,.2f}")    