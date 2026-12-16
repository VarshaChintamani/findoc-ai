import math 

def calculate_simple_interest(principal, annual_rate, time_years):
    
    if not all(math.isfinite(value) for value in (
        principal, annual_rate, time_years
    )):
        raise ValueError("Inputs must be finite numbers.")

    if principal <= 0:
        raise ValueError("Principal must be greater than zero.")

    if annual_rate < 0:
        raise ValueError("Interest rate cannot be negative.")

    if time_years <= 0:
        raise ValueError("Time must be greater than zero.")

    interest = (principal * annual_rate * time_years) / 100

    total_amount = principal + interest

    return {
        "principal": round(principal, 2),
        "interest": round(interest, 2),
        "total_amount": round(total_amount, 2)
    }


def calculate_compound_interest(
    principal,
    annual_rate,
    time_years,
    compounds_per_year=1
):

    if not all(math.isfinite(value) for value in (
        principal, annual_rate, time_years
    )):
        raise ValueError("Inputs must be finite numbers.")

    if compounds_per_year not in (1, 2, 4, 12):
        raise ValueError("Compounding frequency must be 1, 2, 4, or 12.")

    if principal <= 0:
        raise ValueError("Principal must be greater than zero.")

    if annual_rate < 0:
        raise ValueError("Interest rate cannot be negative.")

    if time_years <= 0:
        raise ValueError("Time must be greater than zero.")

    if compounds_per_year <= 0:
        raise ValueError("Compounding frequency must be greater than zero.")

    rate_per_period = annual_rate / (100 * compounds_per_year)

    total_periods = compounds_per_year * time_years

    total_amount = principal * (
        1 + rate_per_period
    ) ** total_periods

    interest = total_amount - principal

    return {
        "principal": round(principal, 2),
        "interest": round(interest, 2),
        "total_amount": round(total_amount, 2)
    }

if __name__ == "__main__":

    print("\nSIMPLE INTEREST")

    simple_result = calculate_simple_interest(
        principal=100000,
        annual_rate=8,
        time_years=3
    )

    for key, value in simple_result.items():
        print(f"{key}: ₹{value:,.2f}")

    print("\nCOMPOUND INTEREST")

    compound_result = calculate_compound_interest(
        principal=100000,
        annual_rate=8,
        time_years=3,
        compounds_per_year=1
    )

    for key, value in compound_result.items():
        print(f"{key}: ₹{value:,.2f}")