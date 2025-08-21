from fastapi import FastAPI, HTTPException, Depends, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from pydantic import BaseModel, EmailStr, Field
from typing import Optional, List, Dict, Any
from datetime import datetime, timedelta
import os
import uuid
from motor.motor_asyncio import AsyncIOMotorClient
from pymongo.errors import DuplicateKeyError
import jwt
from passlib.context import CryptContext
import logging
import asyncio
import fal_client

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = FastAPI(title="FitTogether API", version="1.0.0")

# CORS Configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:3001", "http://127.0.0.1:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Security
security = HTTPBearer()
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
SECRET_KEY = os.getenv("JWT_SECRET_KEY", "your-secret-key-change-in-production")
ALGORITHM = "HS256"

# Configure FAL client
FAL_KEY = os.getenv("FAL_KEY")
if FAL_KEY:
    os.environ["FAL_KEY"] = FAL_KEY

# Database Configuration
MONGO_URL = os.getenv("MONGO_URL", "mongodb://localhost:27017")
DATABASE_NAME = os.getenv("DB_NAME", "fittogether")

# Initialize MongoDB client with connection pooling
client = AsyncIOMotorClient(
    MONGO_URL,
    maxPoolSize=100,
    minPoolSize=10,
    connectTimeoutMS=30000,
    socketTimeoutMS=30000
)
database = client[DATABASE_NAME]

# Update the startup event
@app.on_event("startup")
async def startup_db_client():
    try:
        # Test connection
        await client.admin.command('ping')
        
        # Create indexes
        await database.users.create_index([("email", 1)], unique=True)
        await database.progress.create_index([("user_id", 1), ("challenge_id", 1)])
        await database.daily_progress.create_index([
            ("user_id", 1), 
            ("challenge_id", 1), 
            ("date", 1)
        ])
        
        logger.info("Successfully connected to MongoDB and verified indexes")
    except Exception as e:
        logger.error(f"Database startup error: {e}")
        raise

@app.on_event("shutdown")
async def shutdown_db_client():
    global client
    if client:
        client.close()
        logger.info("Disconnected from MongoDB")

# Exception handler
@app.exception_handler(Exception)
async def general_exception_handler(request, exc):
    logger.error(f"Unhandled exception: {str(exc)}", exc_info=True)
    return JSONResponse(
        status_code=500,
        content={"detail": "Internal server error"}
    )

# Pydantic Models
class UserCreate(BaseModel):
    email: EmailStr
    password: str = Field(..., min_length=6)
    full_name: str = Field(..., min_length=2)
    age_group: str = Field(..., pattern="^(kids|youth|adults|seniors)$")
    fitness_level: str = Field(..., pattern="^(beginner|intermediate|advanced)$")

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class UserResponse(BaseModel):
    user_id: str
    email: str
    full_name: str
    age_group: str
    fitness_level: str
    created_at: datetime

class ChallengeCreate(BaseModel):
    name: str = Field(..., min_length=3)
    description: str
    goal_type: str = Field(..., pattern="^(steps|workouts|hydration|sleep|cycling|yoga|strength)$")
    target_value: int = Field(..., gt=0)
    duration_days: int = Field(..., gt=0, le=365)
    age_groups: List[str] = Field(..., min_items=1)
    difficulty_level: str = Field(..., pattern="^(easy|medium|hard)$")

class ChallengeResponse(BaseModel):
    challenge_id: str
    name: str
    description: str
    goal_type: str
    target_value: int
    duration_days: int
    age_groups: List[str]
    difficulty_level: str
    created_at: datetime
    participants_count: int = 0
    is_joined: bool = False

class ProgressLog(BaseModel):
    challenge_id: str
    value: float = Field(..., ge=0)
    notes: Optional[str] = None

class ProgressResponse(BaseModel):
    progress_id: str
    user_id: str
    challenge_id: str
    date: datetime
    value: float
    notes: Optional[str] = None
    completion_percentage: float

class HealthWarning(BaseModel):
    warning_id: str
    user_id: str
    challenge_id: str
    warning_type: str
    message: str
    severity: str
    age_specific_risks: List[str]
    created_at: datetime
    warning_image_url: Optional[str] = None

class ImageGenerationRequest(BaseModel):
    prompt: str
    style: Optional[str] = "medical illustration"

