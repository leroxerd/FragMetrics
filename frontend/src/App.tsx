import { useEffect, useMemo, useState } from 'react'
import {
  getPlayers, getTeams, getMatches, getTournaments, login, register, getCurrentUser,
  type Player, type Team, type Match, type Tournament, type User,
} from './api/client'
import AdminPanel from './components/AdminPanel'

type Section = 'Overview' | 'News' | 'Matches' | 'Players' | 'Teams' | 'Tournaments' | 'Rankings' | 'Admin'

const sections: Section[] = ['Overview', 'News', 'Matches', 'Players', 'Teams', 'Tournaments', 'Rankings']

const news = [
  {
    category: 'CS2 SCENE',
    title: 'The new era of Counter-Strike 2 esports',
    body: 'Explore the teams, players and tournaments shaping the competitive Counter-Strike scene.',
    date: 'FRAGMETRICS EDITORIAL',
    featured: true,
  },
  {
    category: 'ANALYSIS',
    title: 'What makes a consistent rifler?',
    body: 'Rating, kills, deaths and assists help tell the story behind individual player performance.',
    date: 'PLAYER PERFORMANCE',
  },
  {
    category: 'TOURNAMENTS',
    title: 'The road to the next championship',
    body: 'Tournament results and upcoming matchups give context to the competitive season.',
    date: 'COMPETITIVE SCENE',
  },
  {
    category: 'TEAMS',
    title: 'Building a winning roster',
    body: 'A strong team is more than five players. Coordination, consistency and individual impact all matter.',
    date: 'TEAM INSIGHTS',
  },
]

