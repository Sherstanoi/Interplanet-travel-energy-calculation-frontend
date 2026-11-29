
import type { FC } from 'react'

import {
  Button,
  Col,
  Form,
  Row,
} from 'react-bootstrap'

import {
  DEFAULT_FILTERS,
  RANGE_MIN,
  RANGE_MAX,
  SORT_OPTIONS,
  type Filters,
  type SortKey,
} from '../modules/filters'


interface Props {
  filters: Filters
  onChange: (next: Filters) => void
}


export const FilterPanel: FC<Props> = ({
  filters,
  onChange,
}) => {

  // Изменяем только нужное поле фильтров
  const patch = (part: Partial<Filters>) => {
    onChange({
      ...filters,
      ...part,
    })
  }


  return (

    <Form
      className="mb-3"
      onSubmit={(e) => e.preventDefault()}
    >

      {/* Поиск по названию */}
      <Form.Group
        className="mb-3"
        controlId="filter-query"
      >

        <Form.Label>
          Название пары планет
        </Form.Label>

        <Form.Control
          type="search"
          placeholder="Поиск по названию"
          value={filters.query}
          onChange={(e) =>
            patch({
              query: e.target.value,
            })
          }
        />

      </Form.Group>


      {/* Минимальное расстояние */}
      <Form.Group
        className="mb-3"
        controlId="filter-min"
      >

        <Form.Label className="d-flex justify-content-between">

          <span>Расстояние от</span>

          <span>
            {filters.rangeMin.toLocaleString('ru-RU')} св. л.
          </span>

        </Form.Label>

        <Form.Range
          min={RANGE_MIN}
          max={RANGE_MAX}
          value={filters.rangeMin}
          onChange={(e) =>
            patch({
              rangeMin: Math.min(
                Number(e.target.value),
                filters.rangeMax,
              ),
            })
          }
        />

      </Form.Group>


      {/* Максимальное расстояние */}
      <Form.Group
        className="mb-3"
        controlId="filter-max"
      >

        <Form.Label className="d-flex justify-content-between">

          <span>Расстояние до</span>

          <span>
            {filters.rangeMax.toLocaleString('ru-RU')} св. л.
          </span>

        </Form.Label>

        <Form.Range
          min={RANGE_MIN}
          max={RANGE_MAX}
          value={filters.rangeMax}
          onChange={(e) =>
            patch({
              rangeMax: Math.max(
                Number(e.target.value),
                filters.rangeMin,
              ),
            })
          }
        />

      </Form.Group>


      {/* Дополнительные фильтры */}
      <Row className="g-2 mb-3">

        {/* Дата */}
        <Col xs={5}>

          <Form.Group controlId="filter-date">

            <Form.Label>
              Опубликовано с
            </Form.Label>

            <Form.Control
              type="date"
              value={filters.dateFrom}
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

            <Form.Label>
              Сортировка
            </Form.Label>

            <Form.Select
              value={filters.sort}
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


      {/* Сброс фильтров */}
      <Button
        type="button"
        variant="outline-primary"
        size="sm"
        className="w-100"
        onClick={() => onChange({ ...DEFAULT_FILTERS })}
      >
        Сбросить фильтр
      </Button>

    </Form>

  )
}
