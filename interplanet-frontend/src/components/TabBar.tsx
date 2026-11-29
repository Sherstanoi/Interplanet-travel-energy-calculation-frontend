
import type { FC } from 'react'

import axios from 'axios'

import { Nav, Navbar } from 'react-bootstrap'

import { Link, useLocation, useNavigate } from 'react-router-dom'

import { useDispatch, useSelector } from 'react-redux'

import { asset } from '../modules/media'

import {
  logout,
} from '../slices/userSlice'

import {
  resetFilters,
  fetchFeed,
  fetchPlanetPairs,
} from '../slices/planetPairsSlice'

import { setApiToken } from '../api'

import type { RootState, AppDispatch } from '../store'

import { ROUTES } from '../Routes'

import './TabBar.css'


interface Tab {
  path: string
  icon: string
  label: string
}


const TABS: Tab[] = [

  {
    path: ROUTES.FEED,
    icon: asset('img/Icon-home.png'),
    label: 'Лента',
  },

  {
    path: ROUTES.CREATE,
    icon: asset('img/Icon-plus.png'),
    label: 'Добавление',
  },

  {
    path: ROUTES.TILES,
    icon: asset('img/Icon-plates.png'),
    label: 'Плитка',
  },

]


export const TabBar: FC = () => {

  const { pathname } = useLocation()

  const navigate = useNavigate()

  const dispatch = useDispatch<AppDispatch>()


  const {
    isAuthenticated,
    accessToken,
  } = useSelector(
    (state: RootState) => state.user,
  )


  // Деавторизация
  const handleLogout = async () => {

    let serverLogoutFailed = false

    try {

      if (accessToken) {

        // Обычный Axios.
        // Здесь НЕ используем createAsyncThunk и кодогенерацию.
        await axios.post(
          '/api/auth/logout',
          null,
          {
            headers: {
              Authorization: `Bearer ${accessToken}`,
            },
          },
        )

      }

    } catch (error) {

      serverLogoutFailed = true

      console.error('Ошибка при выходе:', error)

    } finally {

      // Очищаем токен API-клиента
      setApiToken(null)

      // Вручную изменяем состояние пользователя
      dispatch(logout())

      // Сбрасываем фильтры
      dispatch(resetFilters())

      // Возвращаемся в ленту
      navigate(ROUTES.FEED, {
        replace: true,
      })

      // После выхода загружаем данные как гость
      void dispatch(fetchPlanetPairs())

      void dispatch(fetchFeed())

    }


    if (serverLogoutFailed) {
      window.alert(
        'Не удалось подтвердить выход на сервере. Локальная сессия очищена.',
      )
    }

  }


  return (

    <Navbar
      as="nav"
      className="tabBar"
      aria-label="Основная навигация"
    >

      <Nav>

        {TABS.map((tab) => {

          const active = pathname.startsWith(tab.path)

          return (

            <Nav.Link
              key={tab.path}
              as={Link}
              to={tab.path}
              active={active}
              aria-label={tab.label}
              title={tab.label}
            >

              <img
                src={tab.icon}
                alt=""
              />

              <span className="navLabel">
                {tab.label}
              </span>

            </Nav.Link>

          )

        })}


        {/* Вход или выход */}
        {!isAuthenticated ? (

          <Nav.Link
            as={Link}
            to={ROUTES.LOGIN}
            active={pathname === ROUTES.LOGIN}
            title="Вход"
            aria-label="Вход"
          >

            <img
              src={asset('img/Icon-login.png')}
              alt=""
            />

            <span className="navLabel">
              Вход
            </span>

          </Nav.Link>

        ) : (

          <Nav.Link
            as="button"
            type="button"
            onClick={handleLogout}
            title="Выход"
            aria-label="Выход"
          >

            <img
              src={asset('img/Icon-login.png')}
              alt=""
            />

            <span className="navLabel">
              Выход
            </span>

          </Nav.Link>

        )}

      </Nav>

    </Navbar>

  )
}
