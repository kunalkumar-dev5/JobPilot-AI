
import requests
from bs4 import BeautifulSoup
from urllib.parse import urljoin

from app.services.ats.base_fetcher import BaseFetcher


class GenericFetcher(BaseFetcher):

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

        for link in soup.find_all("a", href=True):

            href = link["href"]
            title = link.get_text(" ", strip=True)

            if not title or len(title) < 4:
                continue

            job_keywords = [
                "job",
                "career",
                "opening",
                "position",
                "vacancy"
            ]

            if any(keyword in href.lower() for keyword in job_keywords):

                job_url = urljoin(careers_url, href)

                jobs.append({
                    "title": title,
                    "job_url": job_url
                })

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
