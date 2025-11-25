# Resume Parser & Document Verification System

A full-stack application for HR teams to:

- Upload and parse candidate resumes using AI (Google Gemini).
- Manage a table of parsed candidates (name, email, phone, skills, company, designation, confidence, resume link).
- Generate secure, expiring links for candidates to upload PAN/Aadhaar.
- Store PAN/Aadhaar encrypted at rest while keeping them viewable to HR.

## Tech Stack

- **Frontend**: React (Vite), Axios, TailwindCSS.
- **Backend**: Django, Django REST Framework.
- **AI**: Google Gemini API for resume parsing and document request email text.
- **Security**: Fernet encryption for PAN/Aadhaar files, token-based upload links.

## Project Structure

```text
resume-system/
  client/           # React frontend (HR dashboard & candidate upload page)
  server/           # Django backend (API, models, services)
    candidates/     # Candidate & document request logic
    core/           # Django project settings & URLs
  run-backend.bat   # Helper script to install deps & run backend
  run-frontend.bat  # Helper script to install deps & run frontend
  .gitignore
  README.md
```

## Prerequisites

- Node.js (LTS recommended)
- Python 3.11+
- Git

## Backend Setup (Django)

From the project root:

```bash
cd server
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
```

Create a `.env` file under `server/`:

```env
GEMINI_API_KEY=your_gemini_api_key_here
DOC_ENCRYPTION_KEY=your_fernet_key_here
```

Generate a Fernet key (once):

```python
from cryptography.fernet import Fernet
print(Fernet.generate_key().decode())
```

Run migrations and start the backend:

```bash
cd ..  # back to project root
./run-backend.bat
```

By default the backend runs at `http://127.0.0.1:8000` and exposes APIs under `/api/candidates/...`.

## Frontend Setup (React)

From the project root:

```bash
cd client
npm install
npm run dev
```

The frontend will start on Vite's dev port (usually `http://localhost:5173`). It talks to the backend via the `/api` prefix or a `VITE_API_BASE_URL` environment variable.

## Key Features

- **AI Resume Parsing**: Upload a PDF resume, extract structured data (name, email, phone, company, designation, skills, education, confidence score).
- **Candidate Management**: HR dashboard listing all parsed candidates with actions to view profile and delete candidates.
- **Secure Document Requests**:
  - HR can request PAN/Aadhaar via the candidate profile.
  - Backend generates a secure, expiring token-based upload link.
  - AI-generated email text includes the upload link.
- **Encrypted Identity Documents**:
  - PAN/Aadhaar files are encrypted with Fernet before being stored.
  - HR can view decrypted documents via dedicated API endpoints.

## Notes

- Do **not** commit `server/.env`, `server/media/`, or `server/venv/` – these are already ignored via `.gitignore`.
- Before pushing to GitHub, ensure your API keys and encryption keys are only in environment files and not in source code.
