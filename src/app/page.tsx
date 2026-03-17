'use client'

import { useState, useRef, useCallback, useEffect } from 'react'
import {
  AsrConfig, MtConfig, TtsConfig, InterpEntry,
  DEFAULT_ASR, DEFAULT_MT, DEFAULT_TTS,
  ASR_PROVIDERS, LANGUAGES,
} from '@/lib/types'

// ── Config Panel ──────────────────────────────────────────────────────────────
function ConfigPanel({ asrConfig, mtConfig, ttsConfig, sourceLang, targetLang, onAsrChange, onMtChange, onTtsChange, onSourceLang, onTargetLang }: {
  asrConfig: AsrConfig; mtConfig: MtConfig; ttsConfig: TtsConfig
  sourceLang: string; targetLang: string
  onAsrChange: (c: AsrConfig) => void
  onMtChange: (c: MtConfig) => void
  onTtsChange: (c: TtsConfig) => void
  onSourceLang: (v: string) => void
  onTargetLang: (v: string) => void
}) {
  const setAsr = (k: keyof AsrConfig, v: string) => onAsrChange({ ...asrConfig, [k]: v })
  const setMt  = (k: keyof MtConfig,  v: string) => onMtChange({ ...mtConfig,  [k]: v })
  const setTts = (k: keyof TtsConfig, v: string) => onTtsChange({ ...ttsConfig, [k]: v })

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>

      {/* Languages */}
      <div className="card" style={{ padding: 14, display: 'flex', flexDirection: 'column', gap: 10 }}>
        <span className="label">Languages</span>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr auto 1fr', alignItems: 'center', gap: 8 }}>
          <select value={sourceLang} onChange={e => onSourceLang(e.target.value)}>
            <option value="auto">Auto Detect</option>
            {Object.entries(LANGUAGES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
          <span style={{ color: 'var(--amber)', fontSize: 16, fontWeight: 500 }}>→</span>
          <select value={targetLang} onChange={e => onTargetLang(e.target.value)}>
            {Object.entries(LANGUAGES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        </div>
      </div>

      {/* ASR */}
      <div className="card" style={{ padding: 14, display: 'flex', flexDirection: 'column', gap: 10 }}>
        <span className="label">Speech Recognition (ASR)</span>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          {(Object.keys(ASR_PROVIDERS) as (keyof typeof ASR_PROVIDERS)[]).map(p => (
            <button key={p} onClick={() => onAsrChange({ ...asrConfig, provider: p })} style={{
              padding: '7px 10px', borderRadius: 8, cursor: 'pointer', textAlign: 'left',
              fontFamily: 'var(--body)', fontSize: 12, fontWeight: 500, transition: 'all 0.15s',
              border: asrConfig.provider === p ? '1.5px solid var(--accent)' : '1px solid var(--border)',
              background: asrConfig.provider === p ? 'var(--accent-d)' : 'var(--surface2)',
              color: asrConfig.provider === p ? 'var(--accent)' : 'var(--ink2)',
              display: 'flex', justifyContent: 'space-between', alignItems: 'center',
            }}>
              <span>{ASR_PROVIDERS[p].label}</span>
              <span style={{ fontSize: 10, color: 'var(--ink3)', fontWeight: 400 }}>{ASR_PROVIDERS[p].note}</span>
            </button>
          ))}
        </div>
        <div>
          <span className="label">API Key</span>
          <input type="password" value={asrConfig.apiKey} onChange={e => setAsr('apiKey', e.target.value)} placeholder="sk-..." />
        </div>
        {asrConfig.provider === 'dashscope' && (
          <div>
            <span className="label">Model</span>
            <select value={asrConfig.dashscopeModel} onChange={e => setAsr('dashscopeModel', e.target.value)}>
              <option value="paraformer-realtime-v2">paraformer-realtime-v2</option>
              <option value="paraformer-v2">paraformer-v2</option>
              <option value="qwen-audio-asr">qwen-audio-asr</option>
            </select>
          </div>
        )}
      </div>

      {/* MT */}
      <div className="card" style={{ padding: 14, display: 'flex', flexDirection: 'column', gap: 10 }}>
        <span className="label">Translation (MT)</span>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 4 }}>
          {(['openai', 'dashscope', 'anthropic'] as const).map(p => (
            <button key={p} onClick={() => onMtChange({ ...mtConfig, provider: p })} style={{
              padding: '7px 4px', borderRadius: 8, cursor: 'pointer', textAlign: 'center',
              fontFamily: 'var(--body)', fontSize: 10, fontWeight: 500, transition: 'all 0.15s',
              border: mtConfig.provider === p ? '1.5px solid var(--accent)' : '1px solid var(--border)',
              background: mtConfig.provider === p ? 'var(--accent-d)' : 'var(--surface2)',
              color: mtConfig.provider === p ? 'var(--accent)' : 'var(--ink2)',
            }}>
              {{ openai: '☁️\nOpenAI fmt', dashscope: '🌐\nDashScope', anthropic: '🔷\nAnthropic' }[p].split('\n').map((l, i) =>
                <div key={i} style={{ fontSize: i === 0 ? 13 : 10 }}>{l}</div>
              )}
            </button>
          ))}
        </div>
        {mtConfig.provider === 'openai' && (
          <>
            <div><span className="label">Base URL</span><input value={mtConfig.openaiBaseUrl} onChange={e => setMt('openaiBaseUrl', e.target.value)} /></div>
            <div><span className="label">API Key</span><input type="password" value={mtConfig.openaiApiKey} onChange={e => setMt('openaiApiKey', e.target.value)} placeholder="sk-..." /></div>
            <div><span className="label">Model</span><input value={mtConfig.openaiModel} onChange={e => setMt('openaiModel', e.target.value)} placeholder="gpt-4o-mini" /></div>
          </>
        )}
        {mtConfig.provider === 'dashscope' && (
          <>
            <div><span className="label">API Key</span><input type="password" value={mtConfig.dashscopeApiKey} onChange={e => setMt('dashscopeApiKey', e.target.value)} /></div>
            <div><span className="label">Model</span><input value={mtConfig.dashscopeModel} onChange={e => setMt('dashscopeModel', e.target.value)} placeholder="qwen-plus" /></div>
          </>
        )}
        {mtConfig.provider === 'anthropic' && (
          <>
            <div><span className="label">API Key</span><input type="password" value={mtConfig.anthropicApiKey} onChange={e => setMt('anthropicApiKey', e.target.value)} placeholder="sk-ant-..." /></div>
            <div>
              <span className="label">Model</span>
              <select value={mtConfig.anthropicModel} onChange={e => setMt('anthropicModel', e.target.value)}>
                <option value="claude-3-5-haiku-20241022">claude-3-5-haiku (fast)</option>
                <option value="claude-3-5-sonnet-20241022">claude-3-5-sonnet</option>
              </select>
            </div>
          </>
        )}
      </div>

      {/* TTS */}
      <div className="card" style={{ padding: 14, display: 'flex', flexDirection: 'column', gap: 10 }}>
        <span className="label">TTS Playback <span style={{ color: 'var(--ink4)', textTransform: 'none', fontWeight: 400 }}>optional</span></span>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 4 }}>
          {(['none', 'openai-tts', 'dashscope-tts'] as const).map(p => (
            <button key={p} onClick={() => onTtsChange({ ...ttsConfig, provider: p })} style={{
              padding: '6px 4px', borderRadius: 8, cursor: 'pointer', textAlign: 'center',
              fontFamily: 'var(--body)', fontSize: 11, fontWeight: 500, transition: 'all 0.15s',
              border: ttsConfig.provider === p ? '1.5px solid var(--amber)' : '1px solid var(--border)',
              background: ttsConfig.provider === p ? 'var(--amber-d)' : 'var(--surface2)',
              color: ttsConfig.provider === p ? 'var(--amber)' : 'var(--ink2)',
            }}>
              {{ none: '🔇 Off', 'openai-tts': '🔊 OpenAI', 'dashscope-tts': '🔊 DashScope' }[p]}
            </button>
          ))}
        </div>
        {ttsConfig.provider !== 'none' && (
          <>
            <div><span className="label">API Key</span><input type="password" value={ttsConfig.apiKey} onChange={e => setTts('apiKey', e.target.value)} /></div>
            <div>
              <span className="label">Voice</span>
              <select value={ttsConfig.voice} onChange={e => setTts('voice', e.target.value)}>
                {ttsConfig.provider === 'openai-tts'
                  ? ['alloy','echo','fable','onyx','nova','shimmer'].map(v => <option key={v} value={v}>{v}</option>)
                  : ['longxiaochun','longwan','longfei','loongstella'].map(v => <option key={v} value={v}>{v}</option>)
                }
              </select>
            </div>
          </>
        )}
      </div>
    </div>
  )
}

