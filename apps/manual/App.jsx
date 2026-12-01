import React, {useEffect,useRef,useState} from 'react';
import {categories, documents, prompts, reference, searchDocuments, tokenize} from './retrieval.mjs';
import './manual.css';

function Blueprint() {
  return <svg className="fm-blueprint" viewBox="0 0 450 224" aria-hidden="true">
    <defs><pattern id="fm-grid" width="20" height="20" patternUnits="userSpaceOnUse">
    <path d="M20 0H0V20" fill="none" stroke="#396872" strokeWidth=".6"/></pattern></defs>
    <path fill="url(#fm-grid)" d="M0 0h450v224H0z"/>
    <path d="M36 184h367M47 173V57m-5 6 5-6 5 6M91 197h262" stroke="#72c8bc" strokeWidth=".8" strokeDasharray="3 5"/>
    <g fill="#153f4a" stroke="#78cbbb" strokeWidth="2">
      <path d="m104 165 104-60 134 31-103 58z"/>
      <path d="m104 138 104-60 134 31-103 58z"/>
      <path d="m104 111 104-60 134 31-103 58z"/>
      <path d="m104 84 104-60 134 31-103 58z"/>
    </g>
    <g stroke="#78cbbb" opacity=".7"><path d="m122 83 88-50 112 25m-158 20 71 17m-56-25 62 15m-49-23 62 15" fill="none"/>
    <path d="m342 55 50-26h24m-74 107 45 20h29" fill="none" strokeDasharray="3 4"/></g>
    <g fill="#b6dcd5" fontSize="10" fontFamily="monospace"><text x="356" y="22">§ 02</text><text x="370" y="175">REF. 01</text><text x="48" y="206">INDEX / PASSAGES</text></g>
  </svg>;
}
function Highlight({text,terms}) {
  return text.split(/([a-z0-9]+)/gi).map((part,i) =>
    terms.includes(part.toLowerCase()) ? <mark key={i}>{part}</mark> : part);
}
export default function App() {
  const [input,setInput] = useState('');
  const [query,setQuery] = useState('');
  const [category,setCategory] = useState('All sources');
  const [selected,setSelected] = useState('');
  const [copied,setCopied] = useState('');
  const searchRef = useRef(null);
  const results = searchDocuments(query,category);
  const current = results.find(x => reference(x.doc) === selected) ?? results[0];
  const tokens = tokenize(query);
  useEffect(() => {
    const focus = event => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault(); searchRef.current?.focus();
      }
    };
    window.addEventListener('keydown',focus);
    return () => window.removeEventListener('keydown',focus);
  },[]);
  function run(value) {
    setInput(value); setQuery(value.trim()); setSelected(''); setCopied('');
  }
  async function copy(doc) {
    const cite = `${reference(doc)} — ${doc.title}: ${doc.label}`;
    try { await navigator.clipboard.writeText(cite); setCopied('Citation copied.'); }
    catch { setCopied(cite); }
  }
  return <main className="fm">
    <div className="fm-mast"><span><b>▤</b> Field Manual</span><span className="fm-index">● Browser index ready</span></div>
    <section className="fm-search" aria-labelledby="fm-title">
      <div className="fm-search-in">
        <p className="fm-kicker">OPERATIONS KNOWLEDGE BASE</p>
        <h1 id="fm-title">Find the right procedure.</h1>
        <form onSubmit={e => {e.preventDefault();run(input);}}>
          <label htmlFor="fm-query" className="fm-sr">Search procedures</label>
          <input id="fm-query" ref={searchRef} type="search" value={input} placeholder="Search procedures…" onChange={e => setInput(e.target.value)}/>
          <button type="submit">Search <span aria-hidden="true">↗</span></button>
        </form>
        <div className="fm-examples"><span>Try:</span>{prompts.map(p => <button key={p} onClick={() => {setCategory('All sources');run(p);}}>{p}</button>)}</div>
      </div>
      <Blueprint />
    </section>
    <div className="fm-work">
      <section className="fm-results" aria-labelledby="fm-results-heading">
        <div className="fm-results-head">
          <div><p className="fm-kicker">01 / SEARCH INDEX</p><h2 id="fm-results-heading">Results</h2></div>
          <label><span className="fm-sr">Source category</span><select value={category} onChange={e => {setCategory(e.target.value);setSelected('');setCopied('');}}>
            {['All sources', ...categories].map(c => <option key={c}>{c}</option>)}
          </select></label>
        </div>
        <p className="fm-results-count" aria-live="polite">{tokens.length
          ? `${results.length} matching ${results.length===1?'passage':'passages'} for “${query}”`
          : `${documents.length} passages · ${new Set(documents.map(d=>d.id)).size} manuals`}</p>
        {results.length>0 ? <ol className="fm-list">{results.map(({doc,score}) =>
          <li key={reference(doc)}><button aria-pressed={current?.doc===doc} onClick={() => {setSelected(reference(doc));setCopied('');}}>
            <div><span className="fm-ref">{doc.id} / §{doc.section}</span><strong>{doc.label}</strong><small>{doc.title}</small></div>
            <span className="fm-score" title="Ranking points">{score} pts</span>
          </button></li>
        )}</ol> : <div className="fm-empty">
          {tokens.length ? <p>No matches here. Try a device name, or choose <b>All sources</b>.</p>
            : <p>{query ? 'Enter a more specific search term.' : 'Search by symptom, equipment or procedure.'}</p>}
        </div>}
      </section>
      <section className="fm-inspect" aria-labelledby="fm-source-heading">
        <p className="fm-kicker">02 / SOURCE INSPECTOR</p>
        <h2 id="fm-source-heading">Source passage</h2>
        {current ? <>
          <div className="fm-source" key={reference(current.doc)}>
            <p className="fm-ref">{reference(current.doc)} · {current.doc.category}</p>
            <h3>{current.doc.label}</h3>
            <blockquote><Highlight text={current.doc.text} terms={current.matched}/></blockquote>
            <button className="fm-copy" onClick={() => copy(current.doc)}>Copy citation</button>
            <span className="fm-copy-out" role="status">{copied}</span>
          </div>
          <details className="fm-explain"><summary>Why this matched · {current.score} points</summary>
            <p>Matched: {current.matched.join(', ')}. Title or heading: {current.titlePoints}; tags: {current.tagPoints}; passage: {current.textPoints}; exact phrase: {current.phrasePoints}; full term coverage: {current.coveragePoints}.</p>
          </details>
        </> : <p className="fm-placeholder">Select a result to view the exact passage and its revision.</p>}
      </section>
    </div>
    <footer className="fm-footer"><span>Synthetic procedures only</span><span>Search runs in your browser · No model or network calls</span></footer>
  </main>;
}
