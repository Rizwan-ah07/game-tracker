import { FormEvent, useMemo, useState } from 'react'
import { type Profile } from './components/ProfileCard'

export type Game = {
  id: number
  name: string
  cover?: string
}

export type GameRecord = {
  id: number
  gameId: number
  winnerId: number
  opponentId: number
  date: string
}

type TrackerProps = {
  profiles: Profile[]
  games: Game[]
  records: GameRecord[]
  isAdmin: boolean
  onAddRecord: (record: GameRecord) => void
  onAddGame: (game: Game) => void
}

export function Tracker({
  profiles,
  games,
  records,
  isAdmin,
  onAddRecord,
  onAddGame,
}: TrackerProps) {
  const [newGameName, setNewGameName] = useState('')
  const [newGameCover, setNewGameCover] = useState('')
  const [selectedGameId, setSelectedGameId] = useState<number | null>(games[0]?.id ?? null)
  const [winnerId, setWinnerId] = useState<number | ''>('')
  const [opponentId, setOpponentId] = useState<number | ''>('')
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10))
  const [error, setError] = useState('')

  const selectedGame = useMemo(
    () => games.find((game) => game.id === selectedGameId) ?? null,
    [games, selectedGameId],
  )

  const gameRecords = useMemo(
    () => records.filter((record) => record.gameId === selectedGameId),
    [records, selectedGameId],
  )

  const stats = useMemo(() => {
    const baseline = profiles.map((p) => ({
      id: p.id,
      name: p.name,
      wins: 0,
      losses: 0,
    }))
    gameRecords.forEach((record) => {
      const winStat = baseline.find((s) => s.id === record.winnerId)
      const lossStat = baseline.find((s) => s.id === record.opponentId)
      if (winStat) winStat.wins += 1
      if (lossStat) lossStat.losses += 1
    })
    return baseline
  }, [gameRecords, profiles])

  const recentRecords = useMemo(
    () => [...gameRecords].sort((a, b) => b.date.localeCompare(a.date)),
    [gameRecords],
  )

  const handleAddGame = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!newGameName.trim()) {
      setError('Give the game a name first.')
      return
    }
    const game: Game = {
      id: Date.now(),
      name: newGameName.trim(),
      cover: newGameCover.trim() || undefined,
    }
    onAddGame(game)
    setSelectedGameId(game.id)
    setNewGameName('')
    setNewGameCover('')
    setError('')
  }

  const handleAddRecord = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!selectedGameId || winnerId === '' || opponentId === '') {
      setError('Pick a game, winner, and opponent.')
      return
    }
    if (winnerId === opponentId) {
      setError('Winner and opponent must be different people.')
      return
    }
    const newRecord: GameRecord = {
      id: Date.now(),
      gameId: selectedGameId,
      winnerId: Number(winnerId),
      opponentId: Number(opponentId),
      date,
    }
    onAddRecord(newRecord)
    setWinnerId('')
    setOpponentId('')
    setError('')
  }

  const getProfileName = (id: number) => profiles.find((p) => p.id === id)?.name ?? 'Unknown'

  return (
    <div className="panel">
      <header className="header">
        <p className="eyebrow">Match tracker</p>
        <h1>Games & results</h1>
        <p className="lede">Create games with cover art, then log wins with dates stored in UTC.</p>
      </header>

      <div className="game-grid">
        {games.map((game) => (
          <button
            key={game.id}
            className={`game-card ${selectedGameId === game.id ? 'active' : ''}`}
            type="button"
            onClick={() => setSelectedGameId(game.id)}
          >
            <div
              className="game-cover"
              style={
                game.cover
                  ? { backgroundImage: `url(${game.cover})` }
                  : { background: 'linear-gradient(135deg,#64748b,#1e293b)' }
              }
            />
            <span className="game-name">{game.name}</span>
          </button>
        ))}

        {isAdmin && (
          <button className="game-card add-card" type="button" onClick={() => setSelectedGameId(null)}>
            <div className="game-cover ghost">+</div>
            <span className="game-name">New game</span>
          </button>
        )}
      </div>

      {isAdmin && selectedGameId === null && (
        <form className="add-form" onSubmit={handleAddGame}>
          <label className="input-block">
            <span>Game name</span>
            <input
              type="text"
              value={newGameName}
              maxLength={40}
              placeholder="e.g. Halo, FIFA, etc..."
              onChange={(event) => setNewGameName(event.target.value)}
            />
          </label>
          <label className="input-block">
            <span>Cover image URL</span>
            <input
              type="url"
              value={newGameCover}
              placeholder="https://example.com/cover.jpg"
              onChange={(event) => setNewGameCover(event.target.value)}
            />
          </label>
          <div className="form-actions">
            <p className="helper">Add a cover to make the list pop.</p>
            <button type="submit">Create game</button>
          </div>
          {error && <p className="error">{error}</p>}
        </form>
      )}

      {selectedGame && (
        <>
          <form className="add-form" onSubmit={handleAddRecord}>
            <div className="form-row">
              <label className="input-block">
                <span>Game</span>
                <input type="text" value={selectedGame.name} disabled />
              </label>
              <label className="input-block">
                <span>Date (UTC)</span>
                <input
                  type="date"
                  value={date}
                  onChange={(event) => setDate(event.target.value)}
                />
              </label>
            </div>

            <div className="form-row">
              <label className="input-block">
                <span>Winner</span>
                <select
                  value={winnerId}
                  onChange={(event) =>
                    setWinnerId(event.target.value ? Number(event.target.value) : '')
                  }
                >
                  <option value="">Select a player</option>
                  {profiles.map((profile) => (
                    <option key={profile.id} value={profile.id}>
                      {profile.name}
                    </option>
                  ))}
                </select>
              </label>

              <label className="input-block">
                <span>Opponent</span>
                <select
                  value={opponentId}
                  onChange={(event) =>
                    setOpponentId(event.target.value ? Number(event.target.value) : '')
                  }
                >
                  <option value="">Select a player</option>
                  {profiles.map((profile) => (
                    <option key={profile.id} value={profile.id}>
                      {profile.name}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <div className="form-actions">
              <p className="helper">Log who beat who. Dates are saved as UTC YYYY-MM-DD.</p>
              <button type="submit">Add result</button>
            </div>

            {error && <p className="error">{error}</p>}
          </form>

          <div className="stats-grid">
            <div className="stat-card">
              <p className="eyebrow">Total matches</p>
              <p className="stat-number">{gameRecords.length}</p>
            </div>
            {stats.map((stat) => {
              const played = stat.wins + stat.losses
              const winRate = played === 0 ? 0 : Math.round((stat.wins / played) * 100)
              return (
                <div key={stat.id} className="stat-card">
                  <p className="eyebrow">{stat.name}</p>
                  <p className="stat-number">{stat.wins}W / {stat.losses}L</p>
                  <p className="history-meta">{played} games · {winRate}% wins</p>
                </div>
              )
            })}
          </div>

          <div className="history">
            <div className="history-header">
              <p className="eyebrow">History</p>
              <p className="helper">Newest first</p>
            </div>
            {recentRecords.length === 0 ? (
              <p className="helper">No matches yet. Add one above.</p>
            ) : (
              <ul className="history-list">
                {recentRecords.map((record) => (
                  <li key={record.id} className="history-item">
                    <div>
                      <p className="history-game">{selectedGame.name}</p>
                      <p className="history-meta">
                        {getProfileName(record.winnerId)} beat {getProfileName(record.opponentId)} ·{' '}
                        {record.date}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </>
      )}
    </div>
  )
}
