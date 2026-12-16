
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


def create_chunks(blocks, chunk_size=1200):
    """
    Create focused chunks from PDF blocks.
    Handle the mutual fund definition across pages 29 and 30.
    """

    chunks = []
    skip_indices = set()

    for index, block in enumerate(blocks):

        if index in skip_indices:
            continue

        text = block["text"].strip()
        page = block["page"]

        # Remove repeated PDF headers and footers
        if text == "Financial Education Booklet":
            continue

        if re.match(r"^\d+\s*\|", text):
            continue

        # Special handling for the mutual fund definition
        if "Mutual Fund\nA mutual fund pools in money" in text:

            heading_position = text.index("Mutual Fund\n")

            # Keep the content before the Mutual Fund heading separate
            previous_content = text[:heading_position].strip()

            if previous_content:
                chunks.append({
                    "text": previous_content,
                    "page": page,
                    "page_end": page
                })

            definition = text[heading_position:].strip()

            # Find the continuation on the next page
            for next_index in range(index + 1, len(blocks)):

                next_block = blocks[next_index]

                if next_block["page"] <= page:
                    continue

                next_text = next_block["text"].strip()

                if next_text in (
                    "Financial Education Booklet",
                ) or re.match(r"^\d+\s*\|", next_text):
                    continue

                if next_text.startswith("combination of these investments"):

                    # Separate definition from the next section
                    marker = "Salient features of mutual funds are:"

                    if marker in next_text:
                        continuation, remaining = next_text.split(
                            marker, 1
                        )
                        remaining = marker + remaining
                    else:
                        continuation = next_text
                        remaining = ""

                    definition += "\n" + continuation.strip()

                    chunks.append({
                        "text": definition,
                        "page": page,
                        "page_end": next_block["page"]
                    })

                    skip_indices.add(next_index)

                    if remaining.strip():
                        chunks.append({
                            "text": remaining.strip(),
                            "page": next_block["page"],
                            "page_end": next_block["page"]
                        })

                    break

            else:
                # Fallback if continuation is not found
                chunks.append({
                    "text": definition,
                    "page": page,
                    "page_end": page
                })

            continue

        # Keep ordinary blocks intact
        if len(text) <= chunk_size:

            chunks.append({
                "text": text,
                "page": page,
                "page_end": page
            })

            continue

        # Split oversized blocks into sentences
        sentences = split_into_sentences(text)
        current_text = ""

        for sentence in sentences:

            if (
                current_text
                and len(current_text) + len(sentence) + 1 > chunk_size
            ):

                chunks.append({
                    "text": current_text.strip(),
                    "page": page,
                    "page_end": page
                })

                current_text = ""

            current_text += " " + sentence

        if current_text.strip():

            chunks.append({
                "text": current_text.strip(),
                "page": page,
                "page_end": page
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

    blocks = extract_pdf(pdf_path)

    for index, block in enumerate(blocks):

        if block["page"] in (29, 30):

            print(f"\nBLOCK INDEX: {index}")
            print("PAGE:", block["page"])
            print("BBOX:", block["bbox"])
            print(block["text"])
            print("-" * 60)

    print("\n========== MUTUAL FUND SOURCE BLOCKS ==========\n")

    for index, block in enumerate(blocks):

        if (
            "A mutual fund pools in money" in block["text"]
            or "other securities or assets" in block["text"]
        ):

            for nearby_index in range(
                max(0, index - 2),
                min(len(blocks), index + 3)
            ):

                print(f"\nBLOCK INDEX: {nearby_index}")
                print("PAGE:", blocks[nearby_index]["page"])
                print(blocks[nearby_index]["text"])
                print("-" * 50)
    # for page_data in pages:
    #     if page_data["page"] in (30,31):
    #         print(f"\n========RAW PAGE {page_data['page']}========\n")
    #         print(page_data["text"])

    chunks = create_chunks(blocks) 

    for index, chunk in enumerate(chunks):

        if "A mutual fund pools in money" in chunk["text"]:

            print("\nMATCHING MUTUAL FUND CHUNK:", index)
            print(chunk["text"])
            print("Starting page:", chunk["page"])
            print("Ending page:", chunk["page_end"])

    print("Chunking completed!")
    print("Total chunks:", len(chunks))

    for index, chunk in enumerate(chunks):

        if "An SIP or a Systematic Investment Plan" in chunk["text"]:

            print("\nMatching chunk:", index)
            print(chunk["text"])
            print("Starting page:", chunk["page"])
            print("Ending page:", chunk["page_end"])
