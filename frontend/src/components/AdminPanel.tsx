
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
    { name: 'team', label: 'Название команды' },
    { name: 'team_id', label: 'ID команды', type: 'number' },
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
    { name: 'team1_id', label: 'ID первой команды', type: 'number', required: true },
    { name: 'team2_id', label: 'ID второй команды', type: 'number', required: true },
    { name: 'tournament_id', label: 'ID турнира', type: 'number' },
    { name: 'team1_score', label: 'Счёт первой команды', type: 'number', defaultValue: 0 },
    { name: 'team2_score', label: 'Счёт второй команды', type: 'number', defaultValue: 0 },
    { name: 'match_date', label: 'Дата и время матча', type: 'datetime-local' },
    { name: 'status', label: 'Статус', defaultValue: 'scheduled' },
  ],
  tournaments: [
    { name: 'name', label: 'Название', required: true },
    { name: 'location', label: 'Место проведения' },
    { name: 'start_date', label: 'Дата начала', type: 'date' },
    { name: 'end_date', label: 'Дата окончания', type: 'date' },
    { name: 'prize_pool', label: 'Призовой фонд' },
    { name: 'status', label: 'Статус', defaultValue: 'upcoming' },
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
      const value = item[field.name]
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

      if (field.type === 'number') {
        payload[field.name] = value === '' ? null : Number(value)
      } else if (field.type === 'datetime-local') {
        payload[field.name] = value ? new Date(value).toISOString() : null
      } else {
        payload[field.name] = value === '' ? null : value
      }
    })

    if (section === 'players') {
      payload.rating = payload.rating ?? 0
      payload.kills = payload.kills ?? 0
      payload.deaths = payload.deaths ?? 0
      payload.assists = payload.assists ?? 0
    }

    if (section === 'matches') {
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
            {fields[section].map((field) => (
              <label key={field.name}>
                <span>{field.label}{field.required ? ' *' : ''}</span>
                <input
                  type={field.type ?? 'text'}
                  required={field.required}
                  step={field.type === 'number' ? 'any' : undefined}
                  value={form[field.name] ?? ''}
                  onChange={(event) => changeField(field.name, event.target.value)}
                />
              </label>
            ))}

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
  )
}
