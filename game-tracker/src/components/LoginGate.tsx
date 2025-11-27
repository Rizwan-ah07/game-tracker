import { FormEvent, useEffect, useState } from 'react'

type User = {
  name: string
  pin: string
  role: 'admin' | 'player'
}

const USERS: User[] = [
  { name: 'Rizwan', pin: '1234', role: 'admin' },
  { name: 'Saad', pin: '5678', role: 'admin' },
  { name: 'Abdul', pin: '4321', role: 'player' },
]

export const STORAGE_KEY = 'game-tracker:user'

type LoginGateProps = {
  onAuthenticated: (user: User) => void
}

export function LoginGate({ onAuthenticated }: LoginGateProps) {
  const [name, setName] = useState('')
  const [pin, setPin] = useState('')
  const [remember, setRemember] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (!saved) return

    try {
      const parsed = JSON.parse(saved) as User
      const match = USERS.find((user) => user.name === parsed.name && user.pin === parsed.pin)
      if (match) {
        onAuthenticated(match)
      } else {
        localStorage.removeItem(STORAGE_KEY)
      }
    } catch (parseError) {
      localStorage.removeItem(STORAGE_KEY)
    }
  }, [onAuthenticated])

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const match = USERS.find(
      (user) => user.name.toLowerCase() === name.trim().toLowerCase() && user.pin === pin.trim(),
    )

    if (!match) {
      setError('Wrong name or PIN. Try again.')
      return
    }

    setError('')
    if (remember) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(match))
    } else {
      localStorage.removeItem(STORAGE_KEY)
    }
    onAuthenticated(match)
  }

  return (
    <div className="panel login">
      <div className="login-header">
        <p className="eyebrow">Secure access</p>
        <h1>Enter your PIN</h1>
        <p className="lede">
          Only admins can add or delete players. Rizwan and Saad are admins; Abdul is a player.
        </p>
      </div>

      <form className="add-form" onSubmit={handleSubmit}>
        <label className="input-block">
          <span>Your name</span>
          <input
            type="text"
            value={name}
            maxLength={18}
            placeholder="Rizwan, Saad, Abdul"
            onChange={(event) => setName(event.target.value)}
          />
        </label>

        <label className="input-block">
          <span>4-digit PIN</span>
          <input
            type="password"
            value={pin}
            maxLength={4}
            inputMode="numeric"
            placeholder="••••"
            onChange={(event) => setPin(event.target.value)}
          />
        </label>

        <div className="form-actions">
          <label className="remember">
            <input
              type="checkbox"
              checked={remember}
              onChange={(event) => setRemember(event.target.checked)}
            />
            <span>Remember me on this device</span>
          </label>
          <button type="submit">Unlock</button>
        </div>

        {error && <p className="error">{error}</p>}
      </form>
    </div>
  )
}

export type { User }
