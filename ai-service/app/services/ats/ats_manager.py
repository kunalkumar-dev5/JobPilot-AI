
from app.services.ats.trakstar_fetcher import TrakstarFetcher
from app.services.ats.icims_fetcher import ICIMSFetcher
from app.services.ats.smartrecruiters_fetcher import SmartRecruitersFetcher
from app.services.ats.generic_fetcher import GenericFetcher
from app.services.ats.greenhouse_fetcher import GreenhouseFetcher

from app.services.company_service import get_all_companies


class ATSManager:

    def __init__(self):

        self.fetchers = {
            "trakstar": TrakstarFetcher(),
            "icims": ICIMSFetcher(),
            "smartrecruiters": SmartRecruitersFetcher(),
            "greenhouse": GreenhouseFetcher(),
            "other": GenericFetcher()
        }

    def get_fetcher(self, ats_type: str):

        ats_type = (ats_type or "other").lower().strip()

        return self.fetchers.get(
            ats_type,
            self.fetchers["other"]
        )

    def fetch_company_jobs(self, ats_type: str, careers_url: str):

        fetcher = self.get_fetcher(ats_type)

        jobs = fetcher.fetch_jobs(careers_url)

        parsed_jobs = []

        for job in jobs:
            parsed_job = fetcher.parse_job(job)
            parsed_jobs.append(parsed_job)

        return parsed_jobs

    def fetch_all_company_jobs(self):

        companies = get_all_companies()

        results = []

        for company in companies:

            company_name = company["name"]
            ats_type = company.get("ats_type", "other")
            careers_url = company.get("careers_url")

            if not careers_url:
                continue

            try:
                jobs = self.fetch_company_jobs(
                    ats_type,
                    careers_url
                )

                results.append({
                    "company": company_name,
                    "ats_type": ats_type,
                    "total_jobs": len(jobs),
                    "jobs": jobs,
                    "success": True
                })

            except Exception as error:

                results.append({
                    "company": company_name,
                    "ats_type": ats_type,
                    "total_jobs": 0,
                    "jobs": [],
                    "success": False,
                    "error": str(error)
                })

        return results
