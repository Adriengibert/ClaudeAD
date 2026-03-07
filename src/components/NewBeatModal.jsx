import { useState, useRef } from 'react'
import styles from './NewBeatModal.module.css'

const KEYS = ['Am', 'Cm', 'Dm', 'Em', 'Fm', 'Gm', 'A', 'C', 'D', 'E', 'F', 'G']
const ICONS = ['🎧', '🎹', '👾', '🎵', '🎤', '🥁', '🎸', '🎺']

export default function NewBeatModal({ onAdd, onClose }) {
  const [title, setTitle] = useState('')
  const [bpm, setBpm] = useState('')
  const [key, setKey] = useState('Am')
  const [duration, setDuration] = useState('')
  const [icon, setIcon] = useState('🎵')
  const [file, setFile] = useState(null)
  const [dragging, setDragging] = useState(false)
  const fileRef = useRef()

  function handleSubmit(e) {
    e.preventDefault()
    if (!title.trim()) return
    onAdd({
      id: Date.now(),
      title: title.trim(),
      bpm: parseInt(bpm) || 120,
      key,
      duration: duration || '0:00',
      status: 'draft',
      platforms: 0,
      icon,
    })
  }

  function handleDrop(e) {
    e.preventDefault()
    setDragging(false)
    const f = e.dataTransfer.files[0]
    if (f) {
      setFile(f)
      if (!title) setTitle(f.name.replace(/\.[^/.]+$/, ''))
    }
  }

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.modal} onClick={e => e.stopPropagation()}>
        <div className={styles.modalHeader}>
          <h2 className={styles.modalTitle}>Nouveau beat</h2>
          <button className={styles.closeBtn} onClick={onClose}>✕</button>
        </div>

        {/* Drop zone */}
        <div
          className={`${styles.dropZone} ${dragging ? styles.dragging : ''} ${file ? styles.hasFile : ''}`}
          onDragOver={e => { e.preventDefault(); setDragging(true) }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
          onClick={() => fileRef.current.click()}
        >
          <input ref={fileRef} type="file" accept=".mp3,.wav,.mp4" hidden onChange={e => {
            const f = e.target.files[0]
            if (f) {
              setFile(f)
              if (!title) setTitle(f.name.replace(/\.[^/.]+$/, ''))
            }
          }} />
          {file ? (
            <>
              <span className={styles.dropIconLg}>🎵</span>
              <p className={styles.dropName}>{file.name}</p>
              <p className={styles.dropSize}>{(file.size / 1024 / 1024).toFixed(1)} MB</p>
            </>
          ) : (
            <>
              <span className={styles.dropIconLg}>♪</span>
              <p className={styles.dropName}>Glisse ton fichier ici</p>
              <p className={styles.dropSize}>MP3, WAV ou MP4</p>
            </>
          )}
        </div>

        <form className={styles.form} onSubmit={handleSubmit}>
          <div className={styles.fieldRow}>
            <div className={styles.field} style={{ flex: 2 }}>
              <label className={styles.label}>Titre</label>
              <input
                className={styles.input}
                value={title}
                onChange={e => setTitle(e.target.value)}
                placeholder="Dark Trap Vol.4"
                required
              />
            </div>
            <div className={styles.field}>
              <label className={styles.label}>Icône</label>
              <select className={styles.select} value={icon} onChange={e => setIcon(e.target.value)}>
                {ICONS.map(ic => (
                  <option key={ic} value={ic}>{ic}</option>
                ))}
              </select>
            </div>
          </div>

          <div className={styles.fieldRow}>
            <div className={styles.field}>
              <label className={styles.label}>BPM</label>
              <input
                className={styles.input}
                type="number"
                value={bpm}
                onChange={e => setBpm(e.target.value)}
                placeholder="140"
                min={40}
                max={300}
              />
            </div>
            <div className={styles.field}>
              <label className={styles.label}>Tonalité</label>
              <select className={styles.select} value={key} onChange={e => setKey(e.target.value)}>
                {KEYS.map(k => (
                  <option key={k} value={k}>{k}</option>
                ))}
              </select>
            </div>
            <div className={styles.field}>
              <label className={styles.label}>Durée</label>
              <input
                className={styles.input}
                value={duration}
                onChange={e => setDuration(e.target.value)}
                placeholder="2:47"
                pattern="\d+:\d{2}"
              />
            </div>
          </div>

          <div className={styles.modalFooter}>
            <button type="button" className={styles.cancelBtn} onClick={onClose}>Annuler</button>
            <button type="submit" className={styles.submitBtn}>Créer le beat</button>
          </div>
        </form>
      </div>
    </div>
  )
}
