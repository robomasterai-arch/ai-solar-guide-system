
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from config import settings

# API Routers
from api.load_routes import router as load_router
from api.solar_routes import router as solar_router
from api.assistant_routes import router as assistant_router
from api.orchestrator_routes import router as orchestrator_router


# ==========================================
# APPLICATION
# ==========================================

app = FastAPI(
    title=settings.APP_NAME,
    version=settings.APP_VERSION,
    description=(
        "AI-powered Solar Monitoring, "
        "Simulation and Multi-Agent Guidance Platform"
    )
)


# ==========================================
# FRONTEND CONNECTION
# ==========================================

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ==========================================
# REGISTER API ROUTERS
# ==========================================

app.include_router(load_router)
app.include_router(solar_router)
app.include_router(assistant_router)
app.include_router(orchestrator_router)


# ==========================================
# HOME
# ==========================================

@app.get("/")
async def home():
    return {
        "message": "Welcome to Solar Guide AI",
        "status": "online",
        "version": settings.APP_VERSION,
        "multi_agent_system": "enabled",
    }


# ==========================================
# APPLICATION HEALTH
# ==========================================

@app.get("/api/health")
async def health_check():
    return {
        "status": "healthy",
        "application": settings.APP_NAME,
        "gemini_configured": bool(settings.GEMINI_API_KEY),
        "multi_agent_system": "registered",
    }
