
import fitz  # type: ignore[import-not-found]


def extract_text_from_pdf(file_path: str):
    try:
        document = fitz.open(file_path)

        extracted_text = ""

        for page in document:
            extracted_text += page.get_text()

        document.close()

        return extracted_text.strip()

    except Exception as error:
        raise ValueError(f"PDF text extraction failed: {error}")
