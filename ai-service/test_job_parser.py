
from app.services.job_parser import parse_trakstar_job

# Sample BrowserStack HTML

html = """
<html>
<head>
<meta property="og:title"
content="Software Developer at Browserstack" />

<meta property="og:description"
content="
Position: Software Developer
Job Location: Mumbai
Job Description:
Good experience in Python, Ruby and Groovy.
Knows C and Java.
Good knowledge of Windows and Linux operating systems.
Networking and Automation concepts.
Experience 4+ years
" />
</head>
</html>
"""


result = parse_trakstar_job(
    html,
    "https://browserstack.hire.trakstar.com/jobs/fk0igm/"
)

print("\n===== JOB PARSER RESULT =====\n")

for key, value in result.items():
    print(f"{key}: {value}")
