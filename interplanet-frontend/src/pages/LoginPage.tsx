
import {
  useState,
  type FC,
  type FormEvent,
  type ChangeEvent,
} from 'react'

import axios from 'axios'

import {
  Alert,
  Button,
  Form,
  Spinner,
} from 'react-bootstrap'

import { useDispatch, useSelector } from 'react-redux'

import {
  useLocation,
  useNavigate,
} from 'react-router-dom'

import {
  loginSuccess,
  setAuthError,
  clearAuthError,
} from '../slices/userSlice'

import {
  fetchFeed,
  fetchPlanetPairs,
} from '../slices/planetPairsSlice'

import { setApiToken } from '../api'

import type { RootState, AppDispatch } from '../store'

import { ROUTES } from '../Routes'

import './LoginPage.css'


interface LoginResponse {
  access_token: string
  token_type: string
  expires_in: number
}


const LoginPage: FC = () => {

  const dispatch = useDispatch<AppDispatch>()

  const navigate = useNavigate()

  const location = useLocation()


  const authError = useSelector(
    (state: RootState) => state.user.authError,
  )


  const [formData, setFormData] = useState({
    username: '',
    password: '',
  })


  const [loading, setLoading] = useState(false)


  // Куда вернуть пользователя после успешного входа
  const locationState = location.state as {
    from?: {
      pathname?: string
    }
  } | null

  const returnPath =
    locationState?.from?.pathname ?? ROUTES.FEED


  // Изменение полей формы
const handleChange = (
  e: ChangeEvent<HTMLInputElement>,
) => {

    const { name, value } = e.target

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }))

  }


  // Авторизация
  const handleSubmit = async (
    e: FormEvent<HTMLFormElement>,
  ) => {

    e.preventDefault()

    dispatch(clearAuthError())

    setLoading(true)


    try {

      // Обычный Axios, без thunk и кодогенерации
      const response = await axios.post<LoginResponse>(
        '/api/auth/login',
        {
          username: formData.username,
          password: formData.password,
        },
      )


      const accessToken = response.data.access_token


      // Сохраняем токен для автоматически сгенерированного API
      setApiToken(accessToken)


      // Вручную обновляем Redux
      dispatch(
        loginSuccess({
          username: formData.username,
          accessToken,
        }),
      )


      // После входа получаем актуальные данные
      void dispatch(fetchPlanetPairs())

      void dispatch(fetchFeed())


      // Возвращаем пользователя на нужную страницу
      navigate(
        returnPath === ROUTES.LOGIN
          ? ROUTES.FEED
          : returnPath,
        {
          replace: true,
        },
      )

    } catch (error) {

      let message = 'Не удалось выполнить вход'

      if (axios.isAxiosError<{ description?: string }>(error)) {
        message =
          error.response?.data?.description ?? message
      }

      dispatch(setAuthError(message))

    } finally {

      setLoading(false)

    }

  }


  return (

    <div className="loginPage">

      <div className="loginFormContainer">

        <h2>
          Рады снова вас видеть!
        </h2>


        <p className="loginSubtitle">
          Войдите в свой аккаунт
        </p>


        {authError && (

          <Alert variant="danger">
            {authError}
          </Alert>

        )}


        <Form onSubmit={handleSubmit}>


          <Form.Group
            className="mb-3"
            controlId="username"
          >

            <Form.Label>
              Имя пользователя
            </Form.Label>

            <Form.Control
              type="text"
              name="username"
              value={formData.username}
              onChange={handleChange}
              placeholder="Введите логин"
              autoComplete="username"
              required
              maxLength={50}
              disabled={loading}
            />

          </Form.Group>


          <Form.Group
            className="mb-4"
            controlId="password"
          >

            <Form.Label>
              Пароль
            </Form.Label>

            <Form.Control
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="Введите пароль"
              autoComplete="current-password"
              required
              maxLength={72}
              disabled={loading}
            />

          </Form.Group>


          <Button
            type="submit"
            className="loginSubmitButton w-100"
            disabled={loading}
          >

            {loading ? (
              <>
                <Spinner
                  size="sm"
                  animation="border"
                  className="me-2"
                />
                Входим...
              </>
            ) : (
              'Войти'
            )}

          </Button>


        </Form>

      </div>

    </div>

  )
}

export default LoginPage
