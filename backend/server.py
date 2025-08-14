from fastapi import FastAPI, HTTPException, Depends, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from pydantic import BaseModel, EmailStr, Field
from typing import Optional, List, Dict, Any
from datetime import datetime, timedelta
import os
import uuid
import hashlib
from motor.motor_asyncio import AsyncIOMotorClient
from pymongo.errors import DuplicateKeyError
import jwt
from passlib.context import CryptContext
import logging

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = FastAPI(title="FitTogether API", version="1.0.0")

# CORS Configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, replace with specific origins
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Security
security = HTTPBearer()
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
SECRET_KEY = os.getenv("JWT_SECRET_KEY", "your-secret-key-change-in-production")
ALGORITHM = "HS256"

# Database Configuration
MONGO_URL = os.getenv("MONGO_URL", "mongodb://localhost:27017")
DATABASE_NAME = "fittogether"

# MongoDB Client
client = None
database = None

@app.on_event("startup")
async def startup_db_client():
    global client, database
    try:
        client = AsyncIOMotorClient(MONGO_URL)
        database = client[DATABASE_NAME]
        
        # Create indexes
        await database.users.create_index("email", unique=True)
        await database.users.create_index("user_id", unique=True)
        await database.challenges.create_index("challenge_id", unique=True)
        await database.progress.create_index([("user_id", 1), ("challenge_id", 1), ("date", 1)])
        
        logger.info("Connected to MongoDB and created indexes")
    except Exception as e:
        logger.error(f"Failed to connect to MongoDB: {e}")

@app.on_event("shutdown")
async def shutdown_db_client():
    global client
    if client:
        client.close()
        logger.info("Disconnected from MongoDB")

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

@app.get("/api/health")
async def health_check():
    return {"status": "healthy", "timestamp": datetime.utcnow()}

@app.post("/api/auth/register", response_model=Dict[str, str])
async def register_user(user: UserCreate):
    try:
        user_id = str(uuid.uuid4())
        hashed_password = hash_password(user.password)
        
        user_doc = {
            "user_id": user_id,
            "email": user.email.lower(),
            "password": hashed_password,
            "full_name": user.full_name,
            "age_group": user.age_group,
            "fitness_level": user.fitness_level,
            "created_at": datetime.utcnow()
        }
        
        await database.users.insert_one(user_doc)
        
        access_token = create_access_token(data={"sub": user_id})
        
        return {"access_token": access_token, "token_type": "bearer", "user_id": user_id}
        
    except DuplicateKeyError:
        raise HTTPException(status_code=400, detail="Email already registered")
    except Exception as e:
        logger.error(f"Registration error: {e}")
        raise HTTPException(status_code=500, detail="Registration failed")

@app.post("/api/auth/login", response_model=Dict[str, str])
async def login_user(user: UserLogin):
    try:
        db_user = await database.users.find_one({"email": user.email.lower()})
        
        if not db_user or not verify_password(user.password, db_user["password"]):
            raise HTTPException(status_code=401, detail="Invalid email or password")
        
        access_token = create_access_token(data={"sub": db_user["user_id"]})
        
        return {"access_token": access_token, "token_type": "bearer", "user_id": db_user["user_id"]}
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Login error: {e}")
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
            participants_count=0
        )
        
    except Exception as e:
        logger.error(f"Challenge creation error: {e}")
        raise HTTPException(status_code=500, detail="Failed to create challenge")

@app.get("/api/challenges", response_model=List[ChallengeResponse])
async def get_challenges(age_group: Optional[str] = None, difficulty: Optional[str] = None):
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
                participants_count=participants_count
            ))
        
        return result
        
    except Exception as e:
        logger.error(f"Get challenges error: {e}")
        raise HTTPException(status_code=500, detail="Failed to fetch challenges")

@app.post("/api/challenges/{challenge_id}/join")
async def join_challenge(challenge_id: str, current_user=Depends(get_current_user)):
    try:
        challenge = await database.challenges.find_one({"challenge_id": challenge_id})
        
        if not challenge:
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
        logger.error(f"Join challenge error: {e}")
        raise HTTPException(status_code=500, detail="Failed to join challenge")

