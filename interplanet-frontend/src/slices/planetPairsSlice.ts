
import {
  createSlice,
  createAsyncThunk,
  type PayloadAction,
} from '@reduxjs/toolkit'

import axios from 'axios'

import { api } from '../api'

import type { RootState } from '../store'

import type { PlanetPair } from '../modules/types'

import {
  DEFAULT_FILTERS,
  applyFilters,
  type Filters,
} from '../modules/filters'

import { PLANET_PAIRS_MOCK } from '../modules/mock'

// ---------------------------------------------
// Типы
// ---------------------------------------------

type DataSource = 'api' | 'mock' | 'none'

interface PlanetPairsState {
  items: PlanetPair[]
  feedItems: PlanetPair[]

  draft: PlanetPair | null

  filters: Filters

  loading: boolean
  loadingCount: number

  error: string | null

  source: DataSource
  feedSource: DataSource
}

interface ApiError {
  description?: unknown
}

interface ThunkConfig {
  state: RootState
  rejectValue: string
}

interface ListResult {
  items: PlanetPair[]
  source: DataSource
}

interface CreateDraftPayload {
  name: string
  photo: File | null
  video: File | null
}

interface PublishPayload {
  id: number
  description: string
  distance: number
  period: number
}

interface LikePayload {
  id: number
  liked: boolean
}

// ---------------------------------------------
// Вспомогательные функции
// ---------------------------------------------

// Получение понятного сообщения об ошибке
const getErrorMessage = (error: unknown): string => {
  if (axios.isAxiosError<ApiError>(error)) {
    const description = error.response?.data?.description

    if (typeof description === 'string') {
      return description
    }

    if (typeof error.message === 'string' && error.message) {
      return error.message
    }

    return 'Ошибка при обращении к серверу'
  }

  if (error instanceof Error) {
    return error.message
  }

  return 'Неизвестная ошибка'
}

// Безопасная установка токена
const setApiToken = (token: unknown) => {
  api.setSecurityData(
    typeof token === 'string' ? token : null,
  )
}

// Переводим Redux в состояние загрузки
const startLoading = (state: PlanetPairsState) => {
  state.loadingCount += 1
  state.loading = true
}

// Завершаем запрос
const stopLoading = (state: PlanetPairsState) => {
  state.loadingCount = Math.max(0, state.loadingCount - 1)
  state.loading = state.loadingCount > 0
}

// Обновление лайка в массиве
const updateLike = (
  items: PlanetPair[],
  id: number,
  liked: boolean,
  count: number,
): PlanetPair[] => {
  const likedValue: 0 | 1 = liked ? 1 : 0

  return items.map((item) =>
    item.id === id
      ? {
          ...item,
          liked_by_me: likedValue,
          like_count: count,
        }
      : item,
  )
}

// Добавляем карточку в список, если её ещё нет,
// либо заменяем существующую
const upsertPair = (
  items: PlanetPair[],
  pair: PlanetPair,
): PlanetPair[] => {
  const index = items.findIndex((item) => item.id === pair.id)

  if (index === -1) {
    return [...items, pair]
  }

  return items.map((item) =>
    item.id === pair.id ? pair : item,
  )
}

// ---------------------------------------------
// Получение списка карточек
// ---------------------------------------------

export const fetchPlanetPairs = createAsyncThunk<
  ListResult,
  void,
  ThunkConfig
>(
  'planetPairs/fetchPlanetPairs',

  async (_, { getState, rejectWithValue }) => {
    const state = getState()
    const filters = state.planetPairs.filters
    const isAuthenticated = state.user.isAuthenticated
    try {

      if (import.meta.env.VITE_MOCK_ONLY === 'true') {
        throw new Error('Режим mock: сервер отключён')
      }

      setApiToken(state.user.accessToken)

      const [sortBy, sortOrder] = filters.sort.split('_') as [
        'date' | 'name' | 'distance',
        'asc' | 'desc',
        ]

        const response = await api.planetPairs.listPlanetPairs({
        range_min: filters.rangeMin,
        range_max: filters.rangeMax,

        name: filters.query.trim() || undefined,

        date_from: filters.dateFrom || undefined,

        sort_by: sortBy,
        sort_order: sortOrder,
        })

      return {
        items: response.data as PlanetPair[],
        source: 'api',
      }
    } catch (error) {
      if (!isAuthenticated) {
        const mockItems = applyFilters(
          PLANET_PAIRS_MOCK,
          filters,
        ).map((item) => ({
          ...item,
          is_mine: 0 as const,
          liked_by_me: 0 as const,
        }))

        return {
          items: mockItems,
          source: 'mock',
        }
      }

      return rejectWithValue(getErrorMessage(error))
    }
  },
)

// ---------------------------------------------
// Получение ленты
// ---------------------------------------------

export const fetchFeed = createAsyncThunk<
  ListResult,
  void,
  ThunkConfig
