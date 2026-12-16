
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


def search_documents(question, top_k=10):

    question_embedding = model.encode(
        question
    ).tolist()

    results = collection.query(
        query_embeddings=[question_embedding],
        n_results=top_k
    )

    search_results = []

    for i in range(len(results["documents"][0])):

        search_results.append({
            "text": results["documents"][0][i],
            "page": results["metadatas"][0][i]["page"],
            "source": results["metadatas"][0][i]["source"],
            "distance": results["distances"][0][i]
        })

    return search_results


if __name__ == "__main__":

    question = "What is a mutual fund?"

    results = search_documents(question, top_k=5)

    print("\nQuestion:", question)
    print("\nRetrieved documents:")

    for index, result in enumerate(results, start=1):

        print("\n" + "=" * 60)
        print("RESULT:", index)
        print("PAGE:", result["page"])
        print("DISTANCE:", result["distance"])
        print("=" * 60)

        print(result["text"])