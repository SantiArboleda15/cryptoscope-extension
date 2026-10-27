const fs = require('fs');
let c = fs.readFileSync('frontend/src/dashboard/DashboardApp.tsx','utf8');
c = c.replace('hint={signalStatusLabel ? signalStatusLabel : Convicci?n %}','hint={signalStatusLabel ? signalStatusLabel : Convicci\u00f3n %}');
c = c.replace('hint={EMA 200 }','hint={EMA 200 }');
c = c.replace('hint={ATR }','hint={ATR }');
c = c.replace('hint={M?x.  ? M?n. }','hint={M\u00e1x.  \u00b7 M\u00edn. }');
fs.writeFileSync('frontend/src/dashboard/DashboardApp.tsx', c);
