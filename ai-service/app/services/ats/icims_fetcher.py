
import requests
from bs4 import BeautifulSoup

from app.services.ats.base_fetcher import BaseFetcher


class ICIMSFetcher(BaseFetcher):

    def fetch_jobs(self, careers_url: str):
        response = requests.get(
            careers_url,
            timeout=20,
            headers={
                "User-Agent": "Mozilla/5.0"
            }
        )

        response.raise_for_status()

        soup = BeautifulSoup(response.text, "html.parser")

        jobs = []

        # Find job links from the careers page
        for link in soup.find_all("a", href=True):

            href = link["href"]
            title = link.get_text(" ", strip=True)

            if not title:
                continue

            if "/jobs/" in href.lower() or "/job/" in href.lower():

                if href.startswith("/"):
                    from urllib.parse import urljoin
                    href = urljoin(careers_url, href)

                jobs.append({
                    "title": title,
                    "job_url": href
                })

        # Remove duplicate job URLs
        unique_jobs = {
            job["job_url"]: job
            for job in jobs
        }

        return list(unique_jobs.values())

    def parse_job(self, job_data: dict):

        return {
            "title": job_data.get("title"),
            "job_url": job_data.get("job_url"),
            "company": job_data.get("company"),
            "location": job_data.get("location"),
            "description": job_data.get("description"),
            "experience": job_data.get("experience")
        }
