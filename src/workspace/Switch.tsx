/** An on/off row with a title and a line of detail (AI and team settings).
 */
export function Switch({ checked, onChange, title, detail, disabled }: { checked: boolean; onChange: (next: boolean) => void; title: string; detail: string; disabled?: boolean }) {
  return (
    <button type="button" role="switch" aria-checked={checked} aria-label={title} className="wk-switch" disabled={disabled} onClick={() => onChange(!checked)}>
      <span>
        <strong>{title}</strong>
        <small>{detail}</small>
      </span>
      <span className="wk-toggle" aria-hidden="true" />
    </button>
  )
}

