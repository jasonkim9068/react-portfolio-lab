export const documents = [
  {id:'FM-101',title:'Gateway recovery after a power loss',category:'Recovery',version:'3.2',section:'2.1',label:'Restart sequence',tags:'gateway offline restart power outage lights',text:'Check that the gateway power indicator is steady, then wait 90 seconds for the local network link. If the status light stays amber, restart the gateway from the maintenance screen and wait for its self-check to finish.'},
  {id:'FM-101',title:'Gateway recovery after a power loss',category:'Recovery',version:'3.2',section:'2.2',label:'When to escalate',tags:'gateway offline no lights escalation restart',text:'If the gateway is still offline five minutes after a restart, record the device ID, the indicator color and the time of the outage. Escalate to the shift lead before attempting a second restart.'},
  {id:'FM-204',title:'Handheld inspection before shift',category:'Equipment',version:'1.8',section:'1.1',label:'Battery and scanner check',tags:'scanner handheld battery charge barcode',text:'Start the shift with at least 60 percent battery. Scan a test barcode from the kit and confirm that the displayed value matches the label. Swap the handheld if the test fails twice.'},
  {id:'FM-206',title:'Replace a label printer cartridge',category:'Equipment',version:'2.0',section:'3.1',label:'Load and verify',tags:'printer cartridge labels paper streak calibration',text:'Pause the print queue and let the printer cool. Install the approved cartridge, resume the queue and print a one-label alignment sample. Verify alignment before printing the batch.'},
  {id:'FM-307',title:'Synchronize work completed offline',category:'Data sync',version:'2.4',section:'4.1',label:'Upload from the local queue',tags:'offline sync pending network upload',text:'Reconnect the tablet to an approved network and open the Pending work view. Select Sync now once. Keep the view open until the pending count reaches zero or the app reports a specific error.'},
  {id:'FM-307',title:'Synchronize work completed offline',category:'Data sync',version:'2.4',section:'4.2',label:'Resolve a duplicate work record',tags:'offline sync duplicate conflict record upload',text:'If sync reports a duplicate work record, compare the local record ID and the remote record ID. Preserve both until a supervisor confirms which record should remain active.'},
  {id:'FM-402',title:'Record a clean shift handoff',category:'Shift handoff',version:'1.5',section:'1.2',label:'Handoff checklist',tags:'shift handoff checklist open tasks supervisor',text:'List unresolved jobs with an owner, next action and due time. Add any device taken out of service and the replacement asset ID. Review the list with the incoming shift lead.'},
  {id:'FM-403',title:'Verify a replacement asset',category:'Shift handoff',version:'1.0',section:'2.1',label:'Asset log',tags:'replacement asset spare id device log',text:'Record the asset ID of the replacement and the device returned to storage. Perform the equipment check before marking the replacement ready in the shift log.'},
];
export const categories = [...new Set(documents.map(d => d.category))];
export const prompts = ['gateway offline', 'duplicate work record', 'battery check'];
const stop = new Set(['a','an','and','are','after','for','how','i','in','is','of','the','to','what','when','with','do','my']);
export const tokenize = text => (text.toLowerCase().match(/[a-z0-9]+/g) ?? []).filter(token => !stop.has(token));
const words = text => new Set(tokenize(text));
const index = documents.map(doc => ({
  doc,
  title:words(doc.title + ' ' + doc.label),
  tags:words(doc.tags),
  body:words(doc.text),
  phrases:[doc.title,doc.label,doc.text].map(s => s.toLowerCase()),
}));
export const reference = doc => `${doc.id} §${doc.section} · rev ${doc.version}`;
export function searchDocuments(query, category = 'All sources') {
  const tokens = [...new Set(tokenize(query))];
  if (!tokens.length) return [];
  const phrase = query.trim().toLowerCase().replace(/\s+/g,' ');
  return index.filter(({doc}) => category === 'All sources' || doc.category === category)
    .flatMap(({doc,title,tags,body,phrases}) => {
      const matched = tokens.filter(term => title.has(term) || tags.has(term) || body.has(term));
      if (!matched.length) return [];
      const titlePoints = tokens.filter(x => title.has(x)).length * 5;
      const tagPoints = tokens.filter(x => tags.has(x)).length * 3;
      const textPoints = tokens.filter(x => body.has(x)).length;
      const phrasePoints = tokens.length > 1 && phrases.some(s => s.includes(phrase)) ? 4 : 0;
      const coveragePoints = matched.length === tokens.length && tokens.length > 1 ? 2 : 0;
      return [{doc, matched, titlePoints, tagPoints, textPoints, phrasePoints, coveragePoints,
        score:titlePoints+tagPoints+textPoints+phrasePoints+coveragePoints}];
    })
    .sort((a,b) => b.score-a.score || b.matched.length-a.matched.length ||
      a.doc.id.localeCompare(b.doc.id) || a.doc.section.localeCompare(b.doc.section));
}