@app.post("/api/progress", response_model=ProgressResponse)
async def log_progress(progress: ProgressLog, current_user=Depends(get_current_user)):
    try:
        # Verify user is part of the challenge
        challenge = await database.challenges.find_one({"challenge_id": progress.challenge_id})
        
        if not challenge:
            raise HTTPException(status_code=404, detail="Challenge not found")
        
        if current_user["user_id"] not in challenge.get("participants", []):
            raise HTTPException(status_code=400, detail="You are not enrolled in this challenge")
        
        # Get existing progress
        existing_progress = await database.progress.find_one({
            "user_id": current_user["user_id"],
            "challenge_id": progress.challenge_id
        })
        
        if not existing_progress:
            raise HTTPException(status_code=404, detail="Progress record not found")
        
        # Calculate new total progress and completion percentage
        new_total = existing_progress["total_progress"] + progress.value
        completion_percentage = min((new_total / challenge["target_value"]) * 100, 100)
        
        # Create daily progress log
        daily_progress_doc = {
            "progress_id": str(uuid.uuid4()),
            "user_id": current_user["user_id"],
            "challenge_id": progress.challenge_id,
            "date": datetime.utcnow(),
            "value": progress.value,
            "notes": progress.notes,
            "completion_percentage": completion_percentage
        }
        
        # Update total progress
        await database.progress.update_one(
            {"user_id": current_user["user_id"], "challenge_id": progress.challenge_id},
            {
                "$set": {
                    "total_progress": new_total,
                    "completion_percentage": completion_percentage,
                    "last_updated": datetime.utcnow()
                }
            }
        )
        
        # Insert daily progress log
        await database.daily_progress.insert_one(daily_progress_doc)
        
        return ProgressResponse(
            progress_id=daily_progress_doc["progress_id"],
            user_id=current_user["user_id"],
            challenge_id=progress.challenge_id,
            date=daily_progress_doc["date"],
            value=progress.value,
            notes=progress.notes,
            completion_percentage=completion_percentage
        )
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Log progress error: {e}")
        raise HTTPException(status_code=500, detail="Failed to log progress")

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
        logger.error(f"Get progress error: {e}")
        raise HTTPException(status_code=500, detail="Failed to fetch progress")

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
        logger.error(f"Get leaderboard error: {e}")
        raise HTTPException(status_code=500, detail="Failed to fetch leaderboard")

@app.post("/api/warnings/check", response_model=List[HealthWarning])
async def check_health_warnings(current_user=Depends(get_current_user)):
    try:
        # Get user's active challenges
        user_challenges = await database.progress.find({
            "user_id": current_user["user_id"]
        }).to_list(100)
        
        warnings = []
        
        for progress in user_challenges:
            challenge = await database.challenges.find_one({"challenge_id": progress["challenge_id"]})
            
            if not challenge:
                continue
            
            # Check for missed days (simplified logic)
            last_updated = progress.get("last_updated", progress.get("joined_date"))
            days_since_update = (datetime.utcnow() - last_updated).days
            
            if days_since_update > 1:  # User hasn't logged progress for more than 1 day
                warning_data = generate_health_warnings(
                    current_user["age_group"],
                    days_since_update,
                    challenge["goal_type"]
                )
                
                warning_doc = {
                    "warning_id": str(uuid.uuid4()),
                    "user_id": current_user["user_id"],
                    "challenge_id": progress["challenge_id"],
                    "warning_type": warning_data["warning_type"],
                    "message": warning_data["message"],
                    "severity": warning_data["severity"],
                    "age_specific_risks": warning_data["age_specific_risks"],
                    "created_at": datetime.utcnow()
                }
                
                warnings.append(HealthWarning(**warning_doc))
        
        return warnings
        
    except Exception as e:
        logger.error(f"Check warnings error: {e}")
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
                participants_count=participants_count
            ))
        
        return result
        
    except Exception as e:
        logger.error(f"Get my challenges error: {e}")
        raise HTTPException(status_code=500, detail="Failed to fetch user challenges")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8001)