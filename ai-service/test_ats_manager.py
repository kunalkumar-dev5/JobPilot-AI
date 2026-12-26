from app.services.ats.ats_manager import ATSManager

manager = ATSManager()

print("ATS Manager initialized successfully!")

for ats_type in ["trakstar", "icims", "smartrecruiters", "other"]:
    fetcher = manager.get_fetcher(ats_type)
    print(ats_type, "->", fetcher.__class__.__name__)