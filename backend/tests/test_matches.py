from fastapi.testclient import TestClient

from backend.app.main import app


client = TestClient(app)


def test_get_matches():
    response = client.get("/matches/")

    assert response.status_code == 200
    assert isinstance(response.json(), list)


def test_get_match_not_found():
    response = client.get("/matches/999999")

    assert response.status_code == 404
    assert response.json()["detail"] == "Match not found"


def test_create_match():
    match_data = {
        "team1_id": 2,
        "team2_id": 3,
        "tournament_id": None,
        "team1_score": 13,
        "team2_score": 10,
        "match_date": "2026-12-20T18:00:00",
        "status": "finished"
    }

    response = client.post("/matches/", json=match_data)

    assert response.status_code == 201
    assert response.json()["team1_id"] == 2
    assert response.json()["team2_id"] == 3


def test_update_match():
    match_data = {
        "team1_id": 2,
        "team2_id": 3,
        "tournament_id": None,
        "team1_score": 13,
        "team2_score": 10,
        "match_date": "2026-12-20T18:00:00",
        "status": "finished"
    }

    create_response = client.post("/matches/", json=match_data)
    assert create_response.status_code == 201

    match_id = create_response.json()["id"]

    match_data["team1_score"] = 16
    match_data["team2_score"] = 14

    update_response = client.put(
        f"/matches/{match_id}",
        json=match_data
    )

    assert update_response.status_code == 200
    assert update_response.json()["team1_score"] == 16
    assert update_response.json()["team2_score"] == 14


def test_delete_match():
    match_data = {
        "team1_id": 2,
        "team2_id": 3,
        "tournament_id": None,
        "team1_score": 13,
        "team2_score": 10,
        "match_date": "2026-12-20T18:00:00",
        "status": "finished"
    }

    create_response = client.post("/matches/", json=match_data)
    assert create_response.status_code == 201

    match_id = create_response.json()["id"]

    delete_response = client.delete(f"/matches/{match_id}")
    assert delete_response.status_code == 204

    get_response = client.get(f"/matches/{match_id}")
    assert get_response.status_code == 404