
import requests

from app.services.ats.base_fetcher import BaseFetcher


class GreenhouseFetcher(BaseFetcher):

    def fetch_jobs(self, careers_url: str):

        board_token = careers_url.rstrip("/").split("/")[-1]

        api_url = (
            f"https://boards-api.greenhouse.io/v1/boards/"
            f"{board_token}/jobs?content=true"
        )

        response = requests.get(
            api_url,
            timeout=20,
            headers={
                "User-Agent": "JobPilotAI/1.0"
            }
        )

        response.raise_for_status()

        data = response.json()

        jobs = []

        for job in data.get("jobs", []):

            jobs.append({
                "external_job_id": str(job.get("id")),
                "title": job.get("title"),
                "job_url": job.get("absolute_url"),
                "location": (
                    job.get("location", {}).get("name")
                    if job.get("location")
                    else None
                ),
                "description": job.get("content")
            })

        return jobs

    def parse_job(self, job_data: dict):

        return {
            "external_job_id": job_data.get("external_job_id"),
            "title": job_data.get("title"),
            "company": job_data.get("company"),
            "job_url": job_data.get("job_url"),
            "location": job_data.get("location"),
            "description": job_data.get("description"),
            "experience": None
        }
