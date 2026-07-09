
import google.generativeai as genai
import pdfplumber
import json
import os
from dotenv import load_dotenv

# Load .env file
load_dotenv()

print("API KEY:", os.getenv("GEMINI_API_KEY"))
# Configure Gemini
genai.configure(
    api_key=os.getenv("GEMINI_API_KEY")
)


def extract_data(file):

    # Save uploaded PDF temporarily
    temp_pdf = "temp.pdf"
    file.save(temp_pdf)

    # Read PDF text
    text = ""

    with pdfplumber.open(temp_pdf) as pdf:

        for page in pdf.pages:

            page_text = page.extract_text()

            if page_text:
                text += page_text + "\n"

    # Prompt for Gemini
    prompt = f"""
Extract the following fields from this mortgage document.

Return ONLY valid JSON.

The JSON format should be:

[
  {{
    "ruleCode":"COOPERATIVE_CHECKBOX",
    "value":""
  }},
  {{
    "ruleCode":"VEHICLE_STORAGE",
    "value":""
  }},
  {{
    "ruleCode":"APPRAISER_FEE",
    "value":""
  }},
  {{
    "ruleCode":"ATTACHMENT_TYPE",
    "value":""
  }},
  {{
    "ruleCode":"BROADBAND_INTERNET_AVAILABLE",
    "value":""
  }},
  {{
    "ruleCode":"DISASTER_MITIGATION_COMMENTARY",
    "value":""
  }},
  {{
    "ruleCode":"KNOWN_EFFICIENCY_RATINGS",
    "value":""
  }}
]

Rules:

- Return ONLY JSON.
- Do NOT return markdown.
- Do NOT use ```json.
- Do NOT explain anything.
- If any field is missing, keep its value empty ("").

Mortgage Document:

{text}
"""

    # Gemini Model
    model = genai.GenerativeModel("gemini-2.5-flash")

    response = model.generate_content(prompt)

    result = response.text.strip()

    # Remove markdown if Gemini returns it
    result = result.replace("```json", "")
    result = result.replace("```", "").strip()

    # Convert JSON string to Python object
    data = json.loads(result)

    # Delete temporary PDF
    if os.path.exists(temp_pdf):
        os.remove(temp_pdf)

    return data