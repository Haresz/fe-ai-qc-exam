import { Image as ImageIcon } from 'lucide-react'
import { useEffect, useState } from 'react'
import { copy } from '@/copy/id'

type Props = {
  file: File
}

export function UploadPreview({ file }: Props) {
  const [url, setUrl] = useState<string | null>(null)
  const [hasError, setHasError] = useState(false)

  useEffect(() => {
    const objectUrl = URL.createObjectURL(file)
    const timer = window.setTimeout(() => {
      setUrl(objectUrl)
      setHasError(false)
    }, 0)
    return () => {
      window.clearTimeout(timer)
      URL.revokeObjectURL(objectUrl)
    }
  }, [file])

  return (
    <div className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-card border border-border bg-bg">
      {url && !hasError ? (
        <img
          className="h-full w-full object-cover"
          src={url}
          alt={copy.upload.previewAlt(file.name)}
          onError={() => setHasError(true)}
        />
      ) : (
        <ImageIcon className="h-6 w-6 text-text-muted" aria-hidden />
      )}
    </div>
  )
}
