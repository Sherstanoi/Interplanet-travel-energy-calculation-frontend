
import { configureStore } from '@reduxjs/toolkit'

import userReducer from './slices/userSlice'

import planetPairsReducer from './slices/planetPairsSlice'


export const store = configureStore({
  reducer: {
    user: userReducer,

    planetPairs: planetPairsReducer,
  },
})


// Тип состояния всего приложения
export type RootState = ReturnType<typeof store.getState>

// Тип dispatch с поддержкой thunk
export type AppDispatch = typeof store.dispatch
