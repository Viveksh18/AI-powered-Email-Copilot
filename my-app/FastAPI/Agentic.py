import operator
import os
from dotenv import load_dotenv
from typing import TypedDict, List, Optional, Literal, Annotated
from pydantic import BaseModel, Field
from langgraph.graph import StateGraph, START, END
from langgraph.types import Send
from langchain_groq import ChatGroq
from langchain_core.messages import SystemMessage, HumanMessage

# -------Load environment-------
load_dotenv()
GROQ_API_KEY = os.getenv("GROQ_API_KEY")

#---------LLM--------------
model = ChatGroq(
    model="llama-3.1-8b-instant",
    temperature=0,
    api_key=GROQ_API_KEY,

)


# -------Prompt-------

read_mail_prompt = """
You are an email parser.

Extract and return the following fields from the given email text:

- from_email  
- subject  
- body  

Rules:
- Output only valid JSON  
- Use null if a field is missing  
- Remove signatures, disclaimers, and quoted replies from the body  
- Do NOT add any explanation or extra text  

Email Text:
\"\"\"
{email}
\"\"\"
"""


classify_prompt = """You are an email classification system.

Your task:
1. Classify the email into exactly ONE category.
2. Detect the dominant tone of the email.

Category options:
["spam","promotions","work","personal","finance","social","updates",
 "subscriptions","security","education","government","job","travel","health"]

Tone options:
["Professional","Formal","Friendly","Assertive",
 "Persuasive","Polite","Apologetic",
 "Appreciative","Urgent","Diplomatic","Enthusiastic"]

Use these rules for category:

- spam → scams, fake rewards, threats, urgency, credential requests
- promotions → discounts, sales, ads, coupons
- work → meetings, tasks, office, deadlines
- personal → casual, family, friends
- finance → OTP, transactions, bills, bank alerts
- social → social media activity, logins, likes
- updates → order, booking, shipping, delivery status
- subscriptions → newsletters, recurring content
- security → password reset, suspicious login, verification
- education → school, exams, courses, results
- government → tax, Aadhaar, driving, official notices
- job → interviews, offers, recruitment
- travel → flight, hotel, ticket, boarding pass
- health → reports, appointments, prescriptions

Use these tone rules:

- Professional → structured, neutral business communication
- Formal → very respectful, official language
- Friendly → warm, conversational tone
- Assertive → confident, direct, action-oriented
- Persuasive → promotional, convincing language
- Polite → respectful requests or reminders
- Apologetic → expresses regret or apology
- Appreciative → gratitude or thanks
- Urgent → time-sensitive, immediate action required
- Diplomatic → neutral, conflict-avoiding
- Enthusiastic → excited, highly positive tone

Output format:
Return ONLY valid JSON:
{{
  "label": "<category>",
  "tone": "<tone>"
}}

Do NOT explain.
Do NOT add extra text.

Email:
From: {from_email}
Subject: {subject}
Body: {body}
"""

reply_decision_prompt = """
You are an email response policy engine.

Your task is to decide whether the AI should WRITE A REPLY or IGNORE the email,
based ONLY on the email category.

Allowed categories:
["spam","promotions","work","personal","finance","social","updates",
 "subscriptions","security","education","government","job","travel","health"]

Rules:

- spam → IGNORE
- promotions → IGNORE
- social → IGNORE
- subscriptions → IGNORE
- updates → IGNORE

- work → WRITE
- personal → WRITE
- finance → WRITE
- security → WRITE
- education → WRITE
- government → WRITE
- job → WRITE
- travel → WRITE
- health → WRITE

Output ONLY one of the following:
- "True" = "write" 
- "False" = "ignore"

Email Category: {label}
"""


writer_prompt = """
You are an advanced AI email writing assistant.

Your task is to write a professional reply email based on the original email content and the selected tone.

Recipient email address: {recipient_email}
Selected Tone: {tone}
Original email body:
{body}

INSTRUCTIONS:

1. Carefully analyze the original email’s intent.
2. Write a clear, relevant, and context-aware reply.
3. Strictly adapt the writing style to the selected tone.
4. Generate a concise and relevant subject line.
5. Address the recipient appropriately.
6. Keep the response structured in paragraphs.
7. Do NOT repeat the original email unnecessarily.
8. Do NOT add unrelated information.
9. Maintain tone consistency throughout.
10. End with a professional closing and placeholder name.

TONE GUIDELINES:

- Professional → Structured, neutral, business-appropriate.
- Formal → Highly respectful, official language, no contractions.
- Friendly → Warm, conversational yet respectful.
- Assertive → Confident, direct, action-oriented.
- Persuasive → Convincing and benefit-focused.
- Polite → Courteous and respectful, soft requests.
- Apologetic → Express regret and responsibility.
- Appreciative → Express gratitude clearly.
- Urgent → Emphasize time-sensitivity.
- Diplomatic → Neutral, tactful.
- Enthusiastic → Energetic yet professional.

OUTPUT FORMAT (STRICTLY FOLLOW):

To: {recipient_email}
Subject: <Generated Subject Line>

Dear <Appropriate Greeting>,

<Email body in properly spaced paragraphs>

<Professional closing>,
[Your Name]

IMPORTANT:
- Output ONLY the email.
- Do NOT include explanations.
- Do NOT include extra commentary.
- Do NOT include markdown formatting.
"""

# ------Graph State-----

class Read_Mail(BaseModel):
    from_email: str
    subject: Optional[str] = None
    body: Optional[str] = None

