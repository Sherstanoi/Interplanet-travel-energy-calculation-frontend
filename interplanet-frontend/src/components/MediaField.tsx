import {
  useEffect,
  useState,
  type ChangeEvent,
  type FC,
} from 'react'

import { Form } from 'react-bootstrap'


interface Props {
  id: string

  label: string

  accept: string

  kind: 'photo' | 'video'

  defaultSrc: string

  disabled?: boolean

  onFileChange: (file: File | null) => void
}


export const MediaField: FC<Props> = ({
  id,
  label,
  accept,
  kind,
  defaultSrc,
  disabled = false,
  onFileChange,
}) => {

  const [fileUrl, setFileUrl] = useState<string | null>(null)


  // Освобождаем URL после использования
  useEffect(() => {
    return () => {
      if (fileUrl) {
        URL.revokeObjectURL(fileUrl)
      }
    }
  }, [fileUrl])


  const handleChange = (
    e: ChangeEvent<HTMLInputElement>,
  ) => {

    const file = e.target.files?.[0] ?? null

    setFileUrl(
      file ? URL.createObjectURL(file) : null,
    )

    // Передаём настоящий файл в родительскую форму
    onFileChange(file)
  }


  const src = fileUrl ?? defaultSrc


  return (

    <div className="media-item">

      <div className="media-header">

        <Form.Label
          htmlFor={id}
          className="file-label"
        >
          {label}
        </Form.Label>


        <Form.Control
          id={id}
          name={id}
          className="file-input"
          type="file"
          accept={accept}
          disabled={disabled}
          onChange={handleChange}
        />

      </div>


      <div className={`preview-box preview-${kind}`}>

        {kind === 'photo' ? (

          <img
            src={src}
            alt="Предпросмотр фото"
          />

        ) : (

          <video
            key={src}
            src={src}
            autoPlay
            loop
            muted
            playsInline
          />

        )}

      </div>

    </div>

  )
}
