import { ArrowUp, Sparkles } from 'lucide-react'

type WelcomeScreenProps = {
  onPrompt: (prompt: string) => void
}

const suggestions = [
  { icon: '✳', title: 'Jelaskan konsep', prompt: 'Jelaskan cara kerja large language model dengan sederhana.' },
  { icon: '⌘', title: 'Bantu menulis kode', prompt: 'Buat contoh fungsi TypeScript untuk debounce.' },
  { icon: '↗', title: 'Beri ide baru', prompt: 'Berikan 5 ide proyek kecil untuk belajar React.' },
]

export function WelcomeScreen({ onPrompt }: WelcomeScreenProps) {
  return (
    <div className="welcome-content">
      <div className="welcome-orb"><Sparkles size={26} /></div>
      <div className="eyebrow"><span className="eyebrow-line" /> AI LOKAL, TANPA BATAS <span className="eyebrow-line" /></div>
      <h1>Selamat datang di<br /><span>ruang berpikirmu.</span></h1>
      <p className="welcome-description">Tanyakan apa saja. Ide, kode, dan jawabanmu tetap di perangkatmu.</p>
      <div className="suggestion-grid">
        {suggestions.map((item) => (
          <button className="suggestion-card" key={item.title} onClick={() => onPrompt(item.prompt)}>
            <span className="suggestion-icon">{item.icon}</span>
            <span>{item.title}</span>
            <ArrowUp size={15} className="suggestion-arrow" />
          </button>
        ))}
      </div>
    </div>
  )
}