>(
  'planetPairs/fetchFeed',

  async (_, { getState, rejectWithValue }) => {
    const state = getState()

    try {

      if (import.meta.env.VITE_MOCK_ONLY === 'true') {
        throw new Error('Режим mock: сервер отключён')
      }
      
      setApiToken(state.user.accessToken)

      const response = await api.planetPairs.feedPlanetPairs()

      return {
        items: response.data as PlanetPair[],
        source: 'api',
      }
    } catch (error) {
      if (!state.user.isAuthenticated) {
        return {
          items: PLANET_PAIRS_MOCK
            .filter((item) => item.status === 'published')
            .map((item) => ({
              ...item,
              liked_by_me: 0 as const,
              is_mine: 0 as const,
            })),
          source: 'mock',
        }
      }

      return rejectWithValue(getErrorMessage(error))
    }
  },
)

// ---------------------------------------------
// Получение черновика пользователя
// ---------------------------------------------

export const fetchMyDraft = createAsyncThunk<
  PlanetPair | null,
  void,
  ThunkConfig
>(
  'planetPairs/fetchMyDraft',

  async (_, { getState, rejectWithValue }) => {
    const state = getState()

    try {
      setApiToken(state.user.accessToken)

      const response =
        await api.planetPairs.getPlanetPairDraft()

      return response.data as PlanetPair
    } catch (error) {
      // Отсутствие черновика — нормальная ситуация
      if (
        axios.isAxiosError(error) &&
        error.response?.status === 404
      ) {
        return null
      }

      return rejectWithValue(getErrorMessage(error))
    }
  },
)

// ---------------------------------------------
// Создание черновика карточки
// ---------------------------------------------

export const createPlanetPairDraft = createAsyncThunk<
  PlanetPair,
  CreateDraftPayload,
  ThunkConfig
>(
  'planetPairs/createPlanetPairDraft',

  async (payload, { getState, rejectWithValue }) => {
    const state = getState()

    try {
      setApiToken(state.user.accessToken)

      const response = await api.planetPairs.createPlanetPair({
        name: payload.name,
        photo: payload.photo ?? undefined,
        video: payload.video ?? undefined,
      })

      return response.data as PlanetPair
    } catch (error) {
      return rejectWithValue(getErrorMessage(error))
    }
  },
)

// ---------------------------------------------
// Публикация черновика
// ---------------------------------------------

export const publishPlanetPair = createAsyncThunk<
  PlanetPair,
  PublishPayload,
  ThunkConfig
>(
  'planetPairs/publishPlanetPair',

  async (payload, { getState, rejectWithValue }) => {
    const state = getState()

    try {
      setApiToken(state.user.accessToken)

      const response =
        await api.planetPairs.publishPlanetPair(
          payload.id,
          {
            description: payload.description,
            distance: payload.distance,
            period: payload.period,
          },
        )

      return response.data as PlanetPair
    } catch (error) {
      return rejectWithValue(getErrorMessage(error))
    }
  },
)

// ---------------------------------------------
// Удаление карточки
// ---------------------------------------------

export const deletePlanetPair = createAsyncThunk<
  number,
  number,
  ThunkConfig
>(
  'planetPairs/deletePlanetPair',

  async (id, { getState, rejectWithValue }) => {
    const state = getState()

    try {
      setApiToken(state.user.accessToken)

      await api.planetPairs.deletePlanetPair(id)

      return id
    } catch (error) {
      return rejectWithValue(getErrorMessage(error))
    }
  },
)

// ---------------------------------------------
// Установка / снятие лайка
// ---------------------------------------------

export const setPlanetPairLike = createAsyncThunk<
  {
    id: number
    liked: boolean
    like_count: number
  },
  LikePayload,
  ThunkConfig
>(
  'planetPairs/setPlanetPairLike',

  async ({ id, liked }, { getState, rejectWithValue }) => {
    const state = getState()

    try {
      setApiToken(state.user.accessToken)

      const response =
        await api.planetPairs.likePlanetPair(
          id,
          {
            like: liked ? 1 : 0,
          },
        )

      // Если сервер не вернул количество лайков,
      // используем текущее количество из Redux
      const currentPair =
        state.planetPairs.items.find((item) => item.id === id) ??
        state.planetPairs.feedItems.find((item) => item.id === id)

      const responseCount = response.data.like_count

      const likeCount =
        typeof responseCount === 'number'
          ? responseCount
          : currentPair?.like_count ?? 0

      return {
        id,
        liked,
        like_count: likeCount,
      }
    } catch (error) {
      return rejectWithValue(getErrorMessage(error))
    }
  },
)

// ---------------------------------------------
// Начальное состояние
// ---------------------------------------------

const initialState: PlanetPairsState = {
  items: [],
  feedItems: [],

  draft: null,

  filters: { ...DEFAULT_FILTERS },

  loading: false,
  loadingCount: 0,

  error: null,

  source: 'none',
  feedSource: 'none',
}

