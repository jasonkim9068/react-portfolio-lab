import React, { useMemo, useState } from 'react';
import { DAY_START, DAY_END, JOBS, TECHS, formatTime, parseTime, validateAssignment } from './model.mjs';
import './dispatch.css';

const labels = ['All jobs', 'Queued', 'Assigned', 'On site', 'Done'];
const styleOf = (status) => 'dd-' + status.toLowerCase().replaceAll(' ', '-');
const range = (job) => formatTime(job.start) + '–' + formatTime(job.end);
const hours = [8, 9, 10, 11, 12, 13, 14, 15, 16];

function Timeline({ jobs, selected, onSelect }) {
  const percent = (value) => 100 * (value - DAY_START) / (DAY_END - DAY_START);
  return <section className="dd-schedule" aria-label="Technician schedule">
    <div className="dd-section-head">
      <div><h2>Technician schedule</h2><p>Service windows · Central time · 24-hour clock</p></div>
      <span className="dd-label">SHIFT 01</span>
    </div>
    <div className="dd-time-scroll" tabIndex={0} aria-label="Scrollable technician timeline">
      <div className="dd-chart">
        <div className="dd-axis"><span>TECHNICIAN</span><div>{hours.map(hour =>
          <span key={hour} style={{left: percent(hour * 60) + '%'}}>{String(hour).padStart(2, '0')}:00</span>)}</div></div>
        {TECHS.map(tech => <div className="dd-lane" key={tech.id}>
          <div className="dd-tech"><b>{tech.name}</b><small>{tech.skill}</small></div>
          <div className="dd-track">{jobs.filter(job => job.tech === tech.id).map(job => <button
            key={job.id} title={job.site + ' · ' + range(job)}
            aria-label={'Inspect ' + job.id + ' ' + job.site} aria-pressed={selected === job.id}
            className={'dd-event ' + styleOf(job.status)}
            style={{left: percent(job.start) + '%', width: (percent(job.end) - percent(job.start)) + '%'}}
            onClick={() => onSelect(job.id)}>
            <b>{job.id}</b><small>{job.site}</small>
          </button>)}</div>
        </div>)}
      </div>
    </div>
    <div className="dd-key"><span><i /> Assigned</span><span><i /> On site</span><span><i /> Done</span></div>
  </section>;
}

function Inspector({ job, jobs, onAssign, onStatus, log }) {
  const [start, setStart] = useState(formatTime(job.start));
  const [tech, setTech] = useState(job.tech || TECHS.find(item => item.skill === job.skill)?.id || '');
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const edit = job.status === 'Queued' || job.status === 'Assigned';

  function assign(event) {
    event.preventDefault();
    const result = validateAssignment(jobs, job, tech, parseTime(start));
    if (result.error) { setError(result.error); setNotice(''); return; }
    setError('');
    setNotice('Assignment saved.');
    onAssign(result.job);
  }
  return <aside className="dd-inspector" id="dispatch-job-details" aria-label="Job details">
    <div className="dd-inspector-id"><span className="dd-label">WORK ORDER / {job.id}</span>
      <span className={'dd-badge ' + styleOf(job.status)}>{job.status}</span></div>
    <h2>{job.site}</h2><p>{job.title}</p>
    <dl className="dd-detail"><div><dt>Service window</dt><dd>{range(job)}</dd></div>
      <div><dt>Required skill</dt><dd>{job.skill}</dd></div>
      <div><dt>Priority</dt><dd className={job.priority === 'Urgent' ? 'dd-urgent' : ''}>{job.priority}</dd></div></dl>
    {edit && <form onSubmit={assign}>
      <h3>{job.status === 'Queued' ? 'Assign visit' : 'Update assignment'}</h3>
      <label>Technician<select value={tech} onChange={event => { setTech(event.target.value); setError(''); setNotice(''); }}>
        {TECHS.map(item => <option value={item.id} key={item.id}>{item.name} · {item.skill}</option>)}
      </select></label>
      <label>Start time<input type="time" value={start} required onChange={event => { setStart(event.target.value); setError(''); setNotice(''); }} /></label>
      {error && <p role="alert" className="dd-error">{error}</p>}
      {notice && <p role="status" className="dd-success">{notice}</p>}
      <button className="dd-primary" type="submit">Save assignment</button>
    </form>}
    {job.status === 'Assigned' && <button className="dd-secondary" onClick={() => { setError(''); setNotice(''); onStatus(job, 'On site'); }}>Mark on site</button>}
    {job.status === 'On site' && <button className="dd-primary" onClick={() => onStatus(job, 'Done')}>Complete job</button>}
    {job.status === 'Done' && <p className="dd-success">Visit complete. No further action needed.</p>}
    <div className="dd-activity">
      <h3>Activity</h3>
      {log.length ? <ul>{log.map((item, index) => <li key={index}>{item}</li>)}</ul> : <p>No changes this session.</p>}
    </div>
  </aside>;
}