function formatDate(value?: string | null) {
  if (!value) return 'Date not set'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return date.toLocaleDateString(undefined, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

function getKD(kills: number, deaths: number) {
  return deaths > 0 ? (kills / deaths).toFixed(2) : kills > 0 ? kills.toFixed(2) : '0.00'
}

function isFinished(match: Match) {
  const status = String(match.status || '').toLowerCase()
  return status.includes('finished') || status.includes('completed') || status.includes('ended')
}

function App() {
  const [section, setSection] = useState<Section>('Overview')
  const [players, setPlayers] = useState<Player[]>([])
  const [teams, setTeams] = useState<Team[]>([])
  const [matches, setMatches] = useState<Match[]>([])
  const [tournaments, setTournaments] = useState<Tournament[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [searchOpen, setSearchOpen] = useState(false)
  const [selectedPlayer, setSelectedPlayer] = useState<Player | null>(null)
  const [selectedTeam, setSelectedTeam] = useState<Team | null>(null)
  const [authOpen, setAuthOpen] = useState(false)
  const [isRegister, setIsRegister] = useState(false)
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [authError, setAuthError] = useState('')
  const [user, setUser] = useState<User | null>(null)
  const [token, setToken] = useState(() => localStorage.getItem('fragmetrics_token') || '')

    const fetchData = () =>
    Promise.allSettled([
      getPlayers(),
      getTeams(),
      getMatches(),
      getTournaments(),
    ])

  const applyData = (results: Awaited<ReturnType<typeof fetchData>>) => {
    setError('')

    if (results[0].status === 'fulfilled') setPlayers(results[0].value)
    if (results[1].status === 'fulfilled') setTeams(results[1].value)
    if (results[2].status === 'fulfilled') setMatches(results[2].value)
    if (results[3].status === 'fulfilled') setTournaments(results[3].value)

    const failed = results.filter((r) => r.status === 'rejected')
    if (failed.length) {
      setError('Some API sections could not be loaded. Check that the backend and database are running.')
    }

    setLoading(false)
  }

  const loadData = async () => {
    const results = await fetchData()
    applyData(results)
  }

  useEffect(() => {
    let cancelled = false

    fetchData().then((results) => {
      if (!cancelled) applyData(results)
    })

    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    if (!token) return

    let cancelled = false

    getCurrentUser(token)
      .then((currentUser) => {
        if (!cancelled) setUser(currentUser)
      })
      .catch(() => {
        if (cancelled) return
        localStorage.removeItem('fragmetrics_token')
        setToken('')
        setUser(null)
      })

    return () => {
      cancelled = true
    }
  }, [token])

  const filteredPlayers = useMemo(() => {
    const query = search.trim().toLowerCase()
    if (!query) return players

    return players.filter((p) =>
      [p.nickname, p.team || '', p.country || ''].some((v) =>
        v.toLowerCase().includes(query),
      ),
    )
  }, [players, search])

  const filteredTeams = useMemo(() => {
    const query = search.trim().toLowerCase()
    if (!query) return teams

    return teams.filter((team) => {
      const directMatch = [team.name, team.tag || '', team.country || '']
        .some((value) => value.toLowerCase().includes(query))

      if (directMatch) return true

      const teamIdentifiers = [team.name, team.tag || '']
        .filter(Boolean)
        .map((value) => value.toLowerCase())

      return players.some((player) => {
        const playerTeam = (player.team || '').trim().toLowerCase()

        const belongsToTeam =
          player.team_id === team.id ||
          (playerTeam !== '' && teamIdentifiers.some((identifier) =>
            playerTeam === identifier ||
            playerTeam.includes(identifier) ||
            identifier.includes(playerTeam),
          ))

        return belongsToTeam && playerTeam.includes(query)
      })
    })
  }, [teams, players, search])

  const showSearchResults = search.trim().length > 0 && searchOpen

  const teamName = (id: number) =>
    teams.find((t) => t.id === id)?.name || `Team #${id}`

  const tournamentName = (id: number | null) =>
    id ? tournaments.find((t) => t.id === id)?.name || `Tournament #${id}` : 'Friendly match'

  const roster = (teamId: number) =>
    players.filter((p) => p.team_id === teamId)

  const teamMatches = (teamId: number) =>
    matches.filter((m) => m.team1_id === teamId || m.team2_id === teamId)

  const teamWins = (teamId: number) =>
    teamMatches(teamId).filter((m) => {
      if (!isFinished(m)) return false
      return (
        (m.team1_id === teamId && m.team1_score > m.team2_score) ||
        (m.team2_id === teamId && m.team2_score > m.team1_score)
      )
    }).length

  const go = (next: Section) => {
    setSection(next)
    setSearch('')
    setSearchOpen(false)
    setSelectedPlayer(null)
    setSelectedTeam(null)
  }

  const submitAuth = async (e: React.FormEvent) => {
    e.preventDefault()
    setAuthError('')

    try {
      if (isRegister) {
        await register(username, email, password)
      }

      const newToken = await login(username, password)
      localStorage.setItem('fragmetrics_token', newToken)
      setToken(newToken)
      setAuthOpen(false)
      setPassword('')
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Authentication failed')
    }
  }

  const pageTitle = selectedPlayer
    ? 'Player profile'
    : selectedTeam
      ? 'Team profile'
      : section

  const topPlayers = [...players]
    .sort((a, b) => Number(b.rating) - Number(a.rating))
    .slice(0, 5)

  const topTeams = [...teams]
    .sort((a, b) => {
      const winsDifference = teamWins(b.id) - teamWins(a.id)
      if (winsDifference !== 0) return winsDifference
      return roster(b.id).length - roster(a.id).length
    })
    .slice(0, 5)

  const recentMatches = [...matches]
    .sort((a, b) => {
      const dateA = a.match_date ? new Date(a.match_date).getTime() : 0
      const dateB = b.match_date ? new Date(b.match_date).getTime() : 0
      return dateB - dateA
    })
    .slice(0, 4)

  return (
    <div className="min-h-screen bg-[#0b0d14] text-white lg:flex">

      {/* SIDEBAR */}
      <aside className="hidden w-64 shrink-0 border-r border-white/10 bg-[#10131d] p-6 lg:flex lg:flex-col">
        <button
          onClick={() => go('Overview')}
          className="text-left text-2xl font-black tracking-tight"
        >
          Frag<span className="text-violet-500">Metrics</span>
        </button>

        <p className="mt-1 text-xs tracking-widest text-gray-500">
          CS2 ESPORTS ANALYTICS
        </p>

        <nav className="mt-12 space-y-2">
          {sections.map((item) => (
            <button
              key={item}
              onClick={() => go(item)}
              className={`w-full rounded-lg px-4 py-3 text-left text-sm transition ${
                section === item && !selectedPlayer && !selectedTeam
                  ? 'border border-violet-500/20 bg-violet-600/20 text-violet-300'
                  : 'text-gray-400 hover:bg-white/5 hover:text-white'
              }`}
            >
              {item === 'Overview' ? '◈' :
                item === 'News' ? '▤' :
                  item === 'Matches' ? '⚔' :
                    item === 'Players' ? '♙' :
                      item === 'Teams' ? '♧' :
                        item === 'Tournaments' ? '♜' : '▥'}
              <span className="ml-3">{item}</span>
            </button>
          ))}
          {user?.is_admin && (
            <button
              onClick={() => go('Admin')}
              className={`w-full rounded-lg px-4 py-3 text-left text-sm transition ${
                section === 'Admin'
                  ? 'border border-violet-500/20 bg-violet-600/20 text-violet-300'
                  : 'text-gray-400 hover:bg-white/5 hover:text-white'
              }`}
            >
              ⚙<span className="ml-3">Admin panel</span>
            </button>
          )}
        </nav>

        <div className="mt-auto rounded-xl border border-white/10 bg-[#171b29] p-4">
          <p className="text-xs tracking-widest text-gray-500">YOUR CS2 HUB</p>
          <p className="mt-2 text-sm font-semibold">Track the scene.</p>
          <p className="mt-1 text-xs leading-5 text-gray-400">
            Players, teams and competitive stats in one place.
          </p>
        </div>
      </aside>

      {/* MAIN */}
      <main className="min-w-0 flex-1 p-5 md:p-8">

        {/* HEADER */}
        <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm text-gray-500">FragMetrics · CS2 Analytics</p>
            <h1 className="mt-1 text-2xl font-bold">{pageTitle}</h1>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="relative">
              <input
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value)
                  setSearchOpen(true)
                }}
                onFocus={() => setSearchOpen(true)}
                onKeyDown={(e) => {
                  if (e.key === 'Escape') setSearchOpen(false)

                  if (e.key === 'Enter' && filteredTeams[0]) {
                    setSection('Teams')
                    setSelectedTeam(filteredTeams[0])
                    setSelectedPlayer(null)
                    setSearchOpen(false)
                  } else if (e.key === 'Enter' && filteredPlayers[0]) {
                    setSection('Players')
                    setSelectedPlayer(filteredPlayers[0])
                    setSelectedTeam(null)
                    setSearchOpen(false)
                  }
                }}
                placeholder="Search players or teams..."
                className="w-56 rounded-lg border border-white/10 bg-[#151925] px-4 py-2.5 text-sm outline-none focus:border-violet-500"
              />

              {showSearchResults && (
                <div className="absolute right-0 top-full z-40 mt-2 max-h-80 w-80 overflow-y-auto rounded-xl border border-white/10 bg-[#151925] p-2 shadow-2xl">
                  <p className="px-3 py-2 text-xs font-semibold uppercase tracking-wider text-gray-500">
                    Players
                  </p>

                  {filteredPlayers.slice(0, 5).map((player) => (
                    <button
                      key={`player-${player.id}`}
                      onClick={() => {
                        setSection('Players')
                        setSelectedPlayer(player)
                        setSelectedTeam(null)
                        setSearchOpen(false)
                      }}
                      className="block w-full rounded-lg px-3 py-2 text-left text-sm hover:bg-white/10"
                    >
                      <span className="font-semibold">{player.nickname}</span>
                      <span className="ml-2 text-xs text-gray-500">
                        Player · {player.team || 'No team'}
                      </span>
                    </button>
                  ))}

                  {filteredPlayers.length === 0 && (
                    <p className="px-3 py-2 text-sm text-gray-500">No players found.</p>
                  )}

                  <div className="my-1 border-t border-white/10" />

                  <p className="px-3 py-2 text-xs font-semibold uppercase tracking-wider text-gray-500">
                    Teams
                  </p>

                  {filteredTeams.slice(0, 5).map((team) => (
                    <button
                      key={`team-${team.id}`}
                      onClick={() => {
                        setSection('Teams')
                        setSelectedTeam(team)
                        setSelectedPlayer(null)
                        setSearchOpen(false)
                      }}
                      className="block w-full rounded-lg px-3 py-2 text-left text-sm hover:bg-white/10"
                    >
                      <span className="font-semibold">{team.name}</span>
                      <span className="ml-2 text-xs text-gray-500">
                        Team · {team.tag || team.country || 'CS2 team'}
                      </span>
                    </button>
                  ))}

                  {filteredTeams.length === 0 && (
                    <p className="px-3 py-2 text-sm text-gray-500">No teams found.</p>
                  )}
                </div>
              )}
            </div>

            {user ? (
              <button
                onClick={() => {
                  localStorage.removeItem('fragmetrics_token')
                  setToken('')
                  setUser(null)
                  go('Overview')
                }}
                className="rounded-lg border border-white/10 px-4 py-2.5 text-sm"
              >
                {user.username} · Sign out
              </button>
            ) : (
              <button
                onClick={() => setAuthOpen(true)}
                className="rounded-lg bg-violet-600 px-4 py-2.5 text-sm font-semibold hover:bg-violet-500"
              >
                Sign in
              </button>
            )}
          </div>
        </header>

        {/* MOBILE NAVIGATION */}
        <div className="mb-5 flex gap-2 overflow-x-auto lg:hidden">
          {sections.map((s) => (
            <button
              key={s}
              onClick={() => go(s)}
              className={`whitespace-nowrap rounded-lg px-3 py-2 text-xs ${
                section === s ? 'bg-violet-600 text-white' : 'bg-white/5 text-gray-400'
              }`}
            >
              {s}
            </button>
          ))}
          {user?.is_admin && (
            <button
              onClick={() => go('Admin')}
              className={`whitespace-nowrap rounded-lg px-3 py-2 text-xs ${
                section === 'Admin' ? 'bg-violet-600 text-white' : 'bg-white/5 text-gray-400'
              }`}
            >
              Admin
            </button>
          )}
        </div>

        {error && (
          <div className="mb-5 rounded-xl border border-amber-500/20 bg-amber-500/10 p-3 text-sm text-amber-200">
            {error}
            <button
              onClick={() => {
                setLoading(true)
                void loadData()
              }}
              className="ml-2 underline"
            >
              Retry
            </button>
          </div>
        )}

        {loading && (
          <p className="mb-4 text-sm text-gray-400">
            Loading data from FragMetrics API…
          </p>
        )}

        {/* PLAYER PROFILE */}
        {selectedPlayer ? (
          <section className="space-y-6">
            <button
              onClick={() => setSelectedPlayer(null)}
              className="text-sm text-violet-300 hover:text-violet-200"
            >
              ← Back to {section}
            </button>

            <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br from-[#201a3b] via-[#151927] to-[#11151f] p-7 md:p-9">
              <div className="absolute -right-12 -top-20 h-64 w-64 rounded-full bg-violet-600/10 blur-3xl" />

              <div className="relative z-10 flex flex-wrap items-center gap-6">
                {selectedPlayer.photo_url ? (
                  <img
                    src={selectedPlayer.photo_url}
                    alt={selectedPlayer.nickname}
                    className="h-28 w-28 rounded-2xl border border-white/10 object-cover"
                  />
                ) : (
                  <div className="flex h-28 w-28 items-center justify-center rounded-2xl bg-violet-600/20 text-3xl font-black text-violet-300">
                    {selectedPlayer.nickname.slice(0, 2).toUpperCase()}
                  </div>
                )}

                <div>
                  <p className="text-xs font-bold tracking-widest text-violet-400">
                    PLAYER PROFILE
                  </p>
                  <h2 className="mt-2 text-3xl font-black md:text-4xl">
                    {selectedPlayer.nickname}
                  </h2>
                  <p className="mt-2 text-sm text-gray-400">
                    {selectedPlayer.real_name || 'Professional CS2 player'}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <span className="rounded-full bg-white/10 px-3 py-1 text-xs text-gray-300">
                      {selectedPlayer.country || 'Country not set'}
                    </span>
                    <span className="rounded-full bg-violet-500/15 px-3 py-1 text-xs text-violet-300">
                      {selectedPlayer.team || (selectedPlayer.team_id ? teamName(selectedPlayer.team_id) : 'No team')}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              <StatCard label="Player rating" value={Number(selectedPlayer.rating || 0).toFixed(2)} accent />
              <StatCard label="K/D ratio" value={getKD(selectedPlayer.kills, selectedPlayer.deaths)} />
              <StatCard label="Total kills" value={selectedPlayer.kills.toLocaleString()} />
              <StatCard label="Total assists" value={selectedPlayer.assists.toLocaleString()} />
            </div>

            <div className="grid gap-5 lg:grid-cols-2">
              <div className="rounded-2xl border border-white/10 bg-[#131722] p-6">
                <h3 className="text-lg font-bold">Performance overview</h3>
                <p className="mt-1 text-sm text-gray-500">
                  Player statistics from the FragMetrics database.
                </p>

                <div className="mt-6 space-y-5">
                  <MetricBar
                    label="Kills"
                    value={selectedPlayer.kills}
                    maximum={Math.max(selectedPlayer.kills, selectedPlayer.deaths, selectedPlayer.assists, 1)}
                  />
                  <MetricBar
                    label="Deaths"
                    value={selectedPlayer.deaths}
                    maximum={Math.max(selectedPlayer.kills, selectedPlayer.deaths, selectedPlayer.assists, 1)}
                  />
                  <MetricBar
                    label="Assists"
                    value={selectedPlayer.assists}
                    maximum={Math.max(selectedPlayer.kills, selectedPlayer.deaths, selectedPlayer.assists, 1)}
                  />
                </div>
              </div>

              <div className="rounded-2xl border border-white/10 bg-[#131722] p-6">
                <h3 className="text-lg font-bold">Player information</h3>
                <div className="mt-5 divide-y divide-white/5">
                  <InfoRow label="Nickname" value={selectedPlayer.nickname} />
                  <InfoRow label="Real name" value={selectedPlayer.real_name || 'Not specified'} />
                  <InfoRow label="Country" value={selectedPlayer.country || 'Not specified'} />
                  <InfoRow label="Team" value={selectedPlayer.team || (selectedPlayer.team_id ? teamName(selectedPlayer.team_id) : 'Free agent')} />
                </div>
              </div>
            </div>
          </section>

        /* TEAM PROFILE */
        ) : selectedTeam ? (
          <section className="space-y-6">
            <button
              onClick={() => setSelectedTeam(null)}
              className="text-sm text-violet-300 hover:text-violet-200"
            >
              ← Back to {section}
            </button>

            <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br from-[#201a3b] via-[#151927] to-[#11151f] p-7 md:p-9">
              <div className="absolute -right-12 -top-20 h-64 w-64 rounded-full bg-violet-600/10 blur-3xl" />

              <div className="relative z-10 flex flex-wrap items-center gap-6">
                {selectedTeam.logo_url ? (
                  <img
                    src={selectedTeam.logo_url}
                    alt={selectedTeam.name}
                    className="h-24 w-24 rounded-2xl border border-white/10 bg-white/5 object-contain p-2"
                  />
                ) : (
                  <div className="flex h-24 w-24 items-center justify-center rounded-2xl bg-violet-600/20 text-2xl font-black text-violet-300">
                    {(selectedTeam.tag || selectedTeam.name).slice(0, 3).toUpperCase()}
                  </div>
                )}

                <div>
                  <p className="text-xs font-bold tracking-widest text-violet-400">
                    TEAM PROFILE
                  </p>
                  <h2 className="mt-2 text-3xl font-black md:text-4xl">
                    {selectedTeam.name}
                  </h2>
                  <p className="mt-2 text-sm text-gray-400">
                    {selectedTeam.tag || 'CS2 team'} · {selectedTeam.country || 'Country not set'}
                  </p>
                </div>
              </div>

              {selectedTeam.description && (
                <p className="relative z-10 mt-6 max-w-3xl text-sm leading-6 text-gray-300">
                  {selectedTeam.description}
                </p>
              )}
            </div>

            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              <StatCard label="Roster size" value={roster(selectedTeam.id).length} />
              <StatCard label="Recorded matches" value={teamMatches(selectedTeam.id).length} />
              <StatCard label="Recorded wins" value={teamWins(selectedTeam.id)} accent />
              <StatCard
                label="Win rate"
                value={
                  teamMatches(selectedTeam.id).filter(isFinished).length
                    ? `${Math.round(
                        (teamWins(selectedTeam.id) /
                          teamMatches(selectedTeam.id).filter(isFinished).length) * 100,
                      )}%`
                    : '—'
                }
              />
            </div>

            <div className="grid gap-5 xl:grid-cols-2">
              <div className="rounded-2xl border border-white/10 bg-[#131722] p-6">
                <div className="mb-5 flex items-center justify-between">
                  <h3 className="text-lg font-bold">Team roster</h3>
                  <span className="text-xs text-gray-500">
                    {roster(selectedTeam.id).length} players
                  </span>
                </div>

                {roster(selectedTeam.id).length > 0 ? (
                  <div className="space-y-2">
                    {roster(selectedTeam.id).map((p) => (
                      <button
                        onClick={() => setSelectedPlayer(p)}
                        key={p.id}
                        className="flex w-full items-center justify-between rounded-xl border border-white/5 bg-white/[0.03] p-4 text-left transition hover:border-violet-500/40 hover:bg-white/[0.06]"
                      >
                        <div>
                          <p className="font-semibold">{p.nickname}</p>
                          <p className="mt-1 text-xs text-gray-500">
                            {p.country || 'Country not set'}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="font-bold text-violet-300">
                            {Number(p.rating || 0).toFixed(2)}
                          </p>
                          <p className="text-xs text-gray-500">Rating →</p>
                        </div>
                      </button>
                    ))}
                  </div>
                ) : (
                  <EmptyState
                    title="No players in roster"
                    description="Players assigned to this team will appear here."
                  />
                )}
              </div>

              <div className="rounded-2xl border border-white/10 bg-[#131722] p-6">
                <h3 className="mb-5 text-lg font-bold">Recent team matches</h3>
                <MatchList
                  matches={teamMatches(selectedTeam.id).slice(0, 4)}
                  teamName={teamName}
                  tournamentName={tournamentName}
                />
              </div>
            </div>
          </section>

        /* OVERVIEW */
        ) : section === 'Overview' ? (
          <>
            <section className="relative overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-r from-[#241b45] via-[#191d36] to-[#111827] p-8 md:p-12">
              <div className="relative z-10 max-w-2xl">
                <span className="rounded-full bg-violet-500/20 px-3 py-1 text-xs font-semibold tracking-wider text-violet-300">
                  CS2 ESPORTS HUB
                </span>
                <h2 className="mt-6 text-3xl font-black leading-tight md:text-5xl">
                  The competitive Counter-Strike scene, in one place.
                </h2>
                <p className="mt-4 max-w-xl text-sm leading-6 text-gray-300">
                  Explore professional players, teams, tournaments and match results with FragMetrics.
                </p>
                <button
                  onClick={() => go('Players')}
                  className="mt-7 rounded-lg bg-violet-600 px-5 py-3 text-sm font-semibold transition hover:bg-violet-500"
                >
                  Explore players →
                </button>
              </div>
              <div className="absolute -right-20 -top-24 h-80 w-80 rounded-full bg-violet-600/20 blur-3xl" />
              <div className="absolute -bottom-28 right-20 h-64 w-64 rounded-full bg-indigo-500/10 blur-3xl" />
            </section>

            <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <StatCard label="Registered players" value={players.length} onClick={() => go('Players')} />
              <StatCard label="Tracked teams" value={teams.length} onClick={() => go('Teams')} />
              <StatCard label="Recorded matches" value={matches.length} onClick={() => go('Matches')} />
              <StatCard label="Tournaments" value={tournaments.length} onClick={() => go('Tournaments')} />
            </div>

            <div className="mt-10 grid gap-8 xl:grid-cols-2">
              <section>
                <SectionHeading
                  title="Top players"
                  subtitle="Players ranked by database rating"
                  action="View all"
                  onAction={() => go('Players')}
                />
                <PlayerTable
                  players={topPlayers}
                  onSelect={setSelectedPlayer}
                  teamName={teamName}
                />
              </section>

              <section>
                <SectionHeading
                  title="Top teams"
                  subtitle="Teams ranked by recorded wins and roster size"
                  action="View all"
                  onAction={() => go('Teams')}
                />
                <TeamList
                  teams={topTeams}
                  roster={roster}
                  wins={teamWins}
                  onSelect={setSelectedTeam}
                />
              </section>
            </div>

            <section className="mt-10">
              <SectionHeading
                title="Recent matches"
                subtitle="Latest matches recorded in FragMetrics"
                action="View all"
                onAction={() => go('Matches')}
              />
              <MatchList
                matches={recentMatches}
                teamName={teamName}
                tournamentName={tournamentName}
              />
            </section>

            <section className="mt-10">
              <SectionHeading
                title="Latest editorial"
                subtitle="Stories and insights from the CS2 competitive scene"
                action="All news"
                onAction={() => go('News')}
              />
              <div className="grid gap-4 md:grid-cols-3">
                {news.slice(0, 3).map((item, index) => (
                  <NewsCard key={item.title} item={item} index={index} />
                ))}
              </div>
            </section>
          </>

        /* NEWS */
        ) : section === 'News' ? (
          <section>
            <div className="mb-7">
              <p className="text-xs font-bold tracking-widest text-violet-400">
                FRAGMETRICS MEDIA
              </p>
              <h2 className="mt-2 text-3xl font-black">News & Insights</h2>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-gray-400">
                Editorial stories, analysis and perspectives on the Counter-Strike 2 competitive scene.
              </p>
            </div>

            <div className="grid gap-5 lg:grid-cols-5">
              <div className="lg:col-span-3">
                <NewsCard item={news[0]} index={0} featured />
              </div>
              <div className="flex flex-col gap-4 lg:col-span-2">
                {news.slice(1, 3).map((item, index) => (
                  <NewsCard key={item.title} item={item} index={index + 1} />
                ))}
              </div>
            </div>

            <div className="mt-5 grid gap-4 md:grid-cols-2">
              {news.slice(3).map((item, index) => (
                <NewsCard key={item.title} item={item} index={index + 3} />
              ))}
              <div className="flex flex-col justify-center rounded-2xl border border-violet-500/20 bg-violet-500/[0.06] p-6">
                <p className="text-xs font-bold tracking-widest text-violet-400">
                  THE FRAGMETRICS PROJECT
                </p>
                <h3 className="mt-3 text-xl font-bold">Follow the competitive scene.</h3>
                <p className="mt-2 text-sm leading-6 text-gray-400">
                  Explore player statistics, team rosters, match records and tournaments in the other sections.
                </p>
                <button
                  onClick={() => go('Overview')}
                  className="mt-5 w-fit rounded-lg bg-violet-600 px-4 py-2.5 text-sm font-semibold hover:bg-violet-500"
                >
                  Explore FragMetrics →
                </button>
              </div>
            </div>
          </section>

        /* PLAYERS */
        ) : section === 'Players' ? (
          <>
            <SectionHeading
              title="Player database"
              subtitle={`${filteredPlayers.length} players available`}
            />
            <div className="mb-4 flex justify-end">
              <button
                onClick={() => setSearch('')}
                className="text-xs text-violet-300 hover:text-violet-200"
              >
                Clear search
              </button>
            </div>
            <PlayerTable
              players={filteredPlayers}
              onSelect={setSelectedPlayer}
              teamName={teamName}
            />
          </>

        /* TEAMS */
        ) : section === 'Teams' ? (
          <>
            <SectionHeading
              title="Team database"
              subtitle={`${filteredTeams.length} teams available`}
            />
            <TeamGrid
              teams={filteredTeams}
              roster={roster}
              wins={teamWins}
              onSelect={setSelectedTeam}
            />
          </>

        /* MATCHES */
        ) : section === 'Matches' ? (
          <section>
            <SectionHeading
              title="Match center"
              subtitle={`${matches.length} matches recorded in the database`}
            />

            <div className="mb-6 grid gap-3 sm:grid-cols-3">
              <StatCard label="Total matches" value={matches.length} />
              <StatCard label="Completed matches" value={matches.filter(isFinished).length} accent />
              <StatCard label="Other matches" value={matches.filter((m) => !isFinished(m)).length} />
            </div>

            <MatchList
              matches={matches}
              teamName={teamName}
              tournamentName={tournamentName}
            />
          </section>

        /* TOURNAMENTS */
        ) : section === 'Tournaments' ? (
          <section>
            <SectionHeading
              title="Tournament hub"
              subtitle={`${tournaments.length} tournaments in the FragMetrics database`}
            />

            <div className="mb-6 grid gap-3 sm:grid-cols-2">
              <StatCard label="Tracked tournaments" value={tournaments.length} />
              <StatCard label="Recorded matches" value={matches.length} accent />
            </div>

            {tournaments.length > 0 ? (
              <div className="grid gap-5 md:grid-cols-2">
                {tournaments.map((t, index) => {
                  const tournamentMatches = matches.filter((m) => m.tournament_id === t.id)

                  return (
                    <article
                      key={t.id}
                      className="group relative overflow-hidden rounded-2xl border border-white/10 bg-[#131722] p-6 transition hover:border-violet-500/40"
                    >
                      <div className="absolute -right-10 -top-10 h-36 w-36 rounded-full bg-violet-600/10 blur-2xl transition group-hover:bg-violet-600/20" />

                      <div className="relative">
                        <div className="flex items-start justify-between gap-3">
                          <span className="text-xs font-bold tracking-widest text-violet-400">
                            EVENT #{String(index + 1).padStart(2, '0')}
                          </span>
                          <span className="rounded-full border border-violet-500/20 bg-violet-500/10 px-3 py-1 text-xs text-violet-300">
                            {t.status || 'Status unknown'}
                          </span>
                        </div>

                        <h2 className="mt-5 text-2xl font-black">{t.name}</h2>

                        <div className="mt-4 space-y-2 text-sm text-gray-400">
                          <p>⌖ {t.location || 'Location TBA'}</p>
                          <p>◷ {formatDate(t.start_date)}{t.end_date ? ` — ${formatDate(t.end_date)}` : ''}</p>
                        </div>

                        {t.prize_pool && (
                          <div className="mt-5 rounded-xl bg-violet-500/10 p-4">
                            <p className="text-xs text-gray-400">PRIZE POOL</p>
                            <p className="mt-1 text-xl font-bold text-violet-300">{t.prize_pool}</p>
                          </div>
                        )}

                        {t.description && (
                          <p className="mt-5 text-sm leading-6 text-gray-400">
                            {t.description}
                          </p>
                        )}

                        <div className="mt-6 flex items-center justify-between border-t border-white/10 pt-4">
                          <span className="text-xs text-gray-500">
                            {tournamentMatches.length} recorded matches
                          </span>
                          <button
                            onClick={() => go('Matches')}
                            className="text-xs font-semibold text-violet-300 hover:text-violet-200"
                          >
                            View matches →
                          </button>
                        </div>
                      </div>
                    </article>
                  )
                })}
              </div>
            ) : (
              <EmptyState
                title="No tournaments yet"
                description="Tournament records will appear here when they are added to the database."
              />
            )}
          </section>

        /* ADMIN */
        ) : section === 'Admin' && user?.is_admin && token ? (
          <AdminPanel token={token} onDataChanged={() => void loadData()} />

        /* RANKINGS */
        ) : (
          <section>
            <SectionHeading
              title="Player rankings"
              subtitle="Players ordered by rating from the FragMetrics database"
            />
            <PlayerTable
              players={[...filteredPlayers].sort((a, b) => Number(b.rating) - Number(a.rating))}
              onSelect={setSelectedPlayer}
              teamName={teamName}
            />
          </section>
        )}

        <footer className="mt-12 border-t border-white/10 py-6 text-center text-xs text-gray-600">
          FragMetrics © 2026 · Counter-Strike 2 Analytics · Educational project
        </footer>
      </main>

      {/* AUTH MODAL */}
      {authOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <form
            onSubmit={submitAuth}
            className="w-full max-w-md rounded-2xl border border-white/10 bg-[#151925] p-7 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold">
                {isRegister ? 'Create account' : 'Sign in to FragMetrics'}
              </h2>
              <button
                type="button"
                onClick={() => setAuthOpen(false)}
                className="text-gray-400 hover:text-white"
              >
                ✕
              </button>
            </div>

            <p className="mt-2 text-sm text-gray-400">
              {isRegister
                ? 'Register with a username, email and password.'
                : 'Use your existing FragMetrics account.'}
            </p>

            <label className="mt-5 block text-xs text-gray-400">
              Username
              <input
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="mt-2 w-full rounded-lg border border-white/10 bg-[#0b0d14] px-3 py-3 text-white outline-none focus:border-violet-500"
              />
            </label>

            {isRegister && (
              <label className="mt-4 block text-xs text-gray-400">
                Email
                <input
                  required
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="mt-2 w-full rounded-lg border border-white/10 bg-[#0b0d14] px-3 py-3 text-white outline-none focus:border-violet-500"
                />
              </label>
            )}

            <label className="mt-4 block text-xs text-gray-400">
              Password
              <input
                required
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="mt-2 w-full rounded-lg border border-white/10 bg-[#0b0d14] px-3 py-3 text-white outline-none focus:border-violet-500"
              />
            </label>

            {authError && (
              <p className="mt-3 text-sm text-red-400">{authError}</p>
            )}

            <button className="mt-6 w-full rounded-lg bg-violet-600 py-3 font-semibold hover:bg-violet-500">
              {isRegister ? 'Create account' : 'Sign in'}
            </button>

            <button
              type="button"
              onClick={() => {
                setIsRegister(!isRegister)
                setAuthError('')
              }}
              className="mt-4 w-full text-sm text-violet-300"
            >
              {isRegister
                ? 'Already have an account? Sign in'
                : 'Create a new account'}
            </button>
          </form>
        </div>
      )}
    </div>
  )
}

/* REUSABLE COMPONENTS */

function StatCard({
  label,
  value,
  accent = false,
  onClick,
}: {
  label: string
  value: string | number
  accent?: boolean
  onClick?: () => void
}) {
  return (
    <button
      onClick={onClick}
      disabled={!onClick}
      className={`rounded-xl border border-white/10 bg-[#131722] p-5 text-left transition ${
        onClick ? 'hover:border-violet-500/40 hover:bg-[#171b29]' : ''
      }`}
    >
      <p className="text-sm text-gray-500">{label}</p>
      <p className={`mt-2 text-3xl font-black ${accent ? 'text-violet-300' : 'text-white'}`}>
        {value}
      </p>
    </button>
  )
}

function SectionHeading({
  title,
  subtitle,
  action,
  onAction,
}: {
  title: string
  subtitle?: string
  action?: string
  onAction?: () => void
}) {
  return (
    <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h2 className="text-xl font-bold">{title}</h2>
        {subtitle && <p className="mt-1 text-sm text-gray-500">{subtitle}</p>}
      </div>
      {action && onAction && (
        <button
          onClick={onAction}
          className="text-sm text-violet-300 hover:text-violet-200"
        >
          {action} →
        </button>
      )}
    </div>
  )
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-4 py-3">
      <span className="text-sm text-gray-500">{label}</span>
      <span className="text-right text-sm font-medium text-gray-200">{value}</span>
    </div>
  )
}

