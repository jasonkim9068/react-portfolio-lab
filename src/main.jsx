import React, {lazy, Suspense, useEffect, useState} from 'react';
import {createRoot} from 'react-dom/client';
import './shell.css';

const demos = [
 {key:'dispatch', num:'01', group:'FIELD OPERATIONS', title:'Dispatch Desk', copy:'Prioritize service jobs and decide who handles the next stop.', app:lazy(()=>import('../apps/dispatch/App.jsx'))},
 {key:'qa', num:'02', group:'QUALITY ENGINEERING', title:'Release Proof', copy:'Triage regression results and make a release decision based on evidence.', app:lazy(()=>import('../apps/qa/App.jsx'))},
 {key:'manual', num:'03', group:'KNOWLEDGE RETRIEVAL', title:'Field Manual', copy:'Search an offline technical library and trace results back to their sources.', app:lazy(()=>import('../apps/manual/App.jsx'))}
];
function current(){return window.location.hash.slice(1)}
function Lab(){
 const [route,setRoute]=useState(current);
 useEffect(()=>{const listener=()=>{setRoute(current()); window.scrollTo(0,0)};window.addEventListener('hashchange',listener);return()=>window.removeEventListener('hashchange',listener)},[]);
 const selected=demos.find(d=>d.key===route);
 useEffect(()=>{document.title=selected ? selected.title+' | React Portfolio Lab' : 'React Portfolio Lab'},[selected]);
 const Demo=selected?.app;
 return <><header className="lab-bar"><a className="lab-logo" href="#home"> <span aria-hidden="true">◈</span> React Portfolio Lab</a><nav aria-label="Demos">{demos.map(d=><a key={d.key} href={'#'+d.key} aria-current={route===d.key?'page':undefined}>{d.title}</a>)}</nav></header>
 {selected ? <Suspense fallback={<p className="lab-loading" role="status">Opening {selected.title}…</p>}><Demo key={selected.key}/></Suspense> :
 <main className="lab-home"><div className="lab-wrap">
 <section className="lab-intro"><p className="lab-meta">ENGINEERING PORTFOLIO <span/> VOL. 01</p>
 <h1>Three workflows.<br/><em>Built in React.</em></h1>
 <p>Interactive demos for dispatch, regression testing, and document retrieval. Everything runs in your browser with fictional data.</p>
 <svg viewBox="0 0 400 290" aria-hidden="true" className="lab-drawing"><defs><pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M20 0H0V20" fill="none" stroke="#313d39"/></pattern></defs><path d="M0 0h400v290H0z" fill="url(#grid)"/><path d="M32 215h87v-72h79V69h169M32 247h181v-74h154M155 215v-32h119v-68h93" stroke="#9defb9" opacity=".8" fill="none"/><g fill="#161d1a" stroke="#9defb9" strokeWidth="2"><circle cx="119" cy="143" r="8"/><circle cx="213" cy="247" r="8"/><circle cx="274" cy="115" r="8"/><circle cx="367" cy="69" r="8"/></g><g fill="#9defb9" fontSize="11" fontFamily="monospace"><text x="127" y="130">01</text><text x="220" y="235">02</text><text x="282" y="103">03</text></g></svg></section>
 <section className="lab-work" aria-label="Portfolio projects">{demos.map(d=><a className="lab-row" key={d.key} href={'#'+d.key}><span className="lab-num">/{d.num}</span><div><span className="lab-meta">{d.group}</span><h2>{d.title}</h2></div><p>{d.copy}</p><span className="lab-arrow" aria-hidden="true">↗</span></a>)}</section>
 <footer className="lab-footer">JINHO KIM <span>REACT · VITE · PLAYWRIGHT</span></footer>
 </div></main>}</>;
}
createRoot(document.getElementById('root')).render(<Lab/>);
