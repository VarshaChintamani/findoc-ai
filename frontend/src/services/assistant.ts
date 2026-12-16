
const API_BASE_URL = "http://127.0.0.1:8000";

export interface AssistantResponse {
  question: string;
  answer: string;
  sources: unknown[];
  model: string;
}

export async function askAssistant(
  question: string
): Promise<AssistantResponse> {
  const response = await fetch(`${API_BASE_URL}/ask`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ question }),
  });

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.detail || "Something went wrong");
  }

  return response.json();
}
