import React, { useEffect, useRef, useState } from 'react'
import { HuntTarget } from './data'
import { Sfx, say } from './audio'
import Pip, { Mood } from './Pip'

// COCO-SSD is loaded from a CDN at runtime so we don't bloat the bundle.
// Everything runs locally in the browser — no images ever leave the device.
const TFJS = 'https://cdn.jsdelivr.net/npm/@tensorflow/tfjs@4.20.0/dist/tf.min.js'
const COCO = 'https://cdn.jsdelivr.net/npm/@tensorflow-models/coco-ssd@2.2.3/dist/coco-ssd.min.js'

function loadScript(src: string): Promise<void> {
  return new Promise((resolve, reject) => {
    if (document.querySelector(`script[src="${src}"]`)) return resolve()
    const s = document.createElement('script')
    s.src = src
    s.async = true
    s.onload = () => resolve()
    s.onerror = () => reject(new Error('load failed: ' + src))
    document.head.appendChild(s)
  })
}

type Detection = { bbox: [number, number, number, number]; class: string; score: number }
type Status = 'boot' | 'nocam' | 'noai' | 'ready' | 'found'

type Props = {
  targets: HuntTarget[]
  onWin: (stars: number, completed: boolean) => void
  onExit: () => void
  setMood: (m: Mood) => void
}

export default function TreasureHunt({ targets, onWin, onExit, setMood }: Props) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const modelRef = useRef<any>(null)
  const rafRef = useRef<number | null>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const foundLockRef = useRef(false)

  const [status, setStatus] = useState<Status>('boot')
  const [idx, setIdx] = useState(0)
  const [boxes, setBoxes] = useState<Detection[]>([])
  const [hint, setHint] = useState('Waking up the magic window…')

  const target = targets[idx]

  useEffect(() => {
    let cancelled = false

    async function boot() {
      // 1) camera
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'environment', width: 640, height: 480 },
          audio: false,
        })
        if (cancelled) { stream.getTracks().forEach(t => t.stop()); return }
        streamRef.current = stream
        if (videoRef.current) {
          videoRef.current.srcObject = stream
          await videoRef.current.play().catch(() => {})
        }
      } catch {
        setStatus('nocam')
        setHint("I can't see through the window — but you can still tap 'I found it!'")
        announce()
        return
      }

      // 2) AI model
      try {
        await loadScript(TFJS)
        await loadScript(COCO)
        const cocoSsd = (window as any).cocoSsd
        if (!cocoSsd) throw new Error('no coco')
        modelRef.current = await cocoSsd.load({ base: 'lite_mobilenet_v2' })
        if (cancelled) return
        setStatus('ready')
        announce()
        loop()
      } catch {
        setStatus('noai')
        setHint("My magic eyes are sleepy — tap 'I found it!' when you have it!")
        announce()
      }
    }

    boot()
    return () => {
      cancelled = true
      if (rafRef.current) cancelAnimationFrame(rafRef.current)
      streamRef.current?.getTracks().forEach(t => t.stop())
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // re-announce whenever target changes
  useEffect(() => {
    foundLockRef.current = false
    setBoxes([])
    if (status === 'ready' || status === 'nocam' || status === 'noai') announce()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idx])

  function announce() {
    setMood('talk')
    say(target.say).then(() => setMood('idle'))
  }

  function loop() {
    const step = async () => {
      const v = videoRef.current
      const model = modelRef.current
      if (v && model && v.readyState >= 2 && !foundLockRef.current) {
        try {
          const preds: Detection[] = await model.detect(v, 6)
          const wanted = preds.filter(
            p => p.score > 0.55 && target.classes.includes(p.class)
          )
          // map video coords -> displayed (mirrored) coords
          const all = preds.filter(p => p.score > 0.5)
          setBoxes(scaleBoxes(all, v))
          if (wanted.length) handleFound()
        } catch {
          /* ignore a dropped frame */
        }
      }
      rafRef.current = requestAnimationFrame(step)
    }
    rafRef.current = requestAnimationFrame(step)
  }

  function scaleBoxes(preds: Detection[], v: HTMLVideoElement): Detection[] {
    const stage = stageRef.current
    if (!stage) return []
    const sw = stage.clientWidth, sh = stage.clientHeight
    const vw = v.videoWidth || 640, vh = v.videoHeight || 480
    // object-fit: cover scaling
    const scale = Math.max(sw / vw, sh / vh)
    const dx = (sw - vw * scale) / 2
    const dy = (sh - vh * scale) / 2
    return preds.map(p => {
      const [x, y, w, h] = p.bbox
      const left = dx + x * scale
      const top = dy + y * scale
      // mirror horizontally (video is scaleX(-1))
      const mLeft = sw - (left + w * scale)
      return { ...p, bbox: [mLeft, top, w * scale, h * scale] }
    })
  }

  function handleFound() {
    if (foundLockRef.current) return
    foundLockRef.current = true
    setStatus('found')
    Sfx.fanfare()
    setMood('wow')
    const isLast = idx >= targets.length - 1
    say(isLast ? 'YESSS! You found them all! You are a treasure hunter!' : "You FOUND it! You're amazing! Let's find another!")
      .then(() => setMood('idle'))
    onWin(1, isLast)
    setTimeout(() => {
      if (isLast) { onExit(); return }
      setIdx(i => i + 1)
      setStatus(modelRef.current ? 'ready' : (streamRef.current ? 'noai' : 'nocam'))
    }, 2200)
  }

  return (
    <div className="scene fade-up">
      <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 8 }}>
        <Pip mood="idle" size={86} />
        <div className="prompt" style={{ margin: 0 }}>
          Find {target.label}! {target.emoji}
        </div>
      </div>

      <div className="camstage" ref={stageRef}>
        <video ref={videoRef} playsInline muted />
        {(status === 'ready') && <div className="scanline" />}
        <div className="target-chip"><span>{target.emoji}</span> Show me {target.label}</div>
        {boxes.map((b, i) => {
          const matched = target.classes.includes(b.class)
          return (
            <div
              key={i}
              className="detbox"
              style={{
                left: b.bbox[0], top: b.bbox[1], width: b.bbox[2], height: b.bbox[3],
                borderColor: matched ? 'var(--green)' : 'rgba(255,255,255,0.5)',
                boxShadow: matched ? '0 0 18px var(--green)' : 'none',
              }}
            >
              {matched && <span className="tag">{b.class} ✓</span>}
            </div>
          )
        })}
      </div>

      <div className="camhint">
        {status === 'boot' && '✨ ' + hint}
        {status === 'ready' && 'Hold it up so I can see! 👀'}
        {status === 'found' && '🎉 Hooray!'}
        {(status === 'nocam' || status === 'noai') && '💡 ' + hint}
      </div>

      <div className="row" style={{ marginTop: 16 }}>
        {(status === 'nocam' || status === 'noai') && (
          <button className="bigbtn green" onClick={handleFound}>I found it! ✅</button>
        )}
        <button className="bigbtn blue" onClick={onExit}>← Back to map</button>
      </div>
    </div>
  )
}
