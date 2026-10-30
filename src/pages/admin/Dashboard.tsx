import { signOut } from 'firebase/auth'
import { type FormEvent, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { MenuManager } from '../../components/admin/MenuManager'
import { NotificationSettings } from '../../components/admin/NotificationSettings'
import { useDeleteInquiry, useInquiries } from '../../hooks/useInquiries'
import {
  useCreateLocation,
  useDeleteLocation,
  useLocations,
  useUpdateLocation,
} from '../../hooks/useLocations'
import { useSEO } from '../../hooks/useSEO'
import { auth } from '../../lib/firebase'
import type { Inquiry } from '../../types/inquiry'
import type { AppearanceLocation } from '../../types/location'
import { formatDateRange, formatTimeRange, splitLocationsByDate } from '../../utils/time'

function buildReplyMailto(inquiry: Inquiry) {
  const subject = 'Re: Your Inquiry — Keggers Mobile Bar'
  const body = `Hi ${inquiry.name},\n\nThanks so much for reaching out to Keggers Mobile Bar!\n\n`
  return `mailto:${inquiry.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
}

const actionButtonClass =
  'rounded-full border border-crimson/40 px-4 py-1.5 text-xs font-semibold tracking-wide text-crimson uppercase transition-colors hover:bg-crimson hover:text-white'

const inputClass = 'rounded border border-noir/20 bg-white px-3 py-2 text-noir focus:border-crimson focus:outline-none'

const emptyForm = {
  venue_name: '',
  address: '',
  event_date: '',
  end_date: '',
  start_time: '',
  end_time: '',
  notes: '',
}

const MAX_IMAGE_BYTES = 5 * 1024 * 1024

export function Dashboard() {
  useSEO({ title: 'Admin Dashboard', description: 'Admin dashboard for Keggers Mobile Bar.', noindex: true })
  const navigate = useNavigate()
  const { data: locations, isLoading } = useLocations()
  const { upcoming, past } = splitLocationsByDate(locations)
  const createLocation = useCreateLocation()
  const updateLocation = useUpdateLocation()
  const deleteLocation = useDeleteLocation()
  const { data: inquiries, isLoading: inquiriesLoading } = useInquiries()
  const deleteInquiry = useDeleteInquiry()
  const [form, setForm] = useState(emptyForm)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [existingImage, setExistingImage] = useState<{ url: string; path: string | null } | null>(
    null,
  )
  const [removeExistingImage, setRemoveExistingImage] = useState(false)
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [imagePreview, setImagePreview] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const formRef = useRef<HTMLFormElement>(null)

  const isSaving = createLocation.isPending || updateLocation.isPending

  function resetForm() {
    setForm(emptyForm)
    setEditingId(null)
    setExistingImage(null)
    setRemoveExistingImage(false)
    setImageFile(null)
    setImagePreview(null)
    setError(null)
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  function startEdit(loc: AppearanceLocation) {
    setEditingId(loc.id)
    setForm({
      venue_name: loc.venue_name ?? '',
      address: loc.address ?? '',
      event_date: loc.event_date ?? '',
      end_date: loc.end_date ?? '',
      start_time: loc.start_time ?? '',
      end_time: loc.end_time ?? '',
      notes: loc.notes ?? '',
    })
    setExistingImage(loc.image_url ? { url: loc.image_url, path: loc.image_path } : null)
    setRemoveExistingImage(false)
    setImageFile(null)
    setImagePreview(null)
    setError(null)
    if (fileInputRef.current) fileInputRef.current.value = ''
    formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0] ?? null
    setError(null)

    if (file && file.size > MAX_IMAGE_BYTES) {
      setError('Image is too large — please choose one under 5MB.')
      setImageFile(null)
      setImagePreview(null)
      if (fileInputRef.current) fileInputRef.current.value = ''
      return
    }

    setImageFile(file)
    setImagePreview(file ? URL.createObjectURL(file) : null)
    if (file) {
      setRemoveExistingImage(false)
    }
  }

  function handleRemovePhoto() {
    setImageFile(null)
    setImagePreview(null)
    if (fileInputRef.current) fileInputRef.current.value = ''
    if (existingImage) {
      setRemoveExistingImage(true)
    }
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError(null)

    if (form.end_date && form.end_date < form.event_date) {
      setError('End date cannot be earlier than the start date.')
      return
    }

    try {
      if (editingId) {
        await updateLocation.mutateAsync({
          id: editingId,
          ...form,
          end_date: form.end_date || null,
          imageFile,
          existingImagePath: existingImage?.path ?? null,
          removeExistingImage,
        })
      } else {
        await createLocation.mutateAsync({
          ...form,
          end_date: form.end_date || null,
          imageFile,
        })
      }
      resetForm()
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : editingId
            ? 'Failed to update stop.'
            : 'Failed to add stop.',
      )
    }
  }

  function handleDeleteLocation(loc: AppearanceLocation) {
    if (editingId === loc.id) {
      resetForm()
    }
    deleteLocation.mutate(loc)
  }

  async function handleSignOut() {
    await signOut(auth)
    navigate('/admin/login')
  }

  const previewSrc = imagePreview ?? (removeExistingImage ? null : (existingImage?.url ?? null))

  return (
    <div className="mx-auto max-w-2xl">
      <div className="flex items-center justify-between">
        <h1 className="font-serif text-4xl font-semibold text-noir">Manage "Where We'll Be"</h1>
        <button onClick={handleSignOut} className="text-sm text-noir/60 underline">
          Sign out
        </button>
      </div>

      <NotificationSettings />

      <p className="mt-6 text-sm text-noir/60">
        Made a typo or need to change an event's details? Click{' '}
        <span className="text-crimson">Edit</span> on any stop below — no need to delete and re-add
        it.
      </p>

      <form
        ref={formRef}
        onSubmit={handleSubmit}
        className={`mt-3 flex flex-col gap-3 rounded-lg border bg-white p-4 shadow-sm transition-colors ${
          editingId ? 'border-crimson/60' : 'border-noir/10'
        }`}
      >
        <h2 className="font-semibold text-noir">{editingId ? 'Edit stop' : 'Add a stop'}</h2>
        <input
          placeholder="Venue name"
          value={form.venue_name}
          onChange={(e) => setForm({ ...form, venue_name: e.target.value })}
          required
          className={inputClass}
        />
        <input
          placeholder="Address"
          value={form.address}
          onChange={(e) => setForm({ ...form, address: e.target.value })}
          required
          className={inputClass}
        />
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold text-noir/70">Start Date</label>
            <input
              type="date"
              value={form.event_date}
              onChange={(e) => setForm({ ...form, event_date: e.target.value })}
              required
              className={`mt-1 w-full ${inputClass}`}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-noir/70">
              End Date <span className="font-normal text-noir/50">(optional — multi-day)</span>
            </label>
            <input
              type="date"
              min={form.event_date || undefined}
              value={form.end_date}
              onChange={(e) => setForm({ ...form, end_date: e.target.value })}
              className={`mt-1 w-full ${inputClass}`}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-noir/70">Start Time (CST)</label>
            <input
              type="time"
              value={form.start_time}
              onChange={(e) => setForm({ ...form, start_time: e.target.value })}
              required
              className={`mt-1 w-full ${inputClass}`}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-noir/70">End Time (CST)</label>
            <input
              type="time"
              value={form.end_time}
              onChange={(e) => setForm({ ...form, end_time: e.target.value })}
              required
              className={`mt-1 w-full ${inputClass}`}
            />
          </div>
        </div>
        <textarea
          placeholder="Notes (optional)"
          value={form.notes}
          onChange={(e) => setForm({ ...form, notes: e.target.value })}
          className={inputClass}
        />

        <label className="text-sm font-medium text-noir">
          Photo (optional)
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="mt-1 block w-full text-sm text-noir/70 file:mr-3 file:rounded file:border-0 file:bg-crimson file:px-3 file:py-2 file:text-sm file:font-semibold file:text-white hover:file:bg-noir"
          />
        </label>
        {previewSrc && (
          <div className="flex items-center gap-3">
            <img src={previewSrc} alt="Selected preview" className="h-24 w-24 rounded object-cover" />
            <button
              type="button"
              onClick={handleRemovePhoto}
              className="text-xs text-crimson underline"
            >
              Remove photo
            </button>
          </div>
        )}

        {error && <p className="text-sm text-crimson">{error}</p>}

        <div className="flex gap-2">
          <button
            type="submit"
            disabled={isSaving}
            className="self-start rounded bg-crimson px-4 py-2 text-white transition-colors hover:bg-noir disabled:opacity-50"
          >
            {isSaving ? 'Saving…' : editingId ? 'Update stop' : 'Add stop'}
          </button>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="self-start rounded border border-noir/30 px-4 py-2 text-noir transition-colors hover:bg-noir/5"
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      <div className="mt-8">
        <h2 className="font-semibold text-noir">
          Upcoming stops {upcoming.length > 0 && `(${upcoming.length})`}
        </h2>
        {isLoading && <p className="mt-2 text-noir/70">Loading…</p>}
        {!isLoading && upcoming.length === 0 && (
          <p className="mt-2 text-sm text-noir/60">No upcoming stops scheduled.</p>
        )}
        <ul className="mt-2 space-y-3">
          {upcoming.map((loc) => (
            <li
              key={loc.id}
              className="flex items-start justify-between gap-4 rounded-lg border border-noir/10 bg-white p-4 shadow-sm"
            >
              <div className="flex items-start gap-3">
                {loc.image_url && (
                  <img
                    src={loc.image_url}
                    alt={loc.venue_name}
                    className="h-14 w-14 shrink-0 rounded object-cover"
                  />
                )}
                <div>
                  <p className="font-semibold text-noir">{loc.venue_name}</p>
                  <p className="text-sm text-noir/60">{loc.address}</p>
                  <p className="text-sm font-medium text-noir/70">
                    {formatDateRange(loc.event_date, loc.end_date)}
                    {(loc.start_time || loc.end_time) && ` · ${formatTimeRange(loc.start_time, loc.end_time)}`}
                  </p>
                  {loc.notes && <p className="mt-1 text-xs text-noir/70">{loc.notes}</p>}
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-3">
                <button
                  onClick={() => startEdit(loc)}
                  className="text-sm text-crimson underline"
                >
                  Edit
                </button>
                <button
                  onClick={() => handleDeleteLocation(loc)}
                  className="text-sm text-crimson underline"
                >
                  Remove
                </button>
              </div>
            </li>
          ))}
        </ul>
      </div>

      {past.length > 0 && (
        <div className="mt-8">
          <h2 className="font-semibold text-noir">
            Past / Completed stops ({past.length})
          </h2>
          <p className="mt-1 text-xs text-noir/60">
            Ordered from most recent to oldest.
          </p>
          <ul className="mt-2 space-y-3">
            {past.map((loc) => (
              <li
                key={loc.id}
                className="flex items-start justify-between gap-4 rounded-lg border border-noir/10 bg-white/75 p-4 shadow-sm"
              >
                <div className="flex items-start gap-3">
                  {loc.image_url && (
                    <img
                      src={loc.image_url}
                      alt={loc.venue_name}
                      className="h-14 w-14 shrink-0 rounded object-cover"
                    />
                  )}
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="font-semibold text-noir">{loc.venue_name}</p>
                      <span className="rounded bg-noir/10 px-1.5 py-0.5 text-[10px] font-semibold text-noir/60 uppercase">
                        Completed
                      </span>
                    </div>
                    <p className="text-sm text-noir/60">{loc.address}</p>
                    <p className="text-sm font-medium text-noir/70">
                      {formatDateRange(loc.event_date, loc.end_date)}
                      {(loc.start_time || loc.end_time) && ` · ${formatTimeRange(loc.start_time, loc.end_time)}`}
                    </p>
                    {loc.notes && <p className="mt-1 text-xs text-noir/70">{loc.notes}</p>}
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-3">
                  <button
                    onClick={() => startEdit(loc)}
                    className="text-sm text-crimson underline"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDeleteLocation(loc)}
                    className="text-sm text-crimson underline"
                  >
                    Remove
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}

      <MenuManager />

      <div className="mt-8">
        <h2 className="font-semibold text-noir">Recent Inquiries</h2>
        {inquiriesLoading && <p className="mt-2 text-noir/70">Loading…</p>}
        {inquiries && inquiries.length === 0 && (
          <p className="mt-2 text-sm text-noir/60">No inquiries yet.</p>
        )}
        <ul className="mt-2 space-y-3">
          {inquiries?.map((inquiry) => (
            <li key={inquiry.id} className="rounded-lg border border-noir/10 bg-white p-4 shadow-sm">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="font-semibold text-noir">{inquiry.name}</p>
                  <p className="text-sm text-noir/60">
                    {inquiry.email}
                    {inquiry.phone && ` · ${inquiry.phone}`}
                  </p>
                </div>
                <button
                  onClick={() => deleteInquiry.mutate(inquiry.id)}
                  className="shrink-0 text-sm text-crimson underline"
                >
                  Remove
                </button>
              </div>
              {inquiry.message && (
                <p className="mt-2 text-sm whitespace-pre-wrap text-noir/75">{inquiry.message}</p>
              )}
              <div className="mt-3 flex flex-wrap gap-2">
                <a href={buildReplyMailto(inquiry)} className={actionButtonClass}>
                  Reply by Email
                </a>
                {inquiry.phone && (
                  <a href={`tel:${inquiry.phone}`} className={actionButtonClass}>
                    Call {inquiry.phone}
                  </a>
                )}
              </div>
              <p className="mt-3 text-xs text-noir/40">
                Submitted {new Date(inquiry.created_at).toLocaleString(undefined, {
                  dateStyle: 'medium',
                  timeStyle: 'short',
                })}
              </p>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
