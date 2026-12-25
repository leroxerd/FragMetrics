
import { useEffect, useState } from 'react'
import {
  getPlayers,
  getTeams,
  getMatches,
  getTournaments,
  createPlayer,
  updatePlayer,
  deletePlayer,
  createTeam,
  updateTeam,
  deleteTeam,
  createMatch,
  updateMatch,
  deleteMatch,
  createTournament,
  updateTournament,
  deleteTournament,
  type Player,
  type Team,
  type Match,
  type Tournament,
} from '../api/client'

type Section = 'players' | 'teams' | 'matches' | 'tournaments'

type Props = {
  token: string
  onDataChanged?: () => void
}

type Field = {
  name: string
  label: string
  type?: string
  required?: boolean
  defaultValue?: string | number
  inputKind?: 'team' | 'team1' | 'team2' | 'tournament' | 'matchStatus' | 'tournamentStatus'
}

const sections: { id: Section; label: string }[] = [
  { id: 'players', label: 'Игроки' },
  { id: 'teams', label: 'Команды' },
  { id: 'matches', label: 'Матчи' },
  { id: 'tournaments', label: 'Турниры' },
]

const fields: Record<Section, Field[]> = {
  players: [
    { name: 'nickname', label: 'Никнейм', required: true },
    { name: 'real_name', label: 'Настоящее имя' },
    { name: 'country', label: 'Страна' },
    { name: 'age', label: 'Возраст', type: 'number' },
    { name: 'team_id', label: 'Команда', inputKind: 'team' },
    { name: 'photo_url', label: 'URL фотографии' },
    { name: 'rating', label: 'Рейтинг', type: 'number', defaultValue: 0 },
    { name: 'kills', label: 'Убийства', type: 'number', defaultValue: 0 },
    { name: 'deaths', label: 'Смерти', type: 'number', defaultValue: 0 },
    { name: 'assists', label: 'Помощь', type: 'number', defaultValue: 0 },
  ],
  teams: [
    { name: 'name', label: 'Название', required: true },
    { name: 'tag', label: 'Тег' },
    { name: 'country', label: 'Страна' },
    { name: 'logo_url', label: 'URL логотипа' },
    { name: 'description', label: 'Описание' },
  ],
  matches: [
    { name: 'team1_id', label: 'Первая команда', required: true, inputKind: 'team1' },
    { name: 'team2_id', label: 'Вторая команда', required: true, inputKind: 'team2' },
    { name: 'tournament_id', label: 'Турнир (необязательно)', inputKind: 'tournament' },
    { name: 'team1_score', label: 'Счёт первой команды', type: 'number', defaultValue: 0 },
    { name: 'team2_score', label: 'Счёт второй команды', type: 'number', defaultValue: 0 },
    { name: 'match_date', label: 'Дата и время матча', type: 'datetime-local' },
    { name: 'status', label: 'Статус', defaultValue: 'scheduled', inputKind: 'matchStatus' },
  ],
  tournaments: [
    { name: 'name', label: 'Название', required: true },
    { name: 'location', label: 'Место проведения' },
    { name: 'start_date', label: 'Дата начала', type: 'date' },
    { name: 'end_date', label: 'Дата окончания', type: 'date' },
    { name: 'prize_pool', label: 'Призовой фонд' },
    { name: 'status', label: 'Статус', defaultValue: 'upcoming', inputKind: 'tournamentStatus' },
    { name: 'description', label: 'Описание' },
    { name: 'image_url', label: 'URL изображения' },
  ],
}

const emptyLists = {
  players: [] as Player[],
  teams: [] as Team[],
  matches: [] as Match[],
  tournaments: [] as Tournament[],
}

