
import requests
import httpx

from app.services.job_parser import parse_trakstar_job


BACKEND_API_URL = "http://localhost:5000/api/jobs/save"
BACKEND_SKILLS_API_URL = "http://localhost:5000/api/jobs/save-skills"

BROWSERSTACK_COMPANY_ID = "28adc191-7d7b-4927-a949-20262149745c"


def fetch_and_parse_trakstar_job(job_url: str):

    response = requests.get(
        job_url,
        timeout=20,
        headers={
            "User-Agent": "Mozilla/5.0"
        }
    )

    response.raise_for_status()

    html = response.text

    # Step 1: Parse job details
    job_data = parse_trakstar_job(html, job_url)

    # Step 2: Prepare job data
    payload = {
        "company_id": BROWSERSTACK_COMPANY_ID,
        "external_job_id": job_url.rstrip("/").split("/")[-1],
        "title": job_data["title"],
        "description": job_data["description"],
        "location": job_data["location"],
        "experience_level": job_data["experience"],
        "job_url": job_data["job_url"]
    }

    # Step 3: Save job in PostgreSQL through Backend
    backend_response = httpx.post(
        BACKEND_API_URL,
        json=payload,
        timeout=20
    )

    backend_response.raise_for_status()

    saved_job = backend_response.json()

    # Step 4: Get saved job ID
    job_id = saved_job["job"]["id"]

    # Step 5: Prepare extracted skills
    skills_payload = {
        "job_id": job_id,
        "skills": job_data["required_skills"]
    }

    # Step 6: Save skills through Backend
    skills_response = httpx.post(
        BACKEND_SKILLS_API_URL,
        json=skills_payload,
        timeout=20
    )

    skills_response.raise_for_status()

    saved_skills = skills_response.json()

    # Step 7: Return complete result
    return {
        "job": job_data,
        "database": saved_job,
        "skills_database": saved_skills
    }