function MetricBar({
  label,
  value,
  maximum,
}: {
  label: string
  value: number
  maximum: number
}) {
  const percentage = maximum > 0 ? Math.max(0, (value / maximum) * 100) : 0

  return (
    <div>
      <div className="mb-2 flex justify-between text-sm">
        <span className="text-gray-400">{label}</span>
        <span className="font-semibold text-gray-200">{value.toLocaleString()}</span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-white/5">
        <div
          className="h-full rounded-full bg-gradient-to-r from-violet-700 to-violet-400"
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  )
}

function EmptyState({
  title,
  description,
}: {
  title: string
  description: string
}) {
  return (
    <div className="rounded-xl border border-dashed border-white/10 bg-white/[0.02] px-6 py-10 text-center">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-violet-500/10 text-xl text-violet-300">
        ◈
      </div>
      <h3 className="mt-4 font-semibold">{title}</h3>
      <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-gray-500">
        {description}
      </p>
    </div>
  )
}

function NewsCard({
  item,
  index,
  featured = false,
}: {
  item: (typeof news)[number]
  index: number
  featured?: boolean
}) {
  const backgrounds = [
    'from-violet-950 via-[#28204c] to-[#151827]',
    'from-indigo-950 via-[#1b2743] to-[#151827]',
    'from-fuchsia-950 via-[#302044] to-[#151827]',
    'from-slate-800 via-[#25213d] to-[#151827]',
  ]

  return (
    <article
      className={`group relative flex h-full flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#131722] transition hover:border-violet-500/40 ${
        featured ? 'min-h-[340px]' : 'min-h-[210px]'
      }`}
    >
      <div className={`relative flex ${featured ? 'min-h-[190px]' : 'min-h-[105px]'} flex-1 flex-col justify-between overflow-hidden bg-gradient-to-br ${backgrounds[index % backgrounds.length]} p-6`}>
        <div className="absolute -right-8 -top-10 h-40 w-40 rounded-full border-[20px] border-white/[0.04]" />
        <div className="absolute -bottom-16 -left-8 h-40 w-40 rounded-full bg-violet-500/10 blur-2xl" />

        <div className="relative flex items-center justify-between">
          <span className="rounded-full border border-white/10 bg-black/20 px-3 py-1 text-xs font-bold tracking-wider text-violet-200">
            {item.category}
          </span>
          <span className="text-2xl font-black text-white/20">FM</span>
        </div>

        {featured && (
          <p className="relative mt-8 text-xs font-semibold tracking-widest text-violet-200/70">
            FEATURED STORY
          </p>
        )}
      </div>

      <div className="flex flex-1 flex-col p-6">
        <h3 className={`font-bold leading-snug transition group-hover:text-violet-200 ${featured ? 'text-2xl' : 'text-lg'}`}>
          {item.title}
        </h3>
        <p className="mt-3 flex-1 text-sm leading-6 text-gray-400">
          {item.body}
        </p>
        <div className="mt-5 border-t border-white/10 pt-4">
          <p className="text-xs font-semibold tracking-wider text-gray-500">
            {item.date}
          </p>
        </div>
      </div>
    </article>
  )
}

