
import requests
from bs4 import BeautifulSoup

from app.services.ats.base_fetcher import BaseFetcher


class TrakstarFetcher(BaseFetcher):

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

        job_cards = soup.select(
            "div.js-card.list-item-clickable"
        )

        for card in job_cards:
            link = card.find("a", href=True)

            if not link:
                continue

            job_url = link["href"]

            if job_url.startswith("/"):
                job_url = careers_url.rstrip("/") + job_url

            title_tag = card.find("h3")

            title = (
                title_tag.get_text(strip=True)
                if title_tag
                else None
            )

            if not title:
                continue

            jobs.append({
                "title": title,
                "job_url": job_url
            })

        return jobs

    def parse_job(self, job_data: dict):
        return {
            "title": job_data.get("title"),
            "job_url": job_data.get("job_url"),
            "company": job_data.get("company"),
            "location": job_data.get("location"),
            "description": job_data.get("description"),
            "experience": job_data.get("experience")
        }
