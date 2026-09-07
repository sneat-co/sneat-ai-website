const base = (process.argv[2] || 'https://sneat.ai').replace(/\/$/, '');
const pages = ['/', '/for-families/', '/for-work/', '/for-developers/', '/skills/', '/skills/sneat/', '/agents/', '/trust/', '/roadmap/', '/llms.txt', '/llms-full.txt', '/chat/', '/chat/deep/link'];
const failures = [];
for (const p of pages) {
  let ok = false;
  for (let i = 0; i < 10 && !ok; i++) { const r = await fetch(base + p); ok = r.status === 200; if (!ok) await new Promise((r) => setTimeout(r, 3000)); }
  if (!ok) failures.push(p);
}
if (failures.length) { console.error(`Smoke failed for ${base}: ${failures.join(', ')}`); process.exit(1); }
console.log(`Smoke OK: ${base}`);
