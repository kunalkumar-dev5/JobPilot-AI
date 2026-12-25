
import re

from app.schemas.resume_schema import ResumeSchema, ProjectSchema


KNOWN_SKILLS = [
    "Python", "Java", "C++", "JavaScript", "React",
    "Node.js", "Express", "PostgreSQL", "MySQL",
    "MongoDB", "HTML", "CSS", "Tailwind CSS",
    "Git", "Docker", "FastAPI", "Machine Learning",
    "Data Structures", "SQL"
]


MONTH_PATTERN = (
    r"Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|"
    r"Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:tember)?|"
    r"Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?"
)

DATE_PATTERN = re.compile(
    rf"\b(?:{MONTH_PATTERN})\s+\d{{4}}\b",
    re.IGNORECASE
)


def parse_resume_text(text: str) -> ResumeSchema:

    lines = [line.strip() for line in text.splitlines() if line.strip()]

    # Name
    name = None

    for line in lines[:5]:
        if (
            not re.search(r'@|https?://|www\.|[0-9]', line, re.IGNORECASE)
            and len(line.split()) <= 4
            and len(line) <= 50
        ):
            name = line
            break

    # Email
    email_match = re.search(r'[\w.+-]+@[\w-]+\.[\w.-]+', text)
    email = email_match.group(0) if email_match else None

    # Phone
    phone_match = re.search(
        r'(?<!\d)(?:\+91[\s-]?)?[6-9]\d{9}(?!\d)',
        text
    )
    phone = phone_match.group(0) if phone_match else None

    # Skills
    found_skills = []

    for skill in KNOWN_SKILLS:
        pattern = r'(?<!\w)' + re.escape(skill) + r'(?!\w)'

        if re.search(pattern, text, re.IGNORECASE):
            found_skills.append(skill)

    # Education
    education = []
    education_started = False

    for line in lines:
        if re.match(
            r'^(education|academic background|educational qualification|academic qualification)\s*:?',
            line,
            re.IGNORECASE
        ):
            education_started = True
            continue

        if education_started:
            if re.match(
                r'^(projects?|experience|work experience|professional experience|skills|certifications|achievements)\b',
                line,
                re.IGNORECASE
            ):
                break

            education.append(line)

    # Projects
    projects = []
    project_started = False
    current_project = None
    expecting_technologies = False

    for line in lines:

        if re.match(r'^projects?\b', line, re.IGNORECASE):
            project_started = True
            continue

        if not project_started:
            continue

        if re.match(
            r'^(education|experience|skills|certifications|achievements)\b',
            line,
            re.IGNORECASE
        ):
            break

        # Ignore date-only lines such as: Dec 2026 | Live | GitHub
        if DATE_PATTERN.match(line) and len(line.split()) <= 8:
            continue

        # Detect project title using the en dash or em dash separator
        is_project_header = (
            (" – " in line or " — " in line)
            and not line.startswith(("•", "-", "*"))
            and len(line) > 10
        )

        if is_project_header:

            if current_project:
                projects.append(current_project)

            # Remove date and links if they appear on the same line
            title = DATE_PATTERN.split(line)[0].strip()
            title = re.sub(r'\s*\|\s*.*$', '', title).strip()

            current_project = ProjectSchema(
                title=title,
                description=[],
                technologies=[]
            )

            expecting_technologies = True
            continue

        if current_project is None:
            continue

        # Extract technologies from the first line after project title
        if expecting_technologies and "," in line and not line.startswith(("•", "-", "*")):
            current_project.technologies = [
                item.strip()
                for item in line.split(",")
                if item.strip()
            ]
            expecting_technologies = False
            continue

        expecting_technologies = False

        # Extract bullet descriptions
        if line.startswith(("•", "-", "*")):
            description = line.lstrip("•-* ").strip()

            if description:
                current_project.description.append(description)

        else:
            # Join wrapped PDF lines to the previous description
            if current_project.description:
                current_project.description[-1] += " " + line

            elif not current_project.technologies:
                # Keep non-bullet content rather than losing it
                current_project.description.append(line)

    if current_project:
        projects.append(current_project)

    # Experience
    experience = []
    experience_started = False

    for line in lines:
        if re.match(
            r'^(experience|work experience|professional experience|internship|internships)\b',
            line,
            re.IGNORECASE
        ):
            experience_started = True
            continue

        if experience_started:
            if re.match(
                r'^(education|projects?|skills|certifications|achievements)\b',
                line,
                re.IGNORECASE
            ):
                break

            experience.append(line)

    return ResumeSchema(
        name=name,
        email=email,
        phone=phone,
        skills=found_skills,
        education=education,
        projects=projects,
        experience=experience
    )
