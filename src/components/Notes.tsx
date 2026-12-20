import { useState } from 'react'
import { createPortal } from 'react-dom'
import { Pencil, Plus, Trash2, X } from 'lucide-react'
import type { NoteItem } from '../types'

interface NotesProps {
  notes: NoteItem[]
  onAdd: (title: string, body: string) => void
  onUpdate: (id: string, title: string, body: string) => void
  onDelete: (id: string) => void
}

export function Notes({ notes, onAdd, onUpdate, onDelete }: NotesProps) {
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<NoteItem | null>(null)
  const [title, setTitle] = useState('')
  const [body, setBody] = useState('')

  const openCreate = () => {
    setEditing(null)
    setTitle('')
    setBody('')
    setFormOpen(true)
  }

  const openEdit = (note: NoteItem) => {
    setEditing(note)
    setTitle(note.title)
    setBody(note.body)
    setFormOpen(true)
  }

  const closeForm = () => {
    setFormOpen(false)
    setEditing(null)
    setTitle('')
    setBody('')
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim()) return
    if (editing) {
      onUpdate(editing.id, title.trim(), body.trim())
    } else {
      onAdd(title.trim(), body.trim())
    }
    closeForm()
  }

  return (
    <section className="panel notes">
      <div className="notes-head">
        <div>
          <p className="panel-kicker">Ghi chú trip</p>
          <h2 className="panel-title">Việc cần nhớ</h2>
        </div>
        <button type="button" className="btn-primary sm" onClick={openCreate}>
          <Plus size={16} />
          Thêm
        </button>
      </div>

      {notes.length === 0 ? (
        <p className="empty-hint">Chưa có ghi chú. Bấm Thêm để tạo.</p>
      ) : (
        <ul className="notes-list">
          {notes.map((note) => (
            <li key={note.id} className="note-card">
              <div className="note-card-top">
                <h3>{note.title}</h3>
                <div className="card-actions">
                  <button
                    type="button"
                    className="card-action"
                    aria-label="Sửa ghi chú"
                    onClick={() => openEdit(note)}
                  >
                    <Pencil size={15} />
                  </button>
                  <button
                    type="button"
                    className="card-action danger"
                    aria-label="Xóa ghi chú"
                    onClick={() => {
                      if (confirm(`Xóa ghi chú “${note.title}”?`)) {
                        onDelete(note.id)
                      }
                    }}
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
              <p>{note.body}</p>
            </li>
          ))}
        </ul>
      )}

      {formOpen &&
        createPortal(
          <div className="modal-backdrop" role="presentation" onClick={closeForm}>
            <div
              className="modal-sheet"
              role="dialog"
              aria-modal="true"
              aria-label={editing ? 'Sửa ghi chú' : 'Thêm ghi chú'}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="modal-head">
                <h2>{editing ? 'Sửa ghi chú' : 'Thêm ghi chú'}</h2>
                <button
                  type="button"
                  className="icon-btn dark"
                  onClick={closeForm}
                  aria-label="Đóng"
                >
                  <X size={18} />
                </button>
              </div>
              <form className="modal-form" onSubmit={handleSubmit}>
                <label>
                  Tiêu đề
                  <input
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Ví dụ: Nhắc check-in"
                  />
                </label>
                <label>
                  Nội dung
                  <textarea
                    rows={4}
                    value={body}
                    onChange={(e) => setBody(e.target.value)}
                    placeholder="Chi tiết ghi chú…"
                  />
                </label>
                <div className="modal-actions">
                  <button type="button" className="btn-ghost" onClick={closeForm}>
                    Hủy
                  </button>
                  <button type="submit" className="btn-primary">
                    {editing ? 'Lưu' : 'Thêm'}
                  </button>
                </div>
              </form>
            </div>
          </div>,
          document.body,
        )}
    </section>
  )
}