# Age-specific exercise guidelines (based on NCBI and WHO recommendations)
EXERCISE_GUIDELINES = {
    "kids": {
        "age_range": "5-12 years",
        "daily_minutes": "At least 60 minutes of moderate to vigorous physical activity daily",
        "activities": [
            "Active play (running, jumping, climbing)",
            "Sports (soccer, basketball, swimming)",
            "Dance and movement games",
            "Bike riding and playground activities"
        ],
        "strength_frequency": "Muscle-strengthening activities 3 days per week",
        "balance_frequency": "Encourage activities that develop coordination"
    },
    "youth": {
        "age_range": "13-17 years",
        "daily_minutes": "At least 60 minutes of moderate to vigorous physical activity daily",
        "activities": [
            "Team sports (basketball, soccer, volleyball)",
            "Running, cycling, or swimming",
            "Strength training with bodyweight or light weights",
            "Yoga or martial arts"
        ],
        "strength_frequency": "Muscle-strengthening activities 3 days per week",
        "balance_frequency": "Sports and activities that improve coordination"
    },
    "adults": {
        "age_range": "18-64 years",
        "weekly_aerobic": "150-300 minutes moderate or 75-150 minutes vigorous activity",
        "activities": [
            "Brisk walking, jogging, or cycling",
            "Swimming or water aerobics",
            "Strength training with weights or resistance bands",
            "Yoga or Pilates for flexibility"
        ],
        "strength_frequency": "Muscle-strengthening activities 2+ days per week"
    },
    "seniors": {
        "age_range": "65+ years",
        "weekly_aerobic": "150 minutes moderate activity or as able",
        "activities": [
            "Walking, water aerobics, or dancing",
            "Chair yoga or tai chi",
            "Light strength training with bands or weights",
            "Balance exercises (standing on one foot, heel-to-toe walk)"
        ],
        "strength_frequency": "Muscle-strengthening activities 2+ days per week",
        "balance_frequency": "Balance activities 3+ days per week"
    }
}

# Utility Functions
def hash_password(password: str) -> str:
    return pwd_context.hash(password)

def verify_password(plain_password: str, hashed_password: str) -> bool:
    return pwd_context.verify(plain_password, hashed_password)

def create_access_token(data: dict, expires_delta: Optional[timedelta] = None):
    to_encode = data.copy()
    if expires_delta:
        expire = datetime.utcnow() + expires_delta
    else:
        expire = datetime.utcnow() + timedelta(days=7)
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt

async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    try:
        payload = jwt.decode(credentials.credentials, SECRET_KEY, algorithms=[ALGORITHM])
        user_id: str = payload.get("sub")
        if user_id is None:
            raise HTTPException(status_code=401, detail="Invalid authentication credentials")
        
        user = await database.users.find_one({"user_id": user_id})
        if user is None:
            raise HTTPException(status_code=401, detail="User not found")
        
        return user
    except jwt.PyJWTError:
        raise HTTPException(status_code=401, detail="Invalid authentication credentials")

async def generate_health_warning_image(age_group: str, warning_type: str, severity: str) -> Optional[str]:
    """Generate health warning image using FAL.ai"""
    if not FAL_KEY:
        logger.warning("FAL_KEY not configured, skipping image generation")
        return None
    
    try:
        prompts = {
            "kids": {
                "low": "Colorful, friendly illustration showing a child looking tired at school, educational style, not scary, motivational poster style",
                "medium": "Child-friendly medical illustration showing importance of exercise for growing bodies, cartoon style, educational poster",
                "high": "Educational illustration for children about healthy habits vs unhealthy habits, bright colors, encouraging tone"
            },
            "youth": {
                "low": "Modern illustration of teenager looking stressed with books, clean medical illustration style, motivational",
                "medium": "Educational infographic showing youth fitness benefits, modern design, inspiring and positive",
                "high": "Professional health poster about youth fitness importance, clean design, motivational message"
            },
            "adults": {
                "low": "Professional medical illustration showing office worker with back pain, clean style, educational",
                "medium": "Healthcare infographic about adult fitness and chronic disease prevention, professional medical style",
                "high": "Medical illustration showing cardiovascular health risks, professional healthcare poster style"
            },
            "seniors": {
                "low": "Gentle medical illustration showing senior with mobility concerns, respectful and encouraging tone",
                "medium": "Healthcare illustration about senior fitness and independence, positive and dignified style",
                "high": "Professional medical poster about healthy aging and activity, respectful medical illustration"
            }
        }
        
        prompt = prompts.get(age_group, prompts["adults"]).get(severity, prompts["adults"]["low"])
        
        handler = await fal_client.submit_async(
            "fal-ai/flux/dev",
            arguments={"prompt": prompt}
        )
        
        result = await handler.get()
        
        if result and "images" in result and len(result["images"]) > 0:
            return result["images"][0]["url"]
        
        return None
        
    except Exception as e:
        logger.error(f"Image generation failed: {e}")
        return None

