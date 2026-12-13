import { useEffect, useMemo, useRef, useState } from 'react'
import {
  Activity, Archive, ArrowUp, Brain, Check, ChevronDown, ChevronRight,
  File, Folder, FolderPlus, Globe, ImagePlus, LayoutGrid, Menu, MessageSquare,
  Moon, MoreHorizontal, Paperclip, Plus, Search, Settings, ShieldCheck,
  Sparkles, Sun, Trash2, Upload, Users, Workflow, X, Pencil, Pin, Star,
  PanelLeftClose, PanelLeftOpen, BookOpen, Download, Ellipsis, FileText
} from 'lucide-react'

type Mode = 'chat' | 'team' | 'smart'
type Section = 'chat' | 'projects' | 'memory' | 'files' | 'archive'
type Provider = 'OpenAI' | 'Claude' | 'Gemini' | 'DeepSeek' | 'Grok' | 'Mistral'
type FolderNode = { id: string; name: string; parentId: string | null; projectId: string | null }
type Project = { id: string; name: string; color: string; description: string; archived?: boolean }
type Memory = { id: string; title: string; content: string; projectId: string | null; folderId: string | null; createdAt: number; pinned?: boolean }
type Attachment = { name: string; type: string; data?: string }
type Message = { id: string; role: 'user' | 'assistant'; text: string; attachments: Attachment[]; model?: Provider; createdAt: number }
type Chat = { id: string; title: string; projectId: string | null; folderId: string | null; messages: Message[]; updatedAt: number; archived?: boolean; pinned?: boolean }
type AppData = { projects: Project[]; folders: FolderNode[]; memories: Memory[]; chats: Chat[]; activeProjectId: string | null }

const KEY = 'ai-hub-workspace-v2'
const providers: Provider[] = ['OpenAI', 'Claude', 'Gemini', 'DeepSeek', 'Grok', 'Mistral']
const palette = ['#8b7cf6', '#39a6a0', '#e39a55', '#5797df', '#d8799a', '#8ca65a']
const uid = () => crypto.randomUUID()
const starter: AppData = {
  projects: [
    { id: 'p-general', name: 'Allgemein', color: '#8b7cf6', description: 'Projektübergreifende Unterhaltungen' },
    { id: 'p-web', name: 'Website', color: '#39a6a0', description: 'Website, Design und Entwicklung' },
    { id: 'p-code', name: 'Programmierung', color: '#5797df', description: 'Code, technische Ideen und Fehler' }
  ],
  folders: [
    { id: 'f-notes', name: 'Notizen', parentId: null, projectId: 'p-general' },
    { id: 'f-decisions', name: 'Entscheidungen', parentId: null, projectId: 'p-web' },
    { id: 'f-ideas', name: 'Ideen', parentId: null, projectId: 'p-web' },
    { id: 'f-snippets', name: 'Code-Sammlung', parentId: null, projectId: 'p-code' }
  ],
  memories: [
    { id: 'm-welcome', title: 'Projektwissen getrennt halten', content: 'Informationen aus einem Projekt sollen standardmäßig nur in diesem Projekt verwendet werden. Projektübergreifendes Wissen wird bewusst als allgemein markiert.', projectId: null, folderId: null, createdAt: Date.now(), pinned: true }
  ],
  chats: [],
  activeProjectId: null
}