// ── Entry card ────────────────────────────────────────────────────────────────
function EntryCard({ entry }: { entry: InterpEntry }) {
  return (
    <div className="card" style={{ overflow: 'hidden', animation: 'fadeIn 0.3s ease' }}>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 0 }}>
        <div style={{ padding: '14px 16px', borderRight: '1px solid var(--border)' }}>
          <div style={{ fontSize: 10, fontWeight: 600, color: 'var(--ink3)', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 6 }}>
            Original · {entry.timestamp}
          </div>
          <div style={{ fontSize: 14, color: 'var(--ink2)', lineHeight: 1.7 }}>{entry.sourceText}</div>
        </div>
        <div style={{ padding: '14px 16px', background: 'var(--surface2)' }}>
          <div style={{ fontSize: 10, fontWeight: 600, color: 'var(--accent)', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 6 }}>
            Translation
            {entry.audioUrl && (
              <button
                onClick={() => new Audio(entry.audioUrl).play()}
                style={{ marginLeft: 8, background: 'none', border: 'none', cursor: 'pointer', color: 'var(--amber)', fontSize: 12 }}
                title="Play TTS"
              >▶</button>
            )}
          </div>
          <div style={{ fontSize: 15, color: 'var(--ink)', lineHeight: 1.7, fontWeight: 400 }}>
            {entry.translatedText || <span style={{ color: 'var(--ink4)', fontStyle: 'italic' }}>translating…</span>}
          </div>
        </div>
      </div>
    </div>
  )
}

