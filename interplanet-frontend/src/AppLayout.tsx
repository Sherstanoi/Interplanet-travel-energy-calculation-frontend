
import type { FC } from 'react'

import { Outlet } from 'react-router-dom'

import { useSelector } from 'react-redux'

import { TabBar } from './components/TabBar'

import { LoadingOverlay } from './components/LoadingOverlay'

import type { RootState } from './store'


export const AppLayout: FC = () => {

  const loading = useSelector(
    (state: RootState) => state.planetPairs.loading,
  )


  return (

    <div className="appShell">

      <main className="appContent">
        <Outlet />
      </main>

      <TabBar />

      {/* Блокировка элементов при запросах */}
      <LoadingOverlay visible={loading} />

    </div>

  )
}
