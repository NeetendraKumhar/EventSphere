import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api, { errMsg } from '../api';
import { useAuth } from '../AuthContext';
export const CATS = ['Tech', 'Music', 'Sports', 'Workshop', 'Business', 'Other'];
export const fmt = d => new Date(d).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' });

export default function Events() {
  const [events, setEvents] = useState([]), [q, setQ] = useState(''), [cat, setCat] = useState(''), [msg, setMsg] = useState('');
  const { user } = useAuth(), nav = useNavigate();
  const load = () => api.get('/events', { params: { q, category: cat } }).then(r => setEvents(r.data));
  useEffect(() => { load(); }, [q, cat]);
  const join = async id => {
    if (!user) return nav('/login');
    try {
      const { data } = await api.post(`/registrations/${id}`);
      setMsg(data.status === 'confirmed' ? `You're in. Ticket code: ${data.ticketCode}` : 'This event is full, so you were added to the waitlist. We will confirm you if a seat opens.');
      load();
    } catch (e) { setMsg(errMsg(e)); }
  };
  return (
    <>
      <h1>Upcoming events</h1>
      <div className="filters">
        <input placeholder="Search by title or venue" value={q} onChange={e => setQ(e.target.value)} />
        <select value={cat} onChange={e => setCat(e.target.value)}>
          <option value="">All categories</option>{CATS.map(c => <option key={c}>{c}</option>)}
        </select>
      </div>
      {msg && <p className="notice">{msg}</p>}
      {!events.length && <p className="muted">No upcoming events match. Try clearing the filters.</p>}
      <div className="grid">
        {events.map(e => {
          const left = e.capacity - e.registeredCount;
          return (
            <article className="card" key={e._id}>
              <span className="tag">{e.category}</span>
              <h2>{e.title}</h2>
              <p className="muted">{fmt(e.date)} at {e.venue}</p>
              <p>{e.description}</p>
              <footer>
                <span className={left ? 'seats' : 'seats full'}>{left ? `${left} seats left` : 'Full – waitlist open'}</span>
                <button className="btn" onClick={() => join(e._id)}>{left ? 'Register' : 'Join waitlist'}</button>
              </footer>
            </article>
          );
        })}
      </div>
    </>
  );
}
