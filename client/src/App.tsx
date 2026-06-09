import React, { useEffect, useMemo, useState } from 'react'
import './styles.css'
import { WORLDS, BADGES, World, Badge, PIP_HELLO } from './data'
import * as R from './rewards'
import { Sfx, say, setCaptionHandler, setMuted, isMuted, unlockAudio, stopTalking } from './audio'
import { makeSkyDecor, confetti } from './fx'
import Pip, { Mood } from './Pip'
import PickGame from './PickGame'
import TreasureHunt from './TreasureHunt'

type Screen = 'start' | 'map' | 'play'

export default function App() {
  const [screen, setScreen] = useState<Screen>('start')
  const [savedata, setSavedata] = useState<R.Save>(() => R.load())
  const [world, setWorld] = useState<World | null>(null)
  const [mood, setMood] = useState<Mood>('idle')
  const [caption, setCaption] = useState('')
  const [muted, setMutedState] = useState(isMuted())
  const [showBook, setShowBook] = useState(false)
  const [wonBadge, setWonBadge] = useState<Badge | null>(null)
  const [justWonIds, setJustWonIds] = useState<string[]>([])

  const decor = useMemo(() => makeSkyDecor(), [])

  // wire captions
  useEffect(() => {
    setCaptionHandler((t) => {
      setCaption(t)
      window.clearTimeout((window as any).__capT)
      ;(window as any).__capT = window.setTimeout(() => setCaption(''), 4200)
    })
  }, [])

  function begin() {
    unlockAudio()
    Sfx.whoosh()
    setScreen('map')
    const hi = PIP_HELLO[(Math.random() * PIP_HELLO.length) | 0]
    setMood('talk')
    say(hi).then(() => setMood('idle'))
  }

  function openWorld(w: World) {
    if (!R.isWorldUnlocked(savedata, w.id)) {
      Sfx.wrong()
      const need = R.starsToUnlock(w.id) - savedata.stars
      setMood('think')
      say(`Ooh, this world is locked! Earn ${need} more star${need === 1 ? '' : 's'} to open it!`).then(() => setMood('idle'))
      return
    }
    Sfx.whoosh()
    setWorld(w)
    setScreen('play')
  }

  function backToMap() {
    stopTalking()
    setWorld(null)
    setScreen('map')
    setMood('idle')
  }

  /** Called by games when a round/level is won. */
  function handleWin(stars: number, completed: boolean) {
    if (!world) return
    Sfx.star()
    const { save: next, newBadges } = R.award(savedata, { stars, worldId: world.id, completed })
    setSavedata(next)
    if (newBadges.length) {
      // celebrate the first new badge
      setJustWonIds(ids => [...ids, ...newBadges.map(b => b.id)])
      setTimeout(() => {
        Sfx.unlock()
        confetti(120)
        setWonBadge(newBadges[0])
        say(`You unlocked a new sticker — ${newBadges[0].name}!`)
      }, 700)
    }
  }

  function toggleMute() {
    const m = !muted
    setMutedState(m)
    setMuted(m)
    if (!m) say('Yay, you can hear me again!')
  }

  function toggleFullscreen() {
    const el = document.documentElement
    if (!document.fullscreenElement) el.requestFullscreen?.().catch(() => {})
    else document.exitFullscreen?.()
  }

  const barPct = Math.round(R.barProgress(savedata.stars) * 100)

  return (
    <>
      {/* ---------- living sky ---------- */}
      <div className="sky">
        <div className="blob b1" /><div className="blob b2" /><div className="blob b3" />
        <div className="stars">
          {decor.stars.map((s, i) => (
            <span key={i} className="star" style={{ left: s.left, top: s.top, width: s.size, height: s.size, animationDelay: s.delay }} />
          ))}
        </div>
        {decor.bubbles.map((b, i) => (
          <span key={i} className="bubble" style={{ left: b.left, width: b.size, height: b.size, animationDuration: b.dur, animationDelay: b.delay }} />
        ))}
      </div>

      <div className="app">
        {/* ---------- top bar ---------- */}
        {screen !== 'start' && (
          <div className="topbar">
            <div className="brand"><span className="logo-star">⭐</span> Pip's Wonder Quest</div>
            <div className="spacer" />
            <div className="star-pill"><span className="icon">⭐</span>{savedata.stars}</div>
            <button className="iconbtn" title="Sticker book" onClick={() => { Sfx.pop(); setShowBook(true) }}>📔</button>
            <button className="iconbtn" title={muted ? 'Unmute' : 'Mute'} onClick={toggleMute}>{muted ? '🔇' : '🔊'}</button>
            <button className="iconbtn" title="Fullscreen" onClick={toggleFullscreen}>⛶</button>
          </div>
        )}

        {/* ---------- reward bar ---------- */}
        {screen === 'map' && (
          <div className="rewardbar-wrap" style={{ marginBottom: 6 }}>
            <div className="rewardbar"><div className="fill" style={{ width: barPct + '%' }} /></div>
            <div className="center muted" style={{ fontSize: 13, marginTop: 4 }}>
              Fill the rainbow to win a sticker! 🌈
            </div>
          </div>
        )}

        {/* ---------- screens ---------- */}
        {screen === 'start' && (
          <div className="scene">
            <div className="startgate">
              <div style={{ display: 'grid', placeItems: 'center', marginBottom: 6 }}>
                <Pip mood="idle" size={220} onPoke={() => { unlockAudio(); Sfx.pop(); setMood('happy'); setTimeout(() => setMood('idle'), 700) }} />
              </div>
              <div className="title"><span className="a">Pip's</span> <span className="b">Wonder Quest</span></div>
              <div className="sub">A magical adventure of colours, shapes, numbers & treasure! ✨</div>
              <button className="bigbtn" onClick={begin} style={{ fontSize: 'clamp(22px,4vw,34px)' }}>▶ Let's Play!</button>
              <div className="muted center" style={{ marginTop: 18, fontSize: 13 }}>Tip: tap ⛶ for fullscreen • best with sound on 🔊</div>
            </div>
          </div>
        )}

        {screen === 'map' && (
          <div className="scene">
            <div className="worldgrid">
              {WORLDS.map(w => {
                const unlocked = R.isWorldUnlocked(savedata, w.id)
                const earned = savedata.worldStars[w.id] || 0
                return (
                  <div
                    key={w.id}
                    className={`worldcard ${unlocked ? '' : 'locked'}`}
                    style={{ background: w.bg }}
                    onClick={() => openWorld(w)}
                  >
                    {!unlocked && <div className="lockbadge">🔒</div>}
                    <div className="wemoji">{w.emoji}</div>
                    <div className="wtitle">{w.title}</div>
                    <div className="wsub">{w.sub}</div>
                    <div className="stars-row">
                      {unlocked
                        ? '⭐'.repeat(Math.min(3, earned)) + '☆'.repeat(Math.max(0, 3 - Math.min(3, earned)))
                        : `needs ${R.starsToUnlock(w.id)} ⭐`}
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        )}

        {screen === 'play' && world && world.kind === 'pick' && (
          <PickGame world={world} onWin={handleWin} onExit={backToMap} setMood={setMood} />
        )}
        {screen === 'play' && world && world.kind === 'hunt' && (
          <TreasureHunt targets={world.hunt || []} onWin={handleWin} onExit={backToMap} setMood={setMood} />
        )}
      </div>

      {/* ---------- floating Pip on map (companion) ---------- */}
      {screen === 'map' && (
        <div style={{ position: 'fixed', bottom: 8, right: 14, zIndex: 30 }}>
          <Pip mood={mood} size={120} onPoke={() => { Sfx.pop(); setMood('happy'); say('Hee hee, that tickles!').then(() => setMood('idle')) }} />
        </div>
      )}

      {/* ---------- caption ---------- */}
      {caption && !muted && <div className="caption">💬 {caption}</div>}

      {/* ---------- sticker book ---------- */}
      {showBook && (
        <div className="overlay" onClick={() => setShowBook(false)}>
          <div className="sheet" onClick={e => e.stopPropagation()}>
            <h2>📔 My Sticker Book</h2>
            <p className="muted">You have <b>{savedata.stars}</b> stars and <b>{savedata.badges.length}</b> of {BADGES.length} stickers!</p>
            <div className="stickerwall">
              {BADGES.map(b => {
                const have = savedata.badges.includes(b.id)
                return (
                  <div key={b.id} className={`sticker ${have ? '' : 'locked'} ${justWonIds.includes(b.id) ? 'justwon' : ''}`}>
                    <span>{b.emoji}</span>
                    <span className="stname">{have ? b.name : '???'}</span>
                  </div>
                )
              })}
            </div>
            <div style={{ marginTop: 22 }}>
              <button className="bigbtn green" onClick={() => { Sfx.pop(); setShowBook(false) }}>Done!</button>
            </div>
          </div>
        </div>
      )}

      {/* ---------- new badge celebration ---------- */}
      {wonBadge && (
        <div className="overlay" onClick={() => setWonBadge(null)}>
          <div className="sheet" onClick={e => e.stopPropagation()} style={{ maxWidth: 440 }}>
            <h2>New Sticker! 🎉</h2>
            <div className="sticker justwon" style={{ width: 140, height: 140, margin: '18px auto', fontSize: 72 }}>
              <span>{wonBadge.emoji}</span>
            </div>
            <div style={{ fontFamily: 'Baloo 2', fontWeight: 800, fontSize: 28, color: 'var(--purple)' }}>{wonBadge.name}</div>
            <div style={{ marginTop: 20 }}>
              <button className="bigbtn" onClick={() => { Sfx.pop(); setWonBadge(null) }}>Yay! ⭐</button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