def generate_health_warnings(age_group: str, missed_days: int, goal_type: str) -> Dict[str, Any]:
    """Generate age-specific health warnings for missed fitness activities"""
    
    warnings = {
        "kids": {
            "low": {
                "message": "Missing physical activity can affect your child's growth and energy levels.",
                "risks": ["Reduced bone strength", "Lower concentration in school", "Sleep difficulties", "Mood changes"],
                "severity": "low"
            },
            "medium": {
                "message": "Extended inactivity may impact your child's physical and mental development.",
                "risks": ["Childhood obesity risk", "Weakened muscles", "Poor posture development", "Social isolation"],
                "severity": "medium"
            },
            "high": {
                "message": "Prolonged inactivity poses serious risks to your child's healthy development.",
                "risks": ["Increased risk of type 2 diabetes", "Cardiovascular health concerns", "Delayed motor skills", "Academic performance decline"],
                "severity": "high"
            }
        },
        "youth": {
            "low": {
                "message": "Skipping workouts can affect your energy levels and academic performance.",
                "risks": ["Increased stress levels", "Poor sleep quality", "Reduced focus", "Lower self-esteem"],
                "severity": "low"
            },
            "medium": {
                "message": "Lack of regular exercise may impact your physical and mental well-being.",
                "risks": ["Weight gain", "Muscle weakness", "Anxiety increase", "Social withdrawal"],
                "severity": "medium"
            },
            "high": {
                "message": "Extended inactivity can lead to serious health and lifestyle consequences.",
                "risks": ["Depression risk", "Metabolic syndrome", "Poor body image", "Academic decline"],
                "severity": "high"
            }
        },
        "adults": {
            "low": {
                "message": "Missing exercise sessions can affect your daily energy and productivity.",
                "risks": ["Increased fatigue", "Stress buildup", "Back pain", "Sleep disruption"],
                "severity": "low"
            },
            "medium": {
                "message": "Irregular physical activity may increase health risks and affect work performance.",
                "risks": ["High blood pressure", "Weight gain", "Joint stiffness", "Mood swings"],
                "severity": "medium"
            },
            "high": {
                "message": "Prolonged sedentary lifestyle significantly increases chronic disease risks.",
                "risks": ["Heart disease", "Type 2 diabetes", "Stroke risk", "Chronic back pain", "Depression"],
                "severity": "high"
            }
        },
        "seniors": {
            "low": {
                "message": "Reduced activity can affect your mobility and independence.",
                "risks": ["Muscle weakness", "Balance issues", "Joint stiffness", "Isolation feelings"],
                "severity": "low"
            },
            "medium": {
                "message": "Lack of exercise may accelerate age-related health decline.",
                "risks": ["Bone density loss", "Fall risk increase", "Cognitive decline", "Circulation problems"],
                "severity": "medium"
            },
            "high": {
                "message": "Extended inactivity poses serious risks to your health and independence.",
                "risks": ["Osteoporosis", "Dementia risk", "Heart failure", "Loss of independence", "Severe mobility issues"],
                "severity": "high"
            }
        }
    }
    
    # Determine severity based on missed days
    if missed_days <= 2:
        severity_level = "low"
    elif missed_days <= 5:
        severity_level = "medium"
    else:
        severity_level = "high"
    
    warning_data = warnings.get(age_group, warnings["adults"])[severity_level]
    
    return {
        "warning_type": f"missed_{goal_type}",
        "message": warning_data["message"],
        "severity": warning_data["severity"],
        "age_specific_risks": warning_data["risks"],
        "missed_days": missed_days,
        "goal_type": goal_type
    }

# API Endpoints
@app.get("/")
async def root():
    return {"message": "FitTogether API is running. See /docs"}

@app.get("/api/health")
async def health_check():
    return {"status": "healthy", "timestamp": datetime.utcnow()}

@app.post("/api/auth/register")
async def register_user(user: UserCreate):
    try:
        # Check if email already exists
        existing_user = await database.users.find_one({"email": user.email.lower()})
        if existing_user:
            raise HTTPException(
                status_code=400,
                detail="Email already registered"
            )
            
        if user.fitness_level not in ["beginner", "intermediate", "advanced"]:
            raise HTTPException(
                status_code=400,
                detail="Invalid fitness level. Must be one of: beginner, intermediate, advanced"
            )

        # Check if email already exists
        existing_user = await database.users.find_one({"email": user.email.lower()})
        if existing_user:
            raise HTTPException(
                status_code=400,
                detail="Email already registered"
            )

        # Hash the password
        try:
            hashed_password = pwd_context.hash(user.password)
        except Exception as e:
            logger.error(f"Password hashing failed: {str(e)}")
            raise HTTPException(
                status_code=500,
                detail="Password hashing failed. Please try again."
            )
        
        
        # Create user document
        user_doc = {
            "user_id": str(uuid.uuid4()),
            "email": user.email.lower(),  # Store email in lowercase
            "password": hashed_password,
            "full_name": user.full_name,
            "age_group": user.age_group,
            "fitness_level": user.fitness_level,
            "created_at": datetime.utcnow()
        }
        
        # Insert into database
        try:
            await database.users.insert_one(user_doc)
        except DuplicateKeyError:
            raise HTTPException(
                status_code=400,
                detail="Email already registered"
            )
    
        # Generate token
        access_token = create_access_token({"sub": user_doc["user_id"]})
    
        return {
            "access_token": access_token,
            "token_type": "bearer",
            "user_id": user_doc["user_id"]
        }
    except Exception as e:
        logger.error(f"Registration error: {e}", exc_info=True)
        raise HTTPException(status_code=500, detail="Failed to register user")

