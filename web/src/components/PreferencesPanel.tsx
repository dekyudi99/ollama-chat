import { RotateCcw, X } from 'lucide-react'
import type { ModelOptions } from '../types/chat'

type PreferencesPanelProps = {
  open: boolean
  systemPrompt: string
  options: ModelOptions
  onClose: () => void
  onSystemPromptChange: (value: string) => void
  onOptionsChange: (options: ModelOptions) => void
  onReset: () => void
  onSaveDefaults: () => void
}

const optionFields: Array<{
  key: keyof ModelOptions
  label: string
  min: number
  max: number
  step: number
}> = [
  { key: 'temperature', label: 'Temperature', min: 0, max: 2, step: 0.1 },
  { key: 'top_p', label: 'Top-p', min: 0, max: 1, step: 0.05 },
  { key: 'top_k', label: 'Top-k', min: 1, max: 100, step: 1 },
  { key: 'repeat_penalty', label: 'Repeat penalty', min: 0.8, max: 2, step: 0.05 },
  { key: 'num_ctx', label: 'Context window', min: 512, max: 32768, step: 512 },
]

export function PreferencesPanel({
  open,
  systemPrompt,
  options,
  onClose,
  onSystemPromptChange,
  onOptionsChange,
  onReset,
  onSaveDefaults,
}: PreferencesPanelProps) {
  if (!open) return null

  return (
    <div className="preferences-backdrop" role="presentation" onMouseDown={onClose}>
      <section
        className="preferences-panel"
        role="dialog"
        aria-modal="true"
        aria-label="Preferensi model"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <header className="preferences-header">
          <div>
            <span className="preferences-eyebrow">MODELFILE</span>
            <h2>Preferensi sistem</h2>
          </div>
          <button className="icon-button" type="button" aria-label="Tutup preferensi" onClick={onClose}>
            <X size={18} />
          </button>
        </header>

        <label className="preferences-field">
          <span>System prompt</span>
          <textarea
            value={systemPrompt}
            onChange={(event) => onSystemPromptChange(event.target.value)}
            placeholder="Instruksi perilaku untuk model..."
            rows={7}
          />
        </label>

        <div className="option-grid">
          {optionFields.map((field) => (
            <label className="range-field" key={field.key}>
              <span>
                {field.label}
                <output>{options[field.key]}</output>
              </span>
              <input
                type="range"
                min={field.min}
                max={field.max}
                step={field.step}
                value={options[field.key]}
                onChange={(event) =>
                  onOptionsChange({ ...options, [field.key]: Number(event.target.value) })
                }
              />
            </label>
          ))}
        </div>

        <footer className="preferences-footer">
          <button className="preferences-reset" type="button" onClick={onReset}>
            <RotateCcw size={14} />
            Reset
          </button>
          <div>
            <button className="preferences-default" type="button" onClick={onSaveDefaults}>
              Jadikan default
            </button>
            <button className="preferences-done" type="button" onClick={onClose}>
              Selesai
            </button>
          </div>
        </footer>
      </section>
    </div>
  )
}