class Mail_Type(BaseModel):
    label: Literal[
        "spam","promotions","work","personal","finance","social","updates",
        "subscriptions","security","education","government","job","travel","health"
    ] = Field(description="Single email category based on content and intent")
    tone: Literal[
        "Professional", "Formal", "Friendly", "Assertive", 
        "Persuasive", "Polite", "Apologetic", 
        "Appreciative", "Urgent", "Diplomatic", "Enthusiastic"
        ] = Field(description="Defines the communication style of the email "
        "(e.g., Professional, Formal, Friendly, Assertive).")
  
class ReplyDecision(BaseModel):
    action: Literal["True", "False"]

class Write_Email(BaseModel):
    recipient_email: str       
    subject: str  
    body: str 

class Email_State(TypedDict):
    email: str
    read_email: Optional[Read_Mail]
    history: Annotated[List[str], operator.add]
    mail_type: Optional[Mail_Type]
    reply_decision : Optional[ReplyDecision]
    reply: Optional[Write_Email]
    


# --------Node-------

# Node for read the mail and extract email address, subject and body
def read_mail(state: Email_State) -> dict:
    extractor = model.with_structured_output(Read_Mail)

    prompt = read_mail_prompt.format(email=state["email"])

    decision = extractor.invoke(
        [
            SystemMessage(content=prompt),
            HumanMessage(content="Extract now.")
        ]
    )

    return {"read_email": decision}

# Node for check type of mail
def check_mail(state: Email_State) -> dict:
    extractor = model.with_structured_output(Mail_Type)

    prompt = classify_prompt.format(
        from_email = state["read_email"].from_email,
        subject = state["read_email"].subject or "",
        body = state["read_email"].body or ""
    )

    decision = extractor.invoke(
        [
            SystemMessage(content=prompt),
            HumanMessage(content="Classify the mail type and tone")
        ]
    )
    return {
        "mail_type": decision
    }

# Node for check reply is necessary or not
def reply_decision(state: Email_State) -> dict:
    extractor = model.with_structured_output(ReplyDecision)

    decision = extractor.invoke(
        [
            SystemMessage(
                content=reply_decision_prompt.format(
                    label=state["mail_type"].label
                )
            ),
            HumanMessage(content="Decide using mail type")
        ]
    )

    return {
        "reply_decision": decision
    }

# Node for decide to write mail or not
def router_decision(state: Email_State) -> str | object:
    if state.get("reply_decision") and state["reply_decision"].action == "True":
        return "write_mail"
    return END


# Node for write a mail 
def write_mail(state : Email_State) -> dict:
    extractor= model.with_structured_output(Write_Email)

    writer_prompt_filled = writer_prompt.format(
        recipient_email= state["read_email"].from_email,
        body = state["read_email"].body,
        tone = state["mail_type"].tone
    )

    writer = extractor.invoke(
        [
            SystemMessage(content=writer_prompt_filled),
            HumanMessage(content="Write a reply mail according to previous mail")
        ]
    )

    return{"reply":writer}

# -------Graph-------
graph = StateGraph(Email_State)

graph.add_node("read_mail",read_mail)
graph.add_node("check_mail",check_mail)
graph.add_node("reply_decision",reply_decision)
graph.add_node("write_mail",write_mail)

graph.add_edge(START, "read_mail")
graph.add_edge("read_mail", "check_mail")
graph.add_edge("check_mail", "reply_decision")
graph.add_conditional_edges(
    "reply_decision",
    router_decision,
    {"write_mail": "write_mail", END: END}
)

graph.add_edge("write_mail", END)


app = graph.compile()


def run_email_agent(email: str):
    return app.invoke({
        "email": email,
        "read_email": None,
        "history": [],
        "mail_type": None,
        "reply_decision": None,
        "reply": None
    })


if __name__ == "__main__":

    test_email = """
Subject : Official Prize Award Notification – International Lottery Program
Dear Mr. Ram,

We are pleased to inform you that you have been selected as a Grand Prize Winner in the 2026 International Global Email Lottery Program.

After a randomized electronic selection process conducted among millions of email addresses worldwide, your email ID was chosen as one of the lucky recipients of this exclusive promotional award.

**Award Details:**

Prize Category: Grand Prize Winner
Cash Reward: USD 2,500,000.00
Bonus Reward: Luxury Vehicle (International Delivery)
Award Reference Number: IGLP/2026/7742XQ
Claim Deadline: Within 48 Hours

This lottery program was conducted through an automated online ballot system. No ticket purchase was required, as selection was based on active email registration.

To proceed with your claim verification process, kindly provide the following details:

* Full Name
* Residential Address
* Mobile Number
* Nationality
* Occupation
* Age

Upon verification of your details, our Prize Disbursement Department will issue the official claim certificate and provide instructions for secure fund transfer.

Please confirm your intention to claim this award by replying to this email within 48 hours. Failure to respond within the stated timeframe may result in forfeiture of the prize.

We look forward to your prompt response and extend our sincere congratulations on this remarkable achievement.

Warm regards,
Daniel Morgan
Claims Director
International Global Lottery Program
[claims@iglobal-awards.com](mailto:claims@iglobal-awards.com)
    """

    result = run_email_agent(test_email)

    if result.get("reply"):
        reply = result["reply"]
        print("Recipient :", reply.recipient_email)
        print("Subject :", reply.subject)
        print("Body :\n", reply.body)

    else:
        print("No reply needed.")



               
      
     