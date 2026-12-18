from fastapi import FastAPI
from backend.app.api.routes.players import router as players_router

app = FastAPI(
    title="FragMetrics API",
    description="CS2 Esports Analytics Platform",
    version="1.0.0"
)

app.include_router(players_router)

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