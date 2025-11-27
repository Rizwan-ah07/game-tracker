import { FormEvent } from 'react'
import { Profile } from './ProfileCard'

type ProfileFormProps = {
  newName: string
  imageUrl: string
  availableSlots: number
  editingId: number | null
  error: string
  onSubmit: (event: FormEvent<HTMLFormElement>) => void
  onNameChange: (value: string) => void
  onImageChange: (value: string) => void
  onCancelEdit: () => void
  canManage: boolean
}

export function ProfileForm({
  newName,
  imageUrl,
  availableSlots,
  editingId,
  error,
  onSubmit,
  onNameChange,
  onImageChange,
  onCancelEdit,
  canManage,
}: ProfileFormProps) {
  return (
    <form className="add-form" onSubmit={onSubmit}>
      <label className="input-block">
        <span>{editingId ? 'Edit player name' : 'New player name'}</span>
        <input
          type="text"
          maxLength={18}
          value={newName}
          placeholder="e.g. Casey or Team Red"
          onChange={(event) => onNameChange(event.target.value)}
          disabled={!canManage}
        />
      </label>

      <label className="input-block">
        <span>Image or GIF URL (paste from Google/Unsplash/GIFs)</span>
        <input
          type="url"
          value={imageUrl}
          placeholder="https://example.com/avatar.jpg"
          onChange={(event) => onImageChange(event.target.value)}
          disabled={!canManage}
        />
      </label>

      <div className="form-actions">
        <p className="helper">
          {availableSlots} open slot{availableSlots === 1 ? '' : 's'} remaining
        </p>
        <div className="actions-row">
          {editingId && canManage && (
            <button className="ghost" type="button" onClick={onCancelEdit}>
              Cancel edit
            </button>
          )}
          <button type="submit" disabled={!canManage}>
            {editingId ? 'Save changes' : 'Save profile'}
          </button>
        </div>
      </div>

      {error && <p className="error">{error}</p>}

      {!canManage && (
        <p className="max-note">Only admins can add or edit players. Log in as Rizwan or Saad.</p>
      )}

      {availableSlots === 0 && !editingId && canManage && (
        <p className="max-note">You&apos;ve filled all five spots. Edit or delete to free a slot.</p>
      )}
    </form>
  )
}
