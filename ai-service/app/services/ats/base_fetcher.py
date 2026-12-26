
from abc import ABC, abstractmethod


class BaseFetcher(ABC):
    """
    Base class for all ATS job fetchers.
    """

    @abstractmethod
    def fetch_jobs(self, careers_url: str):
        """
        Fetch job listings from a company's career page.
        """
        pass

    @abstractmethod
    def parse_job(self, job_data: dict):
        """
        Parse raw job data into a common format.
        """
        pass
