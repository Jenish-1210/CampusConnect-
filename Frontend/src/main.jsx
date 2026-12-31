import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Activity, ArrowRight, CalendarDays, Check, ChevronDown, CircleUserRound, Compass, LayoutDashboard, LoaderCircle, MapPin, Pencil, Plus, Search, Ticket, Trash2, Users, X } from 'lucide-react';
import './style.css';
import './effects.css';

const DEFAULT_API = import.meta.env.PROD ? 'https://campusconnect-api.onrender.com' : 'http://127.0.0.1:5000';
const API = (import.meta.env.VITE_API_URL || DEFAULT_API).replace(/\/$/, '');
const uidKey = 'campusconnect-user-id';
const iso = e => e?.date_time || e?.datetime || e?.dateTime || '';
const dateText = d => d ? new Date(d).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' }) : 'Date to be announced';
async function api(path, options = {}) {
  const headers = { Accept: 'application/json', ...(options.headers || {}) };
  if (options.body != null) headers['Content-Type'] = 'application/json';
  const response = await fetch(`${API}${path}`, { ...options, headers, mode: 'cors' });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || data.message || `Request failed (${response.status})`);
  return data;
}
function App() {
  const [events, setEvents] = useState([]), [users, setUsers] = useState([]), [regs, setRegs] = useState([]), [roster, setRoster] = useState([]);
  const [userId, setUserId] = useState(localStorage.getItem(uidKey) || ''), [role, setRole] = useState('student'), [view, setView] = useState('discover');
  const [query, setQuery] = useState(''), [loading, setLoading] = useState(true), [busy, setBusy] = useState(''), [error, setError] = useState(''), [toast, setToast] = useState('');
  const [modal, setModal] = useState(null), [rosterEvent, setRosterEvent] = useState('');
  const usersLoaded = useRef(false);
  const selectedUser = users.find(u => u.id === userId);
  const refresh = useCallback(async (initial = false) => {
    if (initial) setLoading(true);
    try {
      const [ev, us] = await Promise.all([
        api('/api/events'),
        usersLoaded.current ? Promise.resolve(null) : api('/api/users'),
      ]);
      setEvents(ev.map(item => ({ ...item, name: item.name || item.title || 'Untitled event' })));
      if (us) { setUsers(us); usersLoaded.current = true; }
      if (!userId && us?.length) { const next = us[0].id; setUserId(next); localStorage.setItem(uidKey, next); }
      if (userId) setRegs(await api(`/api/me/registrations?user_id=${encodeURIComponent(userId)}`));
      else setRegs([]);
      setError('');
    } catch (e) { setError(e.message); }
    finally { if (initial) setLoading(false); }
  }, [userId]);
  useEffect(() => { refresh(true); const id = setInterval(() => refresh(), 12000); return () => clearInterval(id); }, [refresh]);
  useEffect(() => { if (!rosterEvent || role !== 'organizer') return; let active = true; const load = () => api(`/api/events/${rosterEvent}/registrations`).then(data => active && setRoster(data)).catch(e => active && setError(e.message)); load(); const id = setInterval(load, 8000); return () => { active = false; clearInterval(id); }; }, [rosterEvent, role]);
  useEffect(() => { if (toast) { const t = setTimeout(() => setToast(''), 3000); return () => clearTimeout(t); } }, [toast]);
  const myEventIds = new Set(regs.map(r => r.event_id));
  const filtered = events.filter(e => `${e.name || e.title || ''} ${e.venue || ''} ${e.organizer || ''} ${e.description || ''}`.toLowerCase().includes(query.toLowerCase()));
  const myRegs = regs.map(r => { const event = r.events || events.find(e => e.id === r.event_id); return { ...r, event: event ? { ...event, name: event.name || event.title || 'Untitled event' } : null }; }).filter(r => r.event);
  async function action(label, work, success, onSuccess) { setBusy(label); setError(''); try { const result = await work(); onSuccess?.(result); setToast(success); void refresh(); return true; } catch (e) { setError(e.message); return false; } finally { setBusy(''); } }
  function saveUser(id) { setUserId(id); localStorage.setItem(uidKey, id); setRegs([]); }
  function switchWorkspace(nextRole) {
    setRole(nextRole);
    setView(nextRole === 'student' ? 'discover' : 'manage');
    const accountRole = nextRole === 'organizer' ? 'organizer' : 'attendee';
    const nextUser = users.find(user => user.role === accountRole);
    if (nextUser && selectedUser?.role !== accountRole) saveUser(nextUser.id);
  }
  function openForm(event = null) { setModal({ type: 'event', event }); }
  async function submitEvent(data) {
    const method = data.id ? 'PATCH' : 'POST', path = data.id ? `/api/events/${data.id}` : '/api/events';
    if (!selectedUser || selectedUser.role !== 'organizer') {
      setError('Choose an existing organizer user from the top right before publishing an event.');
      return;
    }
    const payload = {
      title: data.name,
      capacity: Number(data.capacity),
      status: data.status || 'open',
      ...(!data.id ? { organizer_id: userId } : {}),
    };
    if (await action('event', () => api(path, { method, body: JSON.stringify(payload) }), data.id ? 'Event updated.' : 'Event published.', saved => {
      const normalized = { ...saved, name: saved.name || saved.title };
      setEvents(current => data.id ? current.map(item => item.id === data.id ? { ...item, ...normalized } : item) : [normalized, ...current]);
    })) setModal(null);
  }
  const tabs = role === 'student' ? [['discover', Compass, 'Discover events'], ['registrations', Ticket, 'My registrations']] : [['manage', LayoutDashboard, 'Manage events'], ['roster', Users, 'Student roster']];
  const activeEvent = events.find(e => e.id === rosterEvent) || events[0];
  useEffect(() => { if (!rosterEvent && events[0]) setRosterEvent(events[0].id); }, [events, rosterEvent]);
  return <div className="app-shell">
    <SpatialStage />
    <header className="topbar"><a className="brand" href="#"><span className="brand-mark"><Activity size={20}/></span><span>Campus<span className="brand-light">Connect</span><small>EVENTS · COMMUNITY · CAMPUS</small></span></a><div className="top-actions"><div className="role-switch"><button className={role === 'student' ? 'active' : ''} onClick={() => switchWorkspace('student')}>Student</button><button className={role === 'organizer' ? 'active' : ''} onClick={() => switchWorkspace('organizer')}>Organizer</button></div><label className="user-select"><CircleUserRound size={17}/><select value={userId} onChange={e => saveUser(e.target.value)} aria-label="Choose a user"><option value="">Choose user</option>{users.map(u => <option key={u.id} value={u.id}>{u.email} · {u.role}</option>)}</select><ChevronDown size={14}/></label></div></header>
    <aside className="sidebar"><div className="side-label">WORKSPACE</div>{tabs.map(([id, Icon, label]) => <button key={id} className={`nav-item ${view === id ? 'selected' : ''}`} onClick={() => setView(id)}><Icon size={18}/>{label}<ArrowRight size={14} className="nav-arrow"/></button>)}<div className="side-bottom"><div className="live-dot"/>Live campus updates <span>12s</span></div></aside>
    <main className="main-content"><div className="content-wrap">
      <div className="page-heading"><div><div className="eyebrow">CAMPUS COMMUNITY / {role.toUpperCase()}</div><h1>{role === 'student' ? (view === 'registrations' ? 'My registrations' : 'Discover events') : view === 'roster' ? 'Student roster' : 'Event management'}</h1><p>{role === 'student' ? 'Find your people. Make your campus experience count.' : 'Bring your campus community together.'}</p></div>{role === 'organizer' && view === 'manage' && <button className="primary" onClick={() => openForm()}><Plus size={18}/> Create event</button>}</div>
      {error && <div className="alert"><span>{error}</span><button onClick={() => setError('')}><X size={16}/></button></div>}
      {!selectedUser && <div className="notice"><CircleUserRound size={20}/> Select a user from the top right to use the app. This app uses existing user records and does not create accounts.</div>}
      {loading ? <div className="loading"><LoaderCircle className="spin"/> Loading campus data…</div> : <>
      {role === 'student' && view === 'discover' && <>
        <div className="stats-grid"><Stat icon={CalendarDays} label="Upcoming events" value={events.length} accent="blue"/><Stat icon={Ticket} label="Your registrations" value={myRegs.length} accent="violet"/><Stat icon={Users} label="Campus seats reserved" value={events.reduce((n, e) => n + Number(e.registration_count || (e.id === rosterEvent ? roster.length : 0)), 0)} accent="cyan"/></div>
        <div className="toolbar"><div className="search-box"><Search size={17}/><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search event or organizer"/></div><span className="result-count">{filtered.length} EVENTS</span></div>
        {filtered.length ? <div className="event-grid">{filtered.map(e => <EventCard key={e.id} event={e} registered={myEventIds.has(e.id)} count={Number(e.registration_count || (e.id === rosterEvent ? roster.length : 0))} busy={busy} onRegister={() => action(e.id, () => api('/api/registrations', { method: 'POST', body: JSON.stringify({ user_id: userId, event_id: e.id }) }), `You're registered for ${e.name}.`, registration => { setRegs(current => [...current, registration]); setEvents(current => current.map(item => item.id === e.id ? { ...item, registration_count: Number(item.registration_count || 0) + 1 } : item)); })} onDeregister={() => action(e.id, () => api('/api/registrations', { method: 'DELETE', body: JSON.stringify({ user_id: userId, event_id: e.id }) }), `Registration removed from ${e.name}.`, () => { setRegs(current => current.filter(registration => registration.event_id !== e.id)); setEvents(current => current.map(item => item.id === e.id ? { ...item, registration_count: Math.max(0, Number(item.registration_count || 0) - 1) } : item)); })}/>)}</div> : <Empty title="No events found" body="Try a different search or category."/>}
      </>}
      {role === 'student' && view === 'registrations' && <>{myRegs.length ? <div className="event-grid">{myRegs.map(r => <EventCard key={r.id} event={r.event} registered count={Number(events.find(e => e.id === r.event_id)?.registration_count || 0)} busy={busy} onDeregister={() => action(r.event_id, () => api('/api/registrations', { method: 'DELETE', body: JSON.stringify({ user_id: userId, event_id: r.event_id }) }), `Registration removed from ${r.event.name}.`, () => { setRegs(current => current.filter(registration => registration.event_id !== r.event_id)); setEvents(current => current.map(item => item.id === r.event_id ? { ...item, registration_count: Math.max(0, Number(item.registration_count || 0) - 1) } : item)); })}/>)}</div> : <Empty title="No registrations yet" body="Explore campus events and reserve your first seat." action={<button className="primary" onClick={() => setView('discover')}>Browse events <ArrowRight size={16}/></button>}/>}</>}
      {role === 'organizer' && view === 'manage' && <><div className="stats-grid"><Stat icon={CalendarDays} label="Events listed" value={events.length} accent="blue"/><Stat icon={Users} label="Total applicants" value={events.reduce((n, e) => n + Number(e.registration_count || 0), 0)} accent="violet"/><Stat icon={Activity} label="Open events" value={events.filter(e => (e.status || 'open') === 'open').length} accent="cyan"/></div>{events.length ? <div className="manage-list">{events.map(e => <ManageRow key={e.id} event={e} count={Number(e.registration_count || 0)} onEdit={() => openForm(e)} onRoster={() => { setRosterEvent(e.id); setView('roster'); }} onClose={() => action(e.id, () => api(`/api/events/${e.id}`, { method: 'PATCH', body: JSON.stringify({ status: e.status === 'closed' ? 'open' : 'closed' }) }), e.status === 'closed' ? 'Event reopened.' : 'Event closed to registrations.')} onDelete={() => setModal({ type: 'delete', event: e })}/>)}</div> : <Empty title="No events created yet" body="Publish your first event to start collecting student registrations." action={<button className="primary" onClick={() => openForm()}><Plus size={16}/> Create event</button>}/>}</>}
      {role === 'organizer' && view === 'roster' && <section className="panel roster-panel"><div className="panel-head"><div><span className="eyebrow">PARTICIPANTS</span><h2>Registered students</h2><p>Applicant details update automatically.</p></div><select value={rosterEvent || ''} onChange={e => setRosterEvent(e.target.value)}>{events.map(e => <option value={e.id} key={e.id}>{e.name}</option>)}</select></div>{activeEvent && <div className="roster-summary"><b>{roster.length} applicants</b><span>{activeEvent.capacity ? `${Math.max(0, activeEvent.capacity - roster.length)} seats available · ${activeEvent.capacity} total` : 'No capacity limit'}</span></div>}{roster.length ? <div className="table-wrap"><table><thead><tr><th>STUDENT</th><th>EMAIL</th><th>REGISTERED</th></tr></thead><tbody>{roster.map(r => <tr key={r.id}><td><div className="person-cell"><span className="avatar">{(r.users?.email || '?').slice(0,1).toUpperCase()}</span>{r.users?.email || r.user_id}</div></td><td>{r.users?.email || '—'}</td><td>{dateText(r.created_at || r.registered_at)}</td></tr>)}</tbody></table></div> : <Empty title="No students registered yet" body="New registrations will show here."/>}</section>}
      </>}
      <footer className="footer"><span>CampusConnect</span><span>Connected to your campus database <i/></span></footer>
    </div></main>
    {modal?.type === 'event' && <EventModal event={modal.event} organizerEmail={selectedUser?.email} onClose={() => setModal(null)} onSave={submitEvent} busy={busy === 'event'}/>} {modal?.type === 'delete' && <div className="modal-backdrop"><div className="modal confirm-modal"><button className="modal-close" onClick={() => setModal(null)}><X size={18}/></button><div className="modal-icon danger"><Trash2/></div><h2>Delete this event?</h2><p>“{modal.event.name}” and all its registrations will be removed.</p><div className="modal-actions"><button className="secondary" onClick={() => setModal(null)}>Cancel</button><button className="danger-button" onClick={async () => { if (await action(modal.event.id, () => api(`/api/events/${modal.event.id}`, { method: 'DELETE' }), 'Event deleted.')) setModal(null); }}>Delete event</button></div></div></div>}
    {toast && <div className="toast"><Check size={17}/>{toast}</div>}
  </div>;
}
function SpatialStage() {
  const stage = useRef(null);
  useEffect(() => {
    const root = stage.current;
    if (!root || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const layers = [...root.querySelectorAll('.spatial-layer')];
    let pointerX = 0, pointerY = 0, frame = 0;
    const update = () => {
      frame = 0;
      const scroll = window.scrollY || 0;
      for (const layer of layers) {
        const depth = Number(layer.dataset.depth || 0.025);
        layer.style.setProperty('--parallax-x', `${Math.round(pointerX * depth * 420)}px`);
        layer.style.setProperty('--parallax-y', `${Math.round(pointerY * depth * 420 - scroll * depth * 1.4)}px`);
      }
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };
    const move = event => {
      pointerX = event.clientX / window.innerWidth - 0.5;
      pointerY = event.clientY / window.innerHeight - 0.5;
      schedule();
    };
    window.addEventListener('pointermove', move, { passive: true });
    window.addEventListener('scroll', schedule, { passive: true });
    return () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('scroll', schedule);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);
  return <div className="spatial-stage" ref={stage} aria-hidden="true">
    <div className="spatial-layer spatial-top-orb" data-depth="0.035"><div className="orb-3d-primary"/></div>
    <div className="spatial-layer spatial-torus" data-depth="0.025"><svg viewBox="0 0 240 240" fill="none"><defs><linearGradient id="ccTorus" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#22D3EE"/><stop offset=".48" stopColor="#60A5FA"/><stop offset="1" stopColor="#A855F7"/></linearGradient><linearGradient id="ccTorusHi" x1="0" y1="0" x2="0" y2="1"><stop stopColor="white" stopOpacity=".75"/><stop offset="1" stopColor="white" stopOpacity=".05"/></linearGradient></defs><circle cx="120" cy="120" r="76" stroke="url(#ccTorus)" strokeWidth="34"/><circle cx="120" cy="120" r="88" stroke="url(#ccTorusHi)" strokeWidth="3"/></svg></div>
    <div className="spatial-layer spatial-bubble-large" data-depth="0.045"><div className="bubble-3d-glass"/></div>
    <div className="spatial-layer spatial-capsule" data-depth="0.03"><div className="capsule-3d-abstract"/></div>
    <div className="spatial-layer spatial-bottom-orb" data-depth="0.04"><div className="orb-3d-magenta"/></div>
    <div className="spatial-layer spatial-bubble-small" data-depth="0.02"><div className="bubble-3d-glass"/></div>
  </div>;
}
function Stat({ icon: Icon, label, value, accent }) { return <div className={`stat-card ${accent}`}><div className="stat-icon"><Icon size={19}/></div><div><div className="stat-label">{label}</div><div className="stat-value">{value}</div></div><div className="stat-glow"/></div>; }
function EventCard({ event: e, registered, count, busy, onRegister, onDeregister }) { const closed = e.status === 'closed', full = e.capacity != null && count >= e.capacity; return <article className="event-card"><div className={`event-banner ${String(e.category || '').toLowerCase()}`}><div className="banner-orbit"/><span className="category-tag">{e.category || 'Campus event'}</span><span className="banner-symbol">{e.category === 'Sports' ? '◈' : e.category === 'Cultural' ? '✳' : e.category === 'Workshops' ? '⌘' : '✧'}</span><span className="banner-bottom">CAMPUSCONNECT <span>·</span> {e.organizer || 'CAMPUS'}</span></div><div className="event-body"><div className="event-meta">{iso(e) && <span><CalendarDays size={14}/>{dateText(iso(e))}</span>}{e.venue && <span><MapPin size={14}/>{e.venue}</span>}</div><h3>{e.name}</h3><p className="event-desc">{e.description || 'Join your campus community for this upcoming event.'}</p><div className="capacity-row"><div className="capacity-copy"><span>{count} registered</span><span>{e.capacity ? `${Math.max(0, e.capacity - count)} seats left` : 'Open registration'}</span></div><div className="progress"><i style={{ width: e.capacity ? `${Math.min(100, count / e.capacity * 100)}%` : '4%' }}/></div></div><div className="card-bottom"><span className="organizer-name"><span className="mini-avatar">{(e.organizer || 'C').slice(0,1)}</span>{e.organizer || 'Campus organizer'}</span>{registered ? <button type="button" className="registered-btn" aria-label={`Cancel registration for ${e.name}`} disabled={busy === e.id} onClick={event => { event.preventDefault(); event.stopPropagation(); onDeregister?.(); }}>{busy === e.id ? <LoaderCircle className="spin" size={15}/> : <><Check size={15}/> Registered · Cancel</>}</button> : <button type="button" className="register-btn" disabled={closed || full || busy === e.id} onClick={event => { event.preventDefault(); event.stopPropagation(); onRegister?.(); }}>{busy === e.id ? <LoaderCircle className="spin" size={15}/> : closed ? 'Registration closed' : full ? 'Event full' : <>Register <ArrowRight size={15}/></>}</button>}</div></div></article>; }
function ManageRow({ event: e, count, onEdit, onRoster, onClose, onDelete }) { return <article className="manage-row"><div className={`manage-thumb ${String(e.category || '').toLowerCase()}`}><span>✧</span></div><div className="manage-info"><div className="manage-name-line"><h3>{e.name}</h3><span className={`status-pill ${e.status === 'closed' ? 'closed' : 'open'}`}>{e.status === 'closed' ? 'CLOSED' : 'OPEN'}</span></div><div className="manage-meta">{e.organizer || 'Campus organizer'} <span>·</span> Capacity {e.capacity}</div></div><div className="applicant-count"><b>{count}</b><span>APPLICANTS</span></div><div className="manage-actions"><button title="View roster" onClick={onRoster}><Users size={16}/></button><button title="Edit event" onClick={onEdit}><Pencil size={16}/></button><button title={e.status === 'closed' ? 'Reopen event' : 'Close event'} onClick={onClose}><X size={17}/></button><button title="Delete event" className="delete-action" onClick={onDelete}><Trash2 size={16}/></button></div></article>; }
function Empty({ title, body, action }) { return <div className="empty-state"><div className="empty-icon"><Compass size={23}/></div><h3>{title}</h3><p>{body}</p>{action}</div>; }
function EventModal({ event, organizerEmail, onClose, onSave, busy }) {
  const [form, setForm] = useState(() => ({
    id: event?.id,
    name: event?.name || event?.title || '',
    capacity: event?.capacity ?? 50,
    status: event?.status || 'open',
  }));
  const change = e => setForm(current => ({ ...current, [e.target.name]: e.target.value }));
  return <div className="modal-backdrop"><form className="modal event-modal" onSubmit={e => { e.preventDefault(); onSave({ ...form, capacity: Number(form.capacity) }); }}>
    <button type="button" className="modal-close" onClick={onClose}><X size={18}/></button>
    <span className="eyebrow">EVENT DETAILS</span><h2>{event ? 'Edit event' : 'Create an event'}</h2>
    <p className="modal-sub">Set a title and the number of available seats.</p>
    <div className="form-grid">
      <label className="wide">Event title<input required maxLength="160" name="name" value={form.name} onChange={change} placeholder="e.g. Design Futures Forum"/></label>
      <label>Seat capacity<input required type="number" min="1" step="1" name="capacity" value={form.capacity} onChange={change}/></label>
      {event && <label>Registration status<select name="status" value={form.status} onChange={change}><option value="open">Open</option><option value="closed">Closed</option></select></label>}
      <div className="wide organizer-note"><span className="mini-avatar">{(organizerEmail || 'O').slice(0,1).toUpperCase()}</span><span>Organizer account: <b>{organizerEmail || 'Select an organizer user'}</b></span></div>
      <p className="wide schema-note">This project stores event title, organizer, capacity, and open/closed status.</p>
    </div>
    <div className="modal-actions"><button type="button" className="secondary" onClick={onClose}>Cancel</button><button className="primary" disabled={busy}>{busy && <LoaderCircle className="spin" size={16}/>} {event ? 'Save changes' : 'Publish event'}</button></div>
  </form></div>;
}

createRoot(document.getElementById('root')).render(<App/>);