@app.post("/api/auth/login", response_model=Dict[str, str])
async def login_user(user: UserLogin):
    try:
        db_user = await database.users.find_one({"email": user.email.lower()})
        
        if not db_user or not verify_password(user.password, db_user["password"]):
            raise HTTPException(status_code=401, detail="Invalid email or password")
        
        access_token = create_access_token(data={"sub": db_user["user_id"]})
        
        return {
            "access_token": access_token,
            "token_type": "bearer",
            "user_id": db_user["user_id"]
        }
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Login error: {e}", exc_info=True)
        raise HTTPException(status_code=500, detail="Login failed")

@app.get("/api/auth/me", response_model=UserResponse)
async def get_current_user_info(current_user=Depends(get_current_user)):
    return UserResponse(
        user_id=current_user["user_id"],
        email=current_user["email"],
        full_name=current_user["full_name"],
        age_group=current_user["age_group"],
        fitness_level=current_user["fitness_level"],
        created_at=current_user["created_at"]
    )

@app.get("/api/exercise-guidelines/{age_group}")
async def get_exercise_guidelines(age_group: str):
    """Get age-specific exercise guidelines based on NCBI recommendations"""
    if age_group not in EXERCISE_GUIDELINES:
        raise HTTPException(status_code=404, detail="Age group not found")
    
    return {
        "age_group": age_group,
        "guidelines": EXERCISE_GUIDELINES[age_group],
        "source": "National Center for Biotechnology Information (NCBI) and WHO recommendations"
    }

@app.post("/api/challenges", response_model=ChallengeResponse)
async def create_challenge(challenge: ChallengeCreate, current_user=Depends(get_current_user)):
    try:
        challenge_id = str(uuid.uuid4())
        
        challenge_doc = {
            "challenge_id": challenge_id,
            "name": challenge.name,
            "description": challenge.description,
            "goal_type": challenge.goal_type,
            "target_value": challenge.target_value,
            "duration_days": challenge.duration_days,
            "age_groups": challenge.age_groups,
            "difficulty_level": challenge.difficulty_level,
            "created_by": current_user["user_id"],
            "created_at": datetime.utcnow(),
            "participants": []
        }
        
        await database.challenges.insert_one(challenge_doc)
        
        return ChallengeResponse(
            challenge_id=challenge_id,
            name=challenge.name,
            description=challenge.description,
            goal_type=challenge.goal_type,
            target_value=challenge.target_value,
            duration_days=challenge.duration_days,
            age_groups=challenge.age_groups,
            difficulty_level=challenge.difficulty_level,
            created_at=challenge_doc["created_at"],
            participants_count=0,
            is_joined=False
        )
        
    except Exception as e:
        logger.error(f"Challenge creation error: {e}", exc_info=True)
        raise HTTPException(status_code=500, detail="Failed to create challenge")

@app.get("/api/challenges", response_model=List[ChallengeResponse])
async def get_challenges(age_group: Optional[str] = None, difficulty: Optional[str] = None, current_user=Depends(get_current_user)):
    try:
        filter_query = {}
        
        if age_group:
            filter_query["age_groups"] = {"$in": [age_group]}
        
        if difficulty:
            filter_query["difficulty_level"] = difficulty
        
        challenges = await database.challenges.find(filter_query).to_list(100)
        
        result = []
        for challenge in challenges:
            participants_count = len(challenge.get("participants", []))
            is_joined = current_user["user_id"] in challenge.get("participants", [])
            
            result.append(ChallengeResponse(
                challenge_id=challenge["challenge_id"],
                name=challenge["name"],
                description=challenge["description"],
                goal_type=challenge["goal_type"],
                target_value=challenge["target_value"],
                duration_days=challenge["duration_days"],
                age_groups=challenge["age_groups"],
                difficulty_level=challenge["difficulty_level"],
                created_at=challenge["created_at"],
                participants_count=participants_count,
                is_joined=is_joined
            ))
        
        return result
        
    except Exception as e:
        logger.error(f"Get challenges error: {e}", exc_info=True)
        raise HTTPException(status_code=500, detail="Failed to fetch challenges")

