import { useState, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import styles from './Landing.module.css'

const PLATFORMS = [
  { name: 'YouTube', icon: '▶', color: '#ff0000' },
  { name: 'BeatStars', icon: '♪', color: '#a78bfa' },
  { name: 'Instagram', icon: '◈', color: '#e1306c' },
  { name: 'TikTok', icon: '♫', color: '#ffffff' },
  { name: 'SoundCloud', icon: '◉', color: '#ff5500' },
  { name: 'Twitter', icon: '✕', color: '#e03535' },
]

export default function Landing() {
  const navigate = useNavigate()
  const [dragging, setDragging] = useState(false)
  const [file, setFile] = useState(null)
  const [selectedPlatforms, setSelectedPlatforms] = useState(['YouTube', 'BeatStars', 'Instagram'])
  const fileRef = useRef()

  function handleDrop(e) {
    e.preventDefault()
    setDragging(false)
    const f = e.dataTransfer.files[0]
    if (f) setFile(f)
  }

  function handleFileInput(e) {
    const f = e.target.files[0]
    if (f) setFile(f)
  }

  function togglePlatform(name) {
    setSelectedPlatforms(prev =>
      prev.includes(name) ? prev.filter(p => p !== name) : [...prev, name]
    )
  }

  return (
    <div className={styles.page}>
      {/* NAV */}
      <nav className={styles.nav}>
        <div className={styles.navLogo}>
          <span className={styles.navIcon}>♪</span>
          <strong>BeatFlow</strong>
        </div>
        <div className={styles.navLinks}>
          <a href="#" className={styles.navLinkActive}>Accueil</a>
          <a href="#">Plateformes</a>
          <a href="#">Tarifs</a>
          <a href="#">Publier</a>
        </div>
        <div className={styles.navActions}>
          <button className={styles.btnOutline} onClick={() => navigate('/dashboard')}>Connexion</button>
          <button className={styles.btnPrimary} onClick={() => navigate('/dashboard')}>Publier un beat →</button>
        </div>
      </nav>

      {/* HERO */}
      <section className={styles.hero}>
        <div className={styles.heroLeft}>
          <div className={styles.badge}>
            <span className={styles.badgeDot}></span>
            Pour les beatmakers sérieux
          </div>
          <h1 className={styles.headline}>
            Publie<br />
            <span className={styles.headlineGray}>partout,</span><br />
            sans effort.
          </h1>
          <p className={styles.subtext}>
            Upload ton beat une seule fois. BeatFlow le distribue automatiquement sur YouTube, BeatStars, Instagram, TikTok et tous tes réseaux.
          </p>
          <div className={styles.heroBtns}>
            <button className={styles.btnPrimaryLg} onClick={() => navigate('/dashboard')}>
              Commencer gratuitement
            </button>
            <button className={styles.btnOutlineLg}>Voir les plateformes</button>
          </div>
          <p className={styles.heroFootnote}>
            ⏱ Publication en moins de 90 secondes · Sans expertise technique
          </p>
        </div>

        {/* UPLOAD CARD */}
        <div className={styles.heroRight}>
          <div className={styles.uploadCard}>
            <div className={styles.uploadCardHeader}>
              NOUVEAU BEAT · PRÊT À PUBLIER
            </div>

            <div
              className={`${styles.dropZone} ${dragging ? styles.dropZoneActive : ''} ${file ? styles.dropZoneHasFile : ''}`}
              onDragOver={e => { e.preventDefault(); setDragging(true) }}
              onDragLeave={() => setDragging(false)}
              onDrop={handleDrop}
              onClick={() => fileRef.current.click()}
            >
              <input
                ref={fileRef}
                type="file"
                accept=".mp3,.wav,.mp4"
                hidden
                onChange={handleFileInput}
              />
              {file ? (
                <>
                  <div className={styles.dropIcon}>🎵</div>
                  <p className={styles.dropTitle}>{file.name}</p>
                  <p className={styles.dropSub}>{(file.size / 1024 / 1024).toFixed(1)} MB</p>
                </>
              ) : (
                <>
                  <div className={styles.dropIcon}>♪</div>
                  <p className={styles.dropTitle}>Glisse ton fichier ici</p>
                  <p className={styles.dropSub}>MP3, WAV ou MP4</p>
                </>
              )}
            </div>

            <div className={styles.formatBadges}>
              <span className={styles.fmtBadge}>MP3</span>
              <span className={styles.fmtBadge}>WAV</span>
              <span className={styles.fmtBadge}>MP4</span>
            </div>

            <div className={styles.platformGrid}>
              {PLATFORMS.map(p => (
                <button
                  key={p.name}
                  className={`${styles.platformBtn} ${selectedPlatforms.includes(p.name) ? styles.platformBtnActive : ''}`}
                  onClick={() => togglePlatform(p.name)}
                >
                  <span className={styles.platformIcon} style={{ color: selectedPlatforms.includes(p.name) ? p.color : '#666' }}>
                    {p.icon}
                  </span>
                  <span className={styles.platformName}>{p.name}</span>
                </button>
              ))}
            </div>

            {file && selectedPlatforms.length > 0 && (
              <button className={styles.publishBtn} onClick={() => navigate('/dashboard')}>
                Publier sur {selectedPlatforms.length} plateforme{selectedPlatforms.length > 1 ? 's' : ''} →
              </button>
            )}
          </div>
        </div>
      </section>
    </div>
  )
}
