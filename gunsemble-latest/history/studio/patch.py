import sys
src=open('/home/user/gs/live/app.js',encoding='utf-8').read()
studio=open('/home/user/gs/src/studio.js',encoding='utf-8').read()+'\n'+open('/home/user/gs/src/looks.js',encoding='utf-8').read()+'\n'+open('/home/user/gs/src/details.js',encoding='utf-8').read()
R=[]
def rep(old,new):
    R.append((old,new))
# staged explode consumers
rep('r.translate(new G(t.at[0]+t.explode[0]*e,t.at[1]+t.explode[1]*e,t.at[2]+t.explode[2]*e)),r}',
    'r.translate((q=>new G(t.at[0]+q[0],t.at[1]+q[1],t.at[2]+q[2]))(gsxEx(t,e))),r}')
rep('let E=C+f.current*.14,I=t.at[0]+t.explode[0]*E,P=t.at[1]+t.explode[1]*E,L=t.at[2]+t.explode[2]*E;',
    'let E=C+f.current*.14,Q=gsxEx(t,E),I=t.at[0]+Q[0],P=t.at[1]+Q[1],L=t.at[2]+Q[2];')
rep('let W=L?.explode??[0,0,0],j=v.explode;B=tr.project([F[0]+W[0]*j,F[1]+W[1]*j,F[2]+W[2]*j])',
    'let W=L?gsxEx(L,v.explode):[0,0,0];B=tr.project([F[0]+W[0],F[1]+W[1],F[2]+W[2]])')
rep('function rse(t,e){let r=t.assemble(e),{fit:n}=LR(t,e.firearmId);return n?tvt(r,n):r}',
    'function rse(t,e){let r=t.assemble(e),{fit:n}=LR(t,e.firearmId);return gsxExPrep(n?tvt(r,n):r)}')
# camera: studio profile, muzzle right, a little above and in front
rep('TKe={hero:{azimuth:32,polar:74}','TKe={hero:{azimuth:13,polar:83}')
rep('x=()=>a.width/a.height<.85?{azimuth:52,polar:72}:TKe.hero','x=()=>a.width/a.height<.85?{azimuth:15,polar:82}:TKe.hero')
rep('YMt={hero:"Front three-quarter"','YMt={hero:"Studio"')
# backdrop
rep('function FKe(){let t=vi(o=>o.scene),e=vi(o=>o.gl),r=ue(o=>o.quality)',
    'function FKe(){let t=vi(o=>o.scene),e=vi(o=>o.gl),gz=vi(o=>o.size),gk=Math.round(gz.width/Math.max(1,gz.height)*20),r=ue(o=>o.quality)')
rep('(0,ji.useEffect)(()=>(t.background=LKe(),()=>{t.background=null}),[t])',
    '(0,ji.useEffect)(()=>(t.background=gsxStudioBg(gz.width,gz.height,m2,ra),()=>{t.background=null}),[t,gk])')
# explode slider: play button, stop on drag
rep('function Mv({compact:t,className:e}){let r=ue(o=>o.explode),n=ue(o=>o.setExplode),a=(0,vVe.useId)(),i=Math.round(r*100);',
    'function Mv({compact:t,className:e}){let r=ue(o=>o.explode),gp=ue(o=>!!o.gsxPlay),n=ue(o=>o.setExplode),a=(0,vVe.useId)(),i=Math.round(r*100);')
rep('children:"Explode"}),(0,kC.jsx)("input",{id:a,type:"range",min:0,max:100,step:1,value:i,onChange:o=>n(Number(o.target.value)/100),',
    'children:"Explode"}),gsxPlayButton(kC,ue,r,gp,t),(0,kC.jsx)("input",{id:a,type:"range",min:0,max:100,step:1,value:i,onChange:o=>{gsxStopExplode(ue),n(Number(o.target.value)/100)},')
rep('let l=ue(b=>b.explode),c=ue(b=>b.setExplode),u=(0,pc.useId)(),[d,f]=(0,pc.useState)(!1)',
    'let l=ue(b=>b.explode),gp=ue(b=>!!b.gsxPlay),c=ue(b=>b.setExplode),u=(0,pc.useId)(),[d,f]=(0,pc.useState)(!1)')
rep('children:"Break it down"}),(0,ur.jsx)("input",{id:u,type:"range",min:0,max:100,step:1,value:Math.round(l*100),onChange:b=>c(Number(b.target.value)/100),',
    'children:"Break it down"}),gsxPlayButton(ur,ue,l,gp,!1),(0,ur.jsx)("input",{id:u,type:"range",min:0,max:100,step:1,value:Math.round(l*100),onChange:b=>{gsxStopExplode(ue),c(Number(b.target.value)/100)},')
# extra edits appended by later iterations
for extra in ('patch_more.py','patch_looks.py','patch_detail.py'):
    try:
        exec(open('/home/user/gs/src/'+extra,encoding='utf-8').read())
    except FileNotFoundError:
        pass
out=src
for old,new in R:
    n=out.count(old)
    if n!=1:
        print('ANCHOR COUNT',n,'for',old[:90]); sys.exit(1)
    out=out.replace(old,new)
first_nl=out.index('\n')
assert out[:first_nl]=='"use strict";(()=>{'
out=out[:first_nl+1]+studio+'\n'+out[first_nl+1:]
open('/home/user/gs/work/app.js','w',encoding='utf-8').write(out)
print('ok',len(R),'edits', len(out))
