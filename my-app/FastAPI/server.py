from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from Agentic import run_email_agent
import traceback
import re

app = FastAPI(title="Email AI API")

# -------- CORS --------
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# -------- Request Model --------
class EmailRequest(BaseModel):
    email: str

# -------- Helpers --------
def clean_email_text(text: str) -> str:
    if not text:
        return ""

    # Remove HTML tags
    text = re.sub(r"<[^>]*>", " ", text)

    # Normalize spaces
    text = re.sub(r"\s+", " ", text).strip()

    # Limit size to avoid overload
    return text[:5000]

# -------- Health Route --------
@app.get("/")
def home():
    return {
        "success": True,
        "message": "FastAPI Email AI server is running"
    }

# -------- Process Email Route --------
@app.post("/process-email")
def process_email(req: EmailRequest):
    try:
        email_text = clean_email_text(req.email)

        if not email_text:
            return {
                "success": False,
                "error": "Empty email content"
            }

        print("\n----- Incoming Email Request -----")
        print(email_text[:500])
        print("----- End Preview -----\n")

        result = run_email_agent(email_text)

        if not result:
            return {
                "success": False,
                "error": "Agent returned empty result"
            }

        read_email = result.get("read_email")
        mail_type = result.get("mail_type")
        reply_decision = result.get("reply_decision")
        reply = result.get("reply")

        response_data = {
            "success": True,
            "classification": {
                "label": getattr(mail_type, "label", None) if mail_type else None,
                "tone": getattr(mail_type, "tone", None) if mail_type else None,
            },
            "reply_decision": getattr(reply_decision, "action", None) if reply_decision else None,
            "reply": {
                "recipient_email": getattr(reply, "recipient_email", None),
                "subject": getattr(reply, "subject", None),
                "body": getattr(reply, "body", None),
            } if reply else None
        }

        print("----- AI Response -----")
        print(response_data)
        print("----- End Response -----\n")

        return response_data

    except Exception as e:
        print("\n🔥 ERROR in /process-email")
        print("Error message:", str(e))
        print("Traceback:")
        traceback.print_exc()

        return {
            "success": False,
            "error": str(e)
        }