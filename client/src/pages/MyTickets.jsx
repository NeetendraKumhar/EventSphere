import { useEffect, useState } from 'react';
import api, { errMsg } from '../api';
import { fmt } from './Events';
export default function MyTickets() {
  const [regs, setRegs] = useState([]), [err, setErr] = useState('');
  const load = () => api.get('/registrations/mine').then(r => setRegs(r.data));
  useEffect(() => { load(); }, []);
  const cancel = async id => {
    if (!confirm('Cancel this registration?')) return;
    try { await api.delete(`/registrations/${id}`); load(); } catch (e) { setErr(errMsg(e)); }
  };
  return (
    <>
      <h1>My tickets</h1>
      {err && <p className="error">{err}</p>}
      {!regs.length && <p className="muted">You have no tickets yet. Browse events and register for one.</p>}
      <div className="grid">
        {regs.map(r => (
          <article className="card" key={r._id}>
            <span className={`tag ${r.status}`}>{r.status}</span>
            <h2>{r.event?.title}</h2>
            <p className="muted">{r.event && fmt(r.event.date)} at {r.event?.venue}</p>
            {r.status !== 'waitlisted' && <p className="code">{r.ticketCode}</p>}
            {['confirmed', 'waitlisted'].includes(r.status) && <button className="btn ghost" onClick={() => cancel(r._id)}>Cancel</button>}
          </article>
        ))}
      </div>
    </>
  );
}
