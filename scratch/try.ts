import { parseUtterance } from '../src/lib/parser';
import { SEED_CATALOG } from '../src/data/catalog';
const phrases = process.argv.slice(2);
for (const p of phrases) {
  const r = parseUtterance(p, SEED_CATALOG);
  console.log('>>', p, '|', r.normalized);
  for (const a of r.actions) {
    if (a.kind === 'command') console.log('   CMD', JSON.stringify(a.command));
    else for (const it of a.items) console.log('   ITEM', it.phrase, '→', it.item?.name ?? '-', it.score, it.status, 'qty', it.qty, it.spokenUnit ?? '', '| alts', it.alternatives.map(x=>x.item.name+':'+x.score.toFixed(2)).join(', '));
  }
}
