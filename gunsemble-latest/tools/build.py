# Build the realism pass and the owner tools on top of the live app: exact-once replacements + injected sources.
# Paths are relative to the gunsemble-latest folder: base/ in, src/ injected, app/ out (debug copy in debug/).
# Each can be moved with an environment variable: GSX_BASE (folder), GSX_SRC, GSX_OUT, GSX_OUTD.
import sys, os, re, json
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BASE=os.environ.get('GSX_BASE',os.path.join(ROOT,'base'))
LIVE=os.path.join(BASE,'app.js')
LIVE_HTML=os.path.join(BASE,'index.html')
SRC=os.environ.get('GSX_SRC',os.path.join(ROOT,'src'))
src=open(LIVE,encoding='utf-8').read()
R=[]
def rep(old,new):
    R.append((old,new))
def hook(fn, impl):
    # route builder fn through impl(args...) first; impl returns null/undefined to fall back to the original
    m=re.search(r'function '+re.escape(fn)+r'\(([^)]*)\)\{',src)
    assert m, 'no fn '+fn
    params=m.group(1)
    names=[p.split('=')[0].strip() for p in params.split(',') if p.strip()]
    call=impl+'('+','.join(names)+')'
    rep(m.group(0), m.group(0)+'try{let __g='+call+';if(__g)return __g}catch(__e){gsxRErr("'+fn+'",__e)}')
def hookpost(fn, impl):
    # run the original builder, then hand its result to impl(result, args...); impl returns null to keep it
    m=re.search(r'function '+re.escape(fn)+r'\(([^)]*)\)\{',src)
    assert m, 'no fn '+fn
    names=[p.split('=')[0].strip() for p in m.group(1).split(',') if p.strip()]
    a=','.join(names)
    pre=('if(!'+fn+'.__by){let __o;'+fn+'.__by=1;try{__o='+fn+'('+a+')}finally{'+fn+'.__by=0}'
         'try{let __g='+impl+'(__o'+(','+a if a else '')+');if(__g)return __g}catch(__e){gsxRErr("'+fn+'",__e)}return __o}')
    rep(m.group(0), m.group(0)+pre)
files=['sdf.js','real_core.js','real_mat.js']
extra=[f for f in sorted(os.listdir(SRC)) if f.startswith('real_') and f.endswith('.js') and f not in files]
files+=extra
# owner tools (2026-12-09): data, ballistics engine, then the components
files+=[f for f in ['owner_data.js','owner_bal.js','owner_tools.js','owner2_data.js','owner2_tools.js'] if os.path.exists(os.path.join(SRC,f))]
code='\n'.join(open(os.path.join(SRC,f),encoding='utf-8').read() for f in files if os.path.exists(os.path.join(SRC,f)))
for f in ([] if os.environ.get('GSX_NOHOOK') else ['hooks.py','owner_hooks.py','owner2_hooks.py']):
    p=os.path.join(SRC,f)
    if os.path.exists(p): exec(open(p,encoding='utf-8').read())
out=src
for old,new in R:
    n=out.count(old)
    if n!=1:
        print('ANCHOR COUNT',n,'for',old[:120]); sys.exit(1)
    out=out.replace(old,new)
