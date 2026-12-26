
from app.services.ats.ats_manager import ATSManager


manager = ATSManager()

results = manager.fetch_all_company_jobs()

print("\n===== JOBPILOT AI: ALL COMPANIES JOB FETCH TEST =====")

total_companies = len(results)
successful = 0
failed = 0
total_jobs = 0

for result in results:

    print("\nCompany:", result["company"])
    print("ATS:", result["ats_type"])

    if result["success"]:

        successful += 1
        total_jobs += result["total_jobs"]

        print("Status: SUCCESS")
        print("Total Jobs:", result["total_jobs"])

        for job in result["jobs"][:5]:
            print(" -", job["title"])
            print("   URL:", job["job_url"])

    else:

        failed += 1

        print("Status: FAILED")
        print("Error:", result["error"])


print("\n===== FINAL SUMMARY =====")
print("Companies Tested:", total_companies)
print("Successful:", successful)
print("Failed:", failed)
print("Total Jobs Found:", total_jobs)
