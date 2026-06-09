import React, { useEffect, useState } from 'react'
import { World } from './data'
import { Sfx, say } from './audio'
import { confetti } from './fx'
import Pip, { Mood } from './Pip'
import { PRAISE } from './data'

type Props = {
  world: World
  onWin: (stars: number, completed: boolean) => void
  onExit: () => void
  setMood: (m: Mood) => void
}

export default function PickGame({ world, onWin, onExit, setMood }: Props) {
  const rounds = world.rounds || []
  const [roundIdx, setRoundIdx] = useState(0)
  const [picked, setPicked] = useState<Set<number>>(new Set())
  const [wrongIdx, setWrongIdx] = useState<number | null>(null)
  const [burst, setBurst] = useState<string | null>(null)
  const [stars, setStars] = useState(0)

  const round = rounds[roundIdx]

  // narrate each new round
  useEffect(() => {
    if (!round) return
    setPicked(new Set())
    setWrongIdx(null)
    setMood('talk')
    say(round.say).then(() => setMood('idle'))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [roundIdx])

  if (!round) return null

  const gotEnough = picked.size >= round.goal

  function tap(i: number) {
    if (picked.has(i) || gotEnough) return
    const choice = round.choices[i]
    if (choice.correct) {
      Sfx.correct()
      const next = new Set(picked)
      next.add(i)
      setPicked(next)
      if (next.size >= round.goal) winRound()
      else { Sfx.star(); setMood('happy'); setTimeout(() => setMood('idle'), 600) }
    } else {
      Sfx.wrong()
      setWrongIdx(i)
      setMood('think')
      say("Ooh, not that one — try again!").then(() => setMood('idle'))
      setTimeout(() => setWrongIdx(null), 450)
    }
  }

  function winRound() {
    Sfx.fanfare()
    confetti(70)
    setMood('wow')
    const word = PRAISE[(Math.random() * PRAISE.length) | 0]
    setBurst(word)
    const earned = stars + 1
    setStars(earned)
    say(word + ' You did it!').then(() => setMood('idle'))
    const isLast = roundIdx >= rounds.length - 1
    setTimeout(() => setBurst(null), 1100)
    setTimeout(() => {
      onWin(1, isLast && true)
      if (isLast) {
        onExit()
      } else {
        setRoundIdx(r => r + 1)
      }
    }, 1500)
  }

  // grid sizing: 4 choices => 2x2
  const cols = round.choices.length <= 4 ? 2 : 3

  return (
    <div className="scene fade-up">
      <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 6 }}>
        <Pip mood="idle" size={84} />
        <div>
          <div className="prompt" style={{ margin: 0, textAlign: 'left' }}>{round.prompt}</div>
          <div className="muted" style={{ fontSize: 16 }}>
            {world.title} • Round {roundIdx + 1} of {rounds.length}
          </div>
        </div>
      </div>

      <div className="choices" style={{ gridTemplateColumns: `repeat(${cols}, 1fr)`, maxWidth: cols === 2 ? 560 : 760 }}>
        {round.choices.map((c, i) => {
          const done = picked.has(i)
          const isWrong = wrongIdx === i
          return (
            <button
              key={i}
              className={`choice ${done ? 'done' : ''} ${isWrong ? 'wrong' : ''} ${c.correct && done ? 'correct' : ''}`}
              style={{ animationDelay: `${i * 0.07}s` }}
              onClick={() => tap(i)}
              aria-label={c.label}
            >
              {c.color ? (
                <span className="swatch" style={{ background: c.color }} />
              ) : (
                <span>{c.emoji}</span>
              )}
              <span className="label">{c.label}</span>
            </button>
          )
        })}
      </div>

      <div className="row" style={{ marginTop: 22 }}>
        <button className="bigbtn blue" onClick={onExit}>← Back to map</button>
      </div>

      {burst && (
        <div className="burst"><div className="word">{burst}</div></div>
      )}
    </div>
  )
}
