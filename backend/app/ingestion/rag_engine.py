
import asyncio
import httpx

from app.ingestion.search_engine import search_documents


async def generate_answer(question):

    # Step 1: Retrieve relevant financial information
    print("Searching financial knowledge base...")

    results = search_documents(question, top_k=3)

    if not results:
        return {
            "question": question,
            "answer": "I couldn't find sufficient information in the available documents to answer this question.",
            "sources": []
        }

    # Step 2: Prepare retrieved context
    context_parts = []

    for index, item in enumerate(results, start=1):
        context_parts.append(
            f"""
            Source {index}
            Document: {item['source']}
            Page: {item['page']}
            Relevance distance: {item['distance']:.4f}
            Content:
            {item['text']}
            """
        )

    context = "\n".join(context_parts)

    print("\n========== RETRIEVED CONTEXT ==========\n")
    print(context)

    # Step 3: Create instructions for the LLM
    system_message = """
    You are FinDoc AI, an Indian financial education assistant.

    Your job is to answer questions using ONLY the supplied document context.

    STRICT RULES:

    1. Every financial fact in your answer must be directly supported
       by the supplied context.

    2. Never use your pretrained knowledge to fill missing information.

    3. Never invent, calculate, estimate or assume:
       - Tax limits
       - Interest rates
       - Investment returns
       - Deduction amounts
       - Exemption limits
       - Government regulations

    4. A related topic is NOT necessarily an answer to the question.

    5. If the question asks for a specific number and that number
       is not explicitly present in the context, do not provide a number.

    6. If the context does not directly answer the question,
       respond only:
       "I couldn't find sufficient information in the available
       documents to answer this question."

    7. Do not provide alternative financial figures or deductions
       when the requested information is missing.

    8. Use simple English.

    9. Do not provide personalized investment advice.

    10. Never present outdated document information as current.
    """

    prompt = f"""
    Financial document context:

    {context}

    User question:
    {question}

    Answer the question using the context above.
    """

    # Step 4: Send context and question to Ollama
    print("Generating answer using Ollama...")

    try:
        async with httpx.AsyncClient(timeout=120) as client:

            response = await client.post(
                "http://localhost:11434/api/generate",
                json={
                    "model": "llama3.2:1b",
                    "system": system_message,
                    "prompt": prompt,
                    "stream": False,
                    "options": {
                        "temperature": 0.2,
                        "num_predict": 300,
                        "repeat_penalty": 1.15
                    }
                }
            )

            response.raise_for_status()
            result = response.json()

        # Step 5: Prepare source references
        answer_text = result["response"].strip()

        insufficient_information = (
            "couldn't find sufficient information"
            in answer_text.lower()
        )

        if insufficient_information:
            answer_text = (
                "I couldn't find sufficient information in the available "
                "documents to answer this question."
            )

        sources = []

        if not insufficient_information:

            seen_sources = set()

            for item in results:

                source_key = (item["source"], item["page"])

                if source_key not in seen_sources:

                    seen_sources.add(source_key)

                    sources.append({
                        "document": item["source"],
                        "page": item["page"]
                    })

        return {
            "question": question,
            "answer": answer_text,
            "sources": sources,
            "model": "llama3.2:1b"
        }

    except httpx.RequestError as error:

        return {
            "question": question,
            "error": f"Unable to connect to Ollama: {str(error)}",
            "sources": []
        }

    except httpx.HTTPStatusError:

        return {
            "question": question,
            "error": "Ollama returned an error.",
            "sources": []
        }


# Step 6: Run a test question
if __name__ == "__main__":

    question = "What is a Systematic Investment Plan (SIP)?"

    answer = asyncio.run(generate_answer(question))

    print("\n========== FINDOC AI ANSWER ==========\n")

    print("Question:", answer["question"])

    print("\nAnswer:")
    print(answer.get("answer", answer.get("error")))

    print("\nSources:")

    for source in answer.get("sources", []):
        print(
            f"- {source['document']}, "
            f"Page {source['page']}"
        )
