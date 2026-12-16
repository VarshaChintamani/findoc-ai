
from pathlib import Path
import chromadb
from sentence_transformers import SentenceTransformer

from app.ingestion.pdf_loader import extract_pdf
from app.ingestion.text_chunker import create_chunks


# Project paths
PROJECT_ROOT = Path(__file__).resolve().parents[2]

PDF_PATH = (
    PROJECT_ROOT
    / "data"
    / "india_finance"
    / "mutual_funds"
    / "Financial Education Booklet - English.pdf"
)

DB_PATH = PROJECT_ROOT / "chroma_db"


def store_chunks():

    print("Loading embedding model...")

    model = SentenceTransformer("all-MiniLM-L6-v2")

    print("Extracting PDF text...")

    blocks = extract_pdf(PDF_PATH)

    chunks = create_chunks(blocks)

    print(f"Total chunks: {len(chunks)}")

    print("Connecting to ChromaDB...")

    client = chromadb.PersistentClient(
        path=str(DB_PATH)
    )

    collection_name = "india_finance_mutual_funds"

    # Remove the old collection before rebuilding it
    if collection_name in [c.name for c in client.list_collections()]:
        client.delete_collection(name=collection_name)

    collection = client.create_collection(
        name=collection_name,
        metadata={"hnsw:space": "cosine"}
    )

    print("Generating embeddings and storing chunks...")

    documents = [chunk["text"] for chunk in chunks]

    embeddings = model.encode(
        documents,
        show_progress_bar=True
    ).tolist()

    ids = [
        f"sebi_booklet_chunk_{i}"
        for i in range(len(chunks))
    ]

    metadatas = [
        {
            "page": chunk["page"],
            "page_end": chunk["page_end"],
            "source": "SEBI Financial Education Booklet"
        }
        for chunk in chunks
    ]

    collection.upsert(
        ids=ids,
        documents=documents,
        embeddings=embeddings,
        metadatas=metadatas
    )

    print("\nKnowledge base created successfully!")
    print("Stored chunks:", collection.count())

    return model, collection


if __name__ == "__main__":

    store_chunks()
