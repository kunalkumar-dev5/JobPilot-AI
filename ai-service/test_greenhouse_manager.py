from app.services.ats.ats_manager import ATSManager

manager = ATSManager()

fetcher = manager.get_fetcher("greenhouse")

print("Greenhouse Fetcher:", type(fetcher).__name__)