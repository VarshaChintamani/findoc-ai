
import re


def split_into_sentences(text):
    """
    Split text into sentences while preserving sentence boundaries.
    """
    sentences = re.split(r'(?<=[.!?])\s+', text.strip())

    return [
        sentence.strip()
        for sentence in sentences
        if sentence.strip()
    ]


def create_chunks(pages, chunk_size=1200, overlap=200):
    """
    Create meaningful text chunks.
    Preserve starting and ending PDF page numbers.
    """

    paragraphs = []

    # Step 1: Extract paragraphs while preserving blank lines
    for page_data in pages:

        cleaned_lines = []

        for line in page_data["text"].splitlines():

            line = re.sub(r"[ \t]+", " ", line).strip()

            if line == "Financial Education Booklet":
                continue

            if re.match(r"^\d+\s*\|", line):
                continue

            if not line:
                if cleaned_lines and cleaned_lines[-1] != "":
                    cleaned_lines.append("")
                continue

            cleaned_lines.append(line)

        text = "\n".join(cleaned_lines)

        page_paragraphs = [
            paragraph.strip()
            for paragraph in re.split(r"\n\s*\n", text)
            if paragraph.strip()
        ]

        for paragraph in page_paragraphs:

            paragraphs.append({
                "text": paragraph,
                "page": page_data["page"],
                "page_end": page_data["page"]
            })

    # Step 2: Merge incomplete text across consecutive PDF pages
    merged = []

    for item in paragraphs:

        if merged:

            previous = merged[-1]

            incomplete = not previous["text"].rstrip().endswith(
                (".", "?", "!", ":", ";")
            )

            if incomplete and item["page"] > previous["page_end"]:

                previous["text"] += " " + item["text"]
                previous["page_end"] = item["page"]
                continue

        merged.append({
            "text": item["text"],
            "page": item["page"],
            "page_end": item["page_end"]
        })

    # Step 3: Build chunks using sentence boundaries
    chunks = []

    current_text = ""
    current_page = None
    current_page_end = None

    for item in merged:

        paragraph = item["text"]

        # Split oversized paragraphs into sentences
        if len(paragraph) > chunk_size:

            sentences = split_into_sentences(paragraph)

            for sentence in sentences:

                if current_text and len(current_text) + len(sentence) + 1 > chunk_size:

                    chunks.append({
                        "text": current_text.strip(),
                        "page": current_page,
                        "page_end": current_page_end
                    })

                    current_text = ""
                    current_page = None

                if not current_text:
                    current_page = item["page"]

                current_text += " " + sentence
                current_page_end = item["page_end"]

            continue

        # Add normal paragraphs to the current chunk
        if current_text and len(current_text) + len(paragraph) + 2 > chunk_size:

            chunks.append({
                "text": current_text.strip(),
                "page": current_page,
                "page_end": current_page_end
            })

            current_text = ""
            current_page = None

        if not current_text:
            current_page = item["page"]

        current_text += "\n\n" + paragraph
        current_page_end = item["page_end"]

    # Step 4: Store remaining text
    if current_text.strip():

        chunks.append({
            "text": current_text.strip(),
            "page": current_page,
            "page_end": current_page_end
        })

    return chunks


if __name__ == "__main__":

    from pathlib import Path
    from app.ingestion.pdf_loader import extract_pdf

    project_root = Path(__file__).resolve().parents[2]

    pdf_path = (
        project_root
        / "data"
        / "india_finance"
        / "mutual_funds"
        / "Financial Education Booklet - English.pdf"
    )

    pages = extract_pdf(pdf_path)
    chunks = create_chunks(pages)

    print("Chunking completed!")
    print("Total chunks:", len(chunks))

    for index, chunk in enumerate(chunks):

        if "A mutual fund pools in money from many investors" in chunk["text"]:

            print("\nMatching chunk:", index)
            print(chunk["text"])
            print("Starting page:", chunk["page"])
            print("Ending page:", chunk["page_end"])
