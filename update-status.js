// Sets outreach_status='contacted' + outreach_detail for confirmed-sent domains.
// Usage: node update-status.js
const fs = require('fs');
const sent = new Set();
// burst sends verified in INBOX.Sent + manual resend
for (const f of ['/tmp/reta-mail/confirmed-ps.txt', '/tmp/reta-mail/confirmed-new.txt', '/tmp/reta-mail2/confirmed-new.txt']) for (const line of fs.readFileSync(f, 'utf8').split('\n')) {
  if (line.trim()) sent.add(line.trim());
}
// background sender results
for (const logPath of ['/tmp/reta-mail/sendlog.txt', '/tmp/reta-mail2/sendlog.txt']) {
if (fs.existsSync(logPath)) {
  for (const l of fs.readFileSync(logPath, 'utf8').split('\n')) {
    if(!/^(OK|RUN st=0)/.test(l)) continue; const dm = (l.match(/\d{2}-([\w.-]+\.(?:com|net|info|eu|cn|co\.uk|live))/) || [])[1]; if (dm) sent.add(dm);
  }
}
}
const file = '/tmp/reta-refresh/data.js';
const src = fs.readFileSync(file, 'utf8');
const g = new Function(src + '; return RETATRUTIDE_DATA;');
const data = g();
const now = new Date().toISOString();
const today = now.slice(0, 10);
let updated = 0, missing = [];
for (const s of data) {
  const eligible = s.email && s.reachable !== false && s.outreach_status !== 'dead' && s.outreach_status !== 'scam';
  if (!eligible) continue;
  if (sent.has(s.domain)) {
    const MARK = 'current price Retatrutide 60 mg vials + GHK-Cu 60 mg vials';
    if (!(s.outreach_detail || '').includes(MARK)) {
      updated++;
      s.outreach_status = 'contacted';
      s.last_updated = now;
      s.last_updated = now;
      const note = `Contacted ${today} (email from nicholas@gowang.cloud): current price Retatrutide 60 mg vials + GHK-Cu 60 mg vials, shipping time to Thailand, MOQ, Alipay/WeChat Pay, COA/HPLC-MS. WhatsApp/WeChat contact on file (not published).`;
      s.outreach_detail = s.outreach_detail ? note + ' ' + s.outreach_detail : note;
    }
  } else {
    missing.push(s.domain);
  }
}
console.log(`changed=${updated} confirmed-sent=${sent.size} not-confirmed=${missing.join(',') || 'none'}`);
fs.writeFileSync(file, '/* Supplier records preserved from the original public directory. */\nglobalThis.RETATRUTIDE_DATA = ' + JSON.stringify(data, null, 2) + ';\n');
console.log('data.js rewritten');
