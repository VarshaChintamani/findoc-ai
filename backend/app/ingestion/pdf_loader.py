
from pathlib import Path
import pymupdf


def extract_pdf(pdf_path):
    """
    Extract text from every page of a PDF.
    """

    document = pymupdf.open(pdf_path)

    extracted_pages = []

    for page_number, page in enumerate(document, start=1):

        text = page.get_text("text").strip()

        if text:
            extracted_pages.append({
                "page": page_number,
                "text": text
            })

    document.close()

    return extracted_pages


if __name__ == "__main__":

    project_root = Path(__file__).resolve().parents[2]

    pdf_path = (
        project_root
        / "data"
        / "india_finance"
        / "mutual_funds"
        / "Financial Education Booklet - English.pdf"
    )

    pages = extract_pdf(pdf_path)

    print("PDF extraction completed!")
    print(f"Total pages containing text: {len(pages)}")

    if pages:
        print("\nFirst page preview:")
        print(pages[0]["text"][:1500])
    else:
        print("No readable text found in the PDF.")
