import math

def calculate_sip(
    monthly_investment,
    annual_return_rate,
    tenure_months
):

    if not all(math.isfinite(value) for value in (
        monthly_investment, annual_return_rate
    )):
        raise ValueError("Inputs must be finite numbers.")

    if isinstance(tenure_months, bool) or not isinstance(tenure_months, int):
        raise ValueError("Tenure must be a whole number of months.")

    if monthly_investment <= 0:
        raise ValueError("Monthly investment must be greater than zero.")

    if annual_return_rate < 0:
        raise ValueError("Expected return rate cannot be negative.")

    if tenure_months <= 0:
        raise ValueError("Tenure must be greater than zero.")

    # Convert annual return rate into monthly rate
    monthly_rate = annual_return_rate / (12 * 100)

    # Calculate total amount invested
    total_investment = monthly_investment * tenure_months

    # Handle zero-return scenario
    if monthly_rate == 0:
        future_value = total_investment

    else:
        future_value = (
            monthly_investment
            * ((1 + monthly_rate) ** tenure_months - 1)
            / monthly_rate
        )

    estimated_returns = future_value - total_investment

    return {
        "monthly_investment": round(monthly_investment, 2),
        "tenure_months": tenure_months,
        "total_investment": round(total_investment, 2),
        "estimated_returns": round(estimated_returns, 2),
        "estimated_future_value": round(future_value, 2)
    }
    
if __name__ == "__main__":

    result = calculate_sip(
        monthly_investment=5000,
        annual_return_rate=12,
        tenure_months=120
    )

    print("\nSIP CALCULATION RESULTS")

    for key, value in result.items():
        print(f"{key}: ₹{value:,.2f}")