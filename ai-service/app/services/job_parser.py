
import re
from bs4 import BeautifulSoup


def parse_trakstar_job(html: str, job_url: str):
    """
    Extract job information from Trakstar career page HTML.
    """

    soup = BeautifulSoup(html, "html.parser")

    # Extract Open Graph metadata
    title_tag = soup.find("meta", property="og:title")
    description_tag = soup.find("meta", property="og:description")

    title = title_tag.get("content", "") if title_tag else ""

    raw_description = (
        description_tag.get("content", "")
        if description_tag
        else ""
    )

    # Extract job title
    job_title = title.replace(" at Browserstack", "").strip()

    # Clean description
    description = re.sub(r"\s+", " ", raw_description).strip()

    # Extract location
    location_match = re.search(
        r"Job Location:\s*([^\r\n]+)",
        raw_description,
        re.IGNORECASE
    )

    location = (
        location_match.group(1).strip()
        if location_match
        else None
    )

    # Extract experience
    experience_match = re.search(
        r"Experience\s*(\d+\+?\s*(?:years?|months?))",
        raw_description,
        re.IGNORECASE
    )

    experience = (
        experience_match.group(1)
        if experience_match
        else None
    )

    # Extract technical skills
    known_skills = [
        "Python", "Java", "C", "C++", "Ruby",
        "Groovy", "JavaScript", "Linux", "Windows",
        "Networking", "Automation", "Operating Systems"
    ]

    required_skills = []

    for skill in known_skills:
        pattern = r"\b" + re.escape(skill) + r"\b"

        if re.search(pattern, raw_description, re.IGNORECASE):
            required_skills.append(skill)

    # Return extracted job data
    return {
        "title": job_title,
        "company": "BrowserStack",
        "location": location,
        "description": description,
        "experience": experience,
        "job_url": job_url,
        "required_skills": required_skills
    }
