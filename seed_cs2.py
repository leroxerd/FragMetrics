
import json
from urllib.request import Request, urlopen
from urllib.error import HTTPError, URLError

API_URL = "http://127.0.0.1:8000"

# Составы по рейтингу Valve от 18 декабря 2026 года.
# Источник: HLTV Valve Global Ranking.
TEAMS = [
    {
        "name": "FURIA",
        "tag": "FURIA",
        "players": ["FalleN", "yuurih", "YEKINDAR", "KSCERATO", "molodoy"],
    },
    {
        "name": "MOUZ",
        "tag": "MOUZ",
        "players": ["torzsi", "Spinx", "xertioN", "PR", "xelex"],
    },
    {
        "name": "Vitality",
        "tag": "VIT",
        "players": ["apEX", "ropz", "ZywOo", "flameZ", "mezii"],
    },
    {
        "name": "Team Spirit",
        "tag": "SPIRIT",
        "players": ["sh1ro", "magixx", "tN1R", "zont1x", "donk"],
    },
    {
        "name": "Natus Vincere",
        "tag": "NAVI",
        "players": ["Aleksib", "iM", "b1t", "w0nderful", "makazze"],
    },
    {
        "name": "FUT",
        "tag": "FUT",
        "players": ["SunPayus", "xfl0ud", "dem0n", "Krabeni", "dziugss"],
    },
    {
        "name": "G2",
        "tag": "G2",
        "players": ["huNter-", "NertZ", "r1nkle", "HeavyGod", "MATYS"],
    },
    {
        "name": "1win",
        "tag": "1WIN",
        "players": ["Ax1Le", "nafany", "BELCHONOKK", "fame", "ArtFr0st"],
    },
    {
        "name": "Aurora",
        "tag": "AUR",
        "players": ["XANTARES", "woxic", "Jimpphat", "kyxsan", "Wicadia"],
    },
    {
        "name": "BetBoom Team",
        "tag": "BB",
        "players": ["Boombl4", "zorte", "S1ren", "d1Ledez", "Magnojez"],
    },
]


def api_request(endpoint, method="GET", data=None):
    url = API_URL + endpoint

    headers = {"Content-Type": "application/json"}
    body = json.dumps(data).encode("utf-8") if data is not None else None

    request = Request(
        url,
        data=body,
        headers=headers,
        method=method,
    )

    with urlopen(request, timeout=15) as response:
        content = response.read()
        return json.loads(content) if content else None


def main():
    print("Connecting to FragMetrics API...")

    existing_teams = api_request("/teams/")
    existing_players = api_request("/players/")

    team_ids = {
        team["name"].lower(): team["id"]
        for team in existing_teams
    }

    player_nicknames = {
        player["nickname"].lower()
        for player in existing_players
    }

    teams_added = 0
    players_added = 0

    for team_data in TEAMS:
        name = team_data["name"]
        print(f"\nTeam: {name}")

        team_id = team_ids.get(name.lower())

        if team_id is None:
            payload = {
                "name": name,
                "tag": team_data["tag"],
                "country": None,
                "logo_url": None,
                "description": (
                    "CS2 roster snapshot based on the "
                    "Valve ranking dated December 18, 2026."
                ),
            }

            try:
                created_team = api_request(
                    "/teams/",
                    method="POST",
                    data=payload,
                )
                team_id = created_team["id"]
                team_ids[name.lower()] = team_id
                teams_added += 1
                print("  Team created.")
            except HTTPError as error:
                print(f"  Team creation failed: HTTP {error.code}")
                raise

        else:
            print("  Team already exists. Skipping creation.")

        for nickname in team_data["players"]:
            if nickname.lower() in player_nicknames:
                print(f"  Player {nickname} already exists. Skipped.")
                continue

            player_payload = {
                "nickname": nickname,
                "real_name": None,
                "country": None,
                "age": None,
                "team": name,
                "team_id": team_id,
                "photo_url": None,
                "rating": 0.0,
                "kills": 0,
                "deaths": 0,
                "assists": 0,
            }

            try:
                api_request(
                    "/players/",
                    method="POST",
                    data=player_payload,
                )
                player_nicknames.add(nickname.lower())
                players_added += 1
                print(f"  Player added: {nickname}")

            except HTTPError as error:
                print(
                    f"  Could not add {nickname}: "
                    f"HTTP {error.code}"
                )
                raise

    print("\nImport completed!")
    print("Teams added:", teams_added)
    print("Players added:", players_added)


if __name__ == "__main__":
    try:
        main()
    except URLError as error:
        print("\nCould not connect to FragMetrics API.")
        print("Make sure the backend is running.")
        print(error)
    except HTTPError as error:
        print("\nAPI error:", error.code)
        print(error.read().decode("utf-8"))
