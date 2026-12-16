import { useRef } from 'react'
import { Button } from '@/components/ui/button'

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

export function UploadDropzone({ files, onChange, disabled, title, hint, pickLabel, cameraLabel, removeLabel }: Props) {
  const inputRef = useRef<HTMLInputElement | null>(null)
  const cameraRef = useRef<HTMLInputElement | null>(null)

  const addFiles = (list: FileList | null) => {
    if (!list || list.length === 0) return
    onChange([...files, ...Array.from(list)])
  }

  const removeAt = (index: number) => {
    onChange(files.filter((_, i) => i !== index))
  }

  return (
    <div className="space-y-3">
      <div className="rounded-[var(--radius)] border border-dashed border-[var(--color-border)] bg-white p-5">
        <p className="text-base font-semibold text-[var(--color-text)]">{title}</p>
        <p className="mt-1 text-sm text-[var(--color-text-muted)]">{hint}</p>
        <div className="mt-4 flex flex-wrap gap-2">
          <Button variant="secondary" onClick={() => cameraRef.current?.click()} disabled={disabled}>
            {cameraLabel}
          </Button>
          <Button variant="secondary" onClick={() => inputRef.current?.click()} disabled={disabled}>
            {pickLabel}
          </Button>
        </div>
        <input
          ref={cameraRef}
          type="file"
          accept="image/*"
          capture="environment"
          className="hidden"
          onChange={(e) => {
            addFiles(e.target.files)
            e.target.value = ''
          }}
        />
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          multiple
          className="hidden"
          onChange={(e) => {
            addFiles(e.target.files)
            e.target.value = ''
          }}
        />
      </div>
      {files.length > 0 ? (
        <ul className="space-y-2">
          {files.map((file, index) => (
            <li key={`${file.name}-${file.size}-${index}`} className="flex items-center justify-between gap-3 rounded-[var(--radius)] border border-[var(--color-border)] bg-white px-3 py-2">
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-[var(--color-text)]">{file.name}</p>
                <p className="text-xs text-[var(--color-text-muted)]">{Math.max(1, Math.round(file.size / 1024))} KB</p>
              </div>
              <Button variant="ghost" onClick={() => removeAt(index)} disabled={disabled} aria-label={`${removeLabel} ${file.name}`}>
                {removeLabel}
              </Button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  )
}
