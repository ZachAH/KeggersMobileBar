export interface AppearanceLocation {
  id: string
  venue_name: string
  address: string
  event_date: string // ISO start date, e.g. "2026-09-05"
  end_date?: string | null // ISO end date for multi-day events, e.g. "2026-09-07"
  start_time: string // "17:00"
  end_time: string // "21:00"
  notes: string | null
  image_url: string | null
  image_path: string | null
  created_at: string
}

export type NewAppearanceLocation = Omit<
  AppearanceLocation,
  'id' | 'created_at' | 'image_url' | 'image_path'
> & {
  imageFile?: File | null
}
