from app.services.job_save_service import fetch_and_save_razorpay_jobs


result = fetch_and_save_razorpay_jobs()

print("\n===== RAZORPAY JOB SAVE SUMMARY =====")
print("Total Fetched:", result["total_fetched"])
print("Saved:", result["saved"])
print("Failed:", result["failed"])