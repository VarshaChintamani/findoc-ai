
from pathlib import Path

import chromadb
from sentence_transformers import SentenceTransformer


PROJECT_ROOT = Path(__file__).resolve().parents[2]
DB_PATH = PROJECT_ROOT / "chroma_db"

print("Loading embedding model...")

model = SentenceTransformer("all-MiniLM-L6-v2")

client = chromadb.PersistentClient(
    path=str(DB_PATH)
)

collection = client.get_collection(
    name="india_finance_mutual_funds"
)


def is_definition_question(question):
    """
    Identify questions asking for a definition.
    """

    question = question.lower().strip()

    definition_phrases = [
        "what is ",
        "what are ",
        "define ",
        "meaning of "
    ]

    return any(
        question.startswith(phrase)
        for phrase in definition_phrases
    )


def rerank_results(question, results):
    """
    Prioritize direct definition chunks for definition questions.
    Keep semantic distance as the primary retrieval signal.
    """

    if not is_definition_question(question):
        return results

    def score(item):

        text = item["text"].lower()

        definition_indicators = [
            " pools in money from ",
            " refers to ",
            " is a ",
            " is an ",
            " are a "
        ]

        has_definition = any(
            phrase in text
            for phrase in definition_indicators
        )

        return (
            0 if has_definition else 1,
            item["distance"]
        )

    return sorted(results, key=score)


def search_documents(question, top_k=5):

    question_embedding = model.encode(
        question
    ).tolist()

    # Retrieve additional candidates for reranking
    candidate_count = min(
        max(top_k * 2, 10),
        collection.count()
    )

    results = collection.query(
        query_embeddings=[question_embedding],
        n_results=candidate_count
    )

    search_results = []

    for i in range(len(results["documents"][0])):

        search_results.append({
            "text": results["documents"][0][i],
            "page": results["metadatas"][0][i]["page"],
            "page_end": results["metadatas"][0][i].get(
                "page_end",
                results["metadatas"][0][i]["page"]
            ),
            "source": results["metadatas"][0][i]["source"],
            "distance": results["distances"][0][i]
        })

    reranked_results = rerank_results(
        question,
        search_results
    )

    return reranked_results[:top_k]


if __name__ == "__main__":

    question = "What is a mutual fund?"

    results = search_documents(
        question,
        top_k=5
    )

    print("\nQuestion:", question)
    print("\nRetrieved documents:")

    for index, result in enumerate(results, start=1):

        print("\n" + "=" * 60)
        print("RESULT:", index)
        print("PAGE:", result["page"])
        print("PAGE END:", result["page_end"])
        print("DISTANCE:", result["distance"])
        print("=" * 60)

        print(result["text"])