function PlayerTable({
  players,
  onSelect,
  teamName,
}: {
  players: Player[]
  onSelect: (player: Player) => void
  teamName: (id: number) => string
}) {
  return (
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
          {players.map((p, i) => (
            <tr
              key={p.id}
              onClick={() => onSelect(p)}
              className="cursor-pointer border-b border-white/5 last:border-0 hover:bg-white/[0.04]"
            >
              <td className="px-5 py-4">
                <span className="mr-3 inline-flex h-7 w-7 items-center justify-center rounded-md bg-white/5 text-xs text-gray-400">
                  {i + 1}
                </span>
                <span className="font-semibold">{p.nickname}</span>
              </td>
              <td className="px-5 py-4 text-gray-400">
                {p.team || (p.team_id ? teamName(p.team_id) : '—')}
              </td>
              <td className="px-5 py-4 font-bold text-violet-300">
                {Number(p.rating || 0).toFixed(2)}
              </td>
              <td className="px-5 py-4">{p.country || '—'}</td>
            </tr>
          ))}

          {players.length === 0 && (
            <tr>
              <td colSpan={4} className="px-5 py-10">
                <EmptyState
                  title="No players found"
                  description="Try another search or check back when player records are available."
                />
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  )
}

function TeamList({
  teams,
  roster,
  wins,
  onSelect,
}: {
  teams: Team[]
  roster: (teamId: number) => Player[]
  wins: (teamId: number) => number
  onSelect: (team: Team) => void
}) {
  if (teams.length === 0) {
    return (
      <EmptyState
        title="No teams available"
        description="Team records will appear here when they are added."
      />
    )
  }

  return (
    <div className="space-y-2">
      {teams.map((team, index) => (
        <button
          key={team.id}
          onClick={() => onSelect(team)}
          className="flex w-full items-center gap-4 rounded-xl border border-white/10 bg-[#131722] p-4 text-left transition hover:border-violet-500/40"
        >
          <span className="w-5 text-sm font-bold text-gray-600">
            {index + 1}
          </span>

          {team.logo_url ? (
            <img
              src={team.logo_url}
              alt={team.name}
              className="h-10 w-10 rounded-lg object-contain"
            />
          ) : (
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-violet-600/20 text-xs font-black text-violet-300">
              {(team.tag || team.name).slice(0, 3).toUpperCase()}
            </div>
          )}

          <div className="min-w-0 flex-1">
            <p className="truncate font-semibold">{team.name}</p>
            <p className="mt-1 text-xs text-gray-500">
              {roster(team.id).length} players
            </p>
          </div>

          <div className="text-right">
            <p className="font-bold text-violet-300">{wins(team.id)}</p>
            <p className="text-xs text-gray-500">Wins</p>
          </div>
        </button>
      ))}
    </div>
  )
}

function TeamGrid({
  teams,
  roster,
  wins,
  onSelect,
}: {
  teams: Team[]
  roster: (teamId: number) => Player[]
  wins: (teamId: number) => number
  onSelect: (team: Team) => void
}) {
  if (teams.length === 0) {
    return (
      <EmptyState
        title="No teams found"
        description="Try another search or add teams to the database."
      />
    )
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {teams.map((team) => (
        <button
          onClick={() => onSelect(team)}
          key={team.id}
          className="rounded-xl border border-white/10 bg-[#131722] p-5 text-left transition hover:border-violet-500/40 hover:bg-[#171b29]"
        >
          <div className="flex items-center gap-4">
            {team.logo_url ? (
              <img
                src={team.logo_url}
                alt={team.name}
                className="h-14 w-14 rounded-lg object-contain"
              />
            ) : (
              <div className="flex h-14 w-14 items-center justify-center rounded-lg bg-violet-600/20 font-black text-violet-300">
                {(team.tag || team.name).slice(0, 3).toUpperCase()}
              </div>
            )}

            <div className="min-w-0">
              <h3 className="truncate font-bold">{team.name}</h3>
              <p className="mt-1 text-xs text-gray-400">
                {team.tag || 'Team'} · {team.country || 'Unknown'}
              </p>
            </div>
          </div>

          {team.description && (
            <p className="mt-4 line-clamp-2 text-sm leading-5 text-gray-500">
              {team.description}
            </p>
          )}

          <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-4 text-xs">
            <span className="text-gray-400">{roster(team.id).length} players</span>
            <span className="text-violet-300">{wins(team.id)} wins</span>
            <span className="font-semibold text-violet-300">Open profile →</span>
          </div>
        </button>
      ))}
    </div>
  )
}

function MatchList({
  matches,
  teamName,
  tournamentName,
}: {
  matches: Match[]
  teamName: (id: number) => string
  tournamentName: (id: number | null) => string
}) {
  if (matches.length === 0) {
    return (
      <EmptyState
        title="No matches available"
        description="Match records will appear here when they are added to the FragMetrics database."
      />
    )
  }

  return (
    <div className="grid gap-4 xl:grid-cols-2">
      {matches.map((m) => {
        const finished = isFinished(m)
        const team1Won = m.team1_score > m.team2_score
        const team2Won = m.team2_score > m.team1_score

        return (
          <article
            key={m.id}
            className="rounded-xl border border-white/10 bg-[#131722] p-5 transition hover:border-violet-500/30"
          >
            <div className="flex items-center justify-between gap-3">
              <p className="truncate text-xs font-semibold text-gray-500">
                {tournamentName(m.tournament_id)}
              </p>
              <span className={`shrink-0 rounded-full px-3 py-1 text-xs ${
                finished
                  ? 'bg-emerald-500/10 text-emerald-300'
                  : 'bg-violet-500/10 text-violet-300'
              }`}>
                {m.status || 'Scheduled'}
              </span>
            </div>

            <div className="mt-6 grid grid-cols-[1fr_auto_1fr] items-center gap-3">
              <div className="min-w-0 text-center">
                <p className={`truncate text-sm font-bold md:text-base ${
                  finished && team1Won ? 'text-violet-300' : 'text-gray-200'
                }`}>
                  {teamName(m.team1_id)}
                </p>
                {finished && team1Won && (
                  <p className="mt-1 text-[10px] font-bold tracking-widest text-violet-400">
                    WINNER
                  </p>
                )}
              </div>

              <div className="rounded-xl border border-white/5 bg-white/[0.04] px-4 py-3 text-xl font-black tracking-wider">
                {m.team1_score} <span className="text-gray-600">:</span> {m.team2_score}
              </div>

              <div className="min-w-0 text-center">
                <p className={`truncate text-sm font-bold md:text-base ${
                  finished && team2Won ? 'text-violet-300' : 'text-gray-200'
                }`}>
                  {teamName(m.team2_id)}
                </p>
                {finished && team2Won && (
                  <p className="mt-1 text-[10px] font-bold tracking-widest text-violet-400">
                    WINNER
                  </p>
                )}
              </div>
            </div>

            <div className="mt-6 flex items-center justify-between border-t border-white/10 pt-4 text-xs text-gray-500">
              <span>{formatDate(m.match_date)}</span>
              <span className="font-semibold text-gray-400">MATCH #{m.id}</span>
            </div>
          </article>
        )
      })}
    </div>
  )
}

export default App