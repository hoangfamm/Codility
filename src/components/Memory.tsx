import { useRef, useState } from 'react'
import { ImagePlus, Pencil, Trash2 } from 'lucide-react'
import type { MemoryPhoto } from '../types'

interface MemoryProps {
  photos: MemoryPhoto[]
  onAdd: (dataUrl: string, caption: string) => void
  onUpdate: (id: string, caption: string) => void
  onDelete: (id: string) => void
}

const MAX_BYTES = 900_000

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = () => reject(reader.error)
    reader.readAsDataURL(file)
  })
}

export function Memory({ photos, onAdd, onUpdate, onDelete }: MemoryProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [caption, setCaption] = useState('')
  const [error, setError] = useState('')
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editCaption, setEditCaption] = useState('')

  const handleFiles = async (files: FileList | null) => {
    if (!files?.length) return
    setError('')
    for (const file of Array.from(files)) {
      if (!file.type.startsWith('image/')) {
        setError('Chỉ nhận file ảnh.')
        continue
      }
      if (file.size > MAX_BYTES) {
        setError('Ảnh quá lớn (tối đa ~900KB). Hãy nén bớt rồi thử lại.')
        continue
      }
      const dataUrl = await readFileAsDataUrl(file)
      onAdd(dataUrl, caption.trim() || file.name.replace(/\.[^.]+$/, ''))
    }
    setCaption('')
    if (inputRef.current) inputRef.current.value = ''
  }

  return (
    <section className="panel memory">
      <p className="panel-kicker">Album chuyến đi</p>
      <h2 className="panel-title">Kỉ niệm</h2>
      <p className="panel-hint tight">
        Tự thêm ảnh của bạn — lưu trên trình duyệt này.
      </p>

      <div className="memory-uploader">
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          multiple
          hidden
          onChange={(e) => void handleFiles(e.target.files)}
        />
        <input
          className="memory-caption-input"
          value={caption}
          onChange={(e) => setCaption(e.target.value)}
          placeholder="Chú thích (tuỳ chọn)"
        />
        <button
          type="button"
          className="btn-primary upload-btn"
          onClick={() => inputRef.current?.click()}
        >
          <ImagePlus size={18} />
          Thêm ảnh
        </button>
        {error && <p className="form-error">{error}</p>}
      </div>

      {photos.length === 0 ? (
        <p className="empty-hint">Chưa có ảnh. Bấm “Thêm ảnh” để bắt đầu.</p>
      ) : (
        <ul className="memory-grid photos">
          {photos.map((photo) => (
            <li key={photo.id} className="photo-card">
              <img src={photo.dataUrl} alt={photo.caption || 'Kỉ niệm'} />
              <div className="photo-meta">
                {editingId === photo.id ? (
                  <form
                    className="photo-edit"
                    onSubmit={(e) => {
                      e.preventDefault()
                      onUpdate(photo.id, editCaption.trim())
                      setEditingId(null)
                    }}
                  >
                    <input
                      value={editCaption}
                      onChange={(e) => setEditCaption(e.target.value)}
                      autoFocus
                    />
                    <button type="submit" className="btn-primary sm">
                      Lưu
                    </button>
                  </form>
                ) : (
                  <>
                    <p>{photo.caption || 'Không chú thích'}</p>
                    <div className="card-actions">
                      <button
                        type="button"
                        className="card-action"
                        aria-label="Sửa chú thích"
                        onClick={() => {
                          setEditingId(photo.id)
                          setEditCaption(photo.caption)
                        }}
                      >
                        <Pencil size={15} />
                      </button>
                      <button
                        type="button"
                        className="card-action danger"
                        aria-label="Xóa ảnh"
                        onClick={() => {
                          if (confirm('Xóa ảnh này?')) onDelete(photo.id)
                        }}
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
