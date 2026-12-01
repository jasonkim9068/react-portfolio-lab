import React, { useState } from 'react';
import './release-proof.css';

const original = [
  { id:'RP-104', area:'Accounts', name:'Invitation expires after 24 hours', status:'Passed', time:'1.8 s', critical:true, observed:'Expired token returned 410 and the resend action stayed available.' },
  { id:'RP-109', area:'Billing', name:'Retry keeps a single invoice', status:'Failed', time:'3.2 s', critical:true, observed:'Retry generated a duplicate invoice when the confirmation response timed out.' },
  { id:'RP-113', area:'Reporting', name:'Scheduled export respects timezone', status:'Blocked', time:'—', critical:true, observed:'The seeded export worker was unavailable. Run again after the worker is restored.' },
  { id:'RP-120', area:'Accounts', name:'Session expires on password reset', status:'Passed', time:'2.1 s', critical:true, observed:'Old session cookie was rejected on its next request.' },
  { id:'RP-126', area:'Reporting', name:'CSV preserves quoted fields', status:'Passed', time:'1.5 s', critical:false, observed:'Commas and quotes survived the round trip through the fixture parser.' },
  { id:'RP-131', area:'Billing', name:'Receipt preview wraps on mobile', status:'Failed', time:'2.4 s', critical:false, observed:'The long reference number overflowed the preview at 390 px. Receipt delivery was unaffected.' },
];

function tone(status) { return status.toLowerCase().replaceAll(' ', '-'); }