@app.post("/api/challenges/{challenge_id}/join")
async def join_challenge(challenge_id: str, current_user=Depends(get_current_user)):
    try:
        challenge = await database.challenges.find_one({"challenge_id": challenge_id})
        
        # If challenge not found, check if it's a static challenge and create it
        if not challenge:
            # Static challenge definitions (should match your frontend)
            static_challenges = {
                "kids-1": {
                    "name": "Jump Rope Jam",
                    "description": "Jump rope for 10 minutes every day for a week.",
                    "goal_type": "minutes",
                    "target_value": 10,
                    "duration_days": 7,
                    "age_groups": ["kids"],
                    "difficulty_level": "easy",
                },
                "kids-2": {
                    "name": "Playground Explorer",
                    "description": "Try 3 new playground activities this week.",
                    "goal_type": "activities",
                    "target_value": 3,
                    "duration_days": 7,
                    "age_groups": ["kids"],
                    "difficulty_level": "easy",
                },
                "youth-1": {
                    "name": "Teen HIIT Sprint",
                    "description": "Complete a 15-minute HIIT workout 3 times this week.",
                    "goal_type": "workouts",
                    "target_value": 3,
                    "duration_days": 7,
                    "age_groups": ["youth"],
                    "difficulty_level": "medium",
                },
                "youth-2": {
                    "name": "Steps to Success",
                    "description": "Walk 8,000 steps daily for 10 days.",
                    "goal_type": "steps",
                    "target_value": 8000,
                    "duration_days": 10,
                    "age_groups": ["youth"],
                    "difficulty_level": "medium",
                },
                "adults-1": {
                    "name": "Morning Run Streak",
                    "description": "Run or jog every morning for 2 weeks.",
                    "goal_type": "workouts",
                    "target_value": 14,
                    "duration_days": 14,
                    "age_groups": ["adults"],
                    "difficulty_level": "medium",
                },
                "adults-2": {
                    "name": "Strength Builder",
                    "description": "Complete 5 strength training sessions in 10 days.",
                    "goal_type": "workouts",
                    "target_value": 5,
                    "duration_days": 10,
                    "age_groups": ["adults"],
                    "difficulty_level": "hard",
                },
                "seniors-1": {
                    "name": "Gentle Yoga Week",
                    "description": "Do 20 minutes of chair yoga daily for a week.",
                    "goal_type": "minutes",
                    "target_value": 20,
                    "duration_days": 7,
                    "age_groups": ["seniors"],
                    "difficulty_level": "easy",
                },
                "seniors-2": {
                    "name": "Walking Group",
                    "description": "Join a group walk 3 times this week.",
                    "goal_type": "workouts",
                    "target_value": 3,
                    "duration_days": 7,
                    "age_groups": ["seniors"],
                    "difficulty_level": "easy",
                }
            }
            
            # Check if it's a static challenge
            static = static_challenges.get(challenge_id)
            if static:
                # Create the challenge in the database
                challenge_doc = {
                    "challenge_id": challenge_id,
                    "name": static["name"],
                    "description": static["description"],
                    "goal_type": static["goal_type"],
                    "target_value": static["target_value"],
                    "duration_days": static["duration_days"],
                    "age_groups": static["age_groups"],
                    "difficulty_level": static["difficulty_level"],
                    "created_by": "system",
                    "created_at": datetime.utcnow(),
                    "participants": []
                }
                await database.challenges.insert_one(challenge_doc)
                challenge = challenge_doc
            else:
                raise HTTPException(status_code=404, detail="Challenge not found")

        # Check if user's age group matches challenge requirements
        if current_user["age_group"] not in challenge["age_groups"]:
            raise HTTPException(status_code=400, detail="This challenge is not suitable for your age group")
        
        # Check if user already joined
        if current_user["user_id"] in challenge.get("participants", []):
            raise HTTPException(status_code=400, detail="Already joined this challenge")
        
        # Add user to participants
        await database.challenges.update_one(
            {"challenge_id": challenge_id},
            {"$addToSet": {"participants": current_user["user_id"]}}
        )
        
        # Create initial progress entry
        progress_doc = {
            "progress_id": str(uuid.uuid4()),
            "user_id": current_user["user_id"],
            "challenge_id": challenge_id,
            "joined_date": datetime.utcnow(),
            "total_progress": 0,
            "completion_percentage": 0
        }
        
        await database.progress.insert_one(progress_doc)
        
        return {"message": "Successfully joined challenge", "challenge_id": challenge_id}
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Join challenge error: {e}", exc_info=True)
        raise HTTPException(status_code=500, detail="Failed to join challenge")
