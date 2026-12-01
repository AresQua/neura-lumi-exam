const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const app = fs.readFileSync(path.join(__dirname,'../js/app.js'),'utf8');
const bagian = (a,b) => app.slice(app.indexOf(a),app.indexOf(b,app.indexOf(a)));
const { majuPegas, geometriCair, kotakBulat, konturCair } = vm.runInNewContext(
  bagian('const jepit =','\n')+'\n'+bagian('const halus =','\n')+'\n'+
  bagian('  function majuPegas','  function buatBolaPilihan')+
  bagian('  function haluskanKontur','  function siapkanDurasi')+
  '({ majuPegas, geometriCair, kotakBulat, konturCair })'
);
for (const datar of [true,false]) {
  let lama=0;
  for (let i=0;i<=10000;i++) {
    const g=i/10000;
    const a={x:10,y:22,w:datar ? 480-96*g : 149,h:90,r:20};
    const t={x:datar ? 414 : 0,y:datar ? 68 : 152,w:datar ? 172 : 308,h:44,r:14};
    const b=geometriCair(a,t,datar,20,g,0);
    assert.ok(Number.isFinite(b.K) && b.K>=0 && b.K<=32 && Math.abs(b.K-lama)<.1);
    lama=b.K;
    if (!i) {
      assert.equal(b.K,0); assert.equal(b.h,t.h);
      assert.equal(konturCair(a,b,datar),kotakBulat(a));
    }
    if (i===10000) {
      assert.equal(b.K,0);
      for (const k of ['x','y','w','h','r']) assert.equal(b[k],t[k]);
      assert.equal(konturCair(a,b,datar),kotakBulat(a)+kotakBulat(t));
    }
  }
}
for (const [k,d,target] of [[120,16,1],[120,20,0],[75,12,1],[180,26,1]]) {
  const a={p:1-target,v:target?1.5:-1}, b={...a};
  for (let i=0;i<90;i++) {
    majuPegas(a,target,k,d,1/60);
    majuPegas(b,target,k,d,1/120); majuPegas(b,target,k,d,1/120);
    assert.ok(Math.abs(a.p-b.p)<1e-12 && Math.abs(a.v-b.v)<1e-12);
  }
}
console.log('Lulus: kedua kontur ujung, kontinuitas K dan seluruh lintasan 60/120 Hz.');