first_nl=out.index('\n')
assert out[:first_nl]=='"use strict";(()=>{'
out=out[:first_nl+1]+code+'\n'+out[first_nl+1:]
OUTW=os.environ.get('GSX_OUT',os.path.join(ROOT,'app')); OUTD=os.environ.get('GSX_OUTD',os.path.join(ROOT,'debug'))
os.makedirs(OUTW,exist_ok=True); os.makedirs(OUTD,exist_ok=True)
open(OUTW+'/app.js','w',encoding='utf-8').write(out)
open(OUTW+'/index.html','w',encoding='utf-8').write(open(LIVE_HTML,encoding='utf-8').read())
# debug copy exposing the store
a='function VKe(){'
assert out.count(a)==1
dbg=out.replace(a,'function VKe(){window.__gs={ue,tr,Da,q1,T4,Eit,Zl,Do,Ze,sX,GSXS,gsxGeo,gsxRErrs,gsxTimes,views:TKe,kit:{q,N,je,sne,n5,dm,Zr,Pe,$A:$A,IH,lo,wc,Qe},loadPlat:hw,plat:f4,decode:X1,parseCode:a0,factory:Om,fa:Xr,cr,PR,Sf,gsxStore,o2:typeof GSX_FA_FIXED==="undefined"?null:{fixed:GSX_FA_FIXED,meta:GSX_SPEC_META,thread:gsxThread,chamber:gsxChamber,rate:gsxRate,mount:gsxMount,cans:GSX_CANS,codeCart:gsxCodeCart,picks:gsxPicks,holster:gsxHolsterProfile,ctrlParts:gsxCtrlParts,ctrlFam:gsxCtrlFam,pitchNorm:gsxPitchNorm,pitchEq:gsxPitchEq,pitchTyp:gsxPitchTyp,maxCap:gsxMaxCap,faFix:gsxFaFix,canSize:gsxCanSize,canAdds:gsxCanAdds,planRows:gsxPlanRows,offered:gsxOffered,cart:gsxCart,specRecs:GSX_SPEC_RECS,ctrl:GSX_CTRL,carry:GSX_CARRY,pitchList:GSX_PITCH_TYP,canQD:GSX_CAN_QD,caseFit:gsxCaseFit,today:gsxToday,ics:gsxIcs,recallLine:gsxRecallLine,recallsFor:gsxRecallsFor,daysSince:gsxDaysSince,canNoData:GSX_CAN_NODATA,canMissing:gsxCanNoData,carts:GSX_CARTS,calKey:GSX_CAL_KEY,ownSrc:GSX_OWN_SRC,ammoRules:GSX_AMMO_RULES,recoil:gsxRecoil,velAt:gsxVelAt,defLoad:gsxDefaultLoad,balSolve:gsxBalSolve,energy:gsxEnergy,an:gsxAn,zeroClass:gsxZeroClass,zeroSub:gsxZeroSubYd,zeroTick:gsxZeroTick,zeroSet:GSX_ZERO_SET,cartExtra:GSX_CART_EXTRA,cartKeys:gsxCartKeys,pointBlank:gsxPointBlank,spreadAt:gsxSpreadAt,pbFar:gsxPbFar,grpTxt:gsxGrpTxt,sightH:gsxSightH,opticFor:gsxOpticFor,scopePlat:GSX_SCOPE_PLAT,opticSeat:gsxOpticSeat,glassMid:gsxGlassMid,opticIndexes:gsxOpticIndexes,pistolPlat:GSX_PISTOL_PLAT,indexIsFor:gsxIndexIsFor,zeroSetup:gsxZeroSetup,zeroFor:gsxZeroFor,loadPick:gsxLoadPick,dayOk:gsxDayOk,zeroCanKeep:gsxZeroCanKeep,zeroKey:GSX_ZERO_KEY,zeroClean:gsxZeroClean,zeroEmpty:gsxZeroEmpty,zeroRec:gsxZeroRec,zeroSig:gsxZeroSig,zeroEdit:gsxZeroEdit,zeroKeep:gsxZeroKeep,zeroInit:gsxZeroInit,zeroKeptLoad:gsxZeroKeptLoad,pbSizes:gsxPbSizes,clickIn:gsxClickIn,clicks:GSX_CLICKS,sightIn:gsxSightIn,siDists:gsxSiDists,recoilScale:gsxRecoilScale,recoilScaleTxt:gsxRecoilScaleTxt,rcScale:GSX_RC_SCALE,balAt:gsxBalAt,t:GSX_T}};')
open(OUTD+'/app.js','w',encoding='utf-8').write(dbg)
open(OUTD+'/index.html','w',encoding='utf-8').write(open(LIVE_HTML,encoding='utf-8').read())
# model files (assets/models/*.glb, real_glb.js) sit next to the page in both copies
import shutil
MODELS=os.path.join(ROOT,'assets','models')
if os.path.isdir(MODELS):
    for d in (OUTW,OUTD):
        os.makedirs(os.path.join(d,'models'),exist_ok=True)
        for f in sorted(os.listdir(MODELS)):
            if f.endswith('.glb'): shutil.copyfile(os.path.join(MODELS,f),os.path.join(d,'models',f))
print('built',len(R),'edits',len(out),'bytes; files',files)
