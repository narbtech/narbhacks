// load the SDF kit + realism sources in node with stubs, mesh a builder's SDF and report open edges
const fs=require('fs');
global.QA=64; global.ue={getState:()=>({quality:'high'})};
const src=['sdf.js','real_core.js','real_ar.js'].map(f=>fs.readFileSync(require('path').join(__dirname,'..','src',f),'utf8')).join('\n');
eval(src+';global.GSXS=GSXS;global.gsxStockBody=gsxStockBody;global.GSX_AR_STOCKS=GSX_AR_STOCKS;global.gsxButtPad=gsxButtPad;global.gsxSm=gsxSm;global.gsxShape=gsxShape;');
function openEdges(m){const E=new Map();const I=m.idx;let bad=0;for(let t=0;t<I.length;t+=3){for(let k=0;k<3;k++){const a=I[t+k],b=I[t+(k+1)%3];const key=a<b?a+','+b:b+','+a;E.set(key,(E.get(key)||0)+1);}}let open=0,nonman=0;const pts=[];for(const [k,v] of E){if(v===1){open++;if(pts.length<12){const a=+k.split(',')[0];pts.push([m.pos[a*3].toFixed(1),m.pos[a*3+1].toFixed(1),m.pos[a*3+2].toFixed(1)]);}}else if(v>2)nonman++;}return {open,nonman,pts};}
module.exports={openEdges};
if(require.main===module){
  const s=gsxStockBody(GSX_AR_STOCKS.ctr);
  const t=Date.now();const m=GSXS.mesh(s,0.9,{lip:1.6});console.log('ctr body tris',m.tris,'ms',Date.now()-t, JSON.stringify(openEdges(m)));
  const m2=GSXS.mesh(GSXS.box(0,40,0,20,-5,5,2),0.8);console.log('box',JSON.stringify(openEdges(m2)));
}
