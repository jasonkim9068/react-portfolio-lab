export const TECHS = [
  { id: 'mi', name: 'Maya Ito', initials: 'MI', skill: 'Electrical' },
  { id: 'ro', name: 'Rafael Ortiz', initials: 'RO', skill: 'HVAC' },
  { id: 'ab', name: 'Amara Bell', initials: 'AB', skill: 'Mechanical' },
];

export const JOBS = [
  { id: 'FS-1042', site: 'Juniper Arcade', title: 'Panel verification', skill: 'Electrical', start: 480, end: 570, tech: 'mi', status: 'Done', priority: 'Routine' },
  { id: 'FS-1043', site: 'Aster Commons', title: 'Air handler diagnostic', skill: 'HVAC', start: 510, end: 630, tech: 'ro', status: 'On site', priority: 'Routine' },
  { id: 'FS-1044', site: 'Cobalt Exchange', title: 'Conveyor inspection', skill: 'Mechanical', start: 540, end: 630, tech: 'ab', status: 'Assigned', priority: 'Routine' },
  { id: 'FS-1045', site: 'Lantern Market', title: 'Breaker keeps tripping', skill: 'Electrical', start: 600, end: 660, tech: '', status: 'Queued', priority: 'Urgent' },
  { id: 'FS-1046', site: 'Rowan Pavilion', title: 'Lighting controller swap', skill: 'Electrical', start: 720, end: 840, tech: 'mi', status: 'Assigned', priority: 'Routine' },
  { id: 'FS-1047', site: 'Northline Studio', title: 'Supply vent survey', skill: 'HVAC', start: 750, end: 810, tech: '', status: 'Queued', priority: 'Routine' },
  { id: 'FS-1048', site: 'Marigold Depot', title: 'Loading door alignment', skill: 'Mechanical', start: 810, end: 900, tech: 'ab', status: 'Assigned', priority: 'Routine' },
];

export const DAY_START = 480;
export const DAY_END = 960;

export function formatTime(minutes) {
  return String(Math.floor(minutes / 60)).padStart(2, '0') + ':' + String(minutes % 60).padStart(2, '0');
}

export function parseTime(value) {
  if (!/^\d{2}:\d{2}$/.test(value)) return NaN;
  const [hours, minutes] = value.split(':').map(Number);
  return hours < 24 && minutes < 60 ? hours * 60 + minutes : NaN;
}

export function validateAssignment(jobs, job, technician, start) {
  if (job.status === 'Done' || job.status === 'On site') return { error: 'Only queued or assigned jobs can be rescheduled.' };
  const tech = TECHS.find(item => item.id === technician);
  if (!tech) return { error: 'Choose a technician.' };
  if (tech.skill !== job.skill) return { error: job.skill + ' work requires a technician with the matching skill.' };
  const end = start + job.end - job.start;
  if (!Number.isInteger(start) || start < DAY_START || end > DAY_END) {
    return { error: 'The entire visit must fit inside the 08:00–16:00 shift.' };
  }
  const clash = jobs.find(item =>
    item.id !== job.id && item.tech === technician && item.start < end && start < item.end);
  if (clash) return { error: 'Overlap with ' + clash.id + ' (' + formatTime(clash.start) + '–' + formatTime(clash.end) + '). Choose another time.' };
  return { job: { ...job, tech: technician, start, end, status: 'Assigned' } };
}
