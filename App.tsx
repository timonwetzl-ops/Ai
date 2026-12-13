import { useEffect, useRef, useState } from 'react'
import {
  Activity, ArrowDown, AudioLines, Bot, Check, ChevronDown, CircleHelp, File,
  ImagePlus, Menu, MessageSquare, Mic, Moon, MoreHorizontal, Paperclip,
  Plus, Search, Send, Settings2, ShieldCheck, Sparkles, Sun, Users, Workflow, X
} from 'lucide-react'

type Provider = 'ChatGPT' | 'Claude' | 'Gemini' | 'DeepSeek' | 'Grok' | 'Mistral'
type Mode = 'chat' | 'team' | 'smart'
type ChatMessage = { id: string; role: 'user' | 'assistant'; text: string; images: string[]; model?: Provider }
type Chat = { id: string; title: string; messages: ChatMessage[] }
const providers: Provider[] = ['ChatGPT', 'Claude', 'Gemini', 'DeepSeek', 'Grok', 'Mistral']
const colors: Record<Provider, string> = { ChatGPT: '#77b98d', Claude: '#d99a70', Gemini: '#83a9f5', DeepSeek: '#70a8ec', Grok: '#b8bbc4', Mistral: '#e8a56c' }

export default function App() {
  const [theme, setTheme] = useState<'dark'|'light'>(() => (localStorage.getItem('aih-theme') as 'dark'|'light') || 'dark')
  const [mode, setMode] = useState<Mode>('chat')
  const [provider, setProvider] = useState<Provider>('ChatGPT')
  const [providerMenu, setProviderMenu] = useState(false)
  const [settings, setSettings] = useState(false)
  const [sidebar, setSidebar] = useState(true)
  const [draft, setDraft] = useState('')
  const [pendingFiles, setPendingFiles] = useState<string[]>([])
  const [busy, setBusy] = useState(false)
  const [chats, setChats] = useState<Chat[]>([])
  const [active, setActive] = useState<string|null>(null)
  const [search, setSearch] = useState('')
  const fileRef = useRef<HTMLInputElement>(null)
  const endRef = useRef<HTMLDivElement>(null)
  const current = chats.find(c => c.id === active) || null

  useEffect(() => { document.documentElement.dataset.theme = theme; localStorage.setItem('aih-theme', theme) }, [theme])
  useEffect(() => { endRef.current?.scrollIntoView({ behavior: 'smooth' }) }, [current?.messages, busy])

  function makeChat() {
    const chat: Chat = { id: crypto.randomUUID(), title: 'Neuer Chat', messages: [] }
    setChats(old => [chat, ...old]); setActive(chat.id); setDraft(''); setPendingFiles([])
  }
  function attach(files: FileList|null) {
    if (!files) return
    const accepted = Array.from(files).filter(f => f.type.startsWith('image/') || f.type === 'application/pdf' || f.type.startsWith('text/'))
    accepted.forEach(file => {
      if (file.type.startsWith('image/')) {
        const reader = new FileReader()
        reader.onload = () => setPendingFiles(old => [...old, String(reader.result)])
        reader.readAsDataURL(file)
      } else setPendingFiles(old => [...old, `file:${file.name}`])
    })
  }
  async function send() {
    const text = draft.trim()
    if ((!text && pendingFiles.length === 0) || busy) return
    let chat = current
    if (!chat) {
      chat = { id: crypto.randomUUID(), title: text.slice(0, 38) || 'Datei-Chat', messages: [] }
      setChats(old => [chat!, ...old]); setActive(chat.id)
    }
    const userMsg: ChatMessage = { id: crypto.randomUUID(), role: 'user', text, images: pendingFiles }
    const chatId = chat.id
    setChats(old => old.map(c => c.id === chatId ? { ...c, title: c.messages.length ? c.title : (text.slice(0,38) || 'Datei-Chat'), messages: [...c.messages, userMsg] } : c))
    setDraft(''); setPendingFiles([]); setBusy(true)
    // Platzhalter: echte API-Aufrufe werden nach Einrichtung eines sicheren Backends aktiviert.
    await new Promise(r => setTimeout(r, 700))
    const answer = mode === 'team'
      ? `KI-Team ist vorbereitet. Hier werden später die Antworten von mehreren verbundenen Modellen nebeneinander angezeigt. Aktuell ist ${provider} als Vorschau ausgewählt.`
      : mode === 'smart'
      ? `Smart Mode ist vorbereitet. Später wählt der Router automatisch ein passendes verbundenes Modell aus. Für diese Vorschau ist ${provider} ausgewählt.`
      : `Dein Chat-Layout funktioniert! Als Nächstes verbinden wir ${provider} über die API. API-Schlüssel werden dafür sicher auf dem Server gespeichert – nicht in dieser Browser-App.`
    setChats(old => old.map(c => c.id === chatId ? { ...c, messages: [...c.messages, { id: crypto.randomUUID(), role: 'assistant', text: answer, images: [], model: provider }] } : c))
    setBusy(false)
  }
  function voice() {
    const w = window as Window & { SpeechRecognition?: new () => any; webkitSpeechRecognition?: new () => any }
    const Recognition = w.SpeechRecognition || w.webkitSpeechRecognition
    if (!Recognition) { alert('Spracheingabe wird von diesem Browser nicht unterstützt. Probiere Chrome.'); return }
    const recognition = new Recognition()
    recognition.lang = 'de-DE'; recognition.interimResults = false
    recognition.onresult = (event: any) => setDraft(old => `${old}${old ? ' ' : ''}${event.results[0][0].transcript}`)
    recognition.start()
  }
  const modeName = mode === 'chat' ? 'Einzelchat' : mode === 'team' ? 'KI-Team' : 'Smart Mode'

  return <div className="app">
    {sidebar && <aside className="sidebar">
      <div className="brand"><div className="brand-icon"><Sparkles size={18}/></div><span>AI <b>HUB</b></span><button className="plain icon-only" onClick={()=>setSidebar(false)} aria-label="Menü schließen"><Menu size={18}/></button></div>
      <button className="new-chat" onClick={makeChat}><Plus size={17}/> Neuer Chat <kbd>Ctrl K</kbd></button>
      <div className="section-label">ARBEITSBEREICH</div>
      <button className={`nav-item ${mode==='chat'?'active':''}`} onClick={()=>setMode('chat')}><MessageSquare size={17}/><span>Einzelchat</span></button>
      <button className={`nav-item ${mode==='team'?'active':''}`} onClick={()=>setMode('team')}><Users size={17}/><span>KI-Team</span><em>NEU</em></button>
      <button className={`nav-item ${mode==='smart'?'active':''}`} onClick={()=>setMode('smart')}><Workflow size={17}/><span>Smart Mode</span></button>
      <div className="history-title"><span className="section-label">LETZTE CHATS</span><button className="plain icon-only" onClick={makeChat}><Plus size={15}/></button></div>
      <div className="history-search"><Search size={14}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Chats durchsuchen"/></div>
      <div className="history">{chats.filter(c=>c.title.toLowerCase().includes(search.toLowerCase())).map(c=><button key={c.id} className={`history-item ${active===c.id?'chosen':''}`} onClick={()=>setActive(c.id)}><MessageSquare size={15}/><span>{c.title}</span></button>)}</div>
      <div className="sidebar-footer"><div className="user-avatar">A</div><div className="user-info"><b>Mein Arbeitsbereich</b><small>Lokale Vorschau</small></div><button className="plain icon-only" onClick={()=>setSettings(true)}><Settings2 size={18}/></button></div>
    </aside>}
    <main className="main">
      <header className="topbar">
        <div className="top-left">{!sidebar && <button className="plain icon-only" onClick={()=>setSidebar(true)}><Menu size={19}/></button>}<span className="crumb">AI Hub <i>/</i> <b>{modeName}</b></span></div>
        <div className="top-actions">
          <div className="provider-area">
            <button className="provider-select" onClick={()=>setProviderMenu(v=>!v)}><span className="dot" style={{background:colors[provider]}}/><span>{provider}</span><ChevronDown size={15}/></button>
            {providerMenu && <div className="provider-menu">{providers.map(p=><button key={p} onClick={()=>{setProvider(p);setProviderMenu(false)}}><span className="dot" style={{background:colors[p]}}/>{p}{provider===p&&<Check size={15}/>}</button>)}</div>}
          </div>
          <button className="plain icon-only theme-toggle" onClick={()=>setTheme(theme==='dark'?'light':'dark')} aria-label="Darstellung wechseln">{theme==='dark'?<Sun size={18}/>:<Moon size={18}/>}</button>
          <button className="settings-button" onClick={()=>setSettings(true)}><Settings2 size={16}/> <span>Modelle verbinden</span></button>
        </div>
      </header>
      <section className={`workspace ${current?.messages.length?'has-messages':''}`}>
        {!current?.messages.length ? <div className="welcome">
          <div className="welcome-orb"><Sparkles size={25}/></div>
          <div className="eyebrow"><span/> DEIN KI-ARBEITSPLATZ</div>
          <h1>Was möchtest du<br/><span>heute erschaffen?</span></h1>
          <p>Ein Chat für deine KIs. Wechsle Modelle, vergleiche Antworten<br className="desktop-break"/> oder lass den Smart Mode für dich entscheiden.</p>
          <div className="mode-cards">
            <button className={mode==='chat'?'picked':''} onClick={()=>setMode('chat')}><div className="card-icon purple"><MessageSquare size={19}/></div><b>Einzelchat</b><small>Mit einer KI arbeiten</small></button>
            <button className={mode==='team'?'picked':''} onClick={()=>setMode('team')}><div className="card-icon blue"><Users size={19}/></div><b>KI-Team</b><small>Antworten vergleichen</small></button>
            <button className={mode==='smart'?'picked':''} onClick={()=>setMode('smart')}><div className="card-icon orange"><Zap size={19}/></div><b>Smart Mode</b><small>KI automatisch wählen</small></button>
          </div>
          <div className="quick-prompts"><span>IDEEN ZUM STARTEN</span><button onClick={()=>setDraft('Erkläre mir ein schwieriges Thema einfach.')}>Thema einfach erklären <ArrowDown size={13}/></button><button onClick={()=>setDraft('Hilf mir, einen Plan zu erstellen.')}>Einen Plan erstellen <ArrowDown size={13}/></button></div>
        </div> : <div className="conversation">
          <div className="conversation-head"><div><span className="live-dot"/> {modeName}</div><button className="plain icon-only"><MoreHorizontal size={19}/></button></div>
          {current.messages.map(msg=><article key={msg.id} className={`message ${msg.role}`}>
            <div className="message-avatar">{msg.role==='user'?'T':<Sparkles size={16}/>}</div>
            <div className="message-body"><div className="message-meta">{msg.role==='user'?'Du':msg.model || 'AI Hub'} {msg.model&&<span>· {msg.model}</span>}</div><div className="message-text">{msg.text}</div>
              {msg.images.length>0&&<div className="attachments">{msg.images.map((src,i)=>src.startsWith('data:image')?<img key={i} src={src} alt="Anhang"/>:<div className="file-chip" key={i}><File size={16}/>{src.replace('file:','')}</div>)}</div>}
            </div>
          </article>)}
          {busy&&<div className="typing"><span/><span/><span/> KI denkt nach …</div>}
          <div ref={endRef}/>
        </div>}
      </section>
      <div className="composer-wrap">
        {pendingFiles.length>0&&<div className="pending-files">{pendingFiles.map((src,i)=><div className="pending" key={i}>{src.startsWith('data:image')?<img src={src} alt="Vorschau"/>:<span><File size={14}/>{src.replace('file:','')}</span>}<button onClick={()=>setPendingFiles(old=>old.filter((_,n)=>n!==i))}><X size={13}/></button></div>)}</div>}
        <div className="composer">
          <textarea value={draft} onChange={e=>setDraft(e.target.value)} onKeyDown={e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();void send()}}} placeholder="Schreib eine Nachricht …" rows={1}/>
          <div className="composer-bottom">
            <div className="composer-tools">
              <button className="tool-btn" onClick={()=>fileRef.current?.click()} title="Bild oder Datei hinzufügen"><Paperclip size={17}/><span>Anhängen</span></button>
              <input ref={fileRef} type="file" accept="image/*,.pdf,.txt" multiple hidden onChange={e=>attach(e.target.files)}/>
              <button className="tool-btn" onClick={voice} title="Spracheingabe"><Mic size={17}/><span>Sprechen</span></button>
              <span className="mode-indicator"><Activity size={13}/>{modeName}</span>
            </div>
            <button className="send-btn" onClick={()=>void send()} disabled={busy||(!draft.trim()&&!pendingFiles.length)} aria-label="Senden"><Send size={17}/></button>
          </div>
        </div>
        <div className="disclaimer"><ShieldCheck size={12}/> Vorschau: Noch keine echten KI-APIs verbunden. Deine Chats bleiben in diesem Browser gespeichert.</div>
      </div>
    </main>
    {settings&&<div className="modal-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)setSettings(false)}}>
      <section className="settings-modal">
        <div className="modal-head"><div><div className="modal-kicker">EINSTELLUNGEN</div><h2>KI-Modelle verbinden</h2><p>Verwalte die Anbieter für deinen Arbeitsbereich.</p></div><button className="plain icon-only" onClick={()=>setSettings(false)}><X size={20}/></button></div>
        <div className="security-note"><ShieldCheck size={18}/><span><b>API-Schlüssel sicher verwalten</b><small>In dieser Design-Vorschau werden noch keine Schlüssel gespeichert oder übertragen. Für echte Verbindungen richten wir ein Backend ein, damit Schlüssel nicht im Browser landen.</small></span></div>
        <div className="provider-list">{providers.map((p,i)=><div className="provider-row" key={p}><div className="provider-logo" style={{'--provider-color':colors[p]} as React.CSSProperties}>{p.slice(0,1)}</div><div className="provider-details"><b>{p}</b><small>{i===0?'OpenAI API':p==='Claude'?'Anthropic API':p==='Gemini'?'Google AI API':`${p} API`}</small></div><span className="not-connected">Nicht verbunden</span><button className="connect-btn" onClick={()=>alert(`Der ${p}-Anschluss wird im nächsten Schritt mit dem sicheren Backend aktiviert.`)}>Einrichten</button></div>)}</div>
        <div className="modal-bottom"><button className="secondary-btn" onClick={()=>setSettings(false)}>Schließen</button><span><CircleHelp size={14}/> API-Zugangsdaten werden separat beim jeweiligen Anbieter erstellt.</span></div>
      </section>
    </div>}
  </div>
}