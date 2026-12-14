import { useEffect, useRef, useState } from 'react'
import { Check, ChevronDown, ChevronUp, Cpu } from 'lucide-react'
import type { Model } from '../types/chat'

type ModelPickerProps = {
  models: Model[]
  selectedModel: string
  loading: boolean
  disabled: boolean
  onSelect: (model: string) => void
}

function formatSize(bytes: number) {
  return bytes ? `${(bytes / 1_000_000_000).toFixed(1)} GB` : 'Lokal'
}

export function ModelPicker({
  models,
  selectedModel,
  loading,
  disabled,
  onSelect,
}: ModelPickerProps) {
  const [open, setOpen] = useState(false)
  const pickerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return

    function closeOnOutsideClick(event: PointerEvent) {
      if (event.target instanceof Node && !pickerRef.current?.contains(event.target)) {
        setOpen(false)
      }
    }

    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === 'Escape') setOpen(false)
    }

    document.addEventListener('pointerdown', closeOnOutsideClick)
    document.addEventListener('keydown', closeOnEscape)
    return () => {
      document.removeEventListener('pointerdown', closeOnOutsideClick)
      document.removeEventListener('keydown', closeOnEscape)
    }
  }, [open])

  return (
    <div className="model-picker" ref={pickerRef}>
      <button
        className="model-picker-trigger"
        type="button"
        aria-label="Pilih model"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls="model-picker-options"
        disabled={disabled}
        onClick={() => setOpen((current) => !current)}
      >
        <Cpu size={14} className="model-icon" />
        <span>{loading ? 'Memuat model…' : selectedModel || 'Pilih model'}</span>
        {open ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
      </button>
      {open && models.length > 0 && (
        <div className="model-menu" id="model-picker-options" role="listbox" aria-label="Model Ollama">
          <div className="model-menu-heading">Pilih model</div>
          {models.map((model) => (
            <button
              className="model-option"
              type="button"
              role="option"
              aria-selected={selectedModel === model.name}
              key={model.name}
              onClick={() => {
                onSelect(model.name)
                setOpen(false)
              }}
            >
              <span className="model-option-copy">
                <span className="model-option-name">{model.name}</span>
                <span className="model-option-size">{formatSize(model.size)}</span>
              </span>
              {selectedModel === model.name && <Check size={17} className="model-option-check" />}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