export default function AdminPanel({ token, onDataChanged }: Props) {
  const [section, setSection] = useState<Section>('players')
  const [data, setData] = useState(emptyLists)
  const [editingId, setEditingId] = useState<number | null>(null)
  const [form, setForm] = useState<Record<string, string>>({})
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  async function loadData() {
    setLoading(true)
    setError('')

    try {
      const [players, teams, matches, tournaments] = await Promise.all([
        getPlayers(),
        getTeams(),
        getMatches(),
        getTournaments(),
      ])

      setData({ players, teams, matches, tournaments })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Не удалось загрузить данные')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void loadData()
  }, [])

  function resetForm() {
    setEditingId(null)
    setForm({})
    setError('')
  }

  function startEditing(item: Record<string, unknown>) {
    const nextForm: Record<string, string> = {}

    fields[section].forEach((field) => {
      let value = item[field.name]
      // Старые записи игроков могли хранить только название команды.
      if (section === 'players' && field.name === 'team_id' && value == null && item.team) {
        const matchedTeam = data.teams.find((team) => team.name === item.team)
        value = matchedTeam?.id
      }
      nextForm[field.name] = value == null ? '' : String(value)
    })

    if (section === 'matches' && nextForm.match_date) {
      nextForm.match_date = nextForm.match_date.slice(0, 16)
    }

    setEditingId(Number(item.id))
    setForm(nextForm)
    setError('')
    setSuccess('')
  }

  function changeField(name: string, value: string) {
    setForm((current) => ({ ...current, [name]: value }))
  }

  function buildPayload() {
    const payload: Record<string, string | number | null> = {}

    fields[section].forEach((field) => {
      const value = form[field.name]?.trim() ?? ''

      if (field.type === 'number' || field.inputKind === 'team' || field.inputKind === 'team1' || field.inputKind === 'team2' || field.inputKind === 'tournament') {
        payload[field.name] = value === '' ? null : Number(value)
      } else if (field.type === 'datetime-local') {
        payload[field.name] = value ? new Date(value).toISOString() : null
      } else {
        payload[field.name] = value === '' ? null : value
      }
    })

    if (section === 'players') {
      const selectedTeam = data.teams.find((team) => team.id === payload.team_id)
      payload.team = selectedTeam?.name ?? null
      payload.rating = payload.rating ?? 0
      payload.kills = payload.kills ?? 0
      payload.deaths = payload.deaths ?? 0
      payload.assists = payload.assists ?? 0
    }

    if (section === 'matches') {
      if (payload.team1_id != null && payload.team1_id === payload.team2_id) {
        throw new Error('Выберите две разные команды для матча.')
      }
      payload.team1_score = payload.team1_score ?? 0
      payload.team2_score = payload.team2_score ?? 0
      payload.status = payload.status ?? 'scheduled'
    }

    if (section === 'tournaments') {
      payload.status = payload.status ?? 'upcoming'
    }

    return payload
  }

  async function saveItem(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setLoading(true)
    setError('')
    setSuccess('')

    try {
      if (section === 'matches' && data.teams.length < 2) {
        throw new Error('Для создания матча сначала добавьте минимум две команды.')
      }
      const payload = buildPayload()

      if (section === 'players') {
        if (editingId !== null) {
          await updatePlayer(editingId, payload as Omit<Player, 'id'>, token)
        } else {
          await createPlayer(payload as Omit<Player, 'id'>, token)
        }
      }

      if (section === 'teams') {
        if (editingId !== null) {
          await updateTeam(editingId, payload as Omit<Team, 'id'>, token)
        } else {
          await createTeam(payload as Omit<Team, 'id'>, token)
        }
      }

      if (section === 'matches') {
        if (editingId !== null) {
          await updateMatch(editingId, payload as Omit<Match, 'id'>, token)
        } else {
          await createMatch(payload as Omit<Match, 'id'>, token)
        }
      }

      if (section === 'tournaments') {
        if (editingId !== null) {
          await updateTournament(editingId, payload as Omit<Tournament, 'id'>, token)
        } else {
          await createTournament(payload as Omit<Tournament, 'id'>, token)
        }
      }

      resetForm()
      setSuccess(editingId === null ? 'Запись успешно добавлена.' : 'Изменения сохранены.')
      await loadData()
      onDataChanged?.()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Не удалось сохранить запись')
    } finally {
      setLoading(false)
    }
  }

  async function removeItem(id: number) {
    if (!window.confirm('Точно удалить эту запись?')) return

    setLoading(true)
    setError('')
    setSuccess('')

    try {
      if (section === 'players') await deletePlayer(id, token)
      if (section === 'teams') await deleteTeam(id, token)
      if (section === 'matches') await deleteMatch(id, token)
      if (section === 'tournaments') await deleteTournament(id, token)

      if (editingId === id) resetForm()

      setSuccess('Запись удалена.')
      await loadData()
      onDataChanged?.()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Не удалось удалить запись')
    } finally {
      setLoading(false)
    }
  }

  const currentItems = data[section] as unknown as Record<string, unknown>[]

  function displayValue(value: unknown) {
    if (value === null || value === undefined || value === '') return '—'
    return String(value)
  }


  return (
    <>
      <style>{`
        .admin-panel {
          --admin-bg: #0b0d16;
          --admin-panel: #121625;
          --admin-panel-soft: #171d2e;
          --admin-border: rgba(148, 163, 184, .16);
          --admin-text: #f3f4f6;
          --admin-muted: #9ca8bd;
          --admin-purple: #9b6cff;
          --admin-purple-strong: #7c3aed;
          color: var(--admin-text);
          width: 100%;
          min-width: 0;
          padding: clamp(18px, 2.4vw, 32px);
          border: 1px solid var(--admin-border);
          border-radius: 22px;
          background:
            radial-gradient(ellipse at 10% 0%, rgba(124, 58, 237, .13), transparent 38%),
            linear-gradient(145deg, #101421, var(--admin-bg) 62%);
          box-shadow: 0 18px 55px rgba(0, 0, 0, .22);
          box-sizing: border-box;
        }
        .admin-panel * { box-sizing: border-box; }
        .admin-panel__header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 18px;
          margin-bottom: 24px;
        }
        .admin-panel__eyebrow {
          margin: 0 0 7px;
          color: var(--admin-purple);
          font-size: 11px;
          font-weight: 800;
          letter-spacing: .18em;
        }
        .admin-panel__header h2 {
          margin: 0;
          color: #fff;
          font-size: clamp(22px, 2.2vw, 30px);
          line-height: 1.2;
          font-weight: 800;
        }
        .admin-panel button {
          min-height: 40px;
          padding: 9px 14px;
          border: 1px solid rgba(167, 139, 250, .28);
          border-radius: 11px;
          background: #211a39;
          color: #e9ddff;
          font: inherit;
          font-size: 13px;
          font-weight: 700;
          cursor: pointer;
          transition: background .16s ease, border-color .16s ease, transform .16s ease;
        }
        .admin-panel button:hover:not(:disabled) {
          background: #302052;
          border-color: rgba(167, 139, 250, .65);
          transform: translateY(-1px);
        }
        .admin-panel button:disabled {
          opacity: .55;
          cursor: not-allowed;
        }
        .admin-panel__tabs {
          display: flex;
          flex-wrap: wrap;
          gap: 9px;
          padding: 7px;
          margin-bottom: 20px;
          border: 1px solid var(--admin-border);
          border-radius: 15px;
          background: rgba(7, 10, 19, .62);
        }
        .admin-panel__tabs button {
          flex: 1 1 110px;
          min-height: 43px;
          padding: 10px 18px;
          border-color: transparent;
          background: transparent;
          color: var(--admin-muted);
          font-size: 14px;
        }
        .admin-panel__tabs button.active {
          color: #fff;
          border-color: rgba(167, 139, 250, .38);
          background: linear-gradient(135deg, #6335ad, #39205f);
          box-shadow: 0 5px 18px rgba(91, 33, 182, .22);
        }
        .admin-panel__message {
          margin: 0 0 16px;
          padding: 12px 15px;
          border: 1px solid;
          border-radius: 12px;
          font-size: 13px;
          line-height: 1.5;
        }
        .admin-panel__message.error {
          color: #fecaca;
          border-color: rgba(248, 113, 113, .32);
          background: rgba(127, 29, 29, .2);
        }
        .admin-panel__message.success {
          color: #bbf7d0;
          border-color: rgba(74, 222, 128, .28);
          background: rgba(20, 83, 45, .2);
        }
        .admin-panel__content {
          display: grid;
          grid-template-columns: minmax(270px, .82fr) minmax(0, 1.55fr);
          align-items: start;
          gap: 18px;
        }
        .admin-panel__form,
        .admin-panel__list {
          min-width: 0;
          padding: 20px;
          border: 1px solid var(--admin-border);
          border-radius: 17px;
          background: linear-gradient(160deg, rgba(24, 30, 47, .96), rgba(15, 19, 31, .96));
        }
        .admin-panel__form h3,
        .admin-panel__list h3 {
          display: flex;
          align-items: baseline;
          gap: 8px;
          margin: 0 0 18px;
          color: #fff;
          font-size: 17px;
          font-weight: 800;
        }
        .admin-panel__list h3 span {
          color: var(--admin-muted);
          font-size: 13px;
          font-weight: 600;
        }
        .admin-panel__form form {
          display: grid;
          grid-template-columns: minmax(0, 1fr);
          gap: 13px;
        }
        .admin-panel__form label {
          display: grid;
          gap: 7px;
          min-width: 0;
          color: #cbd5e1;
          font-size: 12px;
          font-weight: 700;
        }
        .admin-panel__form input,
        .admin-panel__form select {
          display: block;
          width: 100%;
          min-width: 0;
          min-height: 42px;
          padding: 10px 12px;
          border: 1px solid rgba(148, 163, 184, .22);
          border-radius: 10px;
          outline: none;
          background: #0b1020;
          color: #f8fafc;
          font: inherit;
          font-size: 13px;
          color-scheme: dark;
        }
        .admin-panel__form input:focus,
        .admin-panel__form select:focus {
          border-color: var(--admin-purple);
          box-shadow: 0 0 0 3px rgba(155, 108, 255, .14);
        }
        .admin-panel__form input::placeholder { color: #64748b; }
        .admin-panel__form select { cursor: pointer; }
        .admin-panel__form select option { background: #0b1020; color: #f8fafc; }
        .admin-panel__form-actions {
          display: flex;
          flex-wrap: wrap;
          gap: 9px;
          margin-top: 5px;
        }
        .admin-panel__form-actions button[type="submit"] {
          border-color: transparent;
          background: linear-gradient(135deg, #8b5cf6, #6d28d9);
          color: #fff;
        }
        .admin-panel__form-actions button[type="button"] {
          background: #252b3a;
          color: #dbe3f0;
          border-color: var(--admin-border);
        }
        .admin-panel__list {
          max-height: 780px;
          overflow: auto;
        }
        .admin-panel__item {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 14px;
          padding: 14px 0;
          border-top: 1px solid var(--admin-border);
        }
        .admin-panel__item:first-of-type { border-top: 0; }
        .admin-panel__item-info {
          display: grid;
          gap: 6px;
          min-width: 0;
        }
        .admin-panel__item-info strong {
          overflow-wrap: anywhere;
          color: #f8fafc;
          font-size: 14px;
          line-height: 1.4;
        }
        .admin-panel__item-info small {
          color: var(--admin-muted);
          font-size: 12px;
          line-height: 1.5;
        }
        .admin-panel__item-actions {
          display: flex;
          flex: 0 0 auto;
          flex-wrap: wrap;
          justify-content: flex-end;
          gap: 7px;
        }
        .admin-panel__item-actions button {
          min-height: 34px;
          padding: 7px 10px;
          font-size: 12px;
        }
        .admin-panel__item-actions button.danger {
          color: #fecaca;
          border-color: rgba(248, 113, 113, .28);
          background: rgba(127, 29, 29, .22);
        }
        .admin-panel__item-actions button.danger:hover:not(:disabled) {
          border-color: rgba(248, 113, 113, .6);
          background: rgba(153, 27, 27, .38);
        }
        .admin-panel__empty {
          margin: 0;
          padding: 25px 12px;
          border: 1px dashed var(--admin-border);
          border-radius: 12px;
          color: var(--admin-muted);
          text-align: center;
          font-size: 13px;
        }
        @media (max-width: 900px) {
          .admin-panel__content { grid-template-columns: minmax(0, 1fr); }
          .admin-panel__list { max-height: none; }
        }
        @media (max-width: 560px) {
          .admin-panel { padding: 14px; border-radius: 16px; }
          .admin-panel__header { align-items: flex-start; flex-direction: column; }
          .admin-panel__header > button { width: 100%; }
          .admin-panel__form, .admin-panel__list { padding: 15px; }
          .admin-panel__item { align-items: flex-start; flex-direction: column; }
          .admin-panel__item-actions { width: 100%; justify-content: flex-start; }
          .admin-panel__item-actions button { flex: 1 1 auto; }
        }
      `}</style>
      <section className="admin-panel">
      <div className="admin-panel__header">
        <div>
          <p className="admin-panel__eyebrow">FRAGMETRICS</p>
          <h2>Панель администратора</h2>
        </div>
        <button type="button" onClick={() => void loadData()} disabled={loading}>
          Обновить данные
        </button>
      </div>

      <nav className="admin-panel__tabs">
        {sections.map((item) => (
          <button
            key={item.id}
            type="button"
            className={section === item.id ? 'active' : ''}
            onClick={() => {
              setSection(item.id)
              resetForm()
              setSuccess('')
              setError('')
            }}
          >
            {item.label}
          </button>
        ))}
      </nav>

      {error && <div className="admin-panel__message error">{error}</div>}
      {success && <div className="admin-panel__message success">{success}</div>}

      <div className="admin-panel__content">
        <div className="admin-panel__form">
          <h3>{editingId === null ? 'Добавить запись' : `Редактировать запись #${editingId}`}</h3>

          <form onSubmit={saveItem}>
            {fields[section].map((field) => {
              const isSelect = Boolean(field.inputKind)
              let options: { value: string; label: string }[] = []

              if (field.inputKind === 'team' || field.inputKind === 'team1' || field.inputKind === 'team2') {
                options = data.teams.map((team) => ({
                  value: String(team.id),
                  label: `${team.name}${team.tag ? ` [${team.tag}]` : ''} · ID ${team.id}`,
                }))
              } else if (field.inputKind === 'tournament') {
                options = data.tournaments.map((tournament) => ({
                  value: String(tournament.id),
                  label: `${tournament.name} · ID ${tournament.id}`,
                }))
              } else if (field.inputKind === 'matchStatus') {
                options = [
                  { value: 'scheduled', label: 'Запланирован' },
                  { value: 'live', label: 'Идёт' },
                  { value: 'completed', label: 'Завершён' },
                  { value: 'cancelled', label: 'Отменён' },
                ]
              } else if (field.inputKind === 'tournamentStatus') {
                options = [
                  { value: 'upcoming', label: 'Предстоящий' },
                  { value: 'ongoing', label: 'Идёт' },
                  { value: 'completed', label: 'Завершён' },
                  { value: 'cancelled', label: 'Отменён' },
                ]
              }

              return (
                <label key={field.name}>
                  <span>{field.label}{field.required ? ' *' : ''}</span>
                  {isSelect ? (
                    <select
                      required={field.required}
                      value={form[field.name] ?? (field.defaultValue == null ? '' : String(field.defaultValue))}
                      onChange={(event) => changeField(field.name, event.target.value)}
                    >
                      <option value="">{field.inputKind === 'tournament' ? 'Без турнира' : 'Выберите из списка'}</option>
                      {options.map((option) => (
                        <option key={option.value} value={option.value}>{option.label}</option>
                      ))}
                    </select>
                  ) : (
                    <input
                      type={field.type ?? 'text'}
                      required={field.required}
                      step={field.type === 'number' ? 'any' : undefined}
                      value={form[field.name] ?? (field.defaultValue == null ? '' : String(field.defaultValue))}
                      onChange={(event) => changeField(field.name, event.target.value)}
                    />
                  )}
                  {field.inputKind === 'team' && data.teams.length === 0 && (
                    <small>Сначала добавьте команду в разделе «Команды».</small>
                  )}
                  {(field.inputKind === 'team1' || field.inputKind === 'team2') && data.teams.length === 0 && (
                    <small>Для создания матча сначала добавьте минимум две команды.</small>
                  )}
                </label>
              )
            })}

            <div className="admin-panel__form-actions">
              <button type="submit" disabled={loading}>
                {loading ? 'Сохранение...' : editingId === null ? 'Добавить' : 'Сохранить'}
              </button>

              {editingId !== null && (
                <button type="button" onClick={resetForm}>
                  Отмена
                </button>
              )}
            </div>
          </form>
        </div>

        <div className="admin-panel__list">
          <h3>
            {sections.find((item) => item.id === section)?.label}
            <span> ({currentItems.length})</span>
          </h3>

          {loading && <p>Загрузка...</p>}

          {!loading && currentItems.length === 0 && (
            <p className="admin-panel__empty">Записей пока нет.</p>
          )}

          {currentItems.map((item) => (
            <article className="admin-panel__item" key={String(item.id)}>
              <div className="admin-panel__item-info">
                <strong>
                  #{String(item.id)} — {displayValue(
                    item.nickname ?? item.name ?? `${item.team1_id} vs ${item.team2_id}`
                  )}
                </strong>
                <small>
                  {section === 'players' && `Рейтинг: ${displayValue(item.rating)} · Команда: ${displayValue(item.team)}`}
                  {section === 'teams' && `Тег: ${displayValue(item.tag)} · Страна: ${displayValue(item.country)}`}
                  {section === 'matches' && `Счёт: ${displayValue(item.team1_score)} : ${displayValue(item.team2_score)} · Статус: ${displayValue(item.status)}`}
                  {section === 'tournaments' && `Статус: ${displayValue(item.status)} · Место: ${displayValue(item.location)}`}
                </small>
              </div>

              <div className="admin-panel__item-actions">
                <button type="button" onClick={() => startEditing(item)}>
                  Изменить
                </button>
                <button
                  type="button"
                  className="danger"
                  onClick={() => void removeItem(Number(item.id))}
                  disabled={loading}
                >
                  Удалить
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>
      </section>
    </>
  )
}
