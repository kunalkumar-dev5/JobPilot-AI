
from app.services.company_service import get_all_companies


companies = get_all_companies()

print("\n===== COMPANY SERVICE TEST =====")

print("Total Companies:", len(companies))

for company in companies:
    print(
        company["name"],
        " | ATS:",
        company["ats_type"],
        " | Careers:",
        company["careers_url"]
    )
