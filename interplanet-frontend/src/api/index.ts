
import { Api } from './generated/Api'

// Создаём единый экземпляр API
export const api = new Api<string | null>({
  // Все запросы начинаются с /api в сгенерированных маршрутах.
  // Поэтому здесь оставляем корневой адрес.
  baseURL: '/',

  // Автоматически добавляем JWT к защищённым методам.
  securityWorker: (token) => {
    if (!token) {
      return {}
    }

    return {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  },
})

// Установка токена после входа
export const setApiToken = (token: string | null) => {
  api.setSecurityData(token)
}
