from app.services.job_fetcher import fetch_and_parse_trakstar_job
from fastapi import FastAPI, UploadFile, File, HTTPException  # type: ignore
from pathlib import Path
import shutil
import uuid

from app.services.pdf_service import extract_text_from_pdf
from app.services.resume_parser import parse_resume_text

app = FastAPI(
    title="JobPilot AI Service",
    description="AI-powered Resume Parsing and Job Matching API",
    version="1.0.0"
)

UPLOAD_DIR = Path("uploads/resumes")
UPLOAD_DIR.mkdir(parents=True, exist_ok=True)


@app.get("/")
def home():
    return {
        "success": True,
        "message": "Welcome to JobPilot AI Service!",
        "status": "AI Service is running"
    }


@app.get("/health")
def health_check():
    return {
        "success": True,
        "message": "AI Service is healthy"
    }


@app.post("/api/resume/extract-text")
async def extract_resume_text(file: UploadFile = File(...)):

    if file.content_type != "application/pdf":
        raise HTTPException(
            status_code=400,
            detail="Only PDF files are allowed."
        )

    file_path = UPLOAD_DIR / f"{uuid.uuid4()}.pdf"

    try:
        with file_path.open("wb") as buffer:
            shutil.copyfileobj(file.file, buffer)

        extracted_text = extract_text_from_pdf(str(file_path))

        if not extracted_text:
            raise HTTPException(
                status_code=422,
                detail="No readable text found in this PDF."
            )

        return {
            "success": True,
            "filename": file.filename,
            "extracted_text": extracted_text
        }

    except HTTPException:
        raise

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=str(error)
        )

    finally:
        file.file.close()
        if file_path.exists():
            file_path.unlink()


@app.post("/api/resume/parse")
async def parse_resume(file: UploadFile = File(...)):

    if file.content_type != "application/pdf":
        raise HTTPException(
            status_code=400,
            detail="Only PDF files are allowed."
        )

    file_path = UPLOAD_DIR / f"{uuid.uuid4()}.pdf"

    try:
        with file_path.open("wb") as buffer:
            shutil.copyfileobj(file.file, buffer)

        extracted_text = extract_text_from_pdf(str(file_path))

        if not extracted_text:
            raise HTTPException(
                status_code=422,
                detail="No readable text found in this PDF."
            )

        parsed_resume = parse_resume_text(extracted_text)

        return {
            "success": True,
            "message": "Resume parsed successfully!",
            "parsed_resume": parsed_resume.model_dump()
        }

    except HTTPException:
        raise

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=str(error)
        )

    finally:
        file.file.close()

        if file_path.exists():
            file_path.unlink()




@app.get("/api/jobs/fetch")
def fetch_job(url: str):

    try:
        job_data = fetch_and_parse_trakstar_job(url)

        return {
            "success": True,
            "message": "Job fetched and parsed successfully!",
            "job": job_data
        }

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=f"Job fetching failed: {str(error)}"
        )
