import { useEffect, useState } from 'react';
import api, { errMsg } from '../api';
import { CATS, fmt } from './Events';
const blank = { title: '', description: '', category: 'Tech', venue: '', date: '', capacity: 50 };
export default function Admin() {
  const [stats, setStats] = useState({}), [events, setEvents] = useState([]), [f, setF] = useState(blank);
  const [code, setCode] = useState(''), [msg, setMsg] = useState(''), [att, setAtt] = useState(null);
  const load = () => {
    api.get('/events/stats/summary').then(r => setStats(r.data));
    api.get('/events/all').then(r => setEvents(r.data));
  };
  useEffect(load, []);
  const set = k => e => setF({ ...f, [k]: e.target.value });
  const create = async e => {
    e.preventDefault();
    try { await api.post('/events', f); setF(blank); setMsg('Event published'); load(); } catch (x) { setMsg(errMsg(x)); }
  };
  const del = async id => { if (confirm('Delete this event and all its registrations?')) { await api.delete(`/events/${id}`); load(); } };
  const checkin = async e => {
    e.preventDefault();
    try { const { data } = await api.post('/registrations/checkin', { ticketCode: code }); setMsg(data.message); setCode(''); load(); }
    catch (x) { setMsg(errMsg(x)); }
  };
  const view = async id => setAtt({ id, list: (await api.get(`/events/${id}/attendees`)).data });
  return (
    <>
      <h1>Manage events</h1>
      <div className="stats">
        {[['Events', stats.events], ['Confirmed', stats.confirmed], ['Waitlisted', stats.waitlisted], ['Checked in', stats.checkedIn]]
          .map(([l, v]) => <div key={l}><b>{v ?? 0}</b><span>{l}</span></div>)}
      </div>
      {msg && <p className="notice">{msg}</p>}
      <div className="two">
        <form className="panel" onSubmit={create}>
          <h2>New event</h2>
          <label>Title<input value={f.title} onChange={set('title')} required /></label>
          <label>Category<select value={f.category} onChange={set('category')}>{CATS.map(c => <option key={c}>{c}</option>)}</select></label>
          <label>Venue<input value={f.venue} onChange={set('venue')} required /></label>
          <label>Date and time<input type="datetime-local" value={f.date} onChange={set('date')} required /></label>
          <label>Capacity<input type="number" min="1" value={f.capacity} onChange={set('capacity')} required /></label>
          <label>Description<textarea rows="3" value={f.description} onChange={set('description')} /></label>
          <button className="btn">Publish event</button>
        </form>
        <form className="panel" onSubmit={checkin}>
          <h2>Check in a guest</h2>
          <label>Ticket code<input value={code} onChange={e => setCode(e.target.value)} placeholder="e.g. A1B2C3D4" required /></label>
          <button className="btn">Check in</button>
        </form>
      </div>
      <h2>All events</h2>
      <table>
        <thead><tr><th>Event</th><th>Date</th><th>Seats</th><th></th></tr></thead>
        <tbody>{events.map(e => (
          <tr key={e._id}>
            <td>{e.title}</td><td>{fmt(e.date)}</td><td>{e.registeredCount}/{e.capacity}</td>
            <td><button className="link" onClick={() => view(e._id)}>Attendees</button> <button className="link danger" onClick={() => del(e._id)}>Delete</button></td>
          </tr>))}
        </tbody>
      </table>
      {att && (
        <div className="panel">
          <h2>Attendees</h2>
          {!att.list.length && <p className="muted">Nobody has registered yet.</p>}
          {att.list.map(a => <p key={a._id}>{a.user.name} ({a.user.email}) – {a.status} – {a.ticketCode}</p>)}
        </div>
      )}
    </>
  );
}
