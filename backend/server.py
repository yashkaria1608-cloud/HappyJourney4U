from fastapi import FastAPI, APIRouter, HTTPException, UploadFile, File, Form
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List
import uuid
from datetime import datetime, timezone
import base64
import json
try:
    from google import genai
    from google.genai import types
except ImportError:
    genai = None


ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app without a prefix
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")


# Define Models
class StatusCheck(BaseModel):
    model_config = ConfigDict(extra="ignore")  # Ignore MongoDB's _id field
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    client_name: str
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class StatusCheckCreate(BaseModel):
    client_name: str

class FlyerRequest(BaseModel):
    prompt: str
    format: str = "instagram"

# Add your routes to the router instead of directly to app
@api_router.get("/")
async def root():
    return {"message": "Hello World"}

@api_router.post("/generate-flyer")
async def generate_flyer(request: FlyerRequest):
    if not genai:
        raise HTTPException(status_code=500, detail="google-genai package is not installed")
    
    api_key = os.environ.get('GEMINI_API_KEY')
    if not api_key:
        raise HTTPException(status_code=500, detail="GEMINI_API_KEY environment variable is not set")
    
    try:
        client = genai.Client(api_key=api_key)
        
        # 1. Enhance the user's prompt using Gemini text model
        system_instructions = f"""
You are an expert digital marketing designer for a premium travel agency named 'Happy Journey 4U'.
The user wants to create a marketing flyer. Their raw request/message is: "{request.prompt}"

Your task is to analyze this message and output a valid JSON object with exactly three keys:
1. "image_prompt": A highly detailed, vivid image generation prompt for the background artwork. It MUST describe a clean aesthetic. You MUST explicitly append this phrase to the end of your prompt: ", absolutely no text, no typography, no letters, no words, no watermarks, clean background only."
2. "flyer_title": A very short, punchy marketing headline derived from the user's message (e.g. "Summer Sale is LIVE!"). Do NOT use any Markdown (no ** or *).
3. "flyer_highlights": An array of short strings extracting EVERY SINGLE PIECE of information from the user's message. This includes all prices, dates, inclusions, features, AND any Calls to Action (CTAs) like "Call Now / WhatsApp to Book". Do NOT omit anything the user intends to show. Keep each string concise. Do NOT use any Markdown.

Respond ONLY with raw JSON, nothing else. No markdown formatting blocks like ```json.
"""
        enhanced_prompt_response = client.models.generate_content(
            model='gemini-2.5-flash',
            contents=system_instructions
        )
        
        raw_json_str = enhanced_prompt_response.text.strip()
        if raw_json_str.startswith("```json"):
            raw_json_str = raw_json_str[7:]
        if raw_json_str.endswith("```"):
            raw_json_str = raw_json_str[:-3]
            
        try:
            ai_data = json.loads(raw_json_str.strip())
            enhanced_prompt = ai_data.get("image_prompt", f"A beautiful travel background for {request.prompt}")
            flyer_title = ai_data.get("flyer_title", "Exclusive Travel Package")
            flyer_highlights = ai_data.get("flyer_highlights", [request.prompt[:50] + "..."])
        except json.JSONDecodeError:
            enhanced_prompt = f"A beautiful travel background for {request.prompt}"
            flyer_title = "Exclusive Travel Package"
            flyer_highlights = [request.prompt[:50] + "..."]
            
        logger.info(f"Original Prompt: {request.prompt}")
        logger.info(f"Enhanced Image Prompt: {enhanced_prompt}")
        logger.info(f"Title: {flyer_title}")

        # 2. Generate the image using the enhanced prompt
        aspect_ratio = "1:1" if request.format == "instagram" else "9:16"
        
        result = client.models.generate_images(
            model='imagen-4.0-generate-001',
            prompt=enhanced_prompt,
            config=types.GenerateImagesConfig(
                number_of_images=1,
                output_mime_type="image/jpeg",
                aspect_ratio=aspect_ratio,
            )
        )
        
        if not result.generated_images:
            raise HTTPException(status_code=500, detail="No images generated")
            
        image_bytes = result.generated_images[0].image.image_bytes
        encoded = base64.b64encode(image_bytes).decode('utf-8')
        
        return {
            "image_url": f"data:image/jpeg;base64,{encoded}",
            "flyer_title": flyer_title,
            "flyer_highlights": flyer_highlights
        }
        
    except Exception as e:
        logger.error(f"Error generating image: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


@api_router.post("/rebrand-flyer")
async def rebrand_flyer(image: UploadFile = File(...), format: str = Form("instagram")):
    """
    TRUE REBRAND: Keep the ORIGINAL image exactly as-is.
    Use Gemini Vision to detect where competitor logo & contact are,
    then return the original image + position hints so frontend
    can overlay Happy Journey 4U branding precisely.
    """
    if not genai:
        raise HTTPException(status_code=500, detail="google-genai package is not installed")

    api_key = os.environ.get('GEMINI_API_KEY')
    if not api_key:
        raise HTTPException(status_code=500, detail="GEMINI_API_KEY environment variable is not set")

    try:
        image_bytes = await image.read()
        mime_type = image.content_type or "image/jpeg"
        original_b64 = base64.b64encode(image_bytes).decode('utf-8')

        ai_client = genai.Client(api_key=api_key)

        # Gemini Vision: detect branding positions & extract content
        analysis_instruction = """
You are an expert at analyzing travel agency marketing flyers.
Analyze this flyer image and return a JSON object with EXACTLY these keys:

1. "logo_position": Where is the agency logo/name placed?
   MUST be one of: "top-left", "top-right", "top-center", "bottom-left", "bottom-right"

2. "contact_position": Where are the contact details / website shown?
   MUST be one of: "bottom", "bottom-left", "bottom-right", "top-left", "top-right"

3. "flyer_title": The main headline/title of this flyer (exact text as shown). No Markdown.

4. "flyer_content": An array of ALL important text items from the flyer —
   destinations, dates, prices, inclusions, CTAs, taglines. Copy them exactly. No Markdown.

5. "has_bottom_strip": true if the flyer has a distinct banner/strip at the very bottom for contact/website info, false otherwise.

Respond ONLY with raw JSON. No markdown code blocks.
"""

        vision_response = ai_client.models.generate_content(
            model='gemini-2.5-flash',
            contents=[
                types.Part.from_bytes(data=image_bytes, mime_type=mime_type),
                types.Part.from_text(text=analysis_instruction),
            ]
        )

        raw_json = vision_response.text.strip()
        if raw_json.startswith("```json"):
            raw_json = raw_json[7:]
        if raw_json.endswith("```"):
            raw_json = raw_json[:-3]

        try:
            ai_data = json.loads(raw_json.strip())
            logo_position    = ai_data.get("logo_position", "top-right")
            contact_position = ai_data.get("contact_position", "bottom")
            flyer_title      = ai_data.get("flyer_title", "")
            flyer_content    = ai_data.get("flyer_content", [])
            has_bottom_strip = ai_data.get("has_bottom_strip", True)
        except json.JSONDecodeError:
            logo_position    = "top-right"
            contact_position = "bottom"
            flyer_title      = ""
            flyer_content    = []
            has_bottom_strip = True

        logger.info(f"Rebrand — Logo@{logo_position} | Contact@{contact_position} | Strip:{has_bottom_strip}")

        return {
            "original_image": f"data:{mime_type};base64,{original_b64}",
            "logo_position": logo_position,
            "contact_position": contact_position,
            "flyer_title": flyer_title,
            "flyer_content": flyer_content,
            "has_bottom_strip": has_bottom_strip,
        }

    except Exception as e:
        logger.error(f"Error in rebrand-flyer: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


@api_router.post("/status", response_model=StatusCheck)
async def create_status_check(input: StatusCheckCreate):
    status_dict = input.model_dump()
    status_obj = StatusCheck(**status_dict)
    
    # Convert to dict and serialize datetime to ISO string for MongoDB
    doc = status_obj.model_dump()
    doc['timestamp'] = doc['timestamp'].isoformat()
    
    _ = await db.status_checks.insert_one(doc)
    return status_obj

@api_router.get("/status", response_model=List[StatusCheck])
async def get_status_checks():
    # Exclude MongoDB's _id field from the query results
    status_checks = await db.status_checks.find({}, {"_id": 0}).to_list(1000)
    
    # Convert ISO string timestamps back to datetime objects
    for check in status_checks:
        if isinstance(check['timestamp'], str):
            check['timestamp'] = datetime.fromisoformat(check['timestamp'])
    
    return status_checks

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', 'http://localhost:3000,https://www.happyjourney4u.co.in,https://happyjourney4u.co.in').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()

# Triggering reload to pick up the new API key