
import type { SyntheticEvent } from 'react'

import type { PlanetPair } from './types'

export const asset = (path: string): string =>
  `${import.meta.env.BASE_URL}${path.replace(/^\//, '')}`

export const DEFAULT_PHOTO = asset('default/photo.png')

export const DEFAULT_VIDEO = asset('default/video.mp4')


// Преобразуем абсолютную ссылку MinIO в адрес прокси
export const mediaUrl = (rawUrl: string): string => {
  if (!rawUrl) {
    return ''
  }

  // Уже относительная ссылка
  if (rawUrl.startsWith('/')) {
    return rawUrl
  }

  try {
    const url = new URL(rawUrl)

    // MinIO в нашем бэкенде работает на порту 9000
    if (
      url.hostname === 'localhost' &&
      url.port === '9000'
    ) {
      return `${url.pathname}${url.search}`
    }

    return rawUrl
  } catch {
    return rawUrl
  }
}


// Фото карточки
export const photoOf = (pair: PlanetPair): string => {
  return pair.photo_url
    ? mediaUrl(pair.photo_url)
    : DEFAULT_PHOTO
}


// Видео карточки
export const videoOf = (pair: PlanetPair): string => {
  return pair.video_url
    ? mediaUrl(pair.video_url)
    : DEFAULT_VIDEO
}


// Подстановка стандартного фото при ошибке
export const onPhotoError = (
  e: SyntheticEvent<HTMLImageElement>,
) => {
  const img = e.currentTarget

  if (!img.src.endsWith(DEFAULT_PHOTO)) {
    img.src = DEFAULT_PHOTO
  }
}
