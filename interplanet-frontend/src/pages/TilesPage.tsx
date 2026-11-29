
import { useEffect, type FC } from 'react'

import { useDispatch, useSelector } from 'react-redux'

import { FilterBar } from '../components/FilterBar'

import { PlanetPairCard } from '../components/PlanetPairCard'

import { deletePlanetPair } from '../slices/planetPairsSlice'

import {
  fetchPlanetPairs,
  resetFilters,
  setFilters,
} from '../slices/planetPairsSlice'

import type { RootState, AppDispatch } from '../store'

import type { Filters } from '../modules/filters'

import './TilesPage.css'


const TilesPage: FC = () => {

  const dispatch = useDispatch<AppDispatch>()


  const handleDelete = (id: number) => {
    void dispatch(deletePlanetPair(id))
  }

  // Получаем данные из Redux
  const {
    items,
    filters,
    loading,
    source,
  } = useSelector(
    (state: RootState) => state.planetPairs,
  )


  // При открытии страницы загружаем карточки
  useEffect(() => {
    void dispatch(fetchPlanetPairs())
  }, [dispatch])


  // Изменение фильтров
  const handleChange = (next: Filters) => {
    dispatch(setFilters(next))
  }


  // Применение фильтров
  const handleApply = () => {
    void dispatch(fetchPlanetPairs())
  }


  // Сброс фильтров
  const handleReset = () => {

    dispatch(resetFilters())

    // Запрос получит уже сброшенное состояние
    void dispatch(fetchPlanetPairs())
  }


  return (
    <div className="tilesPage">

      <FilterBar
        filters={filters}
        onChange={handleChange}
        onApply={handleApply}
        onReset={handleReset}
        loading={loading}
      />


      {/* Показываем, откуда загружены данные */}
      {source === 'mock' && (
        <div className="mockNotice">
          Сервер недоступен. Показаны тестовые данные.
        </div>
      )}


      <div className="tilesList">

        {items.length === 0 && !loading && (
          <p className="emptyText">
            Ничего не найдено
          </p>
        )}


        {items.map((pair) => (
          <PlanetPairCard
            key={pair.id}
            pair={pair}
            onDelete={handleDelete}
          />
        ))}

      </div>

    </div>
  )
}

export default TilesPage
