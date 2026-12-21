from fastapi import FastAPI
from backend.app.api.routes.players import router as players_router
from backend.app.api.routes.teams import router as teams_router
from backend.app.api.routes.tournaments import router as tournaments_router
from backend.app.api.routes.matches import router as matches_router
from backend.app.api.routes.users import router as users_router
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI(
    title="FragMetrics API",
    description="CS2 Esports Analytics Platform",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(players_router)
app.include_router(teams_router)
app.include_router(tournaments_router)
app.include_router(matches_router)
app.include_router(users_router)

@app.get("/")
def root():
    return {
        "message": "Welcome to FragMetrics API",
        "status": "online"
    }

@app.get("/health")
def health_check():
    return {
        "status": "healthy"
    }