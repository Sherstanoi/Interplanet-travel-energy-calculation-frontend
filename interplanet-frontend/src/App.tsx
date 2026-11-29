
import type { FC, ReactNode } from 'react'

import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useLocation,
} from 'react-router-dom'

import { useSelector } from 'react-redux'

import { AppLayout } from './AppLayout'

import FeedPage from './pages/FeedPage'

import TilesPage from './pages/TilesPage'

import CreatePage from './pages/CreatePage'

import LoginPage from './pages/LoginPage'

import { ROUTES } from './Routes'

import type { RootState } from './store'


// Компонент защиты маршрута
interface RequireAuthProps {
  children: ReactNode
}


const RequireAuth: FC<RequireAuthProps> = ({ children }) => {

  const isAuthenticated = useSelector(
    (state: RootState) => state.user.isAuthenticated,
  )

  const location = useLocation()


  if (!isAuthenticated) {

    return (

      <Navigate
        to={ROUTES.LOGIN}
        state={{
          from: location,
        }}
        replace
      />

    )

  }


  return <>{children}</>
}


function App() {

  return (

    <BrowserRouter
      basename={import.meta.env.BASE_URL.replace(/\/$/, '') || '/'}
    >

      <Routes>

        <Route element={<AppLayout />}>

          {/* Главная страница */}
          <Route
            path="/"
            element={
              <Navigate
                to={ROUTES.FEED}
                replace
              />
            }
          />


          {/* Лента */}
          <Route
            path={ROUTES.FEED}
            element={<FeedPage />}
          />

          <Route
            path={`${ROUTES.FEED}/:id`}
            element={<FeedPage />}
          />


          {/* Плитка */}
          <Route
            path={ROUTES.TILES}
            element={<TilesPage />}
          />


          {/* Добавление - только после авторизации */}
          <Route
            path={ROUTES.CREATE}
            element={
              <RequireAuth>
                <CreatePage />
              </RequireAuth>
            }
          />


          {/* Авторизация */}
          <Route
            path={ROUTES.LOGIN}
            element={<LoginPage />}
          />


          {/* Неизвестные адреса */}
          <Route
            path="*"
            element={
              <Navigate
                to={ROUTES.FEED}
                replace
              />
            }
          />

        </Route>

      </Routes>

    </BrowserRouter>

  )
}

export default App