@app.get("/api/dashboard/{user_id}")
async def get_user_dashboard(user_id: str):
    try:
        # Get user's challenges
        user_progress = await database.progress.find({"user_id": user_id}).to_list(100)
        challenge_ids = [p["challenge_id"] for p in user_progress]
        
        challenges = await database.challenges.find({
            "challenge_id": {"$in": challenge_ids}
        }).to_list(100)
        
        # Calculate stats
        total_challenges = len(challenges)
        completed_challenges = len([p for p in user_progress if p.get("completion_percentage", 0) >= 100])
        
        return {
            "stats": {
                "total_challenges": total_challenges,
                "active_challenges": total_challenges - completed_challenges,
                "completed_challenges": completed_challenges,
                "completion_rate": (completed_challenges / total_challenges * 100) if total_challenges > 0 else 0
            },
            "exercise_guidelines": EXERCISE_GUIDELINES
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/progress")
async def log_progress(data: dict, current_user=Depends(get_current_user)):
    """
    Log progress for a challenge.
    Expects: { challenge_id: str, value: float, notes: str (optional) }
    """
    challenge_id = data.get("challenge_id")
    value = data.get("value")
    notes = data.get("notes", "")
    
    if not challenge_id or value is None:
        raise HTTPException(status_code=400, detail="Missing challenge_id or value")
    
    # Check challenge exists
    challenge = await database.challenges.find_one({"challenge_id": challenge_id})
    if not challenge:
        # For static challenges, handle them differently
        if (challenge_id.startswith("kids-") or 
            challenge_id.startswith("youth-") or 
            challenge_id.startswith("adults-") or 
            challenge_id.startswith("seniors-")):
            raise HTTPException(status_code=400, detail="Please join this challenge first")
        else:
            raise HTTPException(status_code=404, detail="Challenge not found")
    
    # Check if user is part of the challenge
    if current_user["user_id"] not in challenge.get("participants", []):
        raise HTTPException(status_code=400, detail="You are not enrolled in this challenge")
    
    # Get existing progress
    existing_progress = await database.progress.find_one({
        "user_id": current_user["user_id"],
        "challenge_id": challenge_id
    })
    
    if not existing_progress:
        # Create initial progress record if not exists
        existing_progress = {
            "progress_id": str(uuid.uuid4()),
            "user_id": current_user["user_id"],
            "challenge_id": challenge_id,
            "joined_date": datetime.utcnow(),
            "total_progress": 0,
            "completion_percentage": 0
        }
        await database.progress.insert_one(existing_progress)
    
    # Calculate new total progress and completion percentage
    new_total = existing_progress.get("total_progress", 0) + value
    completion_percentage = min((new_total / challenge["target_value"]) * 100, 100)
    
    # Create daily progress log
    daily_progress_doc = {
        "progress_id": str(uuid.uuid4()),
        "user_id": current_user["user_id"],
        "challenge_id": challenge_id,
        "date": datetime.utcnow(),
        "value": value,
        "notes": notes,
        "completion_percentage": completion_percentage
    }
    
    # Update total progress
    await database.progress.update_one(
        {"user_id": current_user["user_id"], "challenge_id": challenge_id},
        {
            "$set": {
                "total_progress": new_total,
                "completion_percentage": completion_percentage,
                "last_updated": datetime.utcnow()
            }
        },
        upsert=True
    )
    
    # Insert daily progress log
    await database.daily_progress.insert_one(daily_progress_doc)
    
    return {
        "progress_id": daily_progress_doc["progress_id"],
        "user_id": current_user["user_id"],
        "challenge_id": challenge_id,
        "date": daily_progress_doc["date"],
        "value": value,
        "notes": notes,
        "completion_percentage": completion_percentage
    }

@app.get("/api/progress/{challenge_id}", response_model=List[ProgressResponse])
async def get_user_progress(challenge_id: str, current_user=Depends(get_current_user)):
    try:
        progress_logs = await database.daily_progress.find({
            "user_id": current_user["user_id"],
            "challenge_id": challenge_id
        }).sort("date", -1).to_list(30)  # Last 30 entries
        
        result = []
        for log in progress_logs:
            result.append(ProgressResponse(
                progress_id=log["progress_id"],
                user_id=log["user_id"],
                challenge_id=log["challenge_id"],
                date=log["date"],
                value=log["value"],
                notes=log.get("notes"),
                completion_percentage=log["completion_percentage"]
            ))
        
        return result
        
    except Exception as e:
        logger.error(f"Get progress error: {e}", exc_info=True)
        raise HTTPException(status_code=500, detail="Failed to fetch progress")

@app.get("/api/progress/my")
async def get_my_progress(current_user=Depends(get_current_user)):
    """Get all progress logs for the current user"""
    try:
        # Get all progress entries for this user
        progress_entries = await database.progress.find({
            "user_id": current_user["user_id"]
        }).to_list(100)
        
        # Get all daily progress logs
        daily_logs = await database.daily_progress.find({
            "user_id": current_user["user_id"]
        }).sort("date", -1).to_list(1000)
        
        return {
            "summary": progress_entries,
            "logs": daily_logs
        }
    except Exception as e:
        logger.error(f"Get progress error: {e}", exc_info=True)
        raise HTTPException(status_code=500, detail="Failed to fetch progress data")

@app.get("/api/leaderboard/{challenge_id}")
async def get_leaderboard(challenge_id: str):
    try:
        # Get top participants for the challenge
        leaderboard = await database.progress.find({
            "challenge_id": challenge_id
        }).sort("completion_percentage", -1).limit(10).to_list(10)
        
        result = []
        for i, entry in enumerate(leaderboard):
            user = await database.users.find_one({"user_id": entry["user_id"]})
            
            result.append({
                "rank": i + 1,
                "user_name": user["full_name"] if user else "Unknown User",
                "completion_percentage": entry["completion_percentage"],
                "total_progress": entry["total_progress"],
                "age_group": user["age_group"] if user else "unknown"
            })
        
        return {"leaderboard": result, "challenge_id": challenge_id}
        
    except Exception as e:
        logger.error(f"Get leaderboard error: {e}", exc_info=True)
        raise HTTPException(status_code=500, detail="Failed to fetch leaderboard")

@app.post("/api/warnings/check", response_model=List[HealthWarning])
async def check_health_warnings(current_user=Depends(get_current_user)):
    try:
        # Get user's active challenges
        user_progress = await database.progress.find({
            "user_id": current_user["user_id"]
        }).to_list(100)
        
        warnings = []
        
        for progress in user_progress:
            challenge = await database.challenges.find_one({"challenge_id": progress["challenge_id"]})
            
            if not challenge:
                continue
            
            # Check for missed days
            last_updated = progress.get("last_updated", progress.get("joined_date"))
            days_since_update = (datetime.utcnow() - last_updated).days
            
            # Get completion percentage
            completion_percentage = progress.get("completion_percentage", 0)
            
            # Generate warnings based on progress and missed days
            if days_since_update > 1:  # User hasn't logged progress for more than 1 day
                warning_data = generate_health_warnings(
                    current_user["age_group"],
                    days_since_update,
                    challenge["goal_type"]
                )
                
                # Generate warning image
                warning_image_url = await generate_health_warning_image(
                    current_user["age_group"],
                    warning_data["warning_type"],
                    warning_data["severity"]
                )
                
                warning_doc = {
                    "warning_id": str(uuid.uuid4()),
                    "user_id": current_user["user_id"],
                    "challenge_id": progress["challenge_id"],
                    "warning_type": warning_data["warning_type"],
                    "message": warning_data["message"],
                    "severity": warning_data["severity"],
                    "age_specific_risks": warning_data["age_specific_risks"],
                    "created_at": datetime.utcnow(),
                    "warning_image_url": warning_image_url,
                    "related_to_progress": True
                }
                
                warnings.append(HealthWarning(**warning_doc))
            
            # Add progress-based warnings
            if completion_percentage < 25 and days_since_update > 3:
                # Falling behind warning
                warning_doc = {
                    "warning_id": str(uuid.uuid4()),
                    "user_id": current_user["user_id"],
                    "challenge_id": progress["challenge_id"],
                    "warning_type": "low_progress",
                    "message": f"You're falling behind on your {challenge['name']} challenge.",
                    "severity": "medium",
                    "age_specific_risks": [
                        "Reduced chance of completing the challenge",
                        "Missing health benefits from regular activity",
                        "Potential loss of momentum in your fitness journey"
                    ],
                    "created_at": datetime.utcnow(),
                    "warning_image_url": None,
                    "related_to_progress": True
                }
                warnings.append(HealthWarning(**warning_doc))
        
        return warnings
        
    except Exception as e:
        logger.error(f"Check warnings error: {e}", exc_info=True)
        raise HTTPException(status_code=500, detail="Failed to check health warnings")

@app.get("/api/challenges/my", response_model=List[ChallengeResponse])
async def get_my_challenges(current_user=Depends(get_current_user)):
    try:
        # Get challenges user has joined
        user_progress = await database.progress.find({
            "user_id": current_user["user_id"]
        }).to_list(100)
        
        challenge_ids = [p["challenge_id"] for p in user_progress]
        
        challenges = await database.challenges.find({
            "challenge_id": {"$in": challenge_ids}
        }).to_list(100)
        
        result = []
        for challenge in challenges:
            participants_count = len(challenge.get("participants", []))
            
            result.append(ChallengeResponse(
                challenge_id=challenge["challenge_id"],
                name=challenge["name"],
                description=challenge["description"],
                goal_type=challenge["goal_type"],
                target_value=challenge["target_value"],
                duration_days=challenge["duration_days"],
                age_groups=challenge["age_groups"],
                difficulty_level=challenge["difficulty_level"],
                created_at=challenge["created_at"],
                participants_count=participants_count,
                is_joined=True
            ))
        
        return result
        
    except Exception as e:
        logger.error(f"Get my challenges error: {e}", exc_info=True)
        raise HTTPException(status_code=500, detail="Failed to fetch user challenges")

@app.post("/api/generate-image", response_model=Dict[str, str])
async def generate_image(request: ImageGenerationRequest):
    """Generate custom images using FAL.ai"""
    if not FAL_KEY:
        raise HTTPException(status_code=500, detail="Image generation not configured")
    
    try:
        handler = await fal_client.submit_async(
            "fal-ai/flux/dev",
            arguments={"prompt": request.prompt}
        )
        
        result = await handler.get()
        
        if result and "images" in result and len(result["images"]) > 0:
            return {"image_url": result["images"][0]["url"], "status": "success"}
        else:
            raise HTTPException(status_code=500, detail="Image generation failed")
        
    except Exception as e:
        logger.error(f"Image generation error: {e}", exc_info=True)
        raise HTTPException(status_code=500, detail="Image generation failed")

@app.get("/api/dashboard")
async def get_user_dashboard(current_user=Depends(get_current_user)):
    """Get comprehensive user dashboard data"""
    try:
        user_id = current_user["user_id"]
        
        # Get user's challenges
        user_progress = await database.progress.find({"user_id": user_id}).to_list(100)
        challenge_ids = [p["challenge_id"] for p in user_progress]
        
        challenges = await database.challenges.find({
            "challenge_id": {"$in": challenge_ids}
        }).to_list(100)
        
        # Get recent progress logs
        recent_progress_logs = await database.daily_progress.find({
            "user_id": user_id
        }).sort("date", -1).limit(10).to_list(10)
        
        # Calculate stats
        total_challenges = len(challenges)
        completed_challenges = len([p for p in user_progress if p["completion_percentage"] >= 100])
        active_challenges = total_challenges - completed_challenges
        
        # Get exercise guidelines for user's age group
        guidelines = EXERCISE_GUIDELINES.get(current_user["age_group"], {})
        
        return {
            "user": {
                "user_id": user_id,
                "full_name": current_user["full_name"],
                "age_group": current_user["age_group"],
                "fitness_level": current_user["fitness_level"]
            },
            "stats": {
                "total_challenges": total_challenges,
                "active_challenges": active_challenges,
                "completed_challenges": completed_challenges,
                "completion_rate": (completed_challenges / total_challenges * 100) if total_challenges > 0 else 0
            },
            "challenges": challenges,
            "recent_progress": recent_progress_logs,
            "exercise_guidelines": guidelines
        }
        
    except Exception as e:
        logger.error(f"Dashboard error: {e}", exc_info=True)
        raise HTTPException(status_code=500, detail="Failed to fetch dashboard data")
# Add this endpoint to delete challenges
@app.delete("/api/challenges/{challenge_id}")
async def delete_challenge(challenge_id: str, current_user=Depends(get_current_user)):
    try:
        # Verify the challenge exists and was created by this user
        challenge = await database.challenges.find_one({
            "challenge_id": challenge_id,
            "created_by": current_user["user_id"]
        })
        
        if not challenge:
            raise HTTPException(status_code=404, detail="Challenge not found or not authorized")
        
        # Delete the challenge and related progress records
        await asyncio.gather(
            database.challenges.delete_one({"challenge_id": challenge_id}),
            database.progress.delete_many({"challenge_id": challenge_id}),
            database.daily_progress.delete_many({"challenge_id": challenge_id})
        )
        
        return {"message": "Challenge deleted successfully"}
        
    except Exception as e:
        logger.error(f"Delete challenge error: {e}", exc_info=True)
        raise HTTPException(status_code=500, detail="Failed to delete challenge")

# Add this endpoint to get age groups
@app.get("/api/age-groups")
async def get_age_groups():
    return {
        "age_groups": [
            {"value": "kids", "label": "Kids (5-12)"},
            {"value": "youth", "label": "Youth (13-17)"},
            {"value": "adults", "label": "Adults (18-64)"},
            {"value": "seniors", "label": "Seniors (65+)"}
        ]
    }
if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8001)