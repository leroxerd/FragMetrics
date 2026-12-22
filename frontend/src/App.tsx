
import { useEffect, useState } from 'react'
import {
  getPlayers,
  getTeams,
  type Player,
  type Team,
} from './api/client'

const matches = [
  { team1: 'NAVI', team2: 'FaZe', score: '2 : 1', event: 'BLAST Premier', status: 'Finished' },
  { team1: 'Vitality', team2: 'G2', score: '2 : 0', event: 'ESL Pro League', status: 'Finished' },
  { team1: 'Spirit', team2: 'MOUZ', score: '1 : 2', event: 'IEM Katowice', status: 'Finished' },
]

function App() {
  const [players, setPlayers] = useState<Player[]>([])
  const [teams, setTeams] = useState<Team[]>([])

  const [loadingPlayers, setLoadingPlayers] = useState(true)
  const [loadingTeams, setLoadingTeams] = useState(true)

  const [playersError, setPlayersError] = useState('')
  const [teamsError, setTeamsError] = useState('')

  useEffect(() => {
    getPlayers()
      .then(setPlayers)
      .catch(() => setPlayersError('Could not load players. Check that the backend is running.'))
      .finally(() => setLoadingPlayers(false))

    getTeams()
      .then(setTeams)
      .catch(() => setTeamsError('Could not load teams. Check that the backend is running.'))
      .finally(() => setLoadingTeams(false))
  }, [])

  const getTeamPlayerCount = (teamId: number) =>
    players.filter((player) => player.team_id === teamId).length

  return (
    <div className="min-h-screen bg-[#0b0d14] text-white flex">
      <aside className="w-64 shrink-0 border-r border-white/10 bg-[#10131d] p-6 hidden lg:block">
        <h1 className="text-2xl font-black tracking-tight">
          Frag<span className="text-violet-500">Metrics</span>
        </h1>
        <p className="mt-1 text-xs text-gray-500">CS2 ESPORTS ANALYTICS</p>

        <nav className="mt-12 space-y-2">
          {['Overview', 'News', 'Matches', 'Players', 'Teams', 'Tournaments', 'Rankings'].map((item, index) => (
            <div
              key={item}
              className={`rounded-lg px-4 py-3 text-sm cursor-pointer transition ${
                index === 0
                  ? 'bg-violet-600/20 text-violet-300 border border-violet-500/20'
                  : 'text-gray-400 hover:bg-white/5 hover:text-white'
              }`}
            >
              {item}
            </div>
          ))}
        </nav>

        <div className="mt-16 rounded-xl border border-white/10 bg-[#171b29] p-4">
          <p className="text-xs text-gray-500">YOUR CS2 HUB</p>
          <p className="mt-2 text-sm font-semibold">Track the scene.</p>
          <p className="mt-1 text-xs text-gray-400">
            Follow your favorite players and teams.
          </p>
        </div>
      </aside>

      <main className="min-w-0 flex-1 p-5 md:p-8">
        <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm text-gray-500">December 22, 2026</p>
            <h2 className="mt-1 text-2xl font-bold">Dashboard</h2>
          </div>

          <div className="flex items-center gap-3">
            <input
              placeholder="Search players, teams..."
              className="w-64 max-w-full rounded-lg border border-white/10 bg-[#151925] px-4 py-2.5 text-sm outline-none focus:border-violet-500"
            />
            <button className="rounded-lg bg-violet-600 px-4 py-2.5 text-sm font-semibold hover:bg-violet-500">
              Sign in
            </button>
          </div>
        </header>

        <section className="relative overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-r from-[#241b45] via-[#191d36] to-[#111827] p-8 md:p-12">
          <div className="relative z-10 max-w-2xl">
            <span className="rounded-full bg-violet-500/20 px-3 py-1 text-xs font-semibold text-violet-300">
              FEATURED NEWS
            </span>
            <h2 className="mt-6 text-3xl font-black leading-tight md:text-5xl">
              The new era of Counter-Strike 2 esports
            </h2>
            <p className="mt-4 max-w-xl text-sm leading-6 text-gray-300 md:text-base">
              Follow the teams, players and tournaments shaping the competitive CS2 scene.
            </p>
            <button className="mt-7 rounded-lg bg-violet-600 px-5 py-3 text-sm font-semibold hover:bg-violet-500">
              Explore the scene →
            </button>
          </div>
          <div className="absolute -right-20 -top-24 h-80 w-80 rounded-full bg-violet-600/20 blur-3xl" />
          <div className="absolute -bottom-32 right-32 h-72 w-72 rounded-full bg-blue-600/20 blur-3xl" />
        </section>

        <section className="mt-10">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold tracking-widest text-violet-400">
                COMPETITIVE SCENE
              </p>
              <h2 className="mt-1 text-xl font-bold">Recent matches</h2>
            </div>
            <button className="text-sm text-violet-400 hover:text-violet-300">
              View all →
            </button>
          </div>

          <div className="grid gap-4 xl:grid-cols-3">
            {matches.map((match) => (
              <div
                key={match.team1}
                className="rounded-xl border border-white/10 bg-[#131722] p-5"
              >
                <p className="text-xs text-gray-500">{match.event}</p>
                <div className="mt-5 flex items-center justify-between gap-2">
                  <span className="font-bold">{match.team1}</span>
                  <span className="rounded-lg bg-white/5 px-3 py-2 font-black">
                    {match.score}
                  </span>
                  <span className="font-bold">{match.team2}</span>
                </div>
                <div className="mt-5 border-t border-white/10 pt-3">
                  <span className="text-xs text-green-400">{match.status}</span>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="mt-10">
          <div className="mb-5">
            <p className="text-xs font-semibold tracking-widest text-violet-400">
              PLAYER STATISTICS
            </p>
            <h2 className="mt-1 text-xl font-bold">Top players</h2>
          </div>

          {loadingPlayers && (
            <p className="mb-4 text-sm text-gray-400">Loading players...</p>
          )}

          {playersError && (
            <p className="mb-4 text-sm text-red-400">{playersError}</p>
          )}

          <div className="overflow-x-auto rounded-xl border border-white/10 bg-[#131722]">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-white/10 text-xs uppercase text-gray-500">
                <tr>
                  <th className="px-5 py-4">Player</th>
                  <th className="px-5 py-4">Team</th>
                  <th className="px-5 py-4">Rating</th>
                  <th className="px-5 py-4">Country</th>
                </tr>
              </thead>
              <tbody>
                {!loadingPlayers && !playersError && players.length === 0 && (
                  <tr>
                    <td colSpan={4} className="px-5 py-8 text-center text-gray-500">
                      No players found.
                    </td>
                  </tr>
                )}

                {players.map((player, index) => (
                  <tr
                    key={player.id}
                    className="border-b border-white/5 last:border-0 hover:bg-white/[0.03]"
                  >
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-white/5 text-xs font-semibold text-gray-400">
                          {index + 1}
                        </span>
                        <span className="font-semibold">{player.nickname}</span>
                      </div>
                    </td>
                    <td className="px-5 py-4 text-gray-400">
                      {player.team ?? '—'}
                    </td>
                    <td className="px-5 py-4 font-bold text-violet-300">
                      {player.rating.toFixed(2)}
                    </td>
                    <td className="px-5 py-4">
                      {player.country ?? '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="mt-10">
          <div className="mb-5">
            <p className="text-xs font-semibold tracking-widest text-violet-400">
              TEAM DATABASE
            </p>
            <h2 className="mt-1 text-xl font-bold">Teams</h2>
            <p className="mt-1 text-sm text-gray-500">
              {teams.length} teams · {players.length} players in database
            </p>
          </div>

          {loadingTeams && (
            <p className="mb-4 text-sm text-gray-400">Loading teams...</p>
          )}

          {teamsError && (
            <p className="mb-4 text-sm text-red-400">{teamsError}</p>
          )}

          {!loadingTeams && !teamsError && teams.length === 0 && (
            <div className="rounded-xl border border-white/10 bg-[#131722] p-6 text-center text-sm text-gray-500">
              No teams found. Add teams through the API.
            </div>
          )}

          {teams.length > 0 && (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {teams.map((team) => (
                <div
                  key={team.id}
                  className="rounded-xl border border-white/10 bg-[#131722] p-5 transition hover:border-violet-500/40 hover:bg-[#171b29]"
                >
                  <div className="flex items-center gap-4">
                    {team.logo_url ? (
                      <img
                        src={team.logo_url}
                        alt={`${team.name} logo`}
                        className="h-14 w-14 rounded-lg bg-white/5 object-contain p-1"
                      />
                    ) : (
                      <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-lg bg-violet-600/20 text-lg font-black text-violet-300">
                        {(team.tag || team.name).slice(0, 3).toUpperCase()}
                      </div>
                    )}

                    <div className="min-w-0">
                      <h3 className="truncate text-lg font-bold">{team.name}</h3>
                      <p className="mt-1 text-xs text-gray-400">
                        {team.tag || 'No tag'}
                        {team.country ? ` · ${team.country}` : ''}
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-4">
                    <span className="text-xs text-gray-500">Roster size</span>
                    <span className="text-sm font-bold text-violet-300">
                      {getTeamPlayerCount(team.id)} players
                    </span>
                  </div>

                  {team.description && (
                    <p className="mt-3 text-xs leading-5 text-gray-500">
                      {team.description}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>

        <footer className="mt-12 border-t border-white/10 py-6 text-center text-xs text-gray-600">
          FragMetrics © 2026 · Counter-Strike 2 Analytics
        </footer>
      </main>
    </div>
  )
}

export default App
