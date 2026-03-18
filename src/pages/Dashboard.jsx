import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import NewBeatModal from '../components/NewBeatModal'
import { streamBeatAnalysis } from '../services/api'
import styles from './Dashboard.module.css'

const INITIAL_BEATS = [
  { id: 1, title: 'Dark Trap Vol.3', bpm: 140, key: 'Gm', duration: '2:47', status: 'published', platforms: 5, icon: '🎧' },
  { id: 2, title: 'Lo-fi Sunday', bpm: 85, key: 'Dm', duration: '3:12', status: 'progress', platforms: 0, icon: '🎹' },
  { id: 3, title: 'Afro Bounce', bpm: 120, key: 'Am', duration: '2:55', status: 'draft', platforms: 0, icon: '👾' },
]

const NAV_ITEMS = ['Dashboard', 'Mes beats', 'Publications', 'Analytics', 'Comptes liés']

function Waveform({ active }) {
  const bars = Array.from({ length: 28 }, (_, i) => i)
  return (
    <svg width="120" height="32" viewBox="0 0 120 32" fill="none">
      {bars.map(i => {
        const h = 4 + Math.abs(Math.sin(i * 0.7 + 1)) * 20 + Math.abs(Math.cos(i * 0.4)) * 6
        const y = (32 - h) / 2
        return (
          <rect
            key={i}
            x={i * 4.2 + 1}
            y={y}
            width="2.5"
            height={h}
            rx="1.5"
            fill={active ? '#111' : '#ccc'}
            opacity={active ? 0.7 + (i % 3) * 0.1 : 1}
          />
        )
      })}
    </svg>
  )
}

function StatusBadge({ status, platforms }) {
  if (status === 'published') {
    return (
      <span className={styles.badgeGreen}>
        Publié · {platforms} plt.
      </span>
    )
  }
  if (status === 'progress') {
    return <span className={styles.badgeYellow}>En cours...</span>
  }
  return <span className={styles.badgeGray}>Brouillon</span>
}

export default function Dashboard() {
  const navigate = useNavigate()
  const [activeNav, setActiveNav] = useState('Dashboard')
  const [beats, setBeats] = useState(INITIAL_BEATS)
  const [showModal, setShowModal] = useState(false)
  const [playing, setPlaying] = useState(null)
  const [aiPanel, setAiPanel] = useState(null) // { beatId, text, loading }

  function handleAnalyze(beat) {
    setAiPanel({ beatId: beat.id, text: '', loading: true })
    streamBeatAnalysis(
      { title: beat.title, bpm: beat.bpm, key: beat.key },
      (chunk) => setAiPanel(prev => prev ? { ...prev, text: prev.text + chunk } : null),
      () => setAiPanel(prev => prev ? { ...prev, loading: false } : null),
      (err) => setAiPanel(prev => prev ? { ...prev, text: `Erreur: ${err}`, loading: false } : null)
    )
  }

  function handleAddBeat(beat) {
    setBeats(prev => [beat, ...prev])
    setShowModal(false)
  }

  function handleDeleteBeat(id) {
    setBeats(prev => prev.filter(b => b.id !== id))
  }

  function handlePublish(id) {
    setBeats(prev => prev.map(b =>
      b.id === id
        ? { ...b, status: b.status === 'draft' ? 'progress' : b.status === 'progress' ? 'published' : b.status, platforms: b.status === 'progress' ? 3 : b.platforms }
        : b
    ))
  }

  return (
    <div className={styles.layout}>
      {/* SIDEBAR */}
      <aside className={styles.sidebar}>
        <div className={styles.sidebarLogo} onClick={() => navigate('/')}>
          <span className={styles.sidebarLogoIcon}>♪</span>
          <strong>BeatFlow</strong>
        </div>
        <nav className={styles.sidebarNav}>
          {NAV_ITEMS.map(item => (
            <button
              key={item}
              className={`${styles.navItem} ${activeNav === item ? styles.navItemActive : ''}`}
              onClick={() => setActiveNav(item)}
            >
              {activeNav === item && <span className={styles.navDot}></span>}
              {item}
            </button>
          ))}
        </nav>
      </aside>

      {/* MAIN */}
      <main className={styles.main}>
        <div className={styles.mainHeader}>
          <h1 className={styles.mainTitle}>Mes beats récents</h1>
          <button className={styles.btnNew} onClick={() => setShowModal(true)}>
            + Nouveau
          </button>
        </div>

        <div className={styles.beatsList}>
          {beats.length === 0 && (
            <div className={styles.emptyState}>
              <p>Aucun beat pour l'instant.</p>
              <button className={styles.btnNew} onClick={() => setShowModal(true)}>
                + Ajouter un beat
              </button>
            </div>
          )}
          {beats.map(beat => (
            <div key={beat.id} className={styles.beatRow}>
              <div className={styles.beatIcon}>{beat.icon}</div>
              <div className={styles.beatInfo}>
                <div className={styles.beatTitle}>{beat.title}</div>
                <div className={styles.beatMeta}>{beat.bpm} BPM · {beat.key} · {beat.duration}</div>
              </div>
              <div
                className={styles.beatWaveform}
                onClick={() => setPlaying(playing === beat.id ? null : beat.id)}
                title={playing === beat.id ? 'Pause' : 'Écouter'}
              >
                <Waveform active={playing === beat.id} />
                <span className={styles.playHint}>{playing === beat.id ? '⏸' : '▶'}</span>
              </div>
              <div className={styles.beatActions}>
                <StatusBadge status={beat.status} platforms={beat.platforms} />
                {beat.status !== 'published' && (
                  <button className={styles.actionBtn} onClick={() => handlePublish(beat.id)} title="Publier">
                    ↑
                  </button>
                )}
                <button className={styles.actionBtn} onClick={() => handleAnalyze(beat)} title="Analyser avec IA">
                  ✦
                </button>
                <button className={styles.deleteBtn} onClick={() => handleDeleteBeat(beat.id)} title="Supprimer">
                  ✕
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* STATS */}
        <div className={styles.statsRow}>
          <div className={styles.statCard}>
            <div className={styles.statNum}>{beats.length}</div>
            <div className={styles.statLabel}>Beats total</div>
          </div>
          <div className={styles.statCard}>
            <div className={styles.statNum}>{beats.filter(b => b.status === 'published').length}</div>
            <div className={styles.statLabel}>Publiés</div>
          </div>
          <div className={styles.statCard}>
            <div className={styles.statNum}>{beats.filter(b => b.status === 'progress').length}</div>
            <div className={styles.statLabel}>En cours</div>
          </div>
          <div className={styles.statCard}>
            <div className={styles.statNum}>{beats.filter(b => b.status === 'draft').length}</div>
            <div className={styles.statLabel}>Brouillons</div>
          </div>
        </div>
      </main>

      {showModal && (
        <NewBeatModal onAdd={handleAddBeat} onClose={() => setShowModal(false)} />
      )}

      {aiPanel && (
        <div className={styles.aiOverlay} onClick={() => setAiPanel(null)}>
          <div className={styles.aiPanel} onClick={e => e.stopPropagation()}>
            <div className={styles.aiHeader}>
              <span>✦ Analyse IA — {beats.find(b => b.id === aiPanel.beatId)?.title}</span>
              <button className={styles.closeBtn} onClick={() => setAiPanel(null)}>✕</button>
            </div>
            <div className={styles.aiBody}>
              {aiPanel.text || (aiPanel.loading ? 'Analyse en cours...' : '')}
              {aiPanel.loading && <span className={styles.cursor}>|</span>}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
