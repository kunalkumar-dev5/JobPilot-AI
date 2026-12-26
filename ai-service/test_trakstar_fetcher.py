
from app.services.ats.trakstar_fetcher import TrakstarFetcher

fetcher = TrakstarFetcher()

jobs = fetcher.fetch_jobs(
    "https://browserstack.hire.trakstar.com/"
)

print("\n===== TRAKSTAR JOBS =====")

print("Total Jobs:", len(jobs))

for job in jobs:
    print(job)
