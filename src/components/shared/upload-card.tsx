import { Camera, Images, Trash2 } from 'lucide-react'
import { useRef } from 'react'
import { UploadPreview } from '@/components/shared/upload-preview'
import { Button } from '@/components/ui/button'
import { copy } from '@/copy/id'

type Props = {
  files: File[]
  onChange: (files: File[]) => void
  disabled?: boolean
  title: string
  hint: string
  pickLabel: string
  cameraLabel: string
  removeLabel: string
}

export function UploadCard({ files, onChange, disabled, title, hint, pickLabel, cameraLabel, removeLabel }: Props) {
  const inputRef = useRef<HTMLInputElement | null>(null)
  const cameraRef = useRef<HTMLInputElement | null>(null)

  const addFiles = (list: FileList | null) => {
    if (!list || list.length === 0) return
    onChange([...files, ...Array.from(list)])
  }

  const removeAt = (index: number) => {
    onChange(files.filter((_, fileIndex) => fileIndex !== index))
  }

  return (
    <div className="space-y-3">
      <div className="rounded-card border border-dashed border-border bg-surface p-4 md:p-6">
        <p className="text-base font-semibold text-text">{title}</p>
        <p className="mt-1 text-sm text-text-muted">{hint}</p>
        <div className="mt-4 flex flex-col gap-2 sm:flex-row">
          <Button variant="secondary" onClick={() => cameraRef.current?.click()} disabled={disabled}>
            <Camera className="h-5 w-5" aria-hidden />
            {cameraLabel}
          </Button>
          <Button variant="secondary" onClick={() => inputRef.current?.click()} disabled={disabled}>
            <Images className="h-5 w-5" aria-hidden />
            {pickLabel}
          </Button>
        </div>
        <input
          ref={cameraRef}
          type="file"
          accept="image/*"
          capture="environment"
          className="hidden"
          aria-label={cameraLabel}
          onChange={(event) => {
            addFiles(event.target.files)
            event.target.value = ''
          }}
        />
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          multiple
          className="hidden"
          aria-label={pickLabel}
          onChange={(event) => {
            addFiles(event.target.files)
            event.target.value = ''
          }}
        />
      </div>
      {files.length > 0 ? (
        <div className="space-y-3">
          <p className="text-sm font-semibold text-text" role="status">
            {copy.upload.pageCount(files.length)}
          </p>
          <ul className="space-y-2">
            {files.map((file, index) => (
              <li key={`${file.name}-${file.size}-${index}`} className="flex items-center gap-3 rounded-card border border-border bg-surface p-3">
                <UploadPreview file={file} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-text">{file.name}</p>
                  <p className="mt-1 text-sm text-text-muted">{copy.upload.fileSize(Math.max(1, Math.round(file.size / 1024)))}</p>
                </div>
                <Button variant="ghost" className="shrink-0 px-2" onClick={() => removeAt(index)} disabled={disabled} aria-label={copy.upload.removeFile(file.name)}>
                  <Trash2 className="h-5 w-5" aria-hidden />
                  <span className="hidden sm:inline">{removeLabel}</span>
                </Button>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  )
}
