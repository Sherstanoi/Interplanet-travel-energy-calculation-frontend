
import { useState, type FC } from 'react'

import {
  Button,
  Col,
  Collapse,
  Form,
  Row,
} from 'react-bootstrap'

import { asset } from '../modules/media'

import {
  RANGE_MAX,
  RANGE_MIN,
  SORT_OPTIONS,
  type Filters,
  type SortKey,
} from '../modules/filters'

import './FilterBar.css'


interface Props {
  filters: Filters

  onChange: (next: Filters) => void

  onApply: () => void

  onReset: () => void

  loading: boolean
}


export const FilterBar: FC<Props> = ({
  filters,
  onChange,
  onApply,
  onReset,
  loading,
}) => {
  const [open, setOpen] = useState(false)

  // Изменяем только нужное поле фильтра
  const patch = (part: Partial<Filters>) => {
    onChange({
      ...filters,
      ...part,
    })
  }

  return (
    <Form
      className="topBar"
      onSubmit={(e) => {
        e.preventDefault()
        onApply()
      }}
    >

      <div className="sliderRow">

        <div className="sliderBlock">

          <Form.Label
            htmlFor="range_min"
            className="sliderLabel"
          >
            <span>Мин. расстояние:</span>

            <span className="sliderValue">
              {filters.rangeMin} св. лет
            </span>
          </Form.Label>

          <Form.Range
            id="range_min"
            className="rangeSlider"
            min={RANGE_MIN}
            max={RANGE_MAX}
            step={1}
            value={filters.rangeMin}
            disabled={loading}
            onChange={(e) =>
              patch({
                rangeMin: Math.min(
                  Number(e.target.value),
                  filters.rangeMax,
                ),
              })
            }
          />


          <Form.Label
            htmlFor="range_max"
            className="sliderLabel"
          >
            <span>Макс. расстояние:</span>

            <span className="sliderValue">
              {filters.rangeMax} св. лет
            </span>
          </Form.Label>

          <Form.Range
            id="range_max"
            className="rangeSlider"
            min={RANGE_MIN}
            max={RANGE_MAX}
            step={1}
            value={filters.rangeMax}
            disabled={loading}
            onChange={(e) =>
              patch({
                rangeMax: Math.max(
                  Number(e.target.value),
                  filters.rangeMin,
                ),
              })
            }
          />

        </div>


        <Button
          type="button"
          className="funnelBtn"
          aria-label="Фильтр"
          aria-expanded={open}
          aria-controls="filter-panel"
          disabled={loading}
          onClick={() => setOpen((value) => !value)}
        >
          <img src={asset('img/Icon-filter.png')} alt="" />
        </Button>

      </div>


      <Collapse in={open}>

        <div id="filter-panel">

          <div className="filterPanel">

            {/* Поиск по названию */}
            <Form.Group
              className="mb-2"
              controlId="filter-name"
            >

              <Form.Label className="panelLabel">
                Название
              </Form.Label>

              <Form.Control
                className="filterControl"
                type="search"
                placeholder="Например, Сириус"
                value={filters.query}
                disabled={loading}
                onChange={(e) =>
                  patch({
                    query: e.target.value,
                  })
                }
              />

            </Form.Group>


            <Row className="g-2 mb-2">

              {/* Фильтр даты */}
              <Col xs={7}>

                <Form.Group controlId="filter-date">

                  <Form.Label className="panelLabel">
                    Опубликовано с
                  </Form.Label>

                  <Form.Control
                    className="filterControl"
                    type="date"
                    value={filters.dateFrom}
                    disabled={loading}
                    onChange={(e) =>
                      patch({
                        dateFrom: e.target.value,
                      })
                    }
                  />

                </Form.Group>

              </Col>


              {/* Сортировка */}
              <Col xs={7}>

                <Form.Group controlId="filter-sort">

                  <Form.Label className="panelLabel">
                    Сортировка
                  </Form.Label>

                  <Form.Select
                    className="filterSelect"
                    value={filters.sort}
                    disabled={loading}
                    onChange={(e) =>
                      patch({
                        sort: e.target.value as SortKey,
                      })
                    }
                  >

                    {SORT_OPTIONS.map((option) => (
                      <option
                        key={option.key}
                        value={option.key}
                      >
                        {option.label}
                      </option>
                    ))}

                  </Form.Select>

                </Form.Group>

              </Col>

            </Row>


            {/* Кнопки управления */}
            <Row className="g-2">

              <Col xs={6}>
                <Button
                  type="submit"
                  className="applyBtn w-100"
                  disabled={loading}
                >
                  Найти
                </Button>
              </Col>

              <Col xs={6}>
                <Button
                  type="button"
                  className="resetBtn w-100"
                  disabled={loading}
                  onClick={onReset}
                >
                  Сбросить
                </Button>
              </Col>

            </Row>

          </div>

        </div>

      </Collapse>

    </Form>
  )
}
