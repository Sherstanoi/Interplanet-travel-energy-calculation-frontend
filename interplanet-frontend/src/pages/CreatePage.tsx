
import {
  useEffect,
  useState,
  type ChangeEvent,
  type FormEvent,
  type FC,
} from 'react'

import { Alert, Button, Form, Spinner } from 'react-bootstrap'
import { useDispatch } from 'react-redux'
import { useNavigate } from 'react-router-dom'

import type { AppDispatch } from '../store'
import {
  createPlanetPairDraft,
  publishPlanetPair,
} from '../slices/planetPairsSlice'

import { DEFAULT_PHOTO, DEFAULT_VIDEO } from '../modules/media'
import { ROUTES } from '../Routes'

import './CreatePage.css'

interface DraftInfo {
  id: number
  name?: string
  photo_url?: string
  video_url?: string
}

type ErrorWithMessage = {
  message?: unknown
  description?: unknown
}

const getErrorMessage = (error: unknown): string => {
  if (typeof error === 'string') {
    return error
  }

  if (error instanceof Error) {
    return error.message
  }

  if (typeof error === 'object' && error !== null) {
    const apiError = error as ErrorWithMessage

    if (typeof apiError.description === 'string') {
      return apiError.description
    }

    if (typeof apiError.message === 'string') {
      return apiError.message
    }
  }

  return 'Произошла ошибка. Попробуйте ещё раз.'
}

const CreatePage: FC = () => {
  const dispatch = useDispatch<AppDispatch>()
  const navigate = useNavigate()

  // Текущий этап формы:
  // 1 — создание черновика
  // 2 — публикация черновика
  const [step, setStep] = useState<1 | 2>(1)

  // Поля первого этапа
  const [name, setName] = useState('')
  const [photo, setPhoto] = useState<File | null>(null)
  const [video, setVideo] = useState<File | null>(null)

  // Предпросмотр выбранных файлов
  const [photoPreview, setPhotoPreview] = useState<string | null>(null)
  const [videoPreview, setVideoPreview] = useState<string | null>(null)

  // Созданный бэкендом черновик
  const [draft, setDraft] = useState<DraftInfo | null>(null)

  // Поля второго этапа
  const [distance, setDistance] = useState('')
  const [period, setPeriod] = useState('')
  const [description, setDescription] = useState('')

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  // Создаём временный URL для предпросмотра фото
  useEffect(() => {
    if (!photo) {
      setPhotoPreview(null)
      return
    }

    const url = URL.createObjectURL(photo)
    setPhotoPreview(url)

    return () => {
      URL.revokeObjectURL(url)
    }
  }, [photo])

  // Создаём временный URL для предпросмотра видео
  useEffect(() => {
    if (!video) {
      setVideoPreview(null)
      return
    }

    const url = URL.createObjectURL(video)
    setVideoPreview(url)

    return () => {
      URL.revokeObjectURL(url)
    }
  }, [video])

  // Выбор фотографии
  const handlePhotoChange = (
    event: ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0] ?? null

    if (file && !file.type.startsWith('image/')) {
      setError('Выберите файл изображения.')
      event.target.value = ''
      return
    }

    if (file && file.size > 5 * 1024 * 1024) {
      setError('Размер фотографии не должен превышать 5 МБ.')
      event.target.value = ''
      return
    }

    setError('')
    setPhoto(file)
  }

  // Выбор видео
  const handleVideoChange = (
    event: ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0] ?? null

    if (file && !file.type.startsWith('video/')) {
      setError('Выберите видеофайл.')
      event.target.value = ''
      return
    }

    if (file && file.size > 50 * 1024 * 1024) {
      setError('Размер видео не должен превышать 50 МБ.')
      event.target.value = ''
      return
    }

    setError('')
    setVideo(file)
  }

  // ЭТАП 1: отправляем POST и создаём черновик
  const handleCreateDraft = async (
    event: FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault()
    setError('')

    const trimmedName = name.trim()

    if (!trimmedName) {
      setError('Введите название карточки.')
      return
    }

    try {
      setLoading(true)

      const created = await dispatch(
        createPlanetPairDraft({
          name: trimmedName,
          photo: photo,
          video: video
        }),
      ).unwrap()

      if (typeof created.id !== 'number') {
        throw new Error(
          'Бэкенд не вернул ID созданного черновика.',
        )
      }

      // Запоминаем ответ сервера.
      // На втором этапе используем именно ID,
      // полученный от бэкенда.
      setDraft({
        id: created.id,
        name: created.name,
        photo_url: created.photo_url,
        video_url: created.video_url,
      })

      // Переходим ко второму этапу.
      setStep(2)
    } catch (error: unknown) {
      setError(getErrorMessage(error))
    } finally {
      setLoading(false)
    }
  }

  // ЭТАП 2: отправляем PUT и публикуем черновик
  const handlePublish = async (
    event: FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault()
    setError('')

    if (!draft) {
      setError('Черновик не найден. Создайте его заново.')
      return
    }

    const parsedDistance = Number(distance)
    const parsedPeriod = Number(period)

    if (
      distance.trim() === '' ||
      !Number.isFinite(parsedDistance) ||
      parsedDistance < 0
    ) {
      setError('Введите корректное расстояние.')
      return
    }

    if (
      period.trim() === '' ||
      !Number.isFinite(parsedPeriod) ||
      parsedPeriod < 0
    ) {
      setError('Введите корректный период сближения.')
      return
    }

    if (!description.trim()) {
      setError('Введите дополнительную информацию.')
      return
    }

    try {
      setLoading(true)

      await dispatch(
        publishPlanetPair({
          id: draft.id,
          description: description.trim(),
          distance: parsedDistance,
          period: parsedPeriod,
        }),
      ).unwrap()

      // После публикации переходим к списку карточек.
      navigate(ROUTES.TILES)
    } catch (error: unknown) {
      setError(getErrorMessage(error))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="createPage">
      <div className="createPageContent">

        <div className="createPageHeader">
          <h2>
            {step === 1
              ? 'Создание карточки'
              : 'Публикация карточки'}
          </h2>

          <div className="createSteps">
            <span className={step === 1 ? 'active' : 'completed'}>
              1. Создание
            </span>

            <span className="stepSeparator">—</span>

            <span className={step === 2 ? 'active' : ''}>
              2. Публикация
            </span>
          </div>
        </div>

        {error && (
          <Alert
            variant="danger"
            className="createError"
            dismissible
            onClose={() => setError('')}
          >
            {error}
          </Alert>
        )}

        {/* =====================================
            ЭТАП 1. СОЗДАНИЕ ЧЕРНОВИКА
           ===================================== */}

        {step === 1 && (
          <Form onSubmit={handleCreateDraft}>

            <div className="fields-section-top">
              <Form.Group className="field-group">
                <Form.Label className="field-label">
                  Название:
                </Form.Label>

                <Form.Control
                  className="field-value"
                  type="text"
                  name="name"
                  placeholder="Введите название"
                  value={name}
                  onChange={(event) =>
                    setName(event.target.value)
                  }
                  required
                  maxLength={200}
                />
              </Form.Group>
            </div>

            <div className="media-section">

              {/* ФОТОГРАФИЯ */}

              <div className="media-item">
                <div className="media-header">
                  <Form.Label
                    htmlFor="photo"
                    className="file-label"
                  >
                    Фото:
                  </Form.Label>

                  <Form.Control
                    id="photo"
                    name="photo"
                    className="file-input"
                    type="file"
                    accept="image/jpeg,image/png,image/gif,image/webp"
                    onChange={handlePhotoChange}
                  />
                </div>

                <div className="preview-box preview-photo">
                  <img
                    src={photoPreview ?? DEFAULT_PHOTO}
                    alt="Предпросмотр фотографии"
                  />
                </div>
              </div>

              {/* ВИДЕО */}

              <div className="media-item">
                <div className="media-header">
                  <Form.Label
                    htmlFor="video"
                    className="file-label"
                  >
                    Видео:
                  </Form.Label>

                  <Form.Control
                    id="video"
                    name="video"
                    className="file-input"
                    type="file"
                    accept="video/mp4,video/webm"
                    onChange={handleVideoChange}
                  />
                </div>

                <div className="preview-box preview-video">
                  <video
                    key={videoPreview ?? DEFAULT_VIDEO}
                    src={videoPreview ?? DEFAULT_VIDEO}
                    controls
                    muted
                    playsInline
                    preload="metadata"
                  />
                </div>
              </div>
            </div>

            <div className="createActions">
              <Button
                type="submit"
                className="submit-btn"
                disabled={loading || !name.trim()}
              >
                {loading ? (
                  <>
                    <Spinner
                      size="sm"
                      animation="border"
                      className="me-2"
                    />
                    Создание черновика...
                  </>
                ) : (
                  'Далее'
                )}
              </Button>
            </div>
          </Form>
        )}

        {/* =====================================
            ЭТАП 2. ПУБЛИКАЦИЯ ЧЕРНОВИКА
           ===================================== */}

        {step === 2 && draft && (
          <Form onSubmit={handlePublish}>

            <div className="draftName">
              <span className="draftLabel">
                Название карточки:
              </span>

              <h3>{draft.name ?? name}</h3>
            </div>

            {/* Предпросмотр файлов, уже сохранённых
                на стороне бэкенда */}

            <div className="media-section">

              <div className="media-item">
                <span className="file-label">
                  Фото:
                </span>

                <div className="preview-box preview-photo">
                  <img
                    src={draft.photo_url || DEFAULT_PHOTO}
                    alt="Загруженная фотография"
                  />
                </div>
              </div>

              <div className="media-item">
                <span className="file-label">
                  Видео:
                </span>

                <div className="preview-box preview-video">
                  <video
                    key={draft.video_url || DEFAULT_VIDEO}
                    src={draft.video_url || DEFAULT_VIDEO}
                    controls
                    muted
                    playsInline
                    preload="metadata"
                  />
                </div>
              </div>
            </div>

            <div className="fields-section">

              <Form.Group className="field-group">
                <Form.Label className="field-label">
                  Расстояние:
                </Form.Label>

                <Form.Control
                  className="field-value"
                  type="number"
                  min="0"
                  step="any"
                  name="distance"
                  placeholder="0"
                  value={distance}
                  onChange={(event) =>
                    setDistance(event.target.value)
                  }
                  required
                />
              </Form.Group>

              <Form.Group className="field-group">
                <Form.Label className="field-label">
                  Период сближения:
                </Form.Label>

                <Form.Control
                  className="field-value"
                  type="number"
                  min="0"
                  step="any"
                  name="period"
                  placeholder="0"
                  value={period}
                  onChange={(event) =>
                    setPeriod(event.target.value)
                  }
                  required
                />
              </Form.Group>

              <Form.Group className="field-group textarea-group">
                <Form.Label className="field-label">
                  Доп. информация:
                </Form.Label>

                <Form.Control
                  as="textarea"
                  className="field-value textarea-value"
                  name="description"
                  rows={3}
                  placeholder="Введите дополнительную информацию..."
                  value={description}
                  onChange={(event) =>
                    setDescription(event.target.value)
                  }
                  required
                />
              </Form.Group>
            </div>

            <div className="createActions">
              <Button
                type="submit"
                className="submit-btn"
                disabled={
                  loading ||
                  !distance.trim() ||
                  !period.trim() ||
                  !description.trim()
                }
              >
                {loading ? (
                  <>
                    <Spinner
                      size="sm"
                      animation="border"
                      className="me-2"
                    />
                    Публикация...
                  </>
                ) : (
                  'Опубликовать'
                )}
              </Button>
            </div>
          </Form>
        )}
      </div>
    </div>
  )
}

export default CreatePage