function loadData(): AppData {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return starter
    const parsed = JSON.parse(raw) as AppData
    return { ...starter, ...parsed }
  } catch { return starter }
}
function downloadText(name: string, text: string) {
  const blob = new Blob([text], { type: 'text/plain;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a'); a.href = url; a.download = name; a.click()
  URL.revokeObjectURL(url)
}
function App() {
  const [data, setData] = useState<AppData>(loadData)
  const [theme, setTheme] = useState<'dark' | 'light'>(() => (localStorage.getItem('aih-theme') as 'dark' | 'light') || 'dark')
  const [section, setSection] = useState<Section>('chat')
  const [mode, setMode] = useState<Mode>('chat')
  const [provider, setProvider] = useState<Provider>('OpenAI')
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [draft, setDraft] = useState('')
  const [activeChatId, setActiveChatId] = useState<string | null>(null)
  const [search, setSearch] = useState('')
  const [projectSearch, setProjectSearch] = useState('')
  const [memorySearch, setMemorySearch] = useState('')
  const [showSettings, setShowSettings] = useState(false)
  const [showProjectForm, setShowProjectForm] = useState(false)
  const [showMemoryForm, setShowMemoryForm] = useState(false)
  const [showFolderForm, setShowFolderForm] = useState(false)
  const [newName, setNewName] = useState('')
  const [newDescription, setNewDescription] = useState('')
  const [newMemory, setNewMemory] = useState('')
  const [memoryTitle, setMemoryTitle] = useState('')
  const [memoryProject, setMemoryProject] = useState<string>('none')
  const [folderParent, setFolderParent] = useState<string>('root')
  const [expanded, setExpanded] = useState<Record<string, boolean>>({})
  const [attachments, setAttachments] = useState<Attachment[]>([])
  const [busy, setBusy] = useState(false)
  const [toast, setToast] = useState('')
  const fileInput = useRef<HTMLInputElement>(null)
  const currentChat = data.chats.find(c => c.id === activeChatId) || null
  const activeProject = data.projects.find(p => p.id === data.activeProjectId) || null

  useEffect(() => { localStorage.setItem(KEY, JSON.stringify(data)) }, [data])
  useEffect(() => { document.documentElement.dataset.theme = theme; localStorage.setItem('aih-theme', theme) }, [theme])
  useEffect(() => { if (!toast) return; const t = window.setTimeout(() => setToast(''), 2600); return () => clearTimeout(t) }, [toast])

  const visibleChats = useMemo(() => data.chats.filter(c => !c.archived && (!data.activeProjectId || c.projectId === data.activeProjectId) && c.title.toLowerCase().includes(search.toLowerCase())), [data.chats, data.activeProjectId, search])
  const visibleMemories = useMemo(() => data.memories.filter(m => (!data.activeProjectId || m.projectId === data.activeProjectId || m.projectId === null) && `${m.title} ${m.content}`.toLowerCase().includes(memorySearch.toLowerCase())), [data.memories, data.activeProjectId, memorySearch])
  const activeProjectFolders = data.folders.filter(f => f.projectId === data.activeProjectId)

  function update(patch: Partial<AppData>) { setData(old => ({ ...old, ...patch })) }
  function notify(message: string) { setToast(message) }
  function newChat() {
    const chat: Chat = { id: uid(), title: 'Neuer Chat', projectId: data.activeProjectId, folderId: null, messages: [], updatedAt: Date.now() }
    update({ chats: [chat, ...data.chats] }); setActiveChatId(chat.id); setSection('chat'); setDraft('')
  }
  function createProject() {
    const name = newName.trim(); if (!name) return
    const project = { id: uid(), name, color: palette[data.projects.length % palette.length], description: newDescription.trim() }
    update({ projects: [...data.projects, project], activeProjectId: project.id })
    setNewName(''); setNewDescription(''); setShowProjectForm(false); setSection('projects'); notify('Projekt erstellt')
  }
  function createFolder() {
    if (!newName.trim()) return
    const parentId = folderParent === 'root' ? null : folderParent
    update({ folders: [...data.folders, { id: uid(), name: newName.trim(), parentId, projectId: data.activeProjectId }] })
    setNewName(''); setShowFolderForm(false); notify('Ordner erstellt')
  }
  function saveMemory(title = memoryTitle, content = newMemory, projectId = memoryProject === 'none' ? data.activeProjectId : memoryProject) {
    if (!content.trim()) return
    const memory: Memory = { id: uid(), title: title.trim() || content.trim().slice(0, 48), content: content.trim(), projectId, folderId: null, createdAt: Date.now() }
    update({ memories: [memory, ...data.memories] })
    setMemoryTitle(''); setNewMemory(''); setShowMemoryForm(false); notify('Erinnerung gespeichert')
  }
  function autoRemember(text: string, projectId: string | null) {
    const meaningful = /(?:merke dir|merk dir|wichtig ist|mein projekt|wir verwenden|ich bevorzuge|entscheidung:|für dieses projekt|bitte erinnere)/i.test(text)
    if (!meaningful || text.trim().length < 24) return
    const title = text.trim().replace(/\s+/g, ' ').slice(0, 54)
    const exists = data.memories.some(m => m.content.toLowerCase() === text.trim().toLowerCase())
    if (!exists) {
      const memory: Memory = { id: uid(), title, content: text.trim(), projectId, folderId: null, createdAt: Date.now() }
      setData(old => ({ ...old, memories: [memory, ...old.memories] }))
      notify('Wichtige Information automatisch als Erinnerung gespeichert')
    }
  }
  function handleFiles(list: FileList | null) {
    if (!list) return
    Array.from(list).forEach(file => {
      if (file.size > 8 * 1024 * 1024) { notify(`${file.name}: maximal 8 MB`); return }
      const reader = new FileReader()
      reader.onload = () => setAttachments(old => [...old, { name: file.name, type: file.type, data: String(reader.result) }])
      reader.readAsDataURL(file)
    })
  }
  async function send() {
    const text = draft.trim()
    if ((!text && !attachments.length) || busy) return
    let chat = currentChat
    if (!chat) {
      chat = { id: uid(), title: text.slice(0, 44) || attachments[0]?.name || 'Neuer Chat', projectId: data.activeProjectId, folderId: null, messages: [], updatedAt: Date.now() }
      setData(old => ({ ...old, chats: [chat!, ...old.chats] }))
      setActiveChatId(chat.id)
    }
    const userMessage: Message = { id: uid(), role: 'user', text, attachments, createdAt: Date.now() }
    const chatId = chat.id
    setData(old => ({ ...old, chats: old.chats.map(c => c.id === chatId ? { ...c, title: c.messages.length ? c.title : (text.slice(0, 44) || 'Datei-Chat'), messages: [...c.messages, userMessage], updatedAt: Date.now() } : c) }))
    autoRemember(text, chat.projectId)
    setDraft(''); setAttachments([]); setBusy(true)
    await new Promise(resolve => setTimeout(resolve, 450))
    const answer = mode === 'team'
      ? `Der KI-Team-Modus ist vorbereitet. Verbinde in den Einstellungen echte Anbieter, um mehrere Modelle parallel antworten zu lassen. Aktuell ist ${provider} ausgewählt.`
      : mode === 'smart'
      ? `Smart Mode ist vorbereitet. Sobald ein sicheres Backend verbunden ist, kann die passende KI anhand deiner Aufgabe ausgewählt werden.`
      : `Deine Nachricht wurde in diesem Arbeitsbereich gespeichert. Für echte KI-Antworten muss ein Backend mit ${provider} verbunden werden. Diese lokale Version erzeugt noch keine echten Modellantworten.`
    const reply: Message = { id: uid(), role: 'assistant', text: answer, attachments: [], model: provider, createdAt: Date.now() }
    setData(old => ({ ...old, chats: old.chats.map(c => c.id === chatId ? { ...c, messages: [...c.messages, reply], updatedAt: Date.now() } : c) }))
    setBusy(false)
  }
  function deleteChat(id: string) {
    update({ chats: data.chats.filter(c => c.id !== id) }); if (activeChatId === id) setActiveChatId(null); notify('Chat gelöscht')
  }
  function deleteMemory(id: string) { update({ memories: data.memories.filter(m => m.id !== id) }); notify('Erinnerung gelöscht') }
  function deleteProject(id: string) {
    if (!confirm('Projekt und seine Zuordnungen löschen? Chats und Erinnerungen bleiben erhalten und werden allgemein.')) return
    update({
      projects: data.projects.filter(p => p.id !== id),
      chats: data.chats.map(c => c.projectId === id ? { ...c, projectId: null } : c),
      memories: data.memories.map(m => m.projectId === id ? { ...m, projectId: null } : m),
      folders: data.folders.filter(f => f.projectId !== id),
      activeProjectId: data.activeProjectId === id ? null : data.activeProjectId
    })
  }
  function exportBackup() { downloadText('ai-hub-backup.json', JSON.stringify(data, null, 2)); notify('Backup exportiert') }
  function importBackup(file?: File) {
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      try { const parsed = JSON.parse(String(reader.result)) as AppData; if (!parsed.projects || !parsed.chats || !parsed.memories) throw new Error(); update(parsed); notify('Backup importiert') }
      catch { notify('Die Datei ist kein gültiges AI-Hub-Backup') }
    }
    reader.readAsText(file)
  }
  function togglePinChat(id: string) { update({ chats: data.chats.map(c => c.id === id ? { ...c, pinned: !c.pinned } : c) }) }
  function moveChat(id: string, projectId: string | null) { update({ chats: data.chats.map(c => c.id === id ? { ...c, projectId } : c) }); notify('Chat verschoben') }
  function renameProject(project: Project) {
    const name = prompt('Neuer Projektname', project.name)
    if (name?.trim()) update({ projects: data.projects.map(p => p.id === project.id ? { ...p, name: name.trim() } : p) })
  }
  function renameMemory(memory: Memory) {
    const title = prompt('Titel der Erinnerung', memory.title)
    if (title?.trim()) update({ memories: data.memories.map(m => m.id === memory.id ? { ...m, title: title.trim() } : m) })
  }
  const modeTitle = mode === 'chat' ? 'Einzelchat' : mode === 'team' ? 'KI-Team' : 'Smart Mode'

  return <div className="app-shell">
    {sidebarOpen && <aside className="sidebar">
      <div className="brand"><div className="brand-mark"><Sparkles size={18}/></div><span>AI <b>HUB</b></span><button className="icon-button subtle hide-sidebar" onClick={() => setSidebarOpen(false)} title="Seitenleiste schließen"><PanelLeftClose size={17}/></button></div>
      <button className="primary-new" onClick={newChat}><Plus size={17}/> Neuer Chat <span>Ctrl K</span></button>
      <div className="side-label">ARBEITSBEREICH</div>
      <button className={`side-link ${section === 'chat' ? 'selected' : ''}`} onClick={() => setSection('chat')}><MessageSquare size={17}/> Chats</button>
      <button className={`side-link ${section === 'projects' ? 'selected' : ''}`} onClick={() => setSection('projects')}><LayoutGrid size={17}/> Projekte <span className="count">{data.projects.length}</span></button>
      <button className={`side-link ${section === 'memory' ? 'selected' : ''}`} onClick={() => setSection('memory')}><Brain size={17}/> Erinnerungen <span className="count">{data.memories.length}</span></button>
      <button className={`side-link ${section === 'files' ? 'selected' : ''}`} onClick={() => setSection('files')}><File size={17}/> Dateien</button>
      <button className={`side-link ${section === 'archive' ? 'selected' : ''}`} onClick={() => setSection('archive')}><Archive size={17}/> Archiv</button>
      <div className="side-divider"/>
      <div className="side-heading"><span className="side-label">KI-MODI</span></div>
      <button className={`side-link ${mode === 'chat' ? 'mode-selected' : ''}`} onClick={() => { setMode('chat'); setSection('chat') }}><MessageSquare size={16}/> Einzelchat</button>
      <button className={`side-link ${mode === 'team' ? 'mode-selected' : ''}`} onClick={() => { setMode('team'); setSection('chat') }}><Users size={16}/> KI-Team <span className="new-tag">NEU</span></button>
      <button className={`side-link ${mode === 'smart' ? 'mode-selected' : ''}`} onClick={() => { setMode('smart'); setSection('chat') }}><Workflow size={16}/> Smart Mode</button>
      <div className="side-divider"/>
      <div className="side-heading"><span className="side-label">PROJEKTE</span><button className="icon-button tiny" onClick={() => { setShowProjectForm(true); setSection('projects') }}><Plus size={15}/></button></div>
      <div className="project-shortcuts">
        {data.projects.filter(p => !p.archived).map(p => <button key={p.id} className={`project-shortcut ${data.activeProjectId === p.id ? 'project-active' : ''}`} onClick={() => { update({ activeProjectId: data.activeProjectId === p.id ? null : p.id }); setSection('chat') }}><span className="project-dot" style={{ background: p.color }}/><span>{p.name}</span></button>)}
      </div>
      <div className="sidebar-bottom">
        <button className="side-link" onClick={() => setShowSettings(true)}><Settings size={17}/> Einstellungen</button>
        <div className="profile"><div className="avatar">T</div><div><b>Mein AI Hub</b><small>Lokaler Arbeitsbereich</small></div><button className="icon-button" onClick={exportBackup} title="Backup exportieren"><Download size={16}/></button></div>
      </div>
    </aside>}

    <main className="main-area">
      <header className="topbar">
        <div className="topbar-left">
          {!sidebarOpen && <button className="icon-button" onClick={() => setSidebarOpen(true)}><PanelLeftOpen size={18}/></button>}
          <span className="breadcrumb">AI Hub <ChevronRight size={14}/> <b>{section === 'chat' ? modeTitle : section === 'memory' ? 'Erinnerungen' : section === 'projects' ? 'Projekte' : section === 'files' ? 'Dateien' : 'Archiv'}</b></span>
          {activeProject && <span className="project-context"><i style={{ background: activeProject.color }}/> {activeProject.name}</span>}
        </div>
        <div className="topbar-actions">
          <div className="provider-picker"><select value={provider} onChange={e => setProvider(e.target.value as Provider)}>{providers.map(p => <option key={p}>{p}</option>)}</select><ChevronDown size={14}/></div>
          <button className="icon-button" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} title="Darstellung wechseln">{theme === 'dark' ? <Sun size={18}/> : <Moon size={18}/>}</button>
          <button className="settings-top" onClick={() => setShowSettings(true)}><Settings size={16}/> <span>Verbinden</span></button>
        </div>
      </header>

      {section === 'chat' && <section className="content chat-content">
        {!currentChat ? <div className="welcome-panel">
          <div className="welcome-icon"><Sparkles size={24}/></div>
          <div className="eyebrow"><span/> DEIN PERSÖNLICHER KI-ARBEITSPLATZ</div>
          <h1>Was möchtest du<br/><em>heute erschaffen?</em></h1>
          <p>Arbeite mit mehreren KI-Modellen, organisiere deine Projekte und behalte wichtiges Wissen an einem Ort.</p>
          <div className="mode-grid">
            <button className={mode === 'chat' ? 'mode-card active' : 'mode-card'} onClick={() => setMode('chat')}><MessageSquare/><b>Einzelchat</b><small>Mit einer KI arbeiten</small></button>
            <button className={mode === 'team' ? 'mode-card active' : 'mode-card'} onClick={() => setMode('team')}><Users/><b>KI-Team</b><small>Modelle vergleichen</small></button>
            <button className={mode === 'smart' ? 'mode-card active' : 'mode-card'} onClick={() => setMode('smart')}><Workflow/><b>Smart Mode</b><small>Passende KI auswählen</small></button>
          </div>
          <div className="quick-start"><span>IDEEN ZUM STARTEN</span><button onClick={() => setDraft('Hilf mir, mein Projekt zu planen.')}>Projekt planen <ArrowUp size={13}/></button><button onClick={() => setDraft('Erkläre mir ein schwieriges Thema einfach.')}>Etwas lernen <ArrowUp size={13}/></button><button onClick={() => setDraft('Merke dir: Für dieses Projekt ist mir eine klare und einfache Struktur wichtig.')}>Erinnerung testen <Brain size={13}/></button></div>
        </div> : <div className="conversation">
          <div className="conversation-title"><div><span className="live-dot"/><b>{currentChat.title}</b><small>{activeProject?.name || 'Allgemein'} · {modeTitle}</small></div><div className="conversation-actions"><select aria-label="Chat verschieben" value={currentChat.projectId || 'none'} onChange={e => moveChat(currentChat.id, e.target.value === 'none' ? null : e.target.value)}><option value="none">Allgemein</option>{data.projects.map(p => <option value={p.id} key={p.id}>{p.name}</option>)}</select><button className="icon-button" onClick={() => togglePinChat(currentChat.id)} title="Anheften"><Pin size={16}/></button><button className="icon-button" onClick={() => deleteChat(currentChat.id)} title="Chat löschen"><Trash2 size={16}/></button></div></div>
          <div className="messages">
            {currentChat.messages.map(m => <article key={m.id} className={`message ${m.role}`}><div className="message-avatar">{m.role === 'user' ? 'T' : <Sparkles size={16}/>}</div><div className="message-body"><div className="message-meta">{m.role === 'user' ? 'Du' : m.model || 'AI Hub'} <span>· {new Date(m.createdAt).toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' })}</span></div><div className="message-text">{m.text}</div>{m.attachments.length > 0 && <div className="attachment-list">{m.attachments.map((a, i) => <div className="attachment-chip" key={i}>{a.type.startsWith('image/') && a.data ? <img src={a.data} alt={a.name}/> : <FileText size={16}/>}<span>{a.name}</span></div>)}</div>}</div></article>)}
            {busy && <div className="thinking"><i/><i/><i/> AI Hub denkt nach …</div>}
          </div>
        </div>}
        <div className="composer-wrap">
          {attachments.length > 0 && <div className="pending-attachments">{attachments.map((a, i) => <div className="pending-file" key={i}>{a.type.startsWith('image/') && a.data ? <img src={a.data} alt=""/> : <FileText size={15}/>}<span>{a.name}</span><button onClick={() => setAttachments(old => old.filter((_, n) => n !== i))}><X size={13}/></button></div>)}</div>}
          <div className="composer">
            <textarea value={draft} onChange={e => setDraft(e.target.value)} onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); void send() } }} placeholder="Schreib eine Nachricht …" rows={2}/>
            <div className="composer-footer"><div className="composer-tools"><button onClick={() => fileInput.current?.click()}><Paperclip size={16}/> Anhängen</button><input ref={fileInput} type="file" multiple hidden accept="image/*,.pdf,.txt,.md,.doc,.docx,.csv" onChange={e => handleFiles(e.target.files)}/><span><ShieldCheck size={13}/> Projektwissen bleibt getrennt</span></div><button className="send-button" onClick={() => void send()} disabled={busy || (!draft.trim() && !attachments.length)}><ArrowUp size={18}/></button></div>
          </div>
          <div className="composer-note">Lokale Vorschau · Echte KI-Antworten benötigen eine sichere Server-Verbindung.</div>
        </div>
      </section>}

      {section === 'projects' && <section className="content page-content">
        <div className="page-heading"><div><div className="eyebrow">ORGANISATION</div><h1>Deine Projekte</h1><p>Eigene Arbeitsbereiche mit getrennten Chats, Dateien und Erinnerungen.</p></div><button className="primary-action" onClick={() => setShowProjectForm(true)}><Plus size={17}/> Neues Projekt</button></div>
        <div className="search-field"><Search size={16}/><input value={projectSearch} onChange={e => setProjectSearch(e.target.value)} placeholder="Projekte suchen …"/></div>
        <div className="project-grid">
          {data.projects.filter(p => p.name.toLowerCase().includes(projectSearch.toLowerCase())).map(p => <div className="project-card" key={p.id}><div className="project-card-top"><span className="project-large-dot" style={{ background: p.color }}/><button className="icon-button" onClick={() => renameProject(p)} title="Umbenennen"><Pencil size={15}/></button></div><h3>{p.name}</h3><p>{p.description || 'Eigener Arbeitsbereich'}</p><div className="project-stats"><span><MessageSquare size={14}/> {data.chats.filter(c => c.projectId === p.id).length} Chats</span><span><Brain size={14}/> {data.memories.filter(m => m.projectId === p.id).length} Erinnerungen</span></div><div className="project-card-actions"><button onClick={() => { update({ activeProjectId: p.id }); setSection('chat'); setActiveChatId(null) }}>Öffnen</button><button className="icon-button" onClick={() => deleteProject(p.id)} title="Projekt löschen"><Trash2 size={15}/></button></div></div>)}
        </div>
        <div className="section-subheading"><div><h2>Ordnerstruktur</h2><p>Erstelle beliebig viele Ordner und Unterordner im aktiven Projekt.</p></div><button className="secondary-action" onClick={() => setShowFolderForm(true)}><FolderPlus size={16}/> Ordner erstellen</button></div>
        <div className="folder-panel">
          <div className="folder-root"><Folder size={17}/> {activeProject?.name || 'Allgemein'} <span>{activeProjectFolders.length} Ordner</span></div>
          {activeProjectFolders.filter(f => !f.parentId).map(f => <FolderTree key={f.id} folder={f} all={data.folders} expanded={expanded} toggle={id => setExpanded(old => ({ ...old, [id]: !old[id] }))}/>)}
          {activeProjectFolders.length === 0 && <p className="empty-note">Noch keine Ordner in diesem Projekt. Wähle links ein Projekt aus und erstelle einen Ordner.</p>}
        </div>
      </section>}

      {section === 'memory' && <section className="content page-content">
        <div className="page-heading"><div><div className="eyebrow">LANGZEITWISSEN</div><h1>Erinnerungen</h1><p>Wichtiges Wissen, Entscheidungen und Vorlieben – automatisch oder manuell gespeichert.</p></div><button className="primary-action" onClick={() => setShowMemoryForm(true)}><Plus size={17}/> Erinnerung hinzufügen</button></div>
        <div className="memory-info"><Brain size={20}/><div><b>Intelligentes Gedächtnis</b><span>In dieser Version werden Nachrichten mit Formulierungen wie „Merke dir“ oder „Wichtig ist“ lokal als Erinnerung erkannt. Vollautomatische KI-Erkennung benötigt später ein verbundenes Modell.</span></div></div>
        <div className="search-field"><Search size={16}/><input value={memorySearch} onChange={e => setMemorySearch(e.target.value)} placeholder="Erinnerungen durchsuchen …"/></div>
        <div className="memory-list">
          {visibleMemories.map(m => <article className="memory-card" key={m.id}><div className="memory-icon"><Brain size={17}/></div><div className="memory-main"><div className="memory-title-row"><h3>{m.title}</h3>{m.pinned && <Star size={14} className="star-icon"/>}</div><p>{m.content}</p><div className="memory-meta"><span>{m.projectId ? data.projects.find(p => p.id === m.projectId)?.name || 'Projekt' : 'Allgemein'}</span><span>·</span><span>{new Date(m.createdAt).toLocaleDateString('de-DE')}</span></div></div><div className="memory-actions"><button className="icon-button" onClick={() => renameMemory(m)} title="Bearbeiten"><Pencil size={15}/></button><button className="icon-button danger-hover" onClick={() => deleteMemory(m.id)} title="Löschen"><Trash2 size={15}/></button></div></article>)}
          {visibleMemories.length === 0 && <div className="empty-state"><Brain size={28}/><b>Keine Erinnerungen gefunden</b><span>Füge Wissen hinzu oder ändere den Suchbegriff.</span></div>}
        </div>
      </section>}

      {section === 'files' && <section className="content page-content">
        <div className="page-heading"><div><div className="eyebrow">DATEIVERWALTUNG</div><h1>Dateien</h1><p>Dateianhänge aus deinen Unterhaltungen werden dem jeweiligen Chat zugeordnet.</p></div><button className="primary-action" onClick={() => { setSection('chat'); notify('Öffne einen Chat, um Dateien anzuhängen.') }}><Upload size={17}/> Datei anhängen</button></div>
        <div className="file-overview">
          {data.chats.flatMap(c => c.messages.flatMap(m => m.attachments.map(a => ({ ...a, chat: c.title, project: data.projects.find(p => p.id === c.projectId)?.name || 'Allgemein' })))).map((a, i) => <div className="file-row" key={`${a.name}-${i}`}><div className="file-icon">{a.type.startsWith('image/') && a.data ? <img src={a.data} alt=""/> : <FileText size={18}/>}</div><div><b>{a.name}</b><small>{a.project} · Chat: {a.chat}</small></div><span>{(a.type.split('/').pop() || 'Datei').toUpperCase()}</span></div>)}
          {data.chats.every(c => c.messages.every(m => !m.attachments.length)) && <div className="empty-state"><File size={28}/><b>Noch keine Dateien</b><span>Hänge Dateien in einem Chat an, um sie hier wiederzufinden.</span></div>}
        </div>
      </section>}

      {section === 'archive' && <section className="content page-content">
        <div className="page-heading"><div><div className="eyebrow">AUFBEWAHREN</div><h1>Archiv</h1><p>Hier findest du archivierte Unterhaltungen.</p></div></div>
        <div className="memory-list">{data.chats.filter(c => c.archived).map(c => <div className="file-row" key={c.id}><MessageSquare size={18}/><div><b>{c.title}</b><small>{new Date(c.updatedAt).toLocaleDateString('de-DE')}</small></div><button className="secondary-action" onClick={() => { update({ chats: data.chats.map(x => x.id === c.id ? { ...x, archived: false } : x) }); notify('Chat wiederhergestellt') }}>Wiederherstellen</button></div>)}{!data.chats.some(c => c.archived) && <div className="empty-state"><Archive size={28}/><b>Archiv ist leer</b><span>Archivierte Chats erscheinen hier.</span></div>}</div>
      </section>}
    </main>

    {showProjectForm && <Modal title="Neues Projekt" close={() => setShowProjectForm(false)}><label>Projektname<input autoFocus value={newName} onChange={e => setNewName(e.target.value)} placeholder="z. B. Mein nächstes Projekt"/></label><label>Beschreibung<input value={newDescription} onChange={e => setNewDescription(e.target.value)} placeholder="Worum geht es in diesem Projekt?"/></label><div className="modal-actions"><button className="secondary-action" onClick={() => setShowProjectForm(false)}>Abbrechen</button><button className="primary-action" onClick={createProject}>Projekt erstellen</button></div></Modal>}
    {showFolderForm && <Modal title="Neuen Ordner erstellen" close={() => setShowFolderForm(false)}><label>Ordnername<input autoFocus value={newName} onChange={e => setNewName(e.target.value)} placeholder="z. B. Recherche"/></label><label>Übergeordneter Ordner<select value={folderParent} onChange={e => setFolderParent(e.target.value)}><option value="root">Hauptordner</option>{activeProjectFolders.map(f => <option key={f.id} value={f.id}>{f.name}</option>)}</select></label><div className="modal-actions"><button className="secondary-action" onClick={() => setShowFolderForm(false)}>Abbrechen</button><button className="primary-action" onClick={createFolder}>Ordner erstellen</button></div></Modal>}
    {showMemoryForm && <Modal title="Erinnerung hinzufügen" close={() => setShowMemoryForm(false)}><label>Titel<input autoFocus value={memoryTitle} onChange={e => setMemoryTitle(e.target.value)} placeholder="Kurzer Titel"/></label><label>Inhalt<textarea value={newMemory} onChange={e => setNewMemory(e.target.value)} placeholder="Was soll dauerhaft gemerkt werden?"/></label><label>Zuordnung<select value={memoryProject} onChange={e => setMemoryProject(e.target.value)}><option value="none">Aktuelles Projekt / Allgemein</option>{data.projects.map(p => <option value={p.id} key={p.id}>{p.name}</option>)}</select></label><div className="modal-actions"><button className="secondary-action" onClick={() => setShowMemoryForm(false)}>Abbrechen</button><button className="primary-action" onClick={() => saveMemory()}>Speichern</button></div></Modal>}
    {showSettings && <Modal title="Einstellungen & KI-Verbindungen" close={() => setShowSettings(false)} wide><div className="security-banner"><ShieldCheck size={19}/><div><b>API-Schlüssel sicher verwalten</b><span>Trage echte API-Schlüssel niemals in diese Browser-App ein. Für echte Modellaufrufe wird ein Backend benötigt, das Schlüssel serverseitig als Umgebungsvariablen speichert.</span></div></div><div className="provider-settings">{providers.map(p => <div className="provider-setting" key={p}><div className="provider-badge">{p.slice(0, 1)}</div><div><b>{p}</b><small>{p === 'OpenAI' ? 'GPT-Modelle' : p === 'Claude' ? 'Anthropic Claude' : p === 'Gemini' ? 'Google Gemini' : `${p} API`}</small></div><span className="connection-state">Backend erforderlich</span></div>)}</div><div className="settings-tools"><button className="secondary-action" onClick={exportBackup}><Download size={15}/> Backup exportieren</button><label className="secondary-action upload-label"><Upload size={15}/> Backup importieren<input type="file" accept="application/json,.json" hidden onChange={e => importBackup(e.target.files?.[0])}/></label></div><p className="settings-footnote">Speicherung: lokal in diesem Browser. Für Synchronisierung zwischen Geräten und sichere API-Verbindungen ist ein Backend oder eine Datenbank erforderlich.</p></Modal>}
    {toast && <div className="toast"><Check size={16}/>{toast}</div>}
  </div>
}

function Modal({ title, close, children, wide = false }: { title: string; close: () => void; children: React.ReactNode; wide?: boolean }) {
  return <div className="modal-overlay" onMouseDown={e => { if (e.target === e.currentTarget) close() }}><section className={`modal ${wide ? 'wide' : ''}`}><header><h2>{title}</h2><button className="icon-button" onClick={close}><X size={18}/></button></header>{children}</section></div>
}
function FolderTree({ folder, all, expanded, toggle }: { folder: FolderNode; all: FolderNode[]; expanded: Record<string, boolean>; toggle: (id: string) => void }) {
  const children = all.filter(f => f.parentId === folder.id)
  return <div className="tree-node"><div className="tree-line" onClick={() => toggle(folder.id)}>{children.length ? (expanded[folder.id] ? <ChevronDown size={14}/> : <ChevronRight size={14}/>) : <span className="tree-spacer"/>}<Folder size={16}/><span>{folder.name}</span><small>{children.length ? `${children.length} Unterordner` : 'Ordner'}</small></div>{expanded[folder.id] && children.map(child => <FolderTree key={child.id} folder={child} all={all} expanded={expanded} toggle={toggle}/>)}</div>
}

export default App
