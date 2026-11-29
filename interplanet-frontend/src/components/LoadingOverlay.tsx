
import type { FC } from 'react'

import { Spinner } from 'react-bootstrap'


interface Props {
  visible: boolean
}


export const LoadingOverlay: FC<Props> = ({ visible }) => {

  if (!visible) {
    return null
  }


  return (

    <div
      className="loadingOverlay"
      role="status"
      aria-live="polite"
      aria-label="Загрузка данных"
    >

      <Spinner
        animation="border"
        variant="light"
      />

      <span>
        Загрузка...
      </span>

    </div>

  )
}
