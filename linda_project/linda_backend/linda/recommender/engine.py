from google import genai
import os

# Initialize the GenAI client with your API key securely via environment variable (recommended)
client = genai.Client(api_key=os.getenv("GEMINI_API_KEY"))

def ask_ai(question, df):
    prompt = f"""
    You are a pandas assistant.
    The dataframe has these columns: {list(df.columns)}.
    Translate the user question into a valid single-line Pandas expression
    using 'df'. Be case-insensitive with column names.
    Only output the code, no explanation.
    Question: {question}
    """

    response = client.models.generate_content(
        model="models/gemini-2.0-flash",
        parameters={
            "temperature": 0.7,
            "maxOutputTokens": 256,
            "topP": 0.8,
            "topK": 40,
            "content": prompt
        }
    )

    code = response.candidates[0].content.strip()

    if code.startswith("```"):
        code = code.strip("`")
    code_lines = [line.strip() for line in code.splitlines()
                  if line.strip() and not line.strip().startswith('#')]
    valid_code = ''
    for line in code_lines:
        if line.lower() in ['python', 'pandas', 'code']:
            continue
        valid_code = line
        break
    return valid_code

