import { useMemo, useState } from 'react'
import './App.css'
import { LoginGate, STORAGE_KEY, type User } from './components/LoginGate'
import { type Profile } from './components/ProfileCard'
import { Home } from './Home'
import { Tracker, type GameRecord, type Game } from './Tracker'

const starterProfiles: Profile[] = [
  {
    id: 1,
    name: 'Rizwan',
    role: 'admin',
    pin: '1234',
    color: '#7c3aed',
    image:
      'https://images.unsplash.com/photo-1523475472560-d2df97ec485c?auto=format&fit=crop&w=600&q=80',
  },
  {
    id: 2,
    name: 'Saad',
    role: 'user',
    pin: '5678',
    color: '#2563eb',
    image:
      'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=600&q=80',
  },
  {
    id: 3,
    name: 'Abdul',
    role: 'user',
    pin: '4321',
    color: '#f97316',
    image:
      'https://images.unsplash.com/photo-1478720568477-152d9b164e26?auto=format&fit=crop&w=600&q=80',
  },
]

function App() {
  const [user, setUser] = useState<User | null>(null)
  const [view, setView] = useState<'tracker' | 'home'>('tracker')
  const [profiles, setProfiles] = useState<Profile[]>(starterProfiles)
  const [games, setGames] = useState<Game[]>([
    {
      id: 1,
      name: 'Halo',
      cover:
        'https://www.cyberpowerpc.com/blog/w/wp-content/uploads/2021/01/1701811121656f93b1ec3c9.png',
    },
    {
      id: 2,
      name: 'FIFA',
      cover:
        'https://upload.wikimedia.org/wikipedia/commons/thumb/5/57/Easports_fifa_logo.svg/1200px-Easports_fifa_logo.svg.png',
    },
  ])
  const [records, setRecords] = useState<GameRecord[]>([])

  const adminName = useMemo(() => profiles.find((p) => p.role === 'admin')?.name ?? 'Admin', [profiles])

  const handleSignOut = () => {
    localStorage.removeItem(STORAGE_KEY)
    setUser(null)
    setView('tracker')
  }

  if (!user) {
    return (
      <div className="page">
        <LoginGate
          onAuthenticated={(authUser) => {
            setUser(authUser)
            setView('tracker')
          }}
        />
      </div>
    )
  }

  return (
    <div className="page stack">
      <div className="top-bar">
        <div className="nav-actions">
          <button
            className={`ghost small ${view === 'tracker' ? 'active' : ''}`}
            type="button"
            onClick={() => setView('tracker')}
          >
            Tracker
          </button>
          <button
            className={`ghost small ${view === 'home' ? 'active' : ''}`}
            type="button"
            onClick={() => setView('home')}
          >
            Profiles
          </button>
        </div>
        <div className="user-pill">
          <span className="user-name">{user.name}</span>
          <span className={`role ${user.role === 'admin' ? 'admin' : 'player'}`}>
            {user.role === 'admin' ? 'Admin' : 'Player'}
          </span>
          <button className="ghost small" type="button" onClick={handleSignOut}>
            Sign out
          </button>
        </div>
      </div>

      {view === 'tracker' ? (
        <Tracker
          profiles={profiles}
          games={games}
          records={records}
          isAdmin={user.role === 'admin'}
          onAddGame={(game) => setGames((prev) => [game, ...prev])}
          onAddRecord={(record) => setRecords((prev) => [record, ...prev])}
        />
      ) : (
        <Home profiles={profiles} onProfilesChange={setProfiles} />
      )}

      <p className="helper note">Admin: {adminName}. You must be logged in to view these screens.</p>
    </div>
  )
}

export default App
