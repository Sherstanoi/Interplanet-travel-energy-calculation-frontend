
import type { FC, MouseEvent } from 'react'
import { Card } from 'react-bootstrap'
import { Link } from 'react-router-dom'

import type { PlanetPair } from '../modules/types'
import { asset, onPhotoError, photoOf } from '../modules/media'
import { ROUTES } from '../Routes'

import './PlanetPairCard.css'

interface Props {
  pair: PlanetPair
  onDelete?: (id: number) => void
}

export const PlanetPairCard: FC<Props> = ({ pair, onDelete }) => {
    const handleDelete = (event: MouseEvent<HTMLButtonElement>) => {
      event.preventDefault()
      event.stopPropagation()

      if (!onDelete) return

      onDelete(pair.id)
  }

  const canDelete = pair.is_mine === 1 && Boolean(onDelete)

  return (
    <div className="pairCardWrapper">
      <Link
        to={`${ROUTES.FEED}/${pair.id}`}
        className="pairLink"
      >
        <Card className="pairCard">
          <Card.Body>
            <Card.Img
              className="pairImage"
              src={photoOf(pair)}
              alt={pair.name}
              onError={onPhotoError}
            />

            <Card.Title className="pairTitle">
              {pair.name}
            </Card.Title>

            <Card.Text as="div" className="pairInfo">
              <div>Расстояние: {pair.distance}</div>
              <div>Сближение: {pair.period} лет</div>
            </Card.Text>

            <div className="pairFooter">
              <img src={asset('img/Icon-heart.png')} alt="Лайки" />
              <span className="pairColon">:</span>
              <div className="pairLikes">
                {pair.like_count}
              </div>
            </div>
          </Card.Body>
        </Card>
      </Link>

      {canDelete && (
        <button
          type="button"
          className="delete-card-button"
          onClick={handleDelete}
          aria-label="Удалить карточку"
          title="Удалить карточку"
        >
          <img src={asset('img/Icon-x.png')} alt="" />
        </button>
      )}
    </div>
  )
}
