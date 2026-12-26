
from app.services.ats.ats_manager import ATSManager


manager = ATSManager()

careers_url = "https://job-boards.greenhouse.io/razorpaysoftwareprivatelimited"

jobs = manager.fetch_company_jobs(
    "greenhouse",
    careers_url
)

print("\n===== RAZORPAY GREENHOUSE JOBS =====")

print("Total Jobs Found:", len(jobs))

for job in jobs[:10]:

    print("\nTitle:", job["title"])
    print("Job ID:", job["external_job_id"])
    print("Location:", job["location"])
    print("Apply URL:", job["job_url"])

print("\n===== TEST COMPLETED =====")