export default function App() {
  const [cases, setCases] = useState(original);
  const [filter, setFilter] = useState('All');
  const [selection, setSelection] = useState('RP-109');
  const [note, setNote] = useState('');
  const [notice, setNotice] = useState('');
  const counts = Object.fromEntries(['Passed','Failed','Blocked','Waived'].map(status=>[status,cases.filter(item=>item.status===status).length]));
  const open = cases.filter(item=>['Failed','Blocked'].includes(item.status));
  const blockers = open.filter(item=>item.critical);
  const decision = blockers.length ? 'Hold release' : open.length ? 'Review exceptions' : 'Ready to ship';
  const selected = cases.find(item=>item.id===selection);
  const filtered = cases.filter(item=>filter==='All' || item.status===filter);

  function inspect(id) {
    setSelection(id);
    setNote('');
    setNotice('');
  }

  function resolve(status) {
    const evidence = note.trim();
    if (!evidence || !selected || !open.some(item=>item.id===selection) || (selected.critical && status==='Waived')) return;
    setCases(previous=>previous.map(item=>item.id===selection ? {...item, status, evidence} : item));
    setNote('');
    setNotice(selected.id + ' marked ' + status.toLowerCase() + '.');
  }

  function reset() {
    setCases(original);
    setFilter('All');
    inspect('RP-109');
    setNotice('Sample run reset.');
  }

  function exportDecision() {
    const data = {run:'RP-0284', release:'v2.8.4', dataset:'synthetic', decision, unresolved:open.map(item=>item.id), cases};
    const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], {type:'application/json'}));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'release-proof-RP-0284.json';
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(()=>URL.revokeObjectURL(url), 1000);
    setNotice('Decision report downloaded.');
  }

  return <div className="rp-shell">
    <header className="rp-mast">
      <div className="rp-wordmark"><span className="rp-mark" aria-hidden="true">◈</span> Release Proof</div>
      <span className="rp-sample">SYNTHETIC DATA</span>
    </header>
    <div className="rp-body">
      <section className="rp-top" aria-labelledby="rp-title">
        <div className="rp-top-id"><p className="rp-kicker">RELEASE OPERATIONS / RP-0284</p><h1 id="rp-title">Regression run</h1><p>Checkout service <span aria-hidden="true">·</span> Release v2.8.4</p></div>
        <button className="rp-button rp-button-quiet" onClick={reset}>Reset sample</button>
      </section>
      <section className="rp-gate" aria-label="Release gate">
        <div className="rp-decision" aria-live="polite">
          <p className="rp-kicker"><span className={'rp-light ' + (blockers.length?'rp-light-hold':open.length?'rp-light-review':'rp-light-ready')} /> RELEASE GATE</p>
          <h2>{decision}</h2>
          <p>{blockers.length ? blockers.length + ' critical ' + (blockers.length===1?'case needs':'cases need') + ' a verified retest.' : open.length ? open.length + ' noncritical ' + (open.length===1?'case needs':'cases need') + ' a retest or waiver.' : counts.Waived ? counts.Waived + ' noncritical ' + (counts.Waived===1?'exception recorded.':'exceptions recorded.') : 'All regression cases passed.'}</p>
        </div>
        <div className="rp-breakdown">
          <div className="rp-breakdown-heading"><strong>Run coverage</strong><span>{cases.length} CASES</span></div>
          <div className="rp-segments" aria-hidden="true">{cases.map(item=><span key={item.id} data-tone={tone(item.status)} />)}</div>
          <dl aria-label="Test outcome counts">{Object.entries(counts).map(([status,count])=><div key={status}><dt>{status}</dt><dd>{count}</dd></div>)}</dl>
        </div>
      </section>
      <div className="rp-work">
        <section aria-labelledby="rp-cases" className="rp-queue">
          <div className="rp-section-head"><h2 id="rp-cases">Regression cases</h2><span>{filtered.length} shown</span></div>
          <div className="rp-filters" aria-label="Filter cases">{['All','Failed','Blocked','Passed','Waived'].map(status=><button key={status} aria-pressed={filter===status} onClick={()=>setFilter(status)}>{status}</button>)}</div>
          <ul className="rp-list">{filtered.map(item=><li key={item.id}>
            <button aria-pressed={item.id===selection} onClick={()=>inspect(item.id)}>
              <span className="rp-test-id">{item.id}</span>
              <span className="rp-test-name"><strong>{item.name}</strong><small>{item.area}{item.critical?' / Critical':''}</small></span>
              <span className="rp-status" data-tone={tone(item.status)}>{item.status}</span>
            </button>
          </li>)}</ul>
          {!filtered.length && <p className="rp-empty">No cases in this status.</p>}
        </section>
        <section aria-labelledby="rp-evidence-title" className="rp-inspector">
          <div className="rp-section-head"><h2 id="rp-evidence-title">Case evidence</h2><span>{selected.id}</span></div>
          <div key={selected.id} className="rp-evidence">
            <div className="rp-case-meta"><span className="rp-status" data-tone={tone(selected.status)}>{selected.status}</span><span>{selected.critical?'Critical path':'Noncritical'}</span><span>{selected.time}</span></div>
            <h3>{selected.name}</h3>
            <p className="rp-kicker">ORIGINAL RUN OBSERVATION</p>
            <p className="rp-observation">{selected.observed}</p>
            {selected.evidence && <><p className="rp-kicker">TRIAGE EVIDENCE</p><p className="rp-observation">{selected.evidence}</p></>}
            {open.some(item=>item.id===selection) && <div className="rp-form">
              <label htmlFor="rp-note">Retest result{!selected.critical?' or waiver reason':''}</label>
              <textarea id="rp-note" rows="3" value={note} maxLength={500} onChange={event=>setNote(event.target.value)} placeholder="Record what you verified…" />
              <div className="rp-actions">
                <button className="rp-button rp-button-primary" disabled={!note.trim()} onClick={()=>resolve('Passed')}>Mark retest passed</button>
                {!selected.critical && <button className="rp-button rp-button-quiet" disabled={!note.trim()} onClick={()=>resolve('Waived')}>Waive case</button>}
              </div>
              {selected.critical && <small>Critical cases cannot be waived.</small>}
            </div>}
          </div>
        </section>
      </div>
      <footer className="rp-footer"><p role="status">{notice || 'Changes apply to this demo session only.'}</p><button className="rp-button rp-button-quiet" onClick={exportDecision}>Download decision <span aria-hidden="true">↓</span></button></footer>
    </div>
  </div>;
}
