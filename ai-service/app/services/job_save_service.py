
import httpx

from app.services.ats.ats_manager import ATSManager


BACKEND_API_URL = "http://localhost:5000/api/jobs/save"

RAZORPAY_COMPANY_ID = "9c22fb18-bf59-47a9-830e-5dca1bba3919"

RAZORPAY_CAREERS_URL = (
    "https://job-boards.greenhouse.io/"
    "razorpaysoftwareprivatelimited"
)


def fetch_and_save_razorpay_jobs():

    manager = ATSManager()

    jobs = manager.fetch_company_jobs(
        "greenhouse",
        RAZORPAY_CAREERS_URL
    )

    saved_count = 0
    failed_count = 0

    for job in jobs:

        payload = {
            "company_id": RAZORPAY_COMPANY_ID,
            "external_job_id": job.get("external_job_id"),
            "title": job.get("title"),
            "description": job.get("description"),
            "location": job.get("location"),
            "experience_level": job.get("experience"),
            "job_url": job.get("job_url")
        }

        try:

            response = httpx.post(
                BACKEND_API_URL,
                json=payload,
                timeout=20
            )

            response.raise_for_status()

            result = response.json()

            if result.get("success"):
                saved_count += 1
                print("SAVED:", job.get("title"))
            else:
                failed_count += 1
                print("FAILED:", job.get("title"))

        except httpx.HTTPError as error:

            failed_count += 1
            print("ERROR:", job.get("title"), error)

    return {
        "total_fetched": len(jobs),
        "saved": saved_count,
        "failed": failed_count
    }
