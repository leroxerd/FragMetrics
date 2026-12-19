from uuid import uuid4

from fastapi.testclient import TestClient

from backend.app.main import app


client = TestClient(app)


def test_get_tournaments():
    response = client.get("/tournaments/")

    assert response.status_code == 200
    assert isinstance(response.json(), list)


def test_get_tournament_not_found():
    response = client.get("/tournaments/999999")

    assert response.status_code == 404
    assert response.json()["detail"] == "Tournament not found"


def test_create_tournament():
    tournament_data = {
        "name": f"Test Tournament {uuid4().hex[:8]}",
        "location": "Denmark",
        "start_date": "2026-12-20",
        "end_date": "2026-12-22",
        "prize_pool": "$100,000",
        "status": "upcoming",
        "description": "Test CS2 tournament",
        "image_url": None
    }

    response = client.post("/tournaments/", json=tournament_data)

    assert response.status_code == 201
    assert response.json()["name"] == tournament_data["name"]


def test_create_tournament_duplicate_name():
    tournament_data = {
        "name": f"Duplicate Tournament {uuid4().hex[:8]}",
        "location": "Estonia",
        "start_date": "2026-12-20",
        "end_date": "2026-12-22",
        "prize_pool": "$50,000",
        "status": "upcoming",
        "description": "Duplicate test tournament",
        "image_url": None
    }

    first_response = client.post("/tournaments/", json=tournament_data)
    assert first_response.status_code == 201

    second_response = client.post("/tournaments/", json=tournament_data)
    assert second_response.status_code == 409
    assert second_response.json()["detail"] == "Tournament with this name already exists"