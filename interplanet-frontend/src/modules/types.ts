export interface PlanetPair {
  id: number

  name: string
  description: string

  status: 'draft' | 'published' | 'deleted'

  photo_url: string
  video_url: string

  distance: number
  period: number

  creation_time: string
  forming_time: string

  creator_id: number

  like_count: number

  // Есть ли у текущего пользователя права владельца
  is_mine?: 0 | 1

  // Лайкал ли текущий пользователь карточку
  liked_by_me?: 0 | 1
}
