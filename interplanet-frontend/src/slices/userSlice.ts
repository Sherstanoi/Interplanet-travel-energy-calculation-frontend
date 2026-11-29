import { createSlice, type PayloadAction } from '@reduxjs/toolkit'

interface UserState {
  username: string
  accessToken: string | null
  isAuthenticated: boolean
  authError: string | null
}

const initialState: UserState = {
  username: '',
  accessToken: null,
  isAuthenticated: false,
  authError: null,
}

const userSlice = createSlice({
  name: 'user',

  initialState,

  reducers: {
    // Вызывается после успешного входа
    loginSuccess(
      state,
      action: PayloadAction<{
        username: string
        accessToken: string
      }>,
    ) {
      state.username = action.payload.username
      state.accessToken = action.payload.accessToken
      state.isAuthenticated = true
      state.authError = null
    },

    // Выход пользователя
    logout(state) {
      state.username = ''
      state.accessToken = null
      state.isAuthenticated = false
      state.authError = null
    },

    // Установка ошибки авторизации
    setAuthError(state, action: PayloadAction<string>) {
      state.authError = action.payload
    },

    // Очистка ошибки
    clearAuthError(state) {
      state.authError = null
    },
  },
})

export const {
  loginSuccess,
  logout,
  setAuthError,
  clearAuthError,
} = userSlice.actions

export default userSlice.reducer