export default function App() {
  const [jobs, setJobs] = useState(JOBS);
  const [selected, setSelected] = useState('FS-1045');
  const [filter, setFilter] = useState('All jobs');
  const [query, setQuery] = useState('');
  const [log, setLog] = useState({});
  const active = jobs.find(job => job.id === selected);
  const counts = Object.fromEntries(labels.slice(1).map(label => [label, jobs.filter(job => job.status === label).length]));
  const filtered = useMemo(() => {
    const search = query.trim().toLowerCase();
    return jobs.filter(job => (filter === 'All jobs' || filter === job.status)
      && [job.id, job.site, job.title, job.skill, job.priority].some(value => value.toLowerCase().includes(search)));
  }, [jobs, query, filter]);

  function update(next, entry) {
    setJobs(previous => previous.map(job => job.id === next.id ? next : job));
    setLog(previous => ({...previous, [next.id]: [entry, ...(previous[next.id] || [])]}));
  }

  return <div className="dd-root">
    <header className="dd-mast">
      <span className="dd-brand"><svg aria-hidden="true" width="27" height="27" viewBox="0 0 32 32" fill="none"><path d="M5 7h13L9 16h13L13 25h14" stroke="currentColor" strokeWidth="3" strokeLinejoin="round"/></svg> Dispatch Desk</span>
      <span className="dd-label">FIELD SERVICE / DEMO</span>
    </header>
    <main className="dd-main">
      <div className="dd-page-head"><div><div className="dd-label">OPERATIONS / DAILY BOARD</div><h1>Today’s dispatch</h1><p>Schedule visits, avoid conflicts, and track jobs through completion.</p></div><div className="dd-day"><span>DEMO SHIFT</span><b>08:00–16:00 CT</b></div></div>
      <div className="dd-summary" aria-label="Jobs by status">{labels.slice(1).map(label =>
        <button key={label} aria-pressed={filter === label} onClick={() => setFilter(filter === label ? 'All jobs' : label)}>
          <span>{label}</span><b>{counts[label]}</b>
        </button>)}</div>
      <div className="dd-workspace">
        <div className="dd-board">
          <Timeline jobs={jobs} selected={selected} onSelect={setSelected} />
          <section className="dd-queue" aria-label="Work orders">
            <div className="dd-section-head">
              <div><h2>Work orders</h2><p>{filtered.length} of {jobs.length} shown</p></div>
              <label className="dd-search"><span className="dd-visually-hidden">Search work orders</span><input type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder="Search jobs…" /></label>
            </div>
            <div className="dd-filters" aria-label="Filter work orders">{labels.map(label => <button key={label} aria-pressed={filter === label}
              onClick={() => setFilter(label)}>{label}</button>)}</div>
            <div className="dd-orders">
              {!filtered.length && <p className="dd-no-results">No matching work orders.</p>}
              {filtered.map(job => <button className="dd-row" key={job.id} aria-pressed={selected === job.id} onClick={() => setSelected(job.id)}>
                <span className="dd-row-id">{job.id}</span><span className="dd-row-site"><b>{job.site}</b><small>{job.title}</small></span>
                <span className="dd-row-time">{range(job)}</span><span className={'dd-badge ' + styleOf(job.status)}>{job.priority === 'Urgent' && job.status === 'Queued' ? 'Urgent' : job.status}</span>
              </button>)}
            </div>
            <a className="dd-jump" href="#dispatch-job-details">Go to selected work order ↓</a>
          </section>
        </div>
        <Inspector key={selected} job={active} jobs={jobs} log={log[selected] || []}
          onAssign={next => update(next, 'Assigned to ' + TECHS.find(tech => tech.id === next.tech).name + ' · ' + range(next))}
          onStatus={(job, status) => update({...job, status}, status === 'Done' ? 'Visit completed' : 'Technician marked on site')} />
      </div>
      <footer className="dd-footer"><span>Dispatch Desk</span><span>Synthetic data · Changes last for this session</span></footer>
    </main>
  </div>;
}
