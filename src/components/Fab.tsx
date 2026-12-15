import { Plus, MessageCircle } from 'lucide-react'

export function Fab() {
  return (
    <div className="fab-stack">
      <button type="button" className="mascot-btn" aria-label="Trip assistant">
        <MessageCircle size={22} strokeWidth={2.2} />
        <span className="mascot-dot" />
      </button>
      <button type="button" className="fab" aria-label="Add activity">
        <Plus size={28} strokeWidth={2.4} />
      </button>
    </div>
  )
}
