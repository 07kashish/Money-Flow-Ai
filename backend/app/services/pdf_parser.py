import io
from pypdf import PdfReader

def extract_text_from_pdf(file_bytes: bytes, max_pages: int = 3) -> str:
    """
    Extracts text from a PDF file.
    Limits to max_pages to avoid token limits with LLMs.
    """
    try:
        reader = PdfReader(io.BytesIO(file_bytes))
        text = ""
        count = 0
        for page in reader.pages:
            if count >= max_pages:
                break
            text += page.extract_text() + "\n"
            count += 1
        return text
    except Exception as e:
        print(f"Error parsing PDF: {e}")
        return ""
