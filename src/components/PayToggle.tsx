interface PayToggleProps {
  paid: boolean
  onChange: (paid: boolean) => void
  disabled?: boolean
}

export function PayToggle({ paid, onChange, disabled }: PayToggleProps) {
  return (
    <div className="pay-toggle" role="group" aria-label="Đã trả hay chưa trả">
      <button
        type="button"
        className={`pay-toggle-btn${!paid ? ' is-on' : ''}`}
        aria-pressed={!paid}
        disabled={disabled}
        onClick={() => onChange(false)}
      >
        Chưa trả
      </button>
      <button
        type="button"
        className={`pay-toggle-btn${paid ? ' is-on paid' : ''}`}
        aria-pressed={paid}
        disabled={disabled}
        onClick={() => onChange(true)}
      >
        Đã trả
      </button>
    </div>
  )
}
