
import { useState } from "react";
import {
    Box,
    Button,
    Card,
    CardContent,
    Grid,
    MenuItem,
    TextField,
    Typography,
} from "@mui/material";

interface EMIResult {
    monthly_emi: number;
    principal: number;
    total_interest: number;
    total_payment: number;
}

interface InterestResult {
    principal: number;
    interest: number;
    total_amount: number;
}

interface SIPResult {
    monthly_investment: number;
    tenure_months: number;
    total_investment: number;
    estimated_returns: number;
    estimated_future_value: number;
}

interface ResultMetricProps {
    label: string;
    value: string;
    highlight?: boolean;
}

function ResultMetric({
    label,
    value,
    highlight = false,
}: ResultMetricProps) {
    return (
        <Card
            variant="outlined"
            sx={{
                height: "100%",
                borderRadius: 2,
                bgcolor: highlight ? "primary.main" : "background.paper",
                color: highlight ? "#FFFFFF" : "text.primary",
            }}
        >
            <CardContent>
                <Typography
                    variant="body2"
                    sx={{
                        color: highlight ? "#FFFFFFCC" : "text.secondary",
                    }}
                >
                    {label}
                </Typography>

                <Typography variant="h6" sx={{ fontWeight: 700, mt: 1 }}>
                    {value}
                </Typography>
            </CardContent>
        </Card>
    );
}

