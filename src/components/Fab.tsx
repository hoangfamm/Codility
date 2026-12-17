import { Plus } from 'lucide-react'

interface FabProps {
  onAdd: () => void
}

export function Fab({ onAdd }: FabProps) {
  return (
    <div className="fab-stack">
      <button
        type="button"
        className="fab"
        aria-label="Thêm địa điểm"
        onClick={onAdd}
      >
        <Plus size={28} strokeWidth={2.4} />
      </button>
    </div>
  )
}
