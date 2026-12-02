const { chromium } = require('playwright');
(async () => {
  const out = process.argv[2];
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  const errors = [];
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', (e) => errors.push(String(e)));
  for (const [name, port] of [['northbar', 8083], ['kestrel', 8082], ['brightcoat', 8081]]) {
    await page.goto(`http://127.0.0.1:${port}/`);
    await page.waitForTimeout(1500);
    await page.screenshot({ path: `${out}/${name}.png`, fullPage: false });
    console.log(name, 'status:', await page.textContent('#assistant-status'));
  }
  await page.goto('http://127.0.0.1:8080/');
  await page.waitForTimeout(1500);
  console.log('ridgeline status:', await page.textContent('#assistant-status'));
  const result = await page.evaluate(async () => {
    const { App } = await import('./script.js');
    const p = App.page;
    const r = [];
    r.push(p.recordStep({ company: 'Brightcoat Finishing', lot: 'BC-1207', status: 'ok', findings: 'Cure 190 °C / 10 min, film 78 µm, adhesion class 0: all within window. Powder lot KP-4471.', upstream_lots: ['KP-4471'], withheld: ['customer', 'parts', 'unit_price_usd'] }).ok);
    r.push(p.recordStep({ company: 'Kestrel Powder Co.', lot: 'KP-4471', status: 'suspect', findings: 'HAA curing agent 4.1 % (spec 4.6–5.4) and gel time 214 s (spec 120–180): out of spec. Released under concession CN-0917.', withheld: ['customers', 'price_usd_kg', 'concession_reason'] }).ok);
    r.push(p.recordStep({ company: 'Northbar Steel', lot: 'NB-88213', status: 'excluded', findings: 'All mill certificate tests within spec.', withheld: ['customer', 'unit_price_usd_t'] }).ok);
    r.push(p.recordStep({ company: 'Acme', lot: 'X', status: 'ok', findings: '' }).ok);
    const c = p.containByCoatLots({ powder_lot: 'KP-4471', coat_lots: ['BC-1203', 'BC-1207', 'BC-1211', 'BC-1215'], reason: 'KP-4471 curing agent 4.1 % and gel time 214 s out of spec; our MEK test shows under-cure.' });
    r.push(c.containment.totals);
    r.push(c.containment.not_ours);
    r.push(p.writeEightD({ d2_problem: 'Blistering on RX-600 enclosures from lot RE-24-1187, 4 of 40 returned.', d3_containment: 'Hold 60 units of RE-24-1196; trace 370 shipped units.', d4_root_cause: 'Candidate: under-cure from powder lot KP-4471.', d5_corrective: 'Kestrel: recall KP-4471.' }).ok);
    window.dispatchEvent(new CustomEvent('lottrace:consent', { detail: { partner: 'Kestrel Powder Co.', host: '127.0.0.1:8082', request: 'Powder lot KP-4471: certificate of analysis against spec, release status and shipments.', decision: 'allow' } }));
    return r;
  });
  console.log(JSON.stringify(result));
  await page.waitForTimeout(600);
  await page.screenshot({ path: `${out}/ridgeline.png`, fullPage: true });
  console.log('errors:', JSON.stringify(errors.filter((e) => !/favicon/.test(e))));
  await browser.close();
})();
