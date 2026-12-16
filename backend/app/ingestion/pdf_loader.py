
from pathlib import Path
import pymupdf


def extract_pdf(pdf_path):
    """
    Extract individual text blocks from every PDF page.
    Preserve page numbers and block positions.
    """

    document = pymupdf.open(pdf_path)

    extracted_blocks = []

    for page_number, page in enumerate(document, start=1):

        data = page.get_text("dict", sort=True)

        for block in data["blocks"]:

            if block["type"] != 0:
                continue

            lines = []

            for line in block["lines"]:

                line_text = "".join(
                    span["text"]
                    for span in line["spans"]
                ).strip()

                if line_text:
                    lines.append(line_text)

            block_text = "\n".join(lines).strip()

            if not block_text:
                continue

            extracted_blocks.append({
                "page": page_number,
                "text": block_text,
                "bbox": block["bbox"]
            })

    document.close()

    return extracted_blocks

if __name__ == "__main__":

    project_root = Path(__file__).resolve().parents[2]

    pdf_path = (
        project_root
        / "data"
        / "india_finance"
        / "mutual_funds"
        / "Financial Education Booklet - English.pdf"
    )

    blocks = extract_pdf(pdf_path)

    print("PDF extraction completed!")
    print("Total text blocks:", len(blocks))

    for index, block in enumerate(blocks):

        if block["page"] == 31:
            print(f"\nBLOCK {index + 1}")
            print("POSITION:", block["bbox"])
            print(block["text"])