function CalculatorsPage() {
    // EMI states
    const [principal, setPrincipal] = useState("500000");
    const [interestRate, setInterestRate] = useState("10");
    const [tenure, setTenure] = useState("60");

    const [result, setResult] = useState<EMIResult | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    // Simple Interest states
    const [siPrincipal, setSiPrincipal] = useState("100000");
    const [siRate, setSiRate] = useState("8");
    const [siTime, setSiTime] = useState("3");

    const [siResult, setSiResult] = useState<InterestResult | null>(null);
    const [siLoading, setSiLoading] = useState(false);
    const [siError, setSiError] = useState("");

    // Compound Interest states
    const [ciPrincipal, setCiPrincipal] = useState("100000");
    const [ciRate, setCiRate] = useState("8");
    const [ciTime, setCiTime] = useState("3");
    const [ciFrequency, setCiFrequency] = useState("1");

    const [ciResult, setCiResult] = useState<InterestResult | null>(null);
    const [ciLoading, setCiLoading] = useState(false);
    const [ciError, setCiError] = useState("");

    // SIP states
    const [sipInvestment, setSipInvestment] = useState("5000");
    const [sipRate, setSipRate] = useState("12");
    const [sipTenure, setSipTenure] = useState("120");

    const [sipResult, setSipResult] = useState<SIPResult | null>(null);
    const [sipLoading, setSipLoading] = useState(false);
    const [sipError, setSipError] = useState("");

    // Navigation
    const [activeCalculator, setActiveCalculator] = useState<string | null>(
        null
    );

    // Currency formatting
    const formatCurrency = (value: number) =>
        new Intl.NumberFormat("en-IN", {
            style: "currency",
            currency: "INR",
            maximumFractionDigits: 2,
        }).format(value);

    // Input validation
    const isPositiveNumber = (value: string) =>
        value.trim() !== "" &&
        Number.isFinite(Number(value)) &&
        Number(value) > 0;

    const isNonNegativeNumber = (value: string) =>
        value.trim() !== "" &&
        Number.isFinite(Number(value)) &&
        Number(value) >= 0;

    const isPositiveInteger = (value: string) =>
        value.trim() !== "" &&
        Number.isInteger(Number(value)) &&
        Number(value) > 0;

    // EMI calculation
    const calculateEMI = async () => {
        if (
            !isPositiveNumber(principal) ||
            !isNonNegativeNumber(interestRate) ||
            !isPositiveInteger(tenure)
        ) {
            setError("Enter a valid loan amount, interest rate, and tenure.");
            return;
        }

        setLoading(true);
        setError("");
        setResult(null);

        try {
            const response = await fetch(
                "http://127.0.0.1:8000/calculators/emi",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({
                        principal: Number(principal),
                        annual_interest_rate: Number(interestRate),
                        tenure_months: Number(tenure),
                    }),
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    typeof data.detail === "string"
                        ? data.detail
                        : "Unable to calculate EMI."
                );
            }

            setResult(data.result);
        } catch (err) {
            setError(
                err instanceof Error ? err.message : "Something went wrong."
            );
        } finally {
            setLoading(false);
        }
    };

    const principalPercentage = result
        ? (result.principal / result.total_payment) * 100
        : 0;

    // Simple Interest calculation
    const calculateSimpleInterest = async () => {
        if (
            !isPositiveNumber(siPrincipal) ||
            !isNonNegativeNumber(siRate) ||
            !isPositiveNumber(siTime)
        ) {
            setSiError(
                "Enter a valid principal amount, interest rate, and time."
            );
            return;
        }

        setSiLoading(true);
        setSiError("");
        setSiResult(null);

        try {
            const response = await fetch(
                "http://127.0.0.1:8000/calculators/simple-interest",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({
                        principal: Number(siPrincipal),
                        annual_rate: Number(siRate),
                        time_years: Number(siTime),
                    }),
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    typeof data.detail === "string"
                        ? data.detail
                        : "Unable to calculate simple interest."
                );
            }

            setSiResult(data.result);
        } catch (err) {
            setSiError(
                err instanceof Error ? err.message : "Something went wrong."
            );
        } finally {
            setSiLoading(false);
        }
    };

    // Compound Interest calculation
    const calculateCompoundInterest = async () => {
        if (
            !isPositiveNumber(ciPrincipal) ||
            !isNonNegativeNumber(ciRate) ||
            !isPositiveNumber(ciTime) ||
            !isPositiveInteger(ciFrequency)
        ) {
            setCiError("Enter valid values for all compound interest fields.");
            return;
        }

        setCiLoading(true);
        setCiError("");
        setCiResult(null);

        try {
            const response = await fetch(
                "http://127.0.0.1:8000/calculators/compound-interest",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({
                        principal: Number(ciPrincipal),
                        annual_rate: Number(ciRate),
                        time_years: Number(ciTime),
                        compounds_per_year: Number(ciFrequency),
                    }),
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    typeof data.detail === "string"
                        ? data.detail
                        : "Unable to calculate compound interest."
                );
            }

            setCiResult(data.result);
        } catch (err) {
            setCiError(
                err instanceof Error ? err.message : "Something went wrong."
            );
        } finally {
            setCiLoading(false);
        }
    };

    // SIP calculation
    const calculateSIP = async () => {
        if (
            !isPositiveNumber(sipInvestment) ||
            !isNonNegativeNumber(sipRate) ||
            !isPositiveInteger(sipTenure)
        ) {
            setSipError("Enter valid values for all SIP fields.");
            return;
        }

        setSipLoading(true);
        setSipError("");
        setSipResult(null);

        try {
            const response = await fetch(
                "http://127.0.0.1:8000/calculators/sip",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({
                        monthly_investment: Number(sipInvestment),
                        annual_return_rate: Number(sipRate),
                        tenure_months: Number(sipTenure),
                    }),
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    typeof data.detail === "string"
                        ? data.detail
                        : "Unable to calculate SIP."
                );
            }

            setSipResult(data.result);
        } catch (err) {
            setSipError(
                err instanceof Error ? err.message : "Something went wrong."
            );
        } finally {
            setSipLoading(false);
        }
    };

    return (
        <Box>
            <Typography variant="h4" sx={{ fontWeight: 700, mb: 1 }}>
                Financial Calculators
            </Typography>

            <Typography color="text.secondary" sx={{ mb: 4 }}>
                Choose a calculator to plan and understand your finances.
            </Typography>

            {/* Calculator selection */}
            {activeCalculator === null ? (
                <Grid container spacing={3}>
                    {[
                        {
                            title: "EMI Calculator",
                            description:
                                "Calculate monthly loan payments and interest.",
                            key: "emi",
                        },
                        {
                            title: "Simple Interest",
                            description:
                                "Calculate interest using a fixed principal.",
                            key: "simple",
                        },
                        {
                            title: "Compound Interest",
                            description:
                                "Understand how interest grows over time.",
                            key: "compound",
                        },
                        {
                            title: "SIP Calculator",
                            description:
                                "Estimate the future value of monthly investments.",
                            key: "sip",
                        },
                    ].map((calculator) => (
                        <Grid
                            key={calculator.key}
                            size={{ xs: 12, sm: 6 }}
                        >
                            <Card
                                onClick={() =>
                                    setActiveCalculator(calculator.key)
                                }
                                sx={{
                                    borderRadius: 3,
                                    cursor: "pointer",
                                    height: "100%",
                                    transition: "0.2s",
                                    "&:hover": {
                                        transform: "translateY(-4px)",
                                        boxShadow: 4,
                                    },
                                }}
                            >
                                <CardContent sx={{ p: 3 }}>
                                    <Typography
                                        variant="h6"
                                        sx={{ fontWeight: 700, mb: 1 }}
                                    >
                                        {calculator.title}
                                    </Typography>

                                    <Typography
                                        color="text.secondary"
                                        variant="body2"
                                    >
                                        {calculator.description}
                                    </Typography>

                                    <Typography
                                        sx={{
                                            mt: 3,
                                            color: "primary.main",
                                            fontWeight: 700,
                                        }}
                                    >
                                        Open Calculator →
                                    </Typography>
                                </CardContent>
                            </Card>
                        </Grid>
                    ))}
                </Grid>
            ) : (
                <Button
                    variant="outlined"
                    onClick={() => setActiveCalculator(null)}
                    sx={{ mb: 3, borderRadius: 2 }}
                >
                    ← Back to Calculators
                </Button>
            )}

            {/* EMI Calculator */}
            {activeCalculator === "emi" && (
                <Card sx={{ maxWidth: 750, borderRadius: 3 }}>
                    <CardContent sx={{ p: 3 }}>
                        <Typography variant="h6" sx={{ fontWeight: 700, mb: 3 }}>
                            EMI Calculator
                        </Typography>

                        <Box
                            sx={{
                                display: "flex",
                                flexDirection: "column",
                                gap: 2.5,
                            }}
                        >
                            <TextField
                                label="Loan Amount (₹)"
                                type="number"
                                value={principal}
                                onChange={(e) => setPrincipal(e.target.value)}
                                fullWidth
                            />

                            <TextField
                                label="Annual Interest Rate (%)"
                                type="number"
                                value={interestRate}
                                onChange={(e) =>
                                    setInterestRate(e.target.value)
                                }
                                fullWidth
                            />

                            <TextField
                                label="Loan Tenure (Months)"
                                type="number"
                                value={tenure}
                                onChange={(e) => setTenure(e.target.value)}
                                fullWidth
                            />

                            <Button
                                variant="contained"
                                onClick={calculateEMI}
                                disabled={loading}
                                sx={{ py: 1.3, borderRadius: 2 }}
                            >
                                {loading ? "Calculating..." : "Calculate EMI"}
                            </Button>
                        </Box>

                        {error && (
                            <Typography color="error" sx={{ mt: 2 }}>
                                {error}
                            </Typography>
                        )}

                        {result && (
                            <Box sx={{ mt: 4 }}>
                                <Typography
                                    variant="h6"
                                    sx={{ fontWeight: 700, mb: 2 }}
                                >
                                    Repayment Summary
                                </Typography>

                                <Grid container spacing={2}>
                                    <Grid size={{ xs: 12, sm: 6 }}>
                                        <ResultMetric
                                            label="Monthly EMI"
                                            value={formatCurrency(
                                                result.monthly_emi
                                            )}
                                            highlight
                                        />
                                    </Grid>

                                    <Grid size={{ xs: 12, sm: 6 }}>
                                        <ResultMetric
                                            label="Total Payment"
                                            value={formatCurrency(
                                                result.total_payment
                                            )}
                                        />
                                    </Grid>

                                    <Grid size={{ xs: 12, sm: 6 }}>
                                        <ResultMetric
                                            label="Loan Principal"
                                            value={formatCurrency(
                                                result.principal
                                            )}
                                        />
                                    </Grid>

                                    <Grid size={{ xs: 12, sm: 6 }}>
                                        <ResultMetric
                                            label="Total Interest"
                                            value={formatCurrency(
                                                result.total_interest
                                            )}
                                        />
                                    </Grid>
                                </Grid>

                                {/* Repayment breakdown */}
                                <Box sx={{ mt: 4 }}>
                                    <Typography
                                        variant="h6"
                                        sx={{ fontWeight: 700, mb: 2 }}
                                    >
                                        Repayment Breakdown
                                    </Typography>

                                    <Box
                                        sx={{
                                            display: "flex",
                                            alignItems: "center",
                                            gap: 4,
                                            flexWrap: "wrap",
                                        }}
                                    >
                                        <Box
                                            sx={{
                                                width: 190,
                                                height: 190,
                                                borderRadius: "50%",
                                                background: `conic-gradient(
                                                    #159B83 0% ${principalPercentage}%,
                                                    #F59E0B ${principalPercentage}% 100%
                                                )`,
                                                display: "flex",
                                                alignItems: "center",
                                                justifyContent: "center",
                                            }}
                                        >
                                            <Box
                                                sx={{
                                                    width: 125,
                                                    height: 125,
                                                    borderRadius: "50%",
                                                    bgcolor: "#FFFFFF",
                                                    display: "flex",
                                                    alignItems: "center",
                                                    justifyContent: "center",
                                                    flexDirection: "column",
                                                }}
                                            >
                                                <Typography
                                                    variant="caption"
                                                    color="text.secondary"
                                                >
                                                    Total Payment
                                                </Typography>

                                                <Typography
                                                    sx={{
                                                        fontWeight: 700,
                                                        fontSize: 14,
                                                        color: "#101B35",
                                                    }}
                                                >
                                                    {formatCurrency(
                                                        result.total_payment
                                                    )}
                                                </Typography>
                                            </Box>
                                        </Box>

                                        <Box
                                            sx={{
                                                display: "flex",
                                                flexDirection: "column",
                                                gap: 2,
                                            }}
                                        >
                                            <Box>
                                                <Typography
                                                    sx={{
                                                        color: "#159B83",
                                                        fontWeight: 700,
                                                    }}
                                                >
                                                    ● Principal
                                                </Typography>

                                                <Typography variant="body2">
                                                    {formatCurrency(
                                                        result.principal
                                                    )}
                                                </Typography>

                                                <Typography
                                                    variant="caption"
                                                    color="text.secondary"
                                                >
                                                    {principalPercentage.toFixed(
                                                        1
                                                    )}
                                                    % of repayment
                                                </Typography>
                                            </Box>

                                            <Box>
                                                <Typography
                                                    sx={{
                                                        color: "#F59E0B",
                                                        fontWeight: 700,
                                                    }}
                                                >
                                                    ● Interest
                                                </Typography>

                                                <Typography variant="body2">
                                                    {formatCurrency(
                                                        result.total_interest
                                                    )}
                                                </Typography>

                                                <Typography
                                                    variant="caption"
                                                    color="text.secondary"
                                                >
                                                    {(
                                                        100 -
                                                        principalPercentage
                                                    ).toFixed(1)}
                                                    % of repayment
                                                </Typography>
                                            </Box>
                                        </Box>
                                    </Box>
                                </Box>
                            </Box>
                        )}
                    </CardContent>
                </Card>
            )}

            {/* Simple Interest Calculator */}
            {activeCalculator === "simple" && (
                <Card sx={{ maxWidth: 750, borderRadius: 3 }}>
                    <CardContent sx={{ p: 3 }}>
                        <Typography variant="h6" sx={{ fontWeight: 700, mb: 3 }}>
                            Simple Interest Calculator
                        </Typography>

                        <Box
                            sx={{
                                display: "flex",
                                flexDirection: "column",
                                gap: 2.5,
                            }}
                        >
                            <TextField
                                label="Principal Amount (₹)"
                                type="number"
                                value={siPrincipal}
                                onChange={(e) =>
                                    setSiPrincipal(e.target.value)
                                }
                                fullWidth
                            />

                            <TextField
                                label="Annual Interest Rate (%)"
                                type="number"
                                value={siRate}
                                onChange={(e) => setSiRate(e.target.value)}
                                fullWidth
                            />

                            <TextField
                                label="Time (Years)"
                                type="number"
                                value={siTime}
                                onChange={(e) => setSiTime(e.target.value)}
                                fullWidth
                            />

                            <Button
                                variant="contained"
                                onClick={calculateSimpleInterest}
                                disabled={siLoading}
                                sx={{ py: 1.3, borderRadius: 2 }}
                            >
                                {siLoading
                                    ? "Calculating..."
                                    : "Calculate Interest"}
                            </Button>
                        </Box>

                        {siError && (
                            <Typography color="error" sx={{ mt: 2 }}>
                                {siError}
                            </Typography>
                        )}

                        {siResult && (
                            <Box sx={{ mt: 4 }}>
                                <Typography
                                    variant="h6"
                                    sx={{ fontWeight: 700, mb: 2 }}
                                >
                                    Calculation Summary
                                </Typography>

                                <Grid container spacing={2}>
                                    <Grid size={{ xs: 12, sm: 6 }}>
                                        <ResultMetric
                                            label="Principal"
                                            value={formatCurrency(
                                                siResult.principal
                                            )}
                                        />
                                    </Grid>

                                    <Grid size={{ xs: 12, sm: 6 }}>
                                        <ResultMetric
                                            label="Simple Interest"
                                            value={formatCurrency(
                                                siResult.interest
                                            )}
                                        />
                                    </Grid>

                                    <Grid size={{ xs: 12, sm: 6 }}>
                                        <ResultMetric
                                            label="Total Amount"
                                            value={formatCurrency(
                                                siResult.total_amount
                                            )}
                                            highlight
                                        />
                                    </Grid>
                                </Grid>
                            </Box>
                        )}
                    </CardContent>
                </Card>
            )}

            {/* Compound Interest Calculator */}
            {activeCalculator === "compound" && (
                <Card sx={{ maxWidth: 750, borderRadius: 3 }}>
                    <CardContent sx={{ p: 3 }}>
                        <Typography variant="h6" sx={{ fontWeight: 700, mb: 3 }}>
                            Compound Interest Calculator
                        </Typography>

                        <Box
                            sx={{
                                display: "flex",
                                flexDirection: "column",
                                gap: 2.5,
                            }}
                        >
                            <TextField
                                label="Principal Amount (₹)"
                                type="number"
                                value={ciPrincipal}
                                onChange={(e) =>
                                    setCiPrincipal(e.target.value)
                                }
                                fullWidth
                            />

                            <TextField
                                label="Annual Interest Rate (%)"
                                type="number"
                                value={ciRate}
                                onChange={(e) => setCiRate(e.target.value)}
                                fullWidth
                            />

                            <TextField
                                label="Time (Years)"
                                type="number"
                                value={ciTime}
                                onChange={(e) => setCiTime(e.target.value)}
                                fullWidth
                            />

                            <TextField
                                select
                                label="Compounding Frequency"
                                value={ciFrequency}
                                onChange={(e) =>
                                    setCiFrequency(e.target.value)
                                }
                                fullWidth
                            >
                                <MenuItem value="1">Yearly</MenuItem>
                                <MenuItem value="2">Half-yearly</MenuItem>
                                <MenuItem value="4">Quarterly</MenuItem>
                                <MenuItem value="12">Monthly</MenuItem>
                            </TextField>

                            <Button
                                variant="contained"
                                onClick={calculateCompoundInterest}
                                disabled={ciLoading}
                                sx={{ py: 1.3, borderRadius: 2 }}
                            >
                                {ciLoading
                                    ? "Calculating..."
                                    : "Calculate Compound Interest"}
                            </Button>
                        </Box>

                        {ciError && (
                            <Typography color="error" sx={{ mt: 2 }}>
                                {ciError}
                            </Typography>
                        )}

                        {ciResult && (
                            <Box sx={{ mt: 4 }}>
                                <Typography
                                    variant="h6"
                                    sx={{ fontWeight: 700, mb: 2 }}
                                >
                                    Calculation Summary
                                </Typography>

                                <Grid container spacing={2}>
                                    <Grid size={{ xs: 12, sm: 6 }}>
                                        <ResultMetric
                                            label="Principal"
                                            value={formatCurrency(
                                                ciResult.principal
                                            )}
                                        />
                                    </Grid>

                                    <Grid size={{ xs: 12, sm: 6 }}>
                                        <ResultMetric
                                            label="Compound Interest"
                                            value={formatCurrency(
                                                ciResult.interest
                                            )}
                                        />
                                    </Grid>

                                    <Grid size={{ xs: 12, sm: 6 }}>
                                        <ResultMetric
                                            label="Total Amount"
                                            value={formatCurrency(
                                                ciResult.total_amount
                                            )}
                                            highlight
                                        />
                                    </Grid>
                                </Grid>
                            </Box>
                        )}
                    </CardContent>
                </Card>
            )}

            {/* SIP Calculator */}
            {activeCalculator === "sip" && (
                <Card sx={{ maxWidth: 750, borderRadius: 3 }}>
                    <CardContent sx={{ p: 3 }}>
                        <Typography variant="h6" sx={{ fontWeight: 700, mb: 3 }}>
                            SIP Calculator
                        </Typography>

                        <Box
                            sx={{
                                display: "flex",
                                flexDirection: "column",
                                gap: 2.5,
                            }}
                        >
                            <TextField
                                label="Monthly Investment (₹)"
                                type="number"
                                value={sipInvestment}
                                onChange={(e) =>
                                    setSipInvestment(e.target.value)
                                }
                                fullWidth
                            />

                            <TextField
                                label="Expected Annual Return (%)"
                                type="number"
                                value={sipRate}
                                onChange={(e) => setSipRate(e.target.value)}
                                fullWidth
                            />

                            <TextField
                                label="Investment Tenure (Months)"
                                type="number"
                                value={sipTenure}
                                onChange={(e) => setSipTenure(e.target.value)}
                                fullWidth
                            />

                            <Button
                                variant="contained"
                                onClick={calculateSIP}
                                disabled={sipLoading}
                                sx={{ py: 1.3, borderRadius: 2 }}
                            >
                                {sipLoading ? "Calculating..." : "Calculate SIP"}
                            </Button>
                        </Box>

                        {sipError && (
                            <Typography color="error" sx={{ mt: 2 }}>
                                {sipError}
                            </Typography>
                        )}

                        {sipResult && (
                            <Box sx={{ mt: 4 }}>
                                <Typography
                                    variant="h6"
                                    sx={{ fontWeight: 700, mb: 2 }}
                                >
                                    Investment Summary
                                </Typography>

                                <Grid container spacing={2}>
                                    <Grid size={{ xs: 12, sm: 6 }}>
                                        <ResultMetric
                                            label="Monthly Investment"
                                            value={formatCurrency(
                                                sipResult.monthly_investment
                                            )}
                                        />
                                    </Grid>

                                    <Grid size={{ xs: 12, sm: 6 }}>
                                        <ResultMetric
                                            label="Total Investment"
                                            value={formatCurrency(
                                                sipResult.total_investment
                                            )}
                                        />
                                    </Grid>

                                    <Grid size={{ xs: 12, sm: 6 }}>
                                        <ResultMetric
                                            label="Estimated Returns"
                                            value={formatCurrency(
                                                sipResult.estimated_returns
                                            )}
                                        />
                                    </Grid>

                                    <Grid size={{ xs: 12, sm: 6 }}>
                                        <ResultMetric
                                            label="Estimated Future Value"
                                            value={formatCurrency(
                                                sipResult.estimated_future_value
                                            )}
                                            highlight
                                        />
                                    </Grid>
                                </Grid>

                                <Typography
                                    variant="caption"
                                    color="text.secondary"
                                    sx={{ display: "block", mt: 2 }}
                                >
                                    SIP returns are estimates based on the
                                    assumed annual return rate. Actual market
                                    returns may vary and are not guaranteed.
                                </Typography>
                            </Box>
                        )}
                    </CardContent>
                </Card>
            )}
        </Box>
    );
}

export default CalculatorsPage;
