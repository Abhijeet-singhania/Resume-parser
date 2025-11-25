import os
import json
from typing import Any, Dict

import google.generativeai as genai
from pypdf import PdfReader
from cryptography.fernet import Fernet

from dotenv import load_dotenv

load_dotenv()

genai.configure(api_key=os.environ.get("GEMINI_API_KEY"))

GEMINI_MODEL = "gemini-2.0-flash-001"

_DOC_ENCRYPTION_KEY = os.environ.get("DOC_ENCRYPTION_KEY")
_fernet = Fernet(_DOC_ENCRYPTION_KEY) if _DOC_ENCRYPTION_KEY else None


def extract_resume_data(file_path: str) -> Dict[str, Any]:
    """Extract structured resume data from a PDF using Gemini.

    Returns a dict with keys: name, email, phone, company, designation,
    skills (list), confidence_score (number), education (string).
    On any failure, returns an empty dict instead of raising.
    """
    reader = PdfReader(file_path)
    text = "\n".join(page.extract_text() or "" for page in reader.pages)

    prompt = (
        "You are a Resume Parser. Extract the following fields from this text into strict JSON format only, "
        "with no extra commentary or markdown: "
        "name, email, phone, company (current or most recent), designation (current or most recent job title), "
        "skills (list of strings), confidence_score (number 0-100), "
        "education (string summarizing highest education and degree). "
        "If any field is unknown, set it to null or an empty list/string as appropriate."
    )

    model = genai.GenerativeModel(GEMINI_MODEL)
    try:
        response = model.generate_content(
            f"{prompt}\n\n{text}",
            generation_config={"response_mime_type": "application/json"},
        )
    except Exception:
        return {}

    try:
        data = json.loads(response.text or "{}")
    except Exception:
        return {}

    # Ensure we always return a dict and not some other JSON type
    if not isinstance(data, dict):
        return {}
    return data


def encrypt_bytes(data: bytes) -> bytes:
    """Encrypt raw bytes using Fernet if key is configured; otherwise return as-is."""
    if _fernet is None or data is None:
        return data
    return _fernet.encrypt(data)


def decrypt_bytes(data: bytes) -> bytes:
    """Decrypt raw bytes using Fernet if key is configured; otherwise return as-is."""
    if _fernet is None or data is None:
        return data
    return _fernet.decrypt(data)

def generate_document_request_email(candidate_name, designation, upload_link):
    prompt = (
        f"Write a polite, professional email to {candidate_name} asking for PAN and Aadhaar cards "
        f"for background verification for the {designation} role. "
        f"Clearly instruct them to upload the documents ONLY using this secure link: {upload_link}. "
        f"Explicitly tell them not to reply with attachments."
    )
    model = genai.GenerativeModel(GEMINI_MODEL)
    response = model.generate_content(prompt)
    return response.text
