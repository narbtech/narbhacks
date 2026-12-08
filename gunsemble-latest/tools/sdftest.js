const fs=require('fs');
eval(fs.readFileSync(require('path').join(__dirname,'..','src','sdf.js'),'utf8')+';global.GSXS=GSXS;');
function vol(m){let v=0;const p=m.pos,I=m.idx;for(let t=0;t<I.length;t+=3){const a=I[t]*3,b=I[t+1]*3,c=I[t+2]*3;v+=p[a]*(p[b+1]*p[c+2]-p[b+2]*p[c+1])-p[a+1]*(p[b]*p[c+2]-p[b+2]*p[c])+p[a+2]*(p[b]*p[c+1]-p[b+1]*p[c]);}return v/6;}
function test(name,s,h,o){const t=Date.now();const m=GSXS.mesh(s,h,o);console.log(name,'h',h,'tris',m.tris,'verts',m.verts,'ms',Date.now()-t,'vol',vol(m).toFixed(0));return m;}
global.vol=vol; global.test=test;
if (require.main===module){
const S=GSXS;
test('box',S.box(0,40,0,20,-5,5,2),0.8);
test('sphere',S.ellipsoid(0,0,0,10,10,10),0.5);
const pr=S.path().m(0,0).f(30,0,4).f(36,-20,6).l(22,-110).f(8,-118,6).f(-20,-112,8).f(-18,-60,20).l(-8,0).pts();
let t0=Date.now();const sh=S.shape(pr,0.4);console.log('shape ms',Date.now()-t0,sh.nx,sh.ny);
const g=S.extrude(sh,(x,y)=>11+2*Math.exp(-((y+50)*(y+50))/800),7);
test('grip',g,0.6);
test('grip',g,0.9);
}
