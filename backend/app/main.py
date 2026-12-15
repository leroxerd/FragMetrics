from fastapi import FastAPI

app = FastAPI(
    title="FragMetrics API",
    description="CS2 Esports Analytics Platform",
    version="1.0.0"
)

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