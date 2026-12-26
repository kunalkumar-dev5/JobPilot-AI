
import requests


BACKEND_API_URL = "http://localhost:5000/api/companies"


def get_all_companies():

    try:
        response = requests.get(
            BACKEND_API_URL,
            timeout=20
        )

        response.raise_for_status()

        result = response.json()

        if not result.get("success"):
            raise ValueError("Backend API returned unsuccessful response")

        return result.get("companies", [])

    except requests.RequestException as error:
        print(f"Company Fetch Error: {error}")
        return []
