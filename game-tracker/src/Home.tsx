import { FormEvent, useEffect, useMemo, useRef, useState } from 'react'
import { ProfileCard, type Profile } from './components/ProfileCard'

const MAX_PROFILES = 5
const colorPalette = ['#7c3aed', '#10b981', '#e11d48', '#f59e0b', '#2563eb']

type HomeProps = {
  profiles: Profile[]
  onProfilesChange: (next: Profile[]) => void
}

export function Home({ profiles, onProfilesChange }: HomeProps) {
  const [selectedId, setSelectedId] = useState<number>(profiles[0]?.id ?? 0)
  const [newName, setNewName] = useState('')
  const [imageUrl, setImageUrl] = useState('')
  const [editingId, setEditingId] = useState<number | null>(null)
  const [error, setError] = useState('')
  const [viewerRole, setViewerRole] = useState<'admin' | 'user'>('user')
  const [pinProfile, setPinProfile] = useState<Profile | null>(null)
  const [pinInput, setPinInput] = useState('')
  const [pinError, setPinError] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)

  const availableSlots = MAX_PROFILES - profiles.length
  const isAdminView = viewerRole === 'admin'
  const selectedProfile = useMemo(
    () => profiles.find((profile) => profile.id === selectedId),
    [profiles, selectedId],
  )

  useEffect(() => {
    if (!profiles.length) return
    if (!profiles.find((profile) => profile.id === selectedId)) {
      setSelectedId(profiles[0].id)
    }
  }, [profiles, selectedId])

  const handleSubmitProfile = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const name = newName.trim()

    if (!name) {
      setError('Give your player a name first.')
      return
    }

    if (!editingId && profiles.length >= MAX_PROFILES) {
      setError('You already have five players.')
      return
    }

    if (editingId) {
      onProfilesChange(
        profiles.map((profile) =>
          profile.id === editingId
            ? { ...profile, name: name.slice(0, 18), image: imageUrl.trim() || undefined }
            : profile,
        ),
      )
      setSelectedId(editingId)
    } else {
      const color = colorPalette[profiles.length % colorPalette.length]
      const newProfile: Profile = {
        id: Date.now(),
        name: name.slice(0, 18),
        role: 'user',
        pin: '0000',
        color,
        image: imageUrl.trim() || undefined,
      }

      onProfilesChange([...profiles, newProfile])
      setSelectedId(newProfile.id)
    }

    setNewName('')
    setImageUrl('')
    setEditingId(null)
    setError('')
    inputRef.current?.focus()
  }

  const handleDelete = (id: number) => {
    const remaining = profiles.filter((profile) => profile.id !== id)
    if (remaining.length === 0) {
      setSelectedId(0)
      onProfilesChange([])
      return
    }

    if (selectedId === id) {
      setSelectedId(remaining[0].id)
    }
    onProfilesChange(remaining)

    if (editingId === id) {
      setEditingId(null)
      setNewName('')
      setImageUrl('')
    }
  }

  const startEdit = (profile: Profile) => {
    setEditingId(profile.id)
    setNewName(profile.name)
    setImageUrl(profile.image ?? '')
    inputRef.current?.focus()
  }

  const resetForm = () => {
    setEditingId(null)
    setNewName('')
    setImageUrl('')
    setError('')
    inputRef.current?.focus()
  }

  const handleSelect = (profile: Profile) => {
    if (isAdminView || !profile.pin) {
      setSelectedId(profile.id)
      return
    }
    setPinProfile(profile)
    setPinInput('')
    setPinError('')
  }

  const handlePinSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!pinProfile) return
    if (pinInput.trim() === pinProfile.pin) {
      setSelectedId(pinProfile.id)
      setPinProfile(null)
      setPinInput('')
      setPinError('')
      return
    }
    setPinError('Wrong PIN, try again.')
  }

  const handleRoleSwitch = (role: 'admin' | 'user') => {
    setViewerRole(role)
    setEditingId(null)
    setNewName('')
    setImageUrl('')
    setError('')
  }

  return (
    <>
      <div className="panel">
        <header className="header">
          <p className="eyebrow">Game tracker</p>
          <h1>Who&apos;s playing?</h1>
          <p className="lede">
            {isAdminView
              ? 'Admin mode: add, edit, or delete players and start sessions.'
              : 'Pick a player to start. Tap a profile and enter the 4-digit PIN to continue.'}
          </p>
          <div className="role-switch">
            <button
              className={`ghost small ${isAdminView ? 'active' : ''}`}
              type="button"
              onClick={() => handleRoleSwitch('admin')}
            >
              Admin (Rizwan)
            </button>
            <button
              className={`ghost small ${!isAdminView ? 'active' : ''}`}
              type="button"
              onClick={() => handleRoleSwitch('user')}
            >
              User view
            </button>
          </div>
        </header>

        <div className="profiles-grid">
          {profiles.map((profile) => (
            <ProfileCard
              key={profile.id}
              profile={profile}
              isActive={selectedId === profile.id}
              onSelect={() => handleSelect(profile)}
              onEdit={isAdminView ? startEdit : undefined}
              onDelete={isAdminView ? handleDelete : undefined}
            />
          ))}

          {isAdminView && availableSlots > 0 && (
            <button className="profile-card add-card" type="button" onClick={() => inputRef.current?.focus()}>
              <span className="avatar ghost">+</span>
              <span className="profile-name">Add player</span>
              <span className="profile-meta">
                {availableSlots} slot{availableSlots === 1 ? '' : 's'} left
              </span>
            </button>
          )}
        </div>

        <div className="featured">
          {selectedProfile ? (
            <div
              className="hero"
              style={
                selectedProfile.image
                  ? {
                      backgroundImage: `url(${selectedProfile.image})`,
                      backgroundSize: 'cover',
                      backgroundPosition: 'center',
                    }
                  : { background: selectedProfile.color }
              }
            >
              {!selectedProfile.image && selectedProfile.name.slice(0, 1).toUpperCase()}
            </div>
          ) : (
            <div className="hero ghost">?</div>
          )}
          <div className="selection">
            <div>
              <p className="eyebrow">{selectedProfile ? 'Tracking for' : 'No player selected'}</p>
              <p className="selected-name">
                {selectedProfile ? selectedProfile.name : 'Pick or add a player'}
              </p>
            </div>
            <button className="primary" type="button">
              Start session
            </button>
          </div>
        </div>

        {isAdminView && (
          <form className="add-form" onSubmit={handleSubmitProfile}>
            <label className="input-block">
              <span>{editingId ? 'Edit player name' : 'New player name'}</span>
              <input
                ref={inputRef}
                type="text"
                maxLength={18}
                value={newName}
                placeholder="e.g. Casey or Team Red"
                onChange={(event) => setNewName(event.target.value)}
              />
            </label>

            <label className="input-block">
              <span>Image or GIF URL (paste from Google/Unsplash/GIFs)</span>
              <input
                type="url"
                value={imageUrl}
                placeholder="https://example.com/avatar.jpg"
                onChange={(event) => setImageUrl(event.target.value)}
              />
            </label>

            <div className="form-actions">
              <p className="helper">
                {availableSlots} open slot{availableSlots === 1 ? '' : 's'} remaining
              </p>
              <div className="actions-row">
                {editingId && (
                  <button className="ghost" type="button" onClick={resetForm}>
                    Cancel edit
                  </button>
                )}
                <button type="submit">{editingId ? 'Save changes' : 'Save profile'}</button>
              </div>
            </div>

            {error && <p className="error">{error}</p>}

            {availableSlots === 0 && !editingId && (
              <p className="max-note">You&apos;ve filled all five spots. Edit or delete to free a slot.</p>
            )}
          </form>
        )}
      </div>

      {pinProfile && (
        <div className="modal-backdrop" role="presentation">
          <div className="modal-card" role="dialog" aria-modal="true" aria-label="Enter PIN">
            <p className="eyebrow">Enter PIN</p>
            <h2>Unlock {pinProfile.name}</h2>
            <p className="helper">Enter the 4-digit PIN to continue.</p>
            <form className="pin-form" onSubmit={handlePinSubmit}>
              <input
                className="pin-input"
                type="password"
                inputMode="numeric"
                maxLength={4}
                value={pinInput}
                onChange={(event) => setPinInput(event.target.value)}
                autoFocus
              />
              <div className="modal-actions">
                <button className="ghost" type="button" onClick={() => setPinProfile(null)}>
                  Cancel
                </button>
                <button type="submit">Confirm</button>
              </div>
              {pinError && <p className="error">{pinError}</p>}
            </form>
          </div>
        </div>
      )}
    </>
  )
}
