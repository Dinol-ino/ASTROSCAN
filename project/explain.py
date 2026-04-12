import os
import json
from openai import OpenAI
from dotenv import load_dotenv
load_dotenv()

def run_explanation(detection_result: dict) -> str:
    """
    Takes the full detection + trajectory result dict from the pipeline
    and returns a plain-language explanation string from an LLM via OpenRouter.
    """

    client = OpenAI(
        base_url="https://openrouter.ai/api/v1",
        api_key=os.environ.get("OPENROUTER_API_KEY"),
    )

    prompt = f"""You are an astronomy assistant. Given the following space object 
detection result from the AstroScan satellite image analysis system, write a 
clear 3-paragraph explanation for a general audience.

Paragraph 1: What was detected and how confident the system is.
Paragraph 2: The object's speed and where it appears to be heading.
Paragraph 3: Whether this is scientifically significant and whether follow-up observation is recommended.

Keep the language simple. Avoid jargon. Be honest about uncertainty.

Detection data:
{json.dumps(detection_result, indent=2)}

Write only the 3 paragraphs. No headings, no bullet points."""

    response = client.chat.completions.create(
        model="openai/gpt-4o-mini",  # or any model from OpenRouter
        messages=[
            {"role": "system", "content": "You are a clear and concise astronomy assistant."},
            {"role": "user", "content": prompt}
        ],
        max_tokens=1000,
    )

    return response.choices[0].message.content