// ---------------------------------------------
// Slice
// ---------------------------------------------

const planetPairsSlice = createSlice({
  name: 'planetPairs',

  initialState,

  reducers: {
    // Изменение фильтра
    setFilters(state, action: PayloadAction<Filters>) {
      state.filters = action.payload
    },

    // Сброс фильтра
    resetFilters(state) {
      state.filters = { ...DEFAULT_FILTERS }
    },

    // Очистка ошибки
    clearPlanetPairsError(state) {
      state.error = null
    },
  },

  // Обработка асинхронных операций
  extraReducers: (builder) => {
    builder

      // =====================================
      // Список карточек
      // =====================================

      .addCase(fetchPlanetPairs.pending, (state) => {
        startLoading(state)
        state.error = null
      })

      .addCase(fetchPlanetPairs.fulfilled, (state, action) => {
        stopLoading(state)

        state.items = action.payload.items
        state.source = action.payload.source

        state.error = null
      })

      .addCase(fetchPlanetPairs.rejected, (state, action) => {
        stopLoading(state)

        state.error =
          action.payload ?? 'Не удалось получить карточки'
      })

      // =====================================
      // Лента
      // =====================================

      .addCase(fetchFeed.pending, (state) => {
        startLoading(state)
        state.error = null
      })

      .addCase(fetchFeed.fulfilled, (state, action) => {
        stopLoading(state)

        state.feedItems = action.payload.items
        state.feedSource = action.payload.source
      })

      .addCase(fetchFeed.rejected, (state, action) => {
        stopLoading(state)

        state.error =
          action.payload ?? 'Не удалось получить ленту'
      })

      // =====================================
      // Получение черновика
      // =====================================

      .addCase(fetchMyDraft.pending, (state) => {
        startLoading(state)
        state.error = null
      })

      .addCase(fetchMyDraft.fulfilled, (state, action) => {
        stopLoading(state)

        state.draft = action.payload
      })

      .addCase(fetchMyDraft.rejected, (state, action) => {
        stopLoading(state)

        state.error =
          action.payload ?? 'Ошибка получения черновика'
      })

      // =====================================
      // Создание черновика
      // =====================================

      .addCase(createPlanetPairDraft.pending, (state) => {
        startLoading(state)
        state.error = null
      })

      .addCase(createPlanetPairDraft.fulfilled, (state, action) => {
        stopLoading(state)

        state.draft = action.payload
        state.error = null
      })

      .addCase(createPlanetPairDraft.rejected, (state, action) => {
        stopLoading(state)

        state.error =
          action.payload ?? 'Ошибка создания карточки'
      })

      // =====================================
      // Публикация карточки
      // =====================================

      .addCase(publishPlanetPair.pending, (state) => {
        startLoading(state)
        state.error = null
      })

      .addCase(publishPlanetPair.fulfilled, (state, action) => {
        stopLoading(state)

        const publishedPair: PlanetPair = {
          ...action.payload,
          is_mine: 1,
          liked_by_me: 0,
        }

        state.draft = null

        state.items = upsertPair(
          state.items,
          publishedPair,
        )

        state.feedItems = upsertPair(
          state.feedItems,
          publishedPair,
        )

        state.error = null
      })

      .addCase(publishPlanetPair.rejected, (state, action) => {
        stopLoading(state)

        state.error =
          action.payload ?? 'Ошибка публикации карточки'
      })

      // =====================================
      // Удаление карточки
      // =====================================

      .addCase(deletePlanetPair.pending, (state) => {
        startLoading(state)
        state.error = null
      })

      .addCase(deletePlanetPair.fulfilled, (state, action) => {
        stopLoading(state)

        const id = action.payload

        state.items = state.items.filter(
          (item) => item.id !== id,
        )

        state.feedItems = state.feedItems.filter(
          (item) => item.id !== id,
        )
      })

      .addCase(deletePlanetPair.rejected, (state, action) => {
        stopLoading(state)

        state.error =
          action.payload ?? 'Ошибка удаления карточки'
      })

      // =====================================
      // Лайки
      // =====================================

      .addCase(setPlanetPairLike.pending, (state) => {
        startLoading(state)
        state.error = null
      })

      .addCase(setPlanetPairLike.fulfilled, (state, action) => {
        stopLoading(state)

        const { id, liked, like_count } = action.payload

        state.items = updateLike(
          state.items,
          id,
          liked,
          like_count,
        )

        state.feedItems = updateLike(
          state.feedItems,
          id,
          liked,
          like_count,
        )
      })

      .addCase(setPlanetPairLike.rejected, (state, action) => {
        stopLoading(state)

        state.error =
          action.payload ?? 'Ошибка изменения лайка'
      })
  },
})

// ---------------------------------------------
// Экспортируем actions и reducer
// ---------------------------------------------

export const {
  setFilters,
  resetFilters,
  clearPlanetPairsError,
} = planetPairsSlice.actions

export default planetPairsSlice.reducer
