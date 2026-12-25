
from app.services.job_fetcher import fetch_and_parse_trakstar_job

url = "https://browserstack.hire.trakstar.com/jobs/fk0igm/"

try:
    job_data = fetch_and_parse_trakstar_job(url)

    print("\n===== JOB FETCHER RESULT =====")

    for key, value in job_data.items():
        print(f"{key}: {value}")

except Exception as error:
    print("Error:", error)
