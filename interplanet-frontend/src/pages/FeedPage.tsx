
import { useEffect, useState, type FC } from 'react'

import { Alert, Button } from 'react-bootstrap'

import { useDispatch, useSelector } from 'react-redux'

import {
  useNavigate,
  useParams,
  useLocation,
} from 'react-router-dom'

import { asset, videoOf } from '../modules/media'

import {
  fetchFeed,
  setPlanetPairLike,
} from '../slices/planetPairsSlice'

import type { RootState, AppDispatch } from '../store'

import { ROUTES } from '../Routes'

import './FeedPage.css'


const Description: FC<{ text: string }> = ({ text }) => {

  const [expanded, setExpanded] = useState(false)

  return (
    <div className="description">

      <p className={`descriptionText ${expanded ? 'expanded' : ''}`}>
        {text}
      </p>

      <Button
        variant="link"
        className="moreBtn"
        onClick={() => setExpanded((value) => !value)}
      >
        {expanded ? 'Свернуть' : 'Узнать больше'}
      </Button>

    </div>
  )
}


const FeedPage: FC = () => {

  const { id } = useParams()

  const navigate = useNavigate()

  const location = useLocation()

  const dispatch = useDispatch<AppDispatch>()


  const {
    feedItems,
    loading,
    error,
    feedSource,
  } = useSelector(
    (state: RootState) => state.planetPairs,
  )


  const isAuthenticated = useSelector(
    (state: RootState) => state.user.isAuthenticated,
  )


  // Получаем карточки из API
  useEffect(() => {
    void dispatch(fetchFeed())
  }, [dispatch])


  if (feedItems.length === 0) {

    return (
      <div className="feedPage">

        {error && (
          <Alert variant="danger">
            {error}
          </Alert>
        )}

        {!loading && !error && (
          <p className="emptyText">
            Опубликованных карточек пока нет
          </p>
        )}

      </div>
    )
  }


  // Определяем текущую карточку
  const foundIndex = id
    ? feedItems.findIndex(
        (item) => String(item.id) === id,
      )
    : 0

  const index = Math.max(0, foundIndex)

  const pair = feedItems[index]

  // Следующая карточка
  const next = feedItems[
    (index + 1) % feedItems.length
  ]


  // Переход к следующей карточке
  const handleNext = () => {
    navigate(`${ROUTES.FEED}/${next.id}`)
  }


  // Лайк
  const handleLike = () => {

    if (!isAuthenticated) {

      navigate(ROUTES.LOGIN, {
        state: {
          from: {
            pathname: location.pathname,
          },
        },
      })

      return
    }


    void dispatch(
      setPlanetPairLike({
        id: pair.id,
        liked: pair.liked_by_me !== 1,
      }),
    )
  }


  return (

    <div className="feedPage">

      <div className="videoBg">

        <video
          key={pair.id}
          className="bgVideo"
          src={videoOf(pair)}
          autoPlay
          muted
          loop
          playsInline
        />

      </div>


      <div className="feedContent">

        <div className="bottomSection">

          <div className="headerBlock">

            <div className="titleArea">

              <span className="feedTitle">
                {pair.name}
              </span>

            </div>


            <div className="iconsBlock">

              {/* Лайк */}
              <div className="likeBlock">

                <Button
                  className={`feedLikeBtn ${
                    pair.liked_by_me === 1 ? 'liked' : ''
                  }`}
                  onClick={handleLike}
                  disabled={loading}
                  title={
                    isAuthenticated
                      ? 'Поставить или снять лайк'
                      : 'Войдите, чтобы поставить лайк'
                  }
                >

                  <img
                    src={asset('img/Icon-likes.png')}
                    alt="Лайк"
                    className="likeIcon"
                  />

                  <span className="likeCount">
                    {pair.like_count}
                  </span>

                </Button>

              </div>


              {/* Следующая карточка */}
              <Button
                className="nextBtn"
                aria-label="Далее"
                disabled={loading || feedItems.length < 2}
                onClick={handleNext}
              >
                <img
                  src={asset('img/Icon-arrow.png')}
                  alt=""
                />
              </Button>

            </div>

          </div>


          <div className="contentBlock">

            <Description
              key={pair.id}
              text={pair.description}
            />


            <div className="infoBlock">

              <div className="infoRow">
                <span className="infoValue">
                  {pair.distance} св.л.
                </span>
              </div>


              <div className="infoRow">
                <span className="infoLabel">
                  Период:
                </span>

                <span className="infoValue">
                  {pair.period} л.
                </span>
              </div>

            </div>

          </div>


          {feedSource === 'mock' && (
            <div className="mockNotice">
              Показаны тестовые карточки
            </div>
          )}

        </div>

      </div>

    </div>

  )
}

export default FeedPage