// ── Waveform bars ─────────────────────────────────────────────────────────────
function WaveformBars({ active }: { active: boolean }) {
  const bars = [0.4, 0.7, 1, 0.8, 0.5, 0.9, 0.6, 1, 0.7, 0.4]
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 3, height: 30 }}>
      {bars.map((h, i) => (
        <div key={i} style={{
          width: 3, borderRadius: 2,
          background: active ? 'var(--accent)' : 'var(--border2)',
          height: active ? `${h * 24}px` : '4px',
          transition: 'height 0.15s ease',
          animationName: active ? 'waveform' : 'none',
          animationDuration: `${0.4 + i * 0.07}s`,
          animationTimingFunction: 'ease-in-out',
          animationIterationCount: 'infinite',
          animationDelay: `${i * 0.04}s`,
        }} />
      ))}
    </div>
  )
}

// ── Main ──────────────────────────────────────────────────────────────────────
const CHUNK_MS = 4000  // send audio every 4 seconds

export default function Home() {
  const [asrConfig, setAsrConfig]   = useState<AsrConfig>(DEFAULT_ASR)
  const [mtConfig, setMtConfig]     = useState<MtConfig>(DEFAULT_MT)
  const [ttsConfig, setTtsConfig]   = useState<TtsConfig>(DEFAULT_TTS)
  const [sourceLang, setSourceLang] = useState('auto')
  const [targetLang, setTargetLang] = useState('zh')
  const [isRecording, setIsRecording] = useState(false)
  const [entries, setEntries]       = useState<InterpEntry[]>([])
  const [liveSource, setLiveSource] = useState('')
  const [liveTrans, setLiveTrans]   = useState('')
  const [error, setError]           = useState('')
  const [entryId, setEntryId]       = useState(0)

  const mediaRecorder = useRef<MediaRecorder | null>(null)
  const chunks        = useRef<Blob[]>([])
  const timerRef      = useRef<ReturnType<typeof setInterval> | null>(null)
  const feedRef       = useRef<HTMLDivElement>(null)

  // Auto-scroll feed
  useEffect(() => {
    if (feedRef.current) {
      feedRef.current.scrollTop = feedRef.current.scrollHeight
    }
  }, [entries, liveTrans])

  const processChunk = useCallback(async (blob: Blob) => {
    if (blob.size < 1000) return  // skip near-empty chunks

    const now = new Date()
    const timestamp = now.toTimeString().slice(0, 8)
    const id = Date.now()

    // Add placeholder entry immediately
    setEntries(prev => [...prev, {
      id, timestamp, sourceText: '…', translatedText: '',
    }])
    setLiveSource('Processing…')
    setLiveTrans('')

    try {
      // 1. ASR
      const form = new FormData()
      form.append('audio', blob, 'chunk.webm')
      form.append('config', JSON.stringify(asrConfig))
      form.append('sourceLang', sourceLang)

      const asrRes = await fetch('/api/transcribe', { method: 'POST', body: form })
      const asrData = await asrRes.json()
      if (asrData.error) throw new Error(asrData.error)

      const sourceText = asrData.text?.trim()
      if (!sourceText) {
        // Remove empty entry
        setEntries(prev => prev.filter(e => e.id !== id))
        return
      }

      setLiveSource(sourceText)
      setEntries(prev => prev.map(e => e.id === id ? { ...e, sourceText } : e))

      // 2. MT
      const mtRes = await fetch('/api/translate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: sourceText, targetLang: LANGUAGES[targetLang] || targetLang, mtConfig }),
      })
      const mtData = await mtRes.json()
      if (mtData.error) throw new Error(mtData.error)

      const translatedText = mtData.translated?.trim() || ''
      setLiveTrans(translatedText)
      setEntries(prev => prev.map(e => e.id === id ? { ...e, translatedText } : e))

      // 3. TTS (optional)
      if (ttsConfig.provider !== 'none' && translatedText) {
        const ttsRes = await fetch('/api/tts', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text: translatedText, ttsConfig }),
        })
        if (ttsRes.ok) {
          const audioBuf = await ttsRes.arrayBuffer()
          const audioUrl = URL.createObjectURL(new Blob([audioBuf], { type: 'audio/mpeg' }))
          setEntries(prev => prev.map(e => e.id === id ? { ...e, audioUrl } : e))
          new Audio(audioUrl).play()
        }
      }
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : 'Error'
      setError(msg)
      setEntries(prev => prev.filter(e => e.id !== id))
    }
  }, [asrConfig, mtConfig, ttsConfig, sourceLang, targetLang])

  const startRecording = async () => {
    setError('')
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      const recorder = new MediaRecorder(stream, { mimeType: 'audio/webm' })
      mediaRecorder.current = recorder
      chunks.current = []

      recorder.ondataavailable = e => {
        if (e.data.size > 0) chunks.current.push(e.data)
      }

      recorder.start()
      setIsRecording(true)

      // Send chunk every CHUNK_MS
      timerRef.current = setInterval(() => {
        if (recorder.state === 'recording') {
          recorder.stop()
          recorder.start()
        }
        const blob = new Blob(chunks.current, { type: 'audio/webm' })
        chunks.current = []
        processChunk(blob)
      }, CHUNK_MS)

    } catch {
      setError('Microphone access denied. Please allow microphone permissions.')
    }
  }

  const stopRecording = () => {
    if (timerRef.current) clearInterval(timerRef.current)
    if (mediaRecorder.current) {
      mediaRecorder.current.stream.getTracks().forEach(t => t.stop())
      mediaRecorder.current = null
    }
    setIsRecording(false)
    setLiveSource('')
    setLiveTrans('')
  }

  const exportTranscript = () => {
    const lines = entries.map(e =>
      `[${e.timestamp}]\n${e.sourceText}\n${e.translatedText}`
    ).join('\n\n')
    const a = Object.assign(document.createElement('a'), {
      href: URL.createObjectURL(new Blob([lines], { type: 'text/plain' })),
      download: `liveinterpret-${new Date().toISOString().slice(0,10)}.txt`,
    })
    a.click()
  }

  return (
    <div style={{ display: 'grid', gridTemplateRows: 'auto 1fr', minHeight: '100vh' }}>

      {/* Header */}
      <header style={{
        borderBottom: '1px solid var(--border)', padding: '0 28px',
        display: 'flex', alignItems: 'center', gap: 16, height: 56,
        position: 'sticky', top: 0, zIndex: 100,
        background: 'rgba(248,245,240,0.92)', backdropFilter: 'blur(12px)',
      }}>
        <span style={{ fontFamily: 'var(--display)', fontSize: 22, fontWeight: 500, color: 'var(--ink)' }}>
          Live<span style={{ color: 'var(--amber)' }}>Interpret</span>
        </span>
        <span style={{ fontSize: 11, color: 'var(--ink4)', fontWeight: 500, letterSpacing: '0.08em', textTransform: 'uppercase' }}>
          Real-time Speech Interpretation
        </span>
        <div style={{ marginLeft: 'auto', display: 'flex', gap: 8, alignItems: 'center' }}>
          {entries.length > 0 && (
            <button onClick={exportTranscript} style={{
              padding: '6px 14px', borderRadius: 8, cursor: 'pointer', fontFamily: 'var(--body)',
              fontSize: 12, fontWeight: 500, border: '1px solid var(--border2)',
              background: 'var(--surface2)', color: 'var(--ink2)',
            }}>
              ↓ Export Transcript
            </button>
          )}
          {entries.length > 0 && (
            <button onClick={() => setEntries([])} style={{
              padding: '6px 14px', borderRadius: 8, cursor: 'pointer', fontFamily: 'var(--body)',
              fontSize: 12, fontWeight: 500, border: '1px solid var(--border)',
              background: 'transparent', color: 'var(--ink3)',
            }}>Clear</button>
          )}
        </div>
      </header>

      <div style={{ display: 'grid', gridTemplateColumns: '300px 1fr', height: 'calc(100vh - 56px)', overflow: 'hidden' }}>

        {/* Sidebar */}
        <aside style={{ borderRight: '1px solid var(--border)', background: 'var(--bg2)', padding: '20px 16px', overflowY: 'auto' }}>
          <ConfigPanel
            asrConfig={asrConfig} mtConfig={mtConfig} ttsConfig={ttsConfig}
            sourceLang={sourceLang} targetLang={targetLang}
            onAsrChange={setAsrConfig} onMtChange={setMtConfig} onTtsChange={setTtsConfig}
            onSourceLang={setSourceLang} onTargetLang={setTargetLang}
          />
        </aside>

        {/* Feed */}
        <main style={{ display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden' }}>

          {/* Live monitor bar */}
          <div style={{
            borderBottom: '1px solid var(--border)',
            padding: '14px 24px',
            background: isRecording ? 'rgba(74,153,96,0.04)' : 'var(--surface2)',
            transition: 'background 0.3s',
            display: 'flex', flexDirection: 'column', gap: 8, minHeight: 90,
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <WaveformBars active={isRecording} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 12, color: isRecording ? 'var(--green)' : 'var(--ink3)', fontWeight: 500, marginBottom: 2 }}>
                  {isRecording ? 'Recording…' : 'Ready'}
                </div>
                <div style={{ fontSize: 13, color: 'var(--ink2)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {liveSource || (isRecording ? 'Listening…' : 'Press Start to begin')}
                </div>
              </div>
              {/* Record button */}
              <div style={{ position: 'relative', flexShrink: 0 }}>
                {isRecording && (
                  <div style={{
                    position: 'absolute', inset: -4, borderRadius: '50%',
                    border: '2px solid var(--red)', opacity: 0.6,
                    animationName: 'pulse-ring', animationDuration: '1.2s',
                    animationTimingFunction: 'ease-out', animationIterationCount: 'infinite',
                  }} />
                )}
                <button
                  onClick={isRecording ? stopRecording : startRecording}
                  style={{
                    width: 52, height: 52, borderRadius: '50%', border: 'none', cursor: 'pointer',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: 20, transition: 'all 0.2s',
                    background: isRecording ? 'var(--red)' : 'var(--accent)',
                    boxShadow: isRecording
                      ? '0 0 0 4px rgba(192,57,43,0.15)'
                      : '0 2px 12px rgba(91,159,212,0.35)',
                  }}
                  title={isRecording ? 'Stop' : 'Start recording'}
                >
                  {isRecording ? '⏹' : '🎙'}
                </button>
              </div>
            </div>
            {liveTrans && (
              <div style={{
                fontSize: 15, color: 'var(--ink)', fontWeight: 400, lineHeight: 1.6,
                padding: '8px 12px', background: 'var(--accent-d)',
                borderRadius: 8, borderLeft: '3px solid var(--accent)',
              }}>
                {liveTrans}
              </div>
            )}
          </div>

          {/* Error */}
          {error && (
            <div style={{ margin: '12px 24px 0', background: 'var(--red-d)', border: '1px solid var(--red)40', borderRadius: 10, padding: '10px 14px', fontSize: 13, color: 'var(--red)' }}>
              ✗ {error}
            </div>
          )}

          {/* Entries feed */}
          <div ref={feedRef} style={{ flex: 1, overflowY: 'auto', padding: '16px 24px', display: 'flex', flexDirection: 'column', gap: 10 }}>
            {entries.length === 0 ? (
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 12, opacity: 0.3 }}>
                <div style={{ fontFamily: 'var(--display)', fontSize: 60 }}>🎙</div>
                <div style={{ fontSize: 13, color: 'var(--ink2)', textAlign: 'center', lineHeight: 2 }}>
                  Configure providers on the left<br />then press the mic button to start
                </div>
              </div>
            ) : (
              entries.map(e => <EntryCard key={e.id} entry={e} />)
            )}
          </div>

          {/* Bottom status */}
          {entries.length > 0 && (
            <div style={{ borderTop: '1px solid var(--border)', padding: '8px 24px', display: 'flex', gap: 16, fontSize: 11, color: 'var(--ink3)' }}>
              <span>{entries.length} segments</span>
              <span>{LANGUAGES[sourceLang] || 'Auto'} → {LANGUAGES[targetLang]}</span>
              <span>{asrConfig.provider}</span>
              <span>Chunk interval: {CHUNK_MS / 1000}s</span>
            </div>
          )}
        </main>
      </div>

      <style>{`
        @keyframes fadeIn { from { opacity:0; transform:translateY(6px) } to { opacity:1; transform:none } }
      `}</style>
    </div>
  )
}
