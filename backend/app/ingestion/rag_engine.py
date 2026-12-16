
import asyncio
import httpx
import re

from app.ingestion.search_engine import search_documents


INSUFFICIENT_MESSAGE = (
    "I couldn't find sufficient information in the available "
    "documents to answer this question."
)


async def generate_answer(question):

    # Step 1: Retrieve relevant financial information
    print("Searching financial knowledge base...")

    results = search_documents(question, top_k=5)

    normalized_question = question.lower().strip()

    # Step 1A: Handle mutual fund definition questions
    if normalized_question.startswith(
        ("what is a mutual fund", "define mutual fund")
    ):

        results = results[:1]

        if results:

            definition = results[0]["text"]

            definition = re.sub(
                r"^Mutual Fund\s*",
                "",
                definition,
                count=1
            ).strip()

            return {
                "question": question,
                "answer": definition + " [1]",
                "sources": [{
                    "document": results[0]["source"],
                    "page": results[0]["page"],
                    "citation": "[1]"
                }],
                "model": "extractive-rag"
            }


    # Step 1B: Handle SIP definition questions
    if normalized_question.startswith(
        (
            "what is a sip",
            "define sip",
            "what is systematic investment plan"
        )
    ):

        sip_result = next(
            (
                item for item in results
                if "What is Systematic Investment Plan (SIP)?"
                in item["text"]
            ),
            None
        )

        if sip_result:

            definition = re.sub(
                r"^What is Systematic Investment Plan \(SIP\)\?\s*",
                "",
                sip_result["text"],
                count=1
            ).strip()

            continuation = None
            continuation_results = search_documents(
                "rupee-cost averaging factor",
                top_k=10
            )

            for item in continuation_results:

                if item["page"] <= sip_result["page"]:
                    continue

                match = re.search(
                    r"rupee-cost averaging factor\.",
                    item["text"],
                    re.IGNORECASE
                )

                if match:
                    continuation = item
                    definition = (
                        definition.rstrip()
                        + " "
                        + match.group(0)
                    )
                    break

            # If continuation is unavailable, remove the incomplete sentence
            if continuation is None:
                definition = definition.split(
                    "Instead of trying to time the market",
                    1
                )[0].strip()

            source = {
                "document": sip_result["source"],
                "page": sip_result["page"],
                "citation": "[1]"
            }

            if continuation:
                source["page_end"] = continuation["page"]

            return {
                "question": question,
                "answer": definition + " [1]",
                "sources": [source],
                "model": "extractive-rag"
            }


    # Step 1C: Handle empty retrieval results
    if not results:

        return {
            "question": question,
            "answer": INSUFFICIENT_MESSAGE,
            "sources": [],
            "model": "llama3.2:1b"
        }

    # Step 2: Prepare retrieved context
    context_parts = []

    for index, item in enumerate(results, start=1):

        context_parts.append(
            f"""
[{index}]
Document: {item['source']}
Page: {item['page']}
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

Your responsibility is to answer financial questions using
ONLY the information explicitly available in the supplied context.

STRICT GROUNDING RULES:

1. Every factual statement must be supported by the context.

2. Never introduce information from your pretrained knowledge.

3. Never invent:
   - Financial examples
   - Interest rates or investment returns
   - Tax limits or deductions
   - Bank procedures or payment methods
   - Government rules or regulations
   - Alternative names or definitions

4. Do not assume that related information answers the question.

5. Do not create hypothetical numerical examples.

6. Do not change the meaning of the source material.

7. If the context does not directly answer the question,
   respond exactly:
   "I couldn't find sufficient information in the available
   documents to answer this question."

7a. Do not use general financial knowledge, even if it is
    factually correct.

7b. Do not add benefits, risks, advantages, disadvantages,
    examples, or conclusions unless explicitly stated
    in the supplied context.

7c. Every sentence containing a factual claim must have
    at least one supporting citation.

7d. If a sentence cannot be directly supported by a
    supplied source, remove that sentence.

8. If only part of the question is answered by the context,
   answer only that part. Clearly state what information is missing.

9. Use simple English and concise sentences.

10. Keep answers between 60 and 120 words when sufficient
    information is available.

11. Never provide personalized investment advice.

12. Never present information from an older document as
    current or up-to-date.

13. Do not add introductions, examples or conclusions that
    are not supported by the supplied context.

14. Complete your answer without repeating information.

15. Cite factual statements using source numbers such as [1] or [2].

16. Only cite a source that directly supports the statement.

17. Never cite a source based only on keyword similarity.

18. If no source directly supports a statement, do not include it.

19. Do not create or invent source numbers.

20. Do not add related concepts, examples, classifications,
    benefits, risks, or explanations unless they are explicitly
    supported by the supplied context.

21. For definition questions, provide only the definition
    and directly associated facts found in the context.
"""

    prompt = f"""
Financial document context:

{context}

User question:
{question}

Answer the question using the context above.

CITATION REQUIREMENTS:
- Add numbered citations such as [1] after factual statements.
- Use the source number assigned in the context.
- Cite only sources that directly support the statement.
- Do not cite unrelated or incomplete content.
- If the context is insufficient, use the specified
  insufficient-information response.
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
                        "num_predict": 500,
                        "repeat_penalty": 1.15
                    }
                }
            )

            response.raise_for_status()
            result = response.json()

        # Step 5: Process generated answer
        answer_text = result["response"].strip()

        insufficient_information = (
            "couldn't find sufficient information"
            in answer_text.lower()
        )

        if insufficient_information:

            answer_text = INSUFFICIENT_MESSAGE

        # Step 6: Extract cited source references
        sources = []

        if not insufficient_information:

            cited_numbers = set(
                int(number)
                for number in re.findall(
                    r"\[(\d+)\]",
                    answer_text
                )
            )

            for index, item in enumerate(results, start=1):

                if index in cited_numbers:

                    sources.append({
                        "document": item["source"],
                        "page": item["page"],
                        "citation": f"[{index}]"
                    })

        # Step 7: Return final response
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


# Step 8: Run a test question
if __name__ == "__main__":

    question = "Explain cryptocurrency taxation in India."

    answer = asyncio.run(generate_answer(question))

    print("\n========== FINDOC AI ANSWER ==========\n")

    print("Question:", answer["question"])

    print("\nAnswer:")
    print(answer.get("answer", answer.get("error")))

    print("\nSources:")

    for source in answer.get("sources", []):

        print(
            f"{source.get('citation', '')} "
            f"{source['document']}, "
            f"Page {source['page']}"
        )

        if "page_end" in source:
            print("Ending page:", source["page_end"])
