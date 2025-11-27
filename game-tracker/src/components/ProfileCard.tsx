import { KeyboardEvent } from 'react'

export type Profile = {
  id: number
  name: string
  color: string
  image?: string
  pin?: string
  role?: 'admin' | 'user'
}

type ProfileCardProps = {
  profile: Profile
  isActive: boolean
  onSelect: (id: number) => void
  onEdit?: (profile: Profile) => void
  onDelete?: (id: number) => void
}

export function ProfileCard({ profile, isActive, onSelect, onEdit, onDelete }: ProfileCardProps) {
  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      onSelect(profile.id)
    }
  }

  return (
    <div
      className={`profile-card ${isActive ? 'active' : ''}`}
      onClick={() => onSelect(profile.id)}
      onKeyDown={handleKeyDown}
      role="button"
      tabIndex={0}
    >
      <span
        className="avatar"
        style={
          profile.image
            ? {
                backgroundImage: `url(${profile.image})`,
                backgroundSize: 'cover',
                backgroundPosition: 'center',
              }
            : { background: profile.color }
        }
      >
        {!profile.image && profile.name.slice(0, 1).toUpperCase()}
      </span>
      <span className="profile-name">{profile.name}</span>
      <span className="profile-meta">{isActive ? 'Ready to track' : 'Tap to switch'}</span>

      {(onEdit || onDelete) && (
        <div className="card-actions">
          {onEdit && (
            <button
              className="ghost"
              type="button"
              onClick={(event) => {
                event.stopPropagation()
                onEdit(profile)
              }}
            >
              Edit
            </button>
          )}
          {onDelete && (
            <button
              className="ghost danger"
              type="button"
              onClick={(event) => {
                event.stopPropagation()
                onDelete(profile.id)
              }}
            >
              Delete
            </button>
          )}
        </div>
      )}
    </div>
  )
}
