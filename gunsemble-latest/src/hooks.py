# Realism pass hooks: exact-once replacements in the live bundle (run by tools/build.py; rep/hook/src in scope)

# ---------- finishes
# hard-anodised black: darker charcoal, satin
rep('anodized:t=>({color:t,metalness:.4,roughness:.46,normal:"grain",normalScale:.32,specularIntensity:.9})',
    'anodized:t=>({color:t,metalness:.42,roughness:.44,normal:"grain",normalScale:.28,specularIntensity:.95})')
rep('uvt.has(t)?gi.anodized("#3a3b3e"):{...gi.ceramic("#3e3f42"),roughness:.44}',
    'uvt.has(t)?gi.anodized("#2f3034"):{...gi.ceramic("#2e2f32"),roughness:.5}')
rep('black:gi.anodized("#3a3b3e")', 'black:gi.anodized("#2f3034")')
# nitride slides: near-black, low sheen
rep('nitride:(t="#4a4c50")=>({color:t,metalness:.85,roughness:.34,normal:"grain",normalScale:.18,clearcoat:.32,clearcoatRoughness:.2})',
    'nitride:(t="#3a3c40")=>({color:t,metalness:.85,roughness:.38,normal:"grain",normalScale:.2,clearcoat:.22,clearcoatRoughness:.24})')
# bluing reads blue-black, not blue-grey
rep('blued:()=>({color:"#3f4757",metalness:1,roughness:.13,normal:"brushed",normalScale:.025,anisotropy:.2,anisotropyRotation:lX,clearcoat:.5,clearcoatRoughness:.06})',
    'blued:()=>({color:"#282b31",metalness:1,roughness:.16,normal:"brushed",normalScale:.025,anisotropy:.2,anisotropyRotation:lX,clearcoat:.55,clearcoatRoughness:.05})')
rep('matteBlued:()=>({color:"#4c525c",metalness:.95,roughness:.42,normal:"grain",normalScale:.3})',
    'matteBlued:()=>({color:"#2f3135",metalness:.9,roughness:.42,normal:"grain",normalScale:.28})')
# phosphate / parkerizing: darker grey-green
rep('steel:gi.phosphate("#484a4a")', 'steel:gi.phosphate("#3e4140")')
rep('parkerized:gi.phosphate("#4b4e4b")', 'parkerized:gi.phosphate("#424542")')
rep('case"parkerized":return gi.phosphate("#4b4e4b")', 'case"parkerized":return gi.phosphate("#424542")')
# black polymer and rubber
rep('polymer:gi.polymer("#3b3c3f")', 'polymer:gi.polymer("#2c2d30")')
rep('rubber:gi.rubber("#333336")', 'rubber:gi.rubber("#252527")')
# nylon webbing for slings (src/real_sling.js); the photoreal family of the same name takes it from here
rep('leather:{color:"#5b3922",metalness:0,roughness:.6,normal:"leather"', 'webbing:{color:"#252528",metalness:0,roughness:.8,rough:null,sheen:.55,sheenRoughness:.45,sheenColor:"#5a5a5e"},canvas:{color:"#2a2a28",metalness:0,roughness:.88,rough:null,sheen:.5,sheenRoughness:.6,sheenColor:"#56564f"},leather:{color:"#5b3922",metalness:0,roughness:.6,normal:"leather"')
rep('polymer:t=>({color:O7(t,B7),metalness:0,roughness:.58,normal:"stipple",normalScale:.3,specularIntensity:.75,sheen:.25,sheenRoughness:.55,sheenColor:"#6b6e73"})',
    'polymer:t=>({color:O7(t,B7),metalness:0,roughness:.6,normal:"stipple",normalScale:.34,specularIntensity:.7,sheen:.22,sheenRoughness:.6,sheenColor:"#62656a"})')
# wood: real grain texture and an oil finish
rep('walnut:()=>Qu(ose("walnut"),300,150)', 'walnut:()=>Qu(gsxWood("walnut"),300,150)')
rep('birch:()=>Qu(ose("birch"),300,150)', 'birch:()=>Qu(gsxWood("birch"),300,150)')
rep('wood:(t,e,r)=>({color:svt(t),metalness:0,roughness:.55,albedo:e,normal:"woodNormal",normalScale:.4,rough:"woodRough",clearcoat:r,clearcoatRoughness:.3})',
    'wood:(t,e,r)=>({color:svt(t),metalness:0,roughness:.5,albedo:e,normal:"woodNormal",normalScale:.05,rough:"woodRough",clearcoat:r,clearcoatRoughness:.22})')
# Serbian red (the Zastava M70's furniture, a finish the builds thread added) is red-stained wood: drawn as wood, not polymer
rep('if(r==="birch")return gi.wood(e.color,"birch",.28);', 'if(r==="birch")return gi.wood(e.color,"birch",.28);if(r==="serbred")return gi.wood(e.color,"walnut",.3);')

# ---------- indexed SDF meshes: count triangles, not vertices, when weighing a part's materials
rep('var s = g.geo.attributes && g.geo.attributes.position ? g.geo.attributes.position.count : 1;',
    'var s = g.geo.index ? g.geo.index.count : g.geo.attributes && g.geo.attributes.position ? g.geo.attributes.position.count : 1;')

# ---------- AR-15
hook('n6e', 'gsxArGrip2')
hook('DH', 'gsxArStock')
hook('j6e', 'gsxArMag')
hook('I6e', 'gsxArLower2')
hook('gne', 'gsxArPin'); hook('N6e', 'gsxArFcPins'); hook('U6e', 'gsxArMagCatch'); hook('F6e', 'gsxArBoltCatch')
hook('P6e', 'gsxArGuard'); hook('$6e', 'gsxArGuardBow')

# ---------- AK (src/real_ak.js): the steel magazine as pressed sheet steel
hook('Uke', 'gsxAkMag')
# the receiver's right side as on a real AKM: no CAD panels, pressed magazine dimple, selector with boss, arm and blade,
# domed pin heads, the charging handle at the port's front end (carrier and handle extensions moved with it)
hook('pke', 'gsxAkRcv'); hook('Oke', 'gsxAkSel'); hook('Dke', 'gsxAkPins'); hook('bke', 'gsxAkCarrier'); hookpost('Bke', 'gsxAkKnob')
# the top cover with pressed ribs (smooth bumps rising out of the sheet, across the top and along the rear of the
# sides) instead of square bands whose bevels drew bright lines; the railed TWS cover stays the base's
hook('mke', 'gsxAkCover')

# ---------- slings: one smooth strap of woven webbing with sewn folds, swivels, adjuster, tab or pad (src/real_sling.js)
rep('()=>rMe(hr,Vt,gt)', '()=>gsxSlingAR(hr,Vt,gt)')
rep('()=>DAe(Y,te,ce)', '()=>gsxSlingBolt(Y,te,ce)')
rep('()=>NTe(ce,he,ae)', '()=>gsxSlingSG(ce,he,ae)')
rep('()=>Kke(he,Te[0],Te[1],Ne[0],Ne[1])', '()=>gsxSlingAK(he,Te[0],Te[1],Ne[0],Ne[1])')
rep('()=>XEe(te,ce,Y)', '()=>gsxSlingLever(te,ce,Y,me)')
rep('()=>JIe(te,he,ae)', '()=>gsxSlingRF(te,he,ae)')
rep('()=>K9e(Y,he,ae)', '()=>gsxSlingClassic(Y,he,ae,!!x)')
rep('()=>WPe(he,ae)', '()=>gsxSlingPCC(he,ae)')
# the classic's swivels were 27.8 mm inside, too narrow for the 1.25 in M1907 sling: redrawn in round wire
rep('H("classic/fswivel",b9e)', 'H("classic/fswivel",gsxClSwivelF)')
rep('H("classic/rswivel",H9e)', 'H("classic/rswivel",gsxClSwivelR)')
# the back sling point sat 34 mm under the buffer tube, which on skeleton stocks (BCM Gunfighter, STR) is the open
# window: the swivel hung in mid-air. Now it goes into the QD cup each stock draws (src/real_sling.js gsxSlRearPt)
rep('[Te?-420:-330,Te?-40:-34,-(be+5)]', 'gsxSlRearPt(Le,Te,be)')
# ---------- area-weighted crease normals: big flat faces stay flat next to small bevel facets (no more diagonal
# shading bands across receivers, slides and frames); bevels and curves still blend smoothly
rep('let o=Math.cos(e),s=(1+1e-10)*100,l=a/3,c=new Float64Array(l*3);', 'let o=Math.cos(e),s=(1+1e-10)*100,l=a/3,c=new Float64Array(l*3),gA=new Float64Array(l*3);')
rep('c[3*v+0]=ie*oe,c[3*v+1]=Me*oe,c[3*v+2]=me*oe}', 'c[3*v+0]=ie*oe,c[3*v+1]=Me*oe,c[3*v+2]=me*oe,gA[3*v]=ie,gA[3*v+1]=Me,gA[3*v+2]=me}')
rep('M*K+T*ne+C*ie>o&&(L+=K,O+=ne,B+=ie)', 'M*K+T*ne+C*ie>o&&(L+=gA[j],O+=gA[j+1],B+=gA[j+2])')
hook('Sht', 'gsxAfg')
# BCM Vertical Grip Mod 3 (src/real_ar.js gsxVg3), drawn to BCM's photos. It fastens straight to the handguard's
# M-LOK slot. The AR-15, AK, carbine and bullpup helpers put a Picatinny rail section under every foregrip, light and
# bipod; for this grip (gsxMlokDirect) they leave it out and seat the grip on the slot's face
hook('Mht', 'gsxVg3')
# firearms drawn to a real gun's proportions move a slot-mounted part with its fastening point (gsxFitMountPost)
hookpost('tvt', 'gsxFitMountPost')
rep('zt=JA;T!=="quad"&&(zt=P+Z6e,n(`${gt}-rail`', 'zt=JA;T!=="quad"&&(gsxMlokDirect(Lt)?(zt=P):(zt=P+Z6e,n(`${gt}-rail`')
rep('{at:at(P),roll:$})),n(gt,se,k1,Lt.blurb', '{at:at(P),roll:$}))),n(gt,se,k1,Lt.blurb')
rep('ge||n(`${he}-rail`', 'ge||gsxMlokDirect(ae)||n(`${he}-rail`')
rep('at:be(ge?$H:sr.MLOK_R+Ux)', 'at:be(ge?$H:sr.MLOK_R+(gsxMlokDirect(ae)?0:Ux))')
rep('return a(`${he}-rail`', 'return gsxMlokDirect(ae)||a(`${he}-rail`')
rep('at:me(Je.x,Yu.MLOK_FACE+tW,te)', 'at:me(Je.x,Yu.MLOK_FACE+(gsxMlokDirect(ae)?0:tW),te)')
rep('return n(`${ae}-rail`', 'return gsxMlokDirect(Y)||n(`${ae}-rail`')
rep('at:Ie(wt.x,_l.MLOK_FACE+EW,ce)', 'at:Ie(wt.x,_l.MLOK_FACE+(gsxMlokDirect(Y)?0:EW),ce)')
hook('Rht', 'gsxHs510c')
hook('x6e', 'gsxArMlok'); hook('R6e', 'gsxArMlokCovers')
hook('_x', 'gsxMbus'); hook('E6e', 'gsxArA2'); hook('L6e', 'gsxArGrip')
# SureFire M600DF on its M75 (src/real_ar.js): the mount sits 40.8 mm from the tail, so the light's origin (the
# mount's middle, on its M-LOK rail section) moves 30 mm back; the bezel ends 4 mm ahead of where the old one did
hook('vht', 'gsxArM600')
rep('p:{model:"surefire-m600",seat:-62}', 'p:{model:"surefire-m600",seat:-92}')
# SureFire M640DF Scout Light Pro on its Picatinny swivel mount (src/real_ar.js): a light model of its own, drawn for
# the featured builds' copy fx-li-m640df (gsxPartModel maps the copy's id to it, so the copy keeps li-m600's record).
# The copy is offered on every long gun with a side M-LOK light: the AR, shotgun, AK, carbine, bullpup and lever
# placements look their light up through gsxPartModel. The AR, AK, carbine and bullpup helpers also place foregrips
# and bipods, whose parts map to their own model as before
rep('K4e={"surefire-m600":vht,', 'K4e={"surefire-m600":vht,"surefire-m640df":gsxArM640,')
rep('let pe=(gt,Lt,se,$,Oe,mt,rt)=>{let It=Qr(Lt.p?.model),', 'let pe=(gt,Lt,se,$,Oe,mt,rt)=>{let It=Qr(gsxPartModel(Lt)),')
rep('if(Le&&s.tags?.includes("mlok")){let ce=Qr(Le.p?.model);', 'if(Le&&s.tags?.includes("mlok")){let ce=Qr(gsxPartModel(Le));')
rep('Le=(he,ae,Y,te,ce,Ae)=>{let pe=Qr(ae.p?.model),', 'Le=(he,ae,Y,te,ce,Ae)=>{let pe=Qr(gsxPartModel(ae)),')
rep('oe=(he,ae,Y,te,ce,Ae,pe,ve)=>{let Ve=Qr(ae.p?.model),', 'oe=(he,ae,Y,te,ce,Ae,pe,ve)=>{let Ve=Qr(gsxPartModel(ae)),')
rep('Le=(ae,Y,te,ce,Ae,pe,ve,Ve)=>{let Je=Qr(Y.p?.model);', 'Le=(ae,Y,te,ce,Ae,pe,ve,Ve)=>{let Je=Qr(gsxPartModel(Y));')
rep('if(y){let Y=Qr(y.p?.model),te=YEe(st-72),', 'if(y){let Y=Qr(gsxPartModel(y)),te=YEe(st-72),')
# EOTech G33 magnifier on its STS mount (src/real_ar.js): drawn to EOTech's photos at the real mount's height, then
# redrawn after each AR-15 (bpt), carbine (W1t) and bullpup (Qbt) assembly at the height of the optic in front of it
# (gsxG33Post: the base drew it 6 mm under the EXPS3's window). The HM3X keeps the base drawing
hook('Y4e', 'gsxMagModel')
hookpost('bpt', 'gsxG33Post'); hookpost('W1t', 'gsxG33Post')
# the bullpup's one post hook: the Springfield Hellion's drawing (real_bullpup_hel.js) first, as it moves the optic and
# magnifier onto its own rail, then the G33's height fix
hookpost('Qbt', '((o,t)=>{try{gsxHelPost(o,t)}catch(__e){gsxRErr("gsxHelPost",__e)}try{gsxX95Post(o,t)}catch(__e){gsxRErr("gsxX95Post",__e)}return gsxG33Post(o,t)})')
# Aimpoint Micro T-2 (src/real_ar.js): drawn to Aimpoint's photos on its LRP mount with the 39 mm spacer, as sold for
# the AR-15, carbine and bullpup (j4e "t2"; the HS403B keeps the base drawing). After each assembly (rse) a T-2 on any
# other rail is redrawn on Aimpoint's standard mount, and on the Mossberg's receiver plate on none (gsxT2Post)
hook('j4e', 'gsxT2Model')
# after each assembly: the T-2 on its mount (real_ar.js gsxT2Post) and the sculpted long-gun stocks and forends
# (real_sculpt.js), in one hook (two hookposts on one function would break the first)
hookpost('rse', 'gsxRsePost')
hook('o6e', 'gsxArUpper2'); hook('s6e', 'gsxArFwdAssist'); hook('l6e', 'gsxArDustCover'); hook('eMe', 'gsxArDustCover')
hook('_6e', 'gsxArTrigger'); hook('D6e', 'gsxArTrigger2'); hook('O6e', 'gsxArHammer'); hook('B6e', 'gsxArDisconnector')
hook('z6e', 'gsxArSelector'); hook('Q6e', 'gsxArSelector2')
# M-LOK handguard: the clamp section sits nearly flush instead of a 1.5 mm oversize block
rep('Pe(je(N(fne(n+1.5,8)),N(fne(n-1,8))),e,e+34,.9)', 'Pe(je(N(fne(n+.45,8),1.5),N(fne(n-1,8))),e,e+34,.5,2)')
# ---------- striker pistol: laid out to a real pistol (see src/real_pistol_slide.js). The app's own layout constants
# move with it: slide flats 3.3 mm shorter, frame line higher, grip origin 3.7 mm lower and raked 21.1 degrees,
# the rail moulded into the dust cover, the trigger guard where the real one is.
rep('Ds={SLIDE_LEN:174,SLIDE_TOP:10.5,SLIDE_BOTTOM:-14.5,HALF_W:12.75,DECK_Y:8,DECK_X0:15,DECK_X1:61,RAIL_Y:-31,RAIL_X0:122,RAIL_X1:166,GUARD_FRONT:110.5,SPRING_Y:-11.2,THREAD_X0:176,THREAD_X1:189,RAKE:20}',
    'Ds={SLIDE_LEN:174,SLIDE_TOP:10.5,SLIDE_BOTTOM:-11.2,HALF_W:12.75,DECK_Y:8,DECK_X0:17,DECK_X1:63,RAIL_Y:-26.5,RAIL_X0:133.5,RAIL_X1:171.5,GUARD_FRONT:117.5,SPRING_Y:-13.6,THREAD_X0:176,THREAD_X1:189,RAKE:21.1}')
rep('dT=[66,-38],Rne=[-_5,-D5]', 'dT=[66.4,-41.7],Rne=[-_5,-D5]')
hook('SMe','gsxPistolSlide')
hookpost('MMe','gsxPistolPlate'); hookpost('kMe','gsxPistolBackplate'); hook('TMe','gsxPistolExtractor')
hook('IMe','gsxPistolOpticCover'); hookpost('EMe','gsxPistolRear')
# compensators carry the slide's real shoulder bevel
rep('[12.75,r.round?7:8.3,r.round?3:0],[10.6,10.5,r.round?2:0],[-10.6,10.5,r.round?2:0],[-12.75,r.round?7:8.3,r.round?3:0]',
    '[12.75,r.round?7.4:8.5,r.round?3:0],[9.4,10.5,r.round?2:0],[-9.4,10.5,r.round?2:0],[-12.75,r.round?7.4:8.5,r.round?3:0]')
hook('zMe','gsxPistolFrame')
# GLOCK's own frame by generation (real_pistol_glock.js, 12-29): the catalog gun's generation goes into the frame's key and options
rep('H(`pistol/frame/${s}/${h}/${l}/${c}/${u}/${o}`,()=>zMe({end:s,dL:h,rail:l,fingers:c,comp:u,slim:o}))',
    'H(`pistol/frame/${gsxGkTag(t)}${s}/${h}/${l}/${c}/${u}/${o}`,()=>zMe({end:s,dL:h,rail:l,fingers:c,comp:u,slim:o,gk:gsxGkTag(t)}))')
hookpost('qMe','gsxPistolMag'); hookpost('jMe','gsxPistolBottom'); hookpost('YMe','gsxPistolBottom')
# controls and small parts at their measured places (real_pistol_ctl.js); the trigger bar, the trigger housing and
# the locking block move up with the frame's top
hook('GMe','gsxPistolTrigger'); hook('KMe','gsxPistolPins'); hook('VMe','gsxPistolStop'); hook('WMe','gsxPistolLock'); hook('XMe','gsxPistolCatch')
hookpost('HMe','gsxPistolUp'); hookpost('UMe','gsxPistolUp'); hookpost('FMe','gsxPistolUp')
# magazine: on the real pistol it stands 5.5 mm further forward in the grip (its top round then lies just behind the
# chamber) and its top comes up with the frame; the floor plate is as long as the magazine well with a toe under
# the front strap's lip, and ends short of the heel
rep('o=-18.5,s=9.4,l=40.6', 'o=-15.2,s=3.9,l=35.1')
rep('[Mr(e+.5,4.5),Mr(m,3.5),Mr(m,47),Mr(e+.5,46)],2.2)', '[Mr(e+.5,-2.5),Mr(m,-2.9),Mr(m,38.6),Mr(e+.5,37.6)],2.2)')
rep('let m=e+(d==="ext"?11.5:6.5)', 'let m=e+(d==="ext"?11.5:8.5)')
rep('[Mr(e+.5,4.5),Mr(m-3,.5),[...Mr(m,-1.6),1],Mr(m,47.5),Mr(e+.5,46)],2)', '[Mr(e+.5,-2.4),Mr(m-3,-3.6),[...Mr(m,-5),1],Mr(m,38.8),Mr(e+.5,37.6)],2)')
rep('Mr((e+m)/2,22)', 'Mr((e+m)/2,18)')
rep('[Mr(r+.6,.6),Mr(m,.6),Mr(m,49),Mr(r+.6,49)],3)', '[Mr(r+.6,-2.2),Mr(m,-2.2),Mr(m,50.6),Mr(r+.6,50.6)],3)')
# base pads replace the floor plate, so they have its footprint
rep('i=[Mr(n,.8),r.slant?Mr(a-5,.8):Mr(a,r.toe?-2.6:.8),[...Mr(a,48.5),5],Mr(n,48.5)]',
    'i=[Mr(n,-2.5),r.slant?Mr(a-5,-2.5):Mr(a,r.toe?-5.4:-2.7),[...Mr(a,39),4],Mr(n,38.2)]')
rep('N([Mr(n+5,12),Mr(a-5,12),Mr(a-5,37),Mr(n+5,37)],2.5)', 'N([Mr(n+5,6),Mr(a-5,6),Mr(a-5,31),Mr(n+5,31)],2.5)')
rep('N([Mr(l,6),Mr(l+1.4,6),Mr(l+1.4,42),Mr(l,42)])', 'N([Mr(l,1),Mr(l+1.4,1),Mr(l+1.4,35),Mr(l,35)])')
rep('let[l,c]=Mr(n+5,.4)', 'let[l,c]=Mr(n+5,-2.9)')
# magwells: the opening follows the magazine
rep('kpt(12.4,e-22,e+22,6.4,43.6)', 'kpt(12.4,e-22,e+22,0.9,38.1)')
rep('N([Mr(n+5,10),Mr(a-4,8),Mr(a-4,40),Mr(n+5,40)],2)', 'N([Mr(n+5,5),Mr(a-4,3),Mr(a-4,36),Mr(n+5,36)],2)')
rep('Mr(d,9),Mr(d+1.4,9),Mr(d+1.4,41),Mr(d,41)', 'Mr(d,4),Mr(d+1.4,4),Mr(d+1.4,37),Mr(d,37)')
# callout anchors follow the parts
rep('light:[144+h,-44,0]', 'light:[152+h,-40,0]')
rep('controls:[62,-17,-26]', 'controls:[55,-15,-26]')
# textured grip panels: a second frame material that follows the frame finish with a coarse pebble texture
rep('lvt={receiver:"black",handguard:"black",furniture:"black",slide:"nitride",frame:"black",barrel:"nitride",metal:"blued",grips:"walnut"}',
    'lvt={receiver:"black",handguard:"black",furniture:"black",furnitureCheck:"black",receiverEngr:"black",slide:"nitride",frame:"black",frameTex:"black",barrel:"nitride",metal:"blued",grips:"walnut"}')
rep('let o=Nm[e[t]]??Nm[r];n=`${t}:${o.id}`,a=fvt(t,o)', 'let o=Nm[e[t==="frameTex"?"frame":t==="furnitureCheck"?"furniture":t==="receiverEngr"?"receiver":t]]??Nm[r];n=`${t}:${o.id}`,a=fvt(t,o)')
rep('if(cvt.has(t))return gi.polymer(e.color);', 'if(t==="frameTex")return{...gi.polymer(e.color),normal:"pebble",normalScale:.8,roughness:.74,sheen:.12};if(cvt.has(t))return gi.polymer(e.color);')
# ---------- 1911: laid out to a real pistol (see src/real_m1911.js). The app's own layout constants move with it:
# slide 190.5 mm, frame line 5.8 mm higher, breech 14 mm further back, grip origin on the real front strap.
rep('gn={SLIDE_LEN:207,SLIDE_TOP:11.2,SLIDE_BOTTOM:-19.5,BREECH_X:80,DECK_Y:6.6,DECK_X0:20,DECK_X1:64,PLATE_T:2.2,SPRING_Y:-14.2,FRAME_TOP:-20.1,FRAME_FRONT:184,RAIL_Y:-40,RAIL_X0:118,RAIL_X1:182,GUARD_FRONT:114.5,MUZZLE_X:207.4,THREAD_X1:221,RAKE:18,HAMMER_PIVOT:[8,-24.5],SAFETY_PIVOT:[2,-22.8],STOP_PIN:[104,-27],SEAR_PIN:[17,-30],GRIP_END:88,GRIP_END_COMPACT:75},_ae=t=>207+(t-5)*25.4,Dae=t=>Math.min(t,207)-23,',
    'gn={SLIDE_LEN:190.5,SLIDE_TOP:11.4,SLIDE_BOTTOM:-14.2,BREECH_X:66,DECK_Y:6.6,DECK_X0:23.5,DECK_X1:65.5,PLATE_T:2.2,SPRING_Y:-18.5,FRAME_TOP:-14.3,FRAME_FRONT:147.5,RAIL_Y:-34.2,RAIL_X0:108,RAIL_X1:176.5,GUARD_FRONT:103.5,MUZZLE_X:194.2,THREAD_X1:207.8,RAKE:17.3,HAMMER_PIVOT:[7.5,-22.6],SAFETY_PIVOT:[-3.2,-26.6],STOP_PIN:[80,-20.5],SEAR_PIN:[9.5,-30.6],GRIP_END:88,GRIP_END_COMPACT:75},_ae=t=>190.5+(t-5)*25.4,Dae=t=>Math.min(t,190.5)-43,')
rep('w9=[62,-33.5]', 'w9=[54.85,-33.5]')
# which lights fit which slide length is decided exactly as before (the old numbers); only where the light sits is new
rep('o=Math.max(i,a);return o+r.span[1]<=Dae(e)-2+8?o:null}',
    'o=Math.max(i,a);return Math.max(118-r.span[0],116-n)+r.span[1]<=Math.min(e+16.5,207)-17?o:null}')
# callout anchors follow the parts
rep('ce=I?k+14:k+.4', 'ce=I?k+17.3:k+3.7')
rep('hRe=(t,e=gn.SLIDE_LEN)=>e+Lgt[t]', 'hRe=(t,e=gn.SLIDE_LEN)=>e+3.6+Lgt[t]')
rep('frame:[M-34,-33,12],barrel:[98,10.5,8],', 'frame:[M-20,-22,10],barrel:[80,9,6],')
rep('recoilSpring:[M-8,-22,13],hammer:[-12,-8,0],trigger:[82,-46,5],gripSafety:[-17,-24,0],thumbSafety:[30,-21,-17],slideStop:[70,-24,-16],',
    'recoilSpring:[M-8,-21,10],hammer:[-13,-9,0],trigger:[66,-42,5],gripSafety:[-16,-27,0],thumbSafety:[10,-19.5,-14],slideStop:[56,-19,-13],')
rep('magwell:te(E+6,50),sights:[10,20,0],', 'magwell:te(E+6,50),sights:[18,17,0],')
rep('light:[Math.min(150,M-34),W?-64:-44,0]', 'light:[Math.min(125,M-20),W?-58:-38,0]')
hook('$Te','gsxM1911Slide')
hook('vRe','gsxM1911Frame')
hook('tRe','gsxM1911FpStop'); hook('rRe','gsxM1911FiringPin'); hook('nRe','gsxM1911Extractor')
hook('oRe','gsxM1911Rear'); hook('iRe','gsxM1911Front'); hook('JTe','gsxM1911OpticCover')
# Ruger step (12-19): sight style "adj" (adjustable target sights): the fibre style's adjustable rear over a plain front blade
rep('aRe={gi:15.2,novak:17,fiber:17.6,supp:21.2,night3:17,eight:17,plain:17}', 'aRe={gi:15.2,novak:17,fiber:17.6,supp:21.2,night3:17,eight:17,plain:17,adj:17.6,ff:17.6,ffw:17.6,tf:17,wf:17}')
rep('t==="fiber"?(r.add("steel",q(N([[4.6,8.4,0],[16.8,8.4,0],[16.8,11.2,1],[13,14.2,1],[4.6,14.2,.6]]),-9.8,9.8,.4)',
    't==="fiber"||t==="adj"?(r.add("steel",q(N([[4.6,8.4,0],[16.8,8.4,0],[16.8,11.2,1],[13,14.2,1],[4.6,14.2,.6]]),-9.8,9.8,.4)')
rep('t!=="plain"&&x9(n,t==="supp"||t==="night3"||t==="eight"?"tritium":"white",187.7,r-2,[0])',
    't!=="plain"&&t!=="adj"&&x9(n,t==="supp"||t==="night3"||t==="eight"||t==="tf"?"tritium":"white",187.7,r-2,[0])')
# 12-19: styles "ff" / "ffw" (fibre front over a fixed rear; ffw with a white dot either side of the notch), "tf" (tritium
# front, plain rear), "wf" (light front dot, plain rear)
rep('else if(t==="fiber"){let a=(i,o,s)=>', 'else if(t==="fiber"||t==="ff"||t==="ffw"){let a=(i,o,s)=>')
rep('t==="novak"&&x9(r,"white",4.3,e-1.9,[4.4,-4.4])', '(t==="novak"||t==="ffw")&&x9(r,"white",4.3,e-1.9,[4.4,-4.4])')
hook('sRe','gsxM1911Barrel'); hook('lRe','gsxM1911Bushing'); hook('fRe','gsxM1911Plug')
hook('cRe','gsxM1911Spring'); hook('uRe','gsxM1911Buffer'); hook('dRe','gsxM1911Guide'); hook('pRe','gsxM1911Muzzle')
hook('ERe','gsxM1911Trigger'); hook('RRe','gsxM1911Hammer'); hook('CRe','gsxM1911Sear')
hook('xRe','gsxM1911SlideStop'); hook('SRe','gsxM1911Plunger'); hook('wRe','gsxM1911ThumbSafety'); hook('MRe','gsxM1911MagCatch')
hook('kRe','gsxM1911GripSafety'); hook('TRe','gsxM1911Msh')
hook('kV','gsxM1911Grip'); hook('Fae','gsxM1911GripScrews'); hook('IRe','gsxM1911Mag'); hook('LRe','gsxM1911Magwell')
hook('yRe','gsxM1911FrameDs')
# ---------- Cerakote-style finishes: real orange peel is fine and subtle (the old map made ~2 mm stone bumps)
rep('peel:()=>{let t=$2(12,3,15,.45);return Qu(j1(256,Y1(256,t),5),22)}', 'peel:()=>{let t=$2(9,3,15,.5);return Qu(j1(256,Y1(256,t),2.6),6)}')
rep('ceramic:t=>({color:O7(t,B7),metalness:0,roughness:.5,normal:"peel",normalScale:.3,specularIntensity:.85}', 'ceramic:t=>({color:O7(t,B7),metalness:0,roughness:.5,normal:"peel",normalScale:.2,specularIntensity:.85}')
# ---------- revolver (photoreal pass, real_rev.js): the double-action revolver laid out to a real one's measurements.
# Constants: cylinder radius, where the frame's front face is and the frame width.
rep('xr={CYL_Y:-13,CYL_R:20,CYL_X0:0,CYL_X1:42,TOP:13,NOSE_X:58,HALF_W:9,RAIL_X0:2,RAIL_X1:40,RAIL_TOP:19,PLATE_H:5,RAKE:32}',
    'xr={CYL_Y:-13,CYL_R:19.7,CYL_X0:0,CYL_X1:42,TOP:13,NOSE_X:59.6,HALF_W:9.5,RAIL_X0:2,RAIL_X1:40,RAIL_TOP:19,PLATE_H:5,RAKE:32}')
hook('vCe','gsxRevFrame'); hook('yCe','gsxRevSidePlate'); hook('pCe','gsxRevCrane'); hook('xCe','gsxRevRelease')
hook('MCe','gsxRevBarrel')
hook('lCe','gsxRevCylinder'); hook('ICe','gsxRevTrigger'); hook('TCe','gsxRevFront')
# the rear sight builder is told when the frame is the single-action one (that one keeps the base sight)
rep('l(`revolver/rear/${M}/${Fe}`,H(`revolver/rear/${M}/${Fe}`,()=>RCe(M,Fe)))', 'l(`revolver/rear/${M}/${Fe}/${i}`,H(`revolver/rear/${M}/${Fe}/${i}`,()=>RCe(M,Fe,i)))')
hook('RCe','gsxRevRearA(arguments[2])')
hook('DCe','gsxRevGrip'); hook('OCe','gsxRevGripScrew')
# where the front sight sits (the top of the barrel's ramp) and where a barrel rail sits (the rib)
rep('function DV(t){let e=t===!0?"rib":t===!1?"full":t;return e==="rib"?C9+4:e==="slab"?Cm:e==="full"?C9:kCe[e][1]-.4}', 'function DV(t){return gsxRevSeat(t)}')
rep('return[r,n,DV(e)+5.5]', 'return[r,n,gsxRevRibTop(e)+5.5]')
# radiused underlug / shroud fronts instead of straight chamfers
rep('l=Ut(X(a-14,a+20,up-20,up-2,-12,12),28,[a-2,up-2,0])', 'l=gsxLugNose(a,r==="slab"?up-4:up-qae,12,-15)')
rep('Ut(X(l-10,l+20,up-20,up-1,-12,12),34,[l-1,up-1,0])', 'gsxLugNose(l,up-6.4,8,-14)')
# single-action grips: panels cover the grip frame like real SAA / Blackhawk grips
hook('m0t','gsxRevSaGrip')
# ---------- wood: laminate plies instead of faint stripes; lacquered wood is smooth (the grain normal map made
# every wood part look brushed)
rep('laminate:()=>Qu(ose("laminate"),300,150)', 'laminate:()=>Qu(gsxLaminate(),300,150)')
# lacquered / oiled wood has an even sheen: the roughness map's fine streaks read as brushed metal under the studio
# lights. Keep only a gentle, broad variation.
rep('t[r]=Math.min(1,.78-.22*t[r]+.12*(e(n,a)-.5))', 't[r]=Math.min(1,.8-.035*t[r]+.1*(e(n,a)-.5))')
# ---------- hammer-fired pistol: rounder grip sections (superellipse exponent 4 -> 2.8). The frame's grip, the grip
# panels' outer surface and the wrap-around grip all follow the same section, so they stay matched.
rep('y8e=4,a7=6.5,i7=43', 'y8e=2.8,a7=6.5,i7=43')
# ---------- shotgun: the trigger guard was a heavy D-shaped plate around a small opening. Real 870 / 500 guards are a
# rounded loop about 6 mm deep around a finger-sized opening; same mounting face and trigger position. (The hole is
# listed in the opposite winding: with a bevel, three.js drops a hole that winds the same way as its outline.)
rep('q(je(N([[-206,-44],[-127,-44],[-127,-48],[-138,-58,10],[-160,-76,12],[-184,-76,8],[-198,-64,8],[-206,-48]],3),N([[-140,-48],[-150,-58],[-166,-68],[-184,-67],[-192,-56],[-194,-48]],5)),-6.5,6.5,1.6,3)',
    'q(je(N([[-206,-44],[-127,-44],[-127,-48],[-135,-57,9],[-157,-74.5,11],[-186,-74.5,9],[-201,-61,8],[-206,-48]],3),N([[-198,-46.5],[-195.5,-57,4],[-184,-68.8,6],[-159,-68.8,6],[-144,-55.5,4],[-136.5,-46.5]],2.5)),-5.6,5.6,2.2,3)')
# ---------- three.js ExtrudeGeometry only fixes hole winding when it has to flip the outline. A hole drawn with the
# same winding as an already-clockwise outline gets a wrong bevel and is left out of the caps, so the cut-out is
# silently filled in. Always wind holes opposite to the outline. Restores intended openings in 9 parts: 1911 grip
# checkering borders, bolt-action trigger guards, the break-action guard, PCC/bullpup handguard bores, quad-rail
# collars and the single-action revolver frame window.
rep('let E=s.extractPoints(c),I=E.shape,P=E.holes;if(!wc.isClockWise(I)){I=I.reverse();for(let ae=0,Y=P.length;ae<Y;ae++){let te=P[ae];wc.isClockWise(te)&&(P[ae]=te.reverse())}}',
    'let E=s.extractPoints(c),I=E.shape,P=E.holes;if(!wc.isClockWise(I))I=I.reverse();for(let ae=0,Y=P.length;ae<Y;ae++){let te=P[ae];wc.isClockWise(te)&&(P[ae]=te.reverse())}')
# bolt-action trigger guards (bottom metal): the plate above the finger opening was thinner than two bevels, so the
# bevelled cap outlines crossed and the opening was filled in. Raise the hidden top edge into the inlet block and
# trim the bevel slightly; the visible loop is unchanged.
rep('Cmt=[[-127,-48,0],[-130,-72],[-141,-82,8],[-193,-82,8],[-205,-70],[-208,-48,0]],Emt=[[-135.5,-50.2,0],[-138.5,-70],[-147,-76.5,6],[-188,-76.5,6],[-198,-67],[-200,-50.2,0]],Imt=[[-127,-48,0],[-128,-80,3],[-204,-80,3],[-208,-48,0]],Pmt=[[-134,-50.2,0],[-135,-75,3],[-199,-75,3],[-201,-50.2,0]]',
    'Cmt=[[-127,-46.4,0],[-130,-72],[-141,-82,8],[-193,-82,8],[-205,-70],[-208,-46.4,0]],Emt=[[-135.5,-50.6,0],[-138.5,-70],[-147,-76.5,6],[-188,-76.5,6],[-198,-67],[-200,-50.6,0]],Imt=[[-127,-46.4,0],[-128,-80,3],[-204,-80,3],[-208,-46.4,0]],Pmt=[[-134,-50.6,0],[-135,-75,3],[-199,-75,3],[-201,-50.6,0]]')
rep('q(a?je(N(Imt,4),N(Pmt,3)):je(N(Cmt,4),N(Emt,3)),-4.6,4.6,2,3)', 'q(a?je(N(Imt,4),N(Pmt,3)):je(N(Cmt,4),N(Emt,3)),-4.6,4.6,1.8,3)')
# ---------- bullpup: moulded one-piece polymer body (real_bullpup.js)
hook('g_e','gsxBullpupBody')
# the rear hatch and the butt pad carry the body's section on, cut at seams (real_bullpup.js)
hook('b_e','gsxBpHatch')
hook('v_e','gsxBpPad')
hook('R_e','gsxBpForend')
hook('X_e','gsxBpMag')   # the AR-15's magazines, moved into the bullpup's well
hook('W_e','gsxBpGrip')
# ---------- rimfire stocks: rounder sections (the lofted superellipse was nearly square: p 6 round the action,
# 3 at the fore-end, 2.7 at the butt). Real 10/22-type stocks are oval at the butt and fore-end and only flat-sided
# where they hug the receiver.
# The section is now a "U": a rounder bottom half and a fuller top half (pt), so the fore-end wraps up beside the
# barrel and the stock walls stay flat where they hug the receiver. Every consumer of the section (loft, butt-plate
# rings, width-at-height) uses the same two exponents, so inserts, studs and plates still sit on the surface.
rep('l=(e>-187&&e<.5?6:e<=-187?2.7:3)+s', 'l=(e>-187&&e<.5?4.6:e<=-187?2.35:2.4)+s')
rep('return{yc:(i+o)/2,H:(o-i)/2,W:V9(t,e)*c,p:l}', 'return{yc:(i+o)/2,H:(o-i)/2,W:V9(t,e)*c,p:l,pt:(e>-187&&e<.5?6:e<=-187?2.35:4.6)+s}')
rep('let w=2/y.p,b=[];for(let S=0;S<d;S++){let x=S/d*Math.PI*2,v=Math.cos(x),k=Math.sin(x),M=Math.sign(v)*Math.abs(v)**w,T=Math.sign(k)*Math.abs(k)**w,',
    'let w0=2/y.p,w1=2/(y.pt||y.p),b=[];for(let S=0;S<d;S++){let x=S/d*Math.PI*2,v=Math.cos(x),k=Math.sin(x),w=k>0?w1:w0,M=Math.sign(v)*Math.abs(v)**w,T=Math.sign(k)*Math.abs(k)**w,')
rep('return Math.abs(a)>=1?0:n.W*Iie(t,e,a)*(1-Math.abs(a)**n.p)**(1/n.p)', 'let pp=a>0?(n.pt||n.p):n.p;return Math.abs(a)>=1?0:n.W*Iie(t,e,a)*(1-Math.abs(a)**pp)**(1/pp)')
rep('let i=32,o=2/a.p,s=[];for(let l=0;l<i;l++){let c=l/i*Math.PI*2,u=Math.cos(c),d=Math.sin(c),f=Math.sign(u)*Math.abs(u)**o,h=Math.sign(d)*Math.abs(d)**o,',
    'let i=32,o0=2/a.p,o1=2/(a.pt||a.p),s=[];for(let l=0;l<i;l++){let c=l/i*Math.PI*2,u=Math.cos(c),d=Math.sin(c),o=d>0?o1:o0,f=Math.sign(u)*Math.abs(u)**o,h=Math.sign(d)*Math.abs(d)**o,')
# barrel band follows the fore-end section instead of a square loop (real_rimfire.js)
hook('zIe','gsxRfBand')
# ---------- checkering: the break-action stock and forend panels were a flat patch inside a raised outline. The patch
# now uses "furnitureCheck" (same finish as the furniture, with a cut-checkering normal map: 16-17 lines per inch,
# diamonds about 2.7:1 along the stock) and the border is a finer cut line.
rep('ovt={grain:', 'ovt={knurl:()=>{let fr=x=>x-Math.floor(x),r=Y1(256,(n,a)=>{let i=fr(9*(a+n))*2-1,o=fr(9*(a-n))*2-1;return 1-Math.max(Math.abs(i),Math.abs(o))});return Qu(j1(256,r,2.6),9)},scroll:()=>Qu(j1(1024,gsxScrollField(1024),1),72),scrollTone:()=>{let h=gsxScrollField(1024),r=new Float32Array(h.length);for(let i=0;i<h.length;i++)r[i]=.62+.38*h[i];return Qu(ise(1024,r,!0),72)},check:()=>{let fr=x=>x-Math.floor(x),r=Y1(256,(n,a)=>{let i=fr(11*a-4*n)*2-1,o=fr(11*a+4*n)*2-1;return 1-Math.max(Math.abs(i),Math.abs(o))});return Qu(j1(256,r,3.4),18)},grain:')
rep('function fvt(t,e){let r=e.id;', 'function fvt(t,e){if(t==="furnitureCheck"){let b=fvt("furniture",e);return{...b,normal:"check",normalScale:.95,roughness:Math.min(.86,(b.roughness??.5)+.14),clearcoat:0,rough:void 0}}if(t==="receiverEngr"){let b=fvt("receiver",e);return{...b,normal:"scroll",normalScale:.85,albedo:b.albedo||"scrollTone"}}let r=e.id;')
rep('return new U().add(r,Zr(f),Zr(m))', 'return new U().add(r==="furniture"?"furnitureCheck":r,Zr(f)).add(r,Zr(m))')
rep('let m=new y2(new b2(h,!0,"centripetal"),72,.6,5,!0)', 'let m=new y2(new b2(h,!0,"centripetal"),72,.42,5,!0)')
# ---------- break-action receiver: the side panel inside the engraved border carries scroll engraving (cut lines with
# bright-cut shading, darker in the cuts); the oval stays polished.
rep('for(let C of[S,x,v]){let E=q(C,Math.min(M,T),Math.max(M,T),.22,1);a.add("receiver",iLe(E,o))}', 'for(let C of[S,x,v]){let E=q(C,Math.min(M,T),Math.max(M,T),.22,1);a.add(C===x?"receiverEngr":"receiver",iLe(E,o))}')
# ---------- hammer-fired pistol: flat band trigger guard filleted into the dust cover (real_hammer.js)
hook('ibt','gsxHammerGuard')
# ---------- hammer-fired pistol: CZ's blue anodized, checkered factory grips (real_hammer.js). A grips part with
# p.gsxAlu draws gsxHfGripAlu (its own cache key); anything else, or an error there, keeps the base panel. The finish
# is a new material key, gsxAnodBlue (a coloured metal in real_render.js), outside the grips finish zone.
rep('H(`hammer/grip/${C}/left/${x}`,()=>vW(C,"left",x))', 'H(`hammer/grip/${C}/left/${x}${l.p?.gsxAlu?"/"+l.p.gsxAlu:""}`,()=>l.p?.gsxAlu&&gsxHfGripAlu(l.p.gsxAlu,"left",x)||vW(C,"left",x))')
rep('H(`hammer/grip/${C}/right/${x}`,()=>vW(C,"right",x))', 'H(`hammer/grip/${C}/right/${x}${l.p?.gsxAlu?"/"+l.p.gsxAlu:""}`,()=>l.p?.gsxAlu&&gsxHfGripAlu(l.p.gsxAlu,"right",x)||vW(C,"right",x))')
rep('redAnodized:gi.anodized("#a3231a"),', 'redAnodized:gi.anodized("#a3231a"),gsxAnodBlue:{...gi.anodized("#3f8e9c"),roughness:.36},')
# the Scout Light Pro's pivot sleeve (real_ar.js): bare metal, a faintly warm grey (SureFire's photos read 116,104,108
# to 143,131,135 under their warm light)
rep('gsxAnodBlue:{...gi.anodized("#3f8e9c"),roughness:.36},', 'gsxAnodBlue:{...gi.anodized("#3f8e9c"),roughness:.36},gsxPivot:{color:"#9a948e",metalness:1,roughness:.42},')
# the MBUS Pro's QPQ salt-bath nitrided steel (real_ar.js gsxMbusPro): the nitride family in real_render.js
rep('gsxPivot:{color:"#9a948e",metalness:1,roughness:.42},', 'gsxPivot:{color:"#9a948e",metalness:1,roughness:.42},gsxNitride:{color:"#343539",metalness:1,roughness:.32},')
# the Aimpoint LRP mount's tan throw lever (real_ar.js gsxT2Mount): a coloured hardcoat in real_render.js
rep('gsxNitride:{color:"#343539",metalness:1,roughness:.32},', 'gsxNitride:{color:"#343539",metalness:1,roughness:.32},gsxTanAnod:{...gi.anodized("#8a8474"),roughness:.5},')
# the M1A's satin steel bolt (real_classic_rcv.js gsxClBolt): bare steel, lighter than the parkerizing, not polished
rep('gsxTanAnod:{...gi.anodized("#8a8474"),roughness:.5},', 'gsxTanAnod:{...gi.anodized("#8a8474"),roughness:.5},gsxSatin:{color:"#8f9396",metalness:1,roughness:.4},')
# the Beretta M9A4's barrel and thread protector: a greyer, lighter tan than the FDE slide (Beretta's photos)
rep('gsxSatin:{color:"#8f9396",metalness:1,roughness:.4},', 'gsxSatin:{color:"#8f9396",metalness:1,roughness:.4},gsxBerBbl:{color:"#887b66",metalness:.3,roughness:.55},')
# ---------- single-action revolver frame: filleted solid with strap guard (real_revolver.js)
hook('zCe','gsxRevSaFrame')

# ---------- single-action hammer: hooked spur with a knurled thumb piece (real_revolver.js); knurl material
rep('steelBright:{color:"#a3a7ac",metalness:1,roughness:.24,normal:"brushed",normalScale:.05,anisotropy:.35,anisotropyRotation:lX},stainless:gi.stainless(!1)',
    'steelBright:{color:"#a3a7ac",metalness:1,roughness:.24,normal:"brushed",normalScale:.05,anisotropy:.35,anisotropyRotation:lX},steelCheck:{...gi.phosphate("#484a4a"),normal:"knurl",normalScale:1,roughness:.7},stainless:gi.stainless(!1)')
rep('var GSX_METAL = { steel: 1, steelBright: 1,', 'var GSX_METAL = { steel: 1, steelCheck: 1, steelBright: 1,')
hook('ECe','gsxRevHammerAll')
# ---------- single-action revolvers measured on Ruger's Super Blackhawk photo (real_rev_sa.js, 2026-12-23): the
# build's own guard style, polished trigger and low hammer reach the builders through GSX_SA (zCe/ICe take no flag);
# each variant gets its own cache key. The grip screw moves to the real-size panel's centre.
rep('H("revolver/saframe",zCe)', 'H("revolver/saframe"+(n.p?.gsxGuard||""),()=>(GSX_SA.cur=n.p?.gsxGuard,zCe()))')
rep('sa:"Tall single-action hammer: thumb it to full cock, which also turns the cylinder, then the trigger lets it fall."}[ie],l(`revolver/hammer/${ie}`,H(`revolver/hammer/${ie}`,()=>ECe(ie)))',
    'sa:"Tall single-action hammer: thumb it to full cock, which also turns the cylinder, then the trigger lets it fall.",sbh:"Wide, low single-action hammer with a serrated spur: thumb it to full cock, which also turns the cylinder, then the trigger lets it fall."}[w.p?.gsxHam||ie],l(`revolver/hammer/${ie}${w.p?.gsxHam||""}`,H(`revolver/hammer/${ie}${w.p?.gsxHam||""}`,()=>(GSX_SA.ham=w.p?.gsxHam,ECe(ie))))')
rep('l(`revolver/trigger/${me}`,H(`revolver/trigger/${me}`,()=>ICe(me)))', 'l(`revolver/trigger/${me}${x.p?.gsxPol?"p":""}`,H(`revolver/trigger/${me}${x.p?.gsxPol?"p":""}`,()=>(GSX_SA.pol=x.p?.gsxPol,ICe(me))))')
rep('p0t=[-32.4,-64.4]', 'p0t=[-71,-80]')
# ---------- pistol-caliber carbine lower: moulded SDF solid with a slim guard and flared, textured well (real_pcc.js)
hook('IPe','gsxPccLower')
# ---------- pistol-caliber carbine upper drawn after CZ's Scorpion 3+ (2026-12-23, real_pcc.js): band and screws under the rail,
# seam, hexagonal recess, left panel, rear step; same length, height, rail, port, slots and lugs as the base
hook('yPe','gsxPccUpper')
# ---------- hammer-fired pistol slide: radiused top corners (5.6 mm) instead of two flat bevels; the optic cover
# plate follows the same profile
rep('Y1t=[[-11.3,-15.5,0],[11.3,-15.5,0],[12.2,-14.6,0],[12.2,4.4,0],[10.1,10.6,1.6],[7,12.6,2.4],[-7,12.6,2.4],[-10.1,10.6,1.6],[-12.2,4.4,0],[-12.2,-14.6,0]]',
    'Y1t=[[-11.3,-15.5,0],[11.3,-15.5,0],[12.2,-14.6,0],[12.2,12.6,5.6],[-12.2,12.6,5.6],[-12.2,-14.6,0]]')
rep('Pe(N([[-10.6,t,0],[10.6,t,0],[10.1,10.6,1.6],[7,12.6,2.4],[-7,12.6,2.4],[-10.1,10.6,1.6]],0)',
    'Pe(N([[-12.06,t,0],[12.06,t,0],...mn(6.6,7,5.6,13,90,8).slice(1).map(p=>[p[0],p[1],0]),...mn(-6.6,7,5.6,90,167,8).slice(0,-1).map(p=>[p[0],p[1],0])],0)')
# ---------- double-action full-lug barrel: tube + raised sight rib + slimmer underlug with fillets (real_revolver.js)
rep(':N(n0t()),s=Pe(je(o,Qg(0,0,4.5,28))', ':N(gsxRevLugProfile()),s=Pe(je(o,Qg(0,0,4.5,28))')
# ---------- lever-action receiver: convex roll-over from the solid top down to the upper tang (real_revolver.js)
rep('l=N([[0,n,2],[-176+o,n,3],[-183+o,9,2],[s,8.5,1.5],[s,a,3],[-10,a,9],[0,a+10,4]],2)', 'l=N([[0,n,2],...gsxLeverRecTop(n,o),[s,8.5,1.5],[s,a,3],[-10,a,9],[0,a+10,4]],2)')
# ---------- lever-action receiver after Marlin's Model 336 photos (2026-12-23, real_lever_rcv.js): crisp edges, pill port with a
# chamfer, front ring groove, slotted screws; same outline, size and cut-outs (the edit above stays as the fallback)
hook('sEe','gsxLeverRcv')

# ====================================================================================================
# Photoreal pass (2026-12-10): studio rig, backdrop, surface layer and lens. Code in real_render.js.
# ---------- the studio: seven panels in the camera's frame instead of the old softbox set
hook('PKe', 'gsxPrEnv')
rep('Vc(({camera:o})=>{let s=o.matrixWorld.elements;t.environmentRotation.y=Math.atan2(-s[2],s[0])})',
    'Vc(({camera:o,gl:g})=>{gsxPrEnvRot(t,o,g)})')
rep('return t.environment=o.texture,t.environmentIntensity=OKe,', 'return t.environment=o.texture,t.environmentIntensity=GSX_PR.env,')
rep('(0,Kn.jsx)("directionalLight",{position:[.8,10,1.6],intensity:1.1*OKe,color:"#fff4e8",',
    '(0,Kn.jsx)("directionalLight",{position:[.8,10,1.6],intensity:GSX_PR.sun,color:"#fff4e8",')

# ---------- the gun's box: where the studio is centred (parallax of reflections, the shadow's box)
rep('l.union(ffe(e,0));let c=l.getCenter(new G),u=l.getSize(new G);return{y:',
    'l.union(ffe(e,0));let c=l.getCenter(new G),u=l.getSize(new G);gsxPrBox(c,u,o);return{y:')
# ---------- materials: the director's family table, and the shared surface layer on every gun material
rep('i=pvt(a),i.name=n,use.set(n,i)', 'i=pvt(a=gsxPrLook(a,t,n)),i.name=n,gsxPrMat(i,t,n,a),use.set(n,i)')
rep('n=t.clone(),n.name=r;', 'n=gsxPrClone(t.clone(),t),n.name=r;')
rep('m = base.clone(); m.transparent = true; m.depthWrite = true;', 'm = gsxPrClone(base.clone(), base); m.transparent = true; m.depthWrite = true;')
rep('(0,ji.useEffect)(()=>{kDe(r!=="lite")},[r])', '(0,ji.useEffect)(()=>{kDe(r!=="lite"),gsxPrDetail(r!=="lite")},[r])')
# ---------- geometry: each part's lot seed (and, on the full tiers, its edge data) rides on the geometry
rep('"mesh",{visible:!d,geometry:k.geo,', '"mesh",{visible:!d,geometry:gsxPrGeo(k.geo,t.key,k.mat),')

# ---------- the lens: glare, tone mapper, grade, sharpen, vignette and grain in one pass; the outline pass goes
rep('(0,Kn.jsx)(bCt,{strength:1.2}),(0,Kn.jsx)(YXe,{mode:uCt}),(0,Kn.jsx)(ZXe,{offset:.3,darkness:.3})', '(0,Kn.jsx)(gsxPrLensC(),{high:e})')
# ---------- ambient occlusion: its strength and radius come from GSX_PR.ao (tuned with the light tent, 2026-12-21)
rep('(0,Kn.jsx)(QXe,{aoRadius:.16,distanceFalloff:.6,intensity:2.6,', '(0,Kn.jsx)(QXe,{aoRadius:GSX_PR.ao.r,distanceFalloff:GSX_PR.ao.f,intensity:GSX_PR.ao.i,')
# ---------- the backdrop: the glow sits below the gun, darker behind its top edge and in the corners; faint, soft contours
rep('var cx = W * 0.5, cy = H * (aspect >= 1 ? 0.56 : 0.5), R = Math.max(W, H) * 0.78;', 'var cx = W * 0.5, cy = H * (aspect >= 1 ? 0.6 : 0.54), R = Math.max(W, H) * 0.78;')
rep('g.fillStyle = "#0a0a0a"; g.fillRect(0, 0, W, H);', 'g.fillStyle = GSX_PR.bg ? GSX_PR.bg[0] : "#090909"; g.fillRect(0, 0, W, H);')
rep('rg.addColorStop(0, "#363633"); rg.addColorStop(0.16, "#2e2e2c"); rg.addColorStop(0.36, "#20211f");', 'rg.addColorStop(0, GSX_PR.bg ? GSX_PR.bg[1] : "#2a2a28"); rg.addColorStop(0.12, GSX_PR.bg ? GSX_PR.bg[2] : "#262624"); rg.addColorStop(0.32, GSX_PR.bg ? GSX_PR.bg[3] : "#171716");')
rep('rg.addColorStop(0.62, "#141514"); rg.addColorStop(1, "#0a0b0a");', 'rg.addColorStop(0.6, GSX_PR.bg ? GSX_PR.bg[4] : "#0e0e0d"); rg.addColorStop(1, GSX_PR.bg ? GSX_PR.bg[0] : "#090909");')
rep('lg.strokeStyle = "rgba(236,230,214,1)"; lg.lineWidth = Math.max(1, W / 1500); lg.stroke();', 'lg.strokeStyle = "rgba(236,230,214,1)"; lg.lineWidth = Math.max(1, W / 1500) * 2.8; lg.globalAlpha = 0.35; lg.stroke(); lg.lineWidth = Math.max(1, W / 1500) * 1.1; lg.globalAlpha = 0.7; lg.stroke(); lg.globalAlpha = 1;')
rep('mg.addColorStop(0, "rgba(0,0,0,0.115)"); mg.addColorStop(0.35, "rgba(0,0,0,0.085)"); mg.addColorStop(1, "rgba(0,0,0,0.04)");', 'mg.addColorStop(0, "rgba(0,0,0,0.018)"); mg.addColorStop(0.3, "rgba(0,0,0,0.028)"); mg.addColorStop(0.65, "rgba(0,0,0,0.038)"); mg.addColorStop(1, "rgba(0,0,0,0.034)");')
rep('lut = comp ? gsxAgxInverseLut() : null;', 'lut = comp ? gsxPrBgLut(gsxAgxInverseLut()) : null;')
rep('camera:{fov:26,near:.05,far:400,position:[6,3,14]}', 'camera:{fov:GSX_PR.fov,near:.05,far:400,position:[6,3,14]}')

# ---------- aim view in 3D (2026-12-17, Dominic's reel 2): the camera rig hands its refs to the aim view, and the
# studio's frame hook lets it move the camera to the eye and add the range before the env rotation and the render.
# Code in real_aim.js.
rep('y.current={parts:t,hidden:c,origin:e};', 'y.current={parts:t,hidden:c,origin:e};gsxAimRig.r=r;gsxAimRig.y=y;')
rep('Vc(({camera:o,gl:g})=>{gsxPrEnvRot(t,o,g)})', 'Vc(({camera:o,gl:g})=>{gsxAimFrame(t,o,g);gsxPrEnvRot(t,o,g)})')
# ---------- the camera fit while the model spins (2026-12-21): a refit after a build change used the angle the spin had
# reached, so a long rifle fitted end-on overflowed the view once it turned side-on. While spinning, the fit takes the
# distance needed at every angle around the model (gsxSpinFit in real_home.js).
rep('let Fe=2*st*Le/oe;return O.addScaledVector(j,(K-ne)/2*Fe)', 'st=gsxSpinFit(st,P,O,F,B,Ne,Te);let Fe=2*st*Le/oe;return O.addScaledVector(j,(K-ne)/2*Fe)')
# ---------- aim view in 3D: an "Aim in 3D" button in the co-witness panel, and its own bar while aiming
rep('gsxH("button", { type: "button", className: "gsx-btn ghost", onClick: function () { st.setState({ cwMin: true }); try { ue.getState().setView("shooter"); } catch (e) {} } }, gsxIcon("min", 15), "See the 3D model"),',
    'gsxH("button", { type: "button", className: "gsx-btn p", onClick: function () { gsxAimFromCw(s); } }, gsxIcon("cw", 15), "Aim in 3D"),'
    'gsxH("button", { type: "button", className: "gsx-btn ghost", onClick: function () { st.setState({ cwMin: true }); try { ue.getState().setView("shooter"); } catch (e) {} } }, gsxIcon("min", 15), "See the 3D model"),')
rep('var st = gsxStore(), s = st(function (x) { return x.cw; }), min = st(function (x) { return x.cwMin; });',
    'var st = gsxStore(), s = st(function (x) { return x.cw; }), min = st(function (x) { return x.cwMin; }), aimOn = st(function (x) { return !!(x.aim && x.aim.on); });')
rep('if (min) return gsxH("div", { className: "gsx-mini", role: "region", "aria-label": "Co-witness view, minimized" },',
    'if (min && aimOn) return gsxH(GsxAimBar, { s: s, o: o, pistol: pistol });\n  if (min) return gsxH("div", { className: "gsx-mini", role: "region", "aria-label": "Co-witness view, minimized" },')

# ---------- real 3D model files for parts (2026-12-18, Dominic's EXPS3 download; code in real_glb.js): the base app's
# own model-file records get ours, find their files next to the page, and draw with the studio's materials, the part's
# finish and its hover glow; the model tells the aim view where its window is once it is on screen.
rep('maxTriangles:6e4}],uKe=HRt.map(', 'maxTriangles:6e4}].concat(gsxGlbRecs()),uKe=HRt.map(')
rep('let r=await fetch(t.url);', 'let r=await fetch(gsxGlbUrl(t.url));')
rep('function vKe({record:t,onStatus:e}){let[r,n]=(0,Yw.useState)(null),a=(0,Yw.useRef)(e);',
    'function vKe({record:t,onStatus:e,gsxFin:gF,gsxLook:gL,gsxPart:gP}){let[r,n]=(0,Yw.useState)(null),a=(0,Yw.useRef)(e);(0,Yw.useEffect)(()=>gsxGlbLive(t,gP,!!r),[t,gP,r]);')
rep('let[i,o,s]=t.rotate;return(0,lfe.jsx)("group",{position:t.offsetMm', 'gsxGlbMats(r,gF,gL,gP);let[i,o,s]=t.rotate;return(0,lfe.jsx)("group",{position:t.offsetMm')
rep('(0,Kn.jsx)(vKe,{record:l,onStatus:k=>{u(k==="ready"),mO()}})', '(0,Kn.jsx)(vKe,{record:l,gsxFin:o,gsxLook:y,gsxPart:t,onStatus:k=>{u(k==="ready"),mO()}})')

# ---------- optic fit, gun by gun (2026-12-18, Dominic: "have the mindset of a gun connoisseur"; code in real_fit.js).
# The G43X MOS opens as itself (slim railed frame, its 3.4" MOS slide, the 10-round slim magazine, no optic) with
# GLOCK's page for its RMSc cut on file; the pistol gets an "Optic plate" slot after the optic, listed only on guns
# in the fit table; verdicts, hidden optics, tags and notes on all three option lists; the plate follows the optic
# (reconcile) and is drawn under it (assemble); plate prices; the mounting panel's plates come from the same table.
rep('summary:"Slim single-stack Glock with a full-length grip, in the optic-ready MOS version.",loadout:{},finishes:{},interfaces:{},',
    'summary:"Slim single-stack Glock with a full-length grip, in the optic-ready MOS version.",loadout:{frame:"pf-fr-slim-rail",slide:"pf-sl-34",magazine:"pf-mag-slim10",optic:null,opticPlate:null},finishes:{},'
    'interfaces:{optic:[{standard:"footprint.rmsc",source:{url:"https://us.glock.com/en/about/technology/MOS",publisher:"GLOCK",kind:"manufacturer",title:"MOS: Modular Optic System",retrievedAt:"2026-12-18"}}]},')
rep('{id:"optic",offers:["footprint.rmr"],label:"Optic",section:$Me,options:Vpt,defaultId:"po-507c",optional:!0},',
    '{id:"optic",offers:["footprint.rmr"],label:"Optic",section:$Me,options:Vpt,defaultId:"po-507c",optional:!0},'
    '{id:"opticPlate",offers:[],label:"Optic plate",section:$Me,options:GSX_FIT_PLATES,defaultId:null,optional:!0,hint:"Sits in the slide\'s optic cut and carries an optic with another footprint."},')
hook('gu', 'gsxFitGu')
# every gun in the fit table opens with its optic interface (so the app picks a slide with the cut), no optic, and the
# parts its catalog entry lacks (GLOCK 12-18: most MOS and Gen6 models opened on a slide with no optic cut)
hook('Om', 'gsxFitPrep')
# the SD9 VE and SD40 VE open with their slide and barrel in stainless, as S&W sells them (real_pistol_sd.js)
hook('Om', 'gsxSdPrep')
# the PC Bodyguard 2.0 Carry Comp opens in S&W's colours (real_pistol_bg.js): its slide in S&W's PC Gray Armornite
# and its frame in Blue Titanium Cerakote, colours the striker pistol's slide and frame zones gain (GSX_FEAT_ZONES.pistol;
# both set by renders laid beside S&W's photographs of item 14847)
hook('Om', 'gsxBgPrep')
# the M&P9 M2.0 Metal opens in S&W's colour (real_pistol_mp.js): slide and aluminium frame in Tungsten Gray Cerakote,
# a colour the striker pistol's slide and frame zones gain (set by renders laid beside S&W's photographs of item 13194)
# (and the Metal Spec Series in S&W's OD Green Cerakote, set from its photograph of item 13974: the lit flats' hue with
# each picture's black parts taken as neutral, and as dark against the photo as the Tungsten Gray is against 13194's)
hook('Om', 'gsxMpPrep')
rep('wolf:{id:"wolf",label:"Wolf Grey",color:"#7d848a",metalness:.1,roughness:.7}',
    'wolf:{id:"wolf",label:"Wolf Grey",color:"#7d848a",metalness:.1,roughness:.7},bluetitanium:{id:"bluetitanium",label:"Blue Titanium",color:"#59656b",metalness:.1,roughness:.7},pcgray:{id:"pcgray",label:"PC Gray",color:"#75787e",metalness:.55,roughness:.48},tungstengray:{id:"tungstengray",label:"S&W Tungsten Gray",color:"#9da1a4",metalness:.1,roughness:.7},swodg:{id:"swodg",label:"S&W OD Green",color:"#727265",metalness:.1,roughness:.7}')
rep('"footprint.mos":"Glock MOS adapter-plate system"', '"footprint.mos":"Glock MOS adapter-plate system","footprint.glock-ors":"GLOCK Gen6 Optic Ready System (plates)","footprint.sw-core":"S&W M&P M2.0 C.O.R.E. (plates)","footprint.sig-pro":"SIG PRO optic cut (DeltaPoint Pro footprint)","footprint.sig-loc-compact":"SIG-LOC COMPACT optic cut (also takes Shield RMSc-footprint sights)","footprint.ruger-rxm":"Ruger RXM optic cut (RMR, DeltaPoint Pro and RMSc patterns)","footprint.ruger-57":"Ruger-5.7: drilled and tapped for Ruger optic adapter plates","footprint.cz-p10-or":"CZ P-10 optics-ready cut (cover plate; every optic on an adapter plate)","footprint.taurus-g3-toro":"Taurus G3 T.O.R.O.: four Taurus mounting plates in the box","footprint.taurus-tx22c":"TaurusTX 22 Competition: two Taurus adapter plates in the box","footprint.spr-vis":"Springfield Echelon Variable Interface System (pins; ACRO and Docter sights on a Springfield plate)","footprint.spr-xd-osp":"Springfield XD OSP: four Springfield mounting plates","footprint.hk-vp9-or":"HK VP9 optics ready: every optic on one of HK\'s own plates","footprint.fn-lpoms":"FN Low-Profile Optics Mounting System (every optic on a plate)","footprint.fn-57-mrd":"FN Five-seveN MRD: FN\'s mounting plates in the box","footprint.wal-pdp2":"Walther PDP second-generation optic cut (every optic on a plate)","footprint.wal-wmp":"Walther WMP optic cut: Walther\'s plates in the box","footprint.ber-apx-a1":"Beretta APX A1 optic cut (every optic on a Beretta plate kit)","footprint.ber-apx-carry":"Beretta APX A1 Carry optic cut (Beretta\'s plates)","footprint.cnk-tp9":"Canik TP9 SFx / Elite Combat optic interfaces (numbered Canik plates)","footprint.cnk-rival":"Canik SFx Rival optic plate system (Canik Rival plates)","footprint.cnk-mete":"Canik METE optics-ready cut (Shield RMSc and RMR patterns, interfaces in the case)","footprint.cnk-elite-sc":"Canik TP9 Elite SC optic plate (Shield pattern, in the box)","footprint.ss-mips":"Shadow Systems multi-footprint optic cut (most optics direct, no plates)","footprint.kt-pmr30":"Kel-Tec PMR30 red dot mounts (Docter and Burris FastFire patterns)","footprint.ss-cr920":"Shadow Systems CR920 optic cut (Holosun K, EPS Carry and Shield sights straight on)","footprint.iwi-masada":"IWI Masada optics-ready cut (IWI\'s plates in the box)","footprint.stc-dpo":"Staccato optic cut (Dawson Precision kits, C&H plates)","footprint.stc-duo":"Staccato DUO optic cut (C&H plates)","footprint.stc-host":"Staccato HD HOST optic system (Staccato\'s plates)","footprint.spr-aos":"Springfield Agency Optic System (AOS) cut (Springfield\'s plates)","footprint.kim-kds9c":"Kimber KDS9c optic cut (Kimber and C&H plates)","footprint.dw-or":"Dan Wesson optics-ready cut (Dan Wesson\'s plates)","footprint.dw-dwx":"Dan Wesson DWX optics-ready cut (Dan Wesson, C&H and Impact Machine plates)","footprint.sig-p211":"SIG P211 SIG-LOC PRO cut (PRO sights mount direct)"')
hookpost('emt', 'gsxFitReconcile')
hookpost('amt', 'gsxFitAssemble')
# 1911 step (12-19, real_fit_1911.js): 1911s and 2011s in the fit table get their makers' plates in the 1911's Optic
# plate slot (after its generic ones), the generic RMR-cut plate rule undone on them, and a rear sight that sits on the
# cut's cover plate drawn only while a plate with its own rear sight is fitted
rep('requires:["footprint.k"],p:{fp:"k"}}],{category:"optic.mount",requires:["footprint.rmr"]})',
    'requires:["footprint.k"],p:{fp:"k"}}],{category:"optic.mount",requires:["footprint.rmr"]}).concat(GSX_FIT_PLATES_1911)')
hookpost('Ygt', 'gsxFitReconcile1911')
hookpost('Qgt', 'gsxFitAssemble1911')
# factory parts the base 1911 lacks (12-19, Springfield step): factory sights, a 7-round Government and a 9mm magazine,
# a Commander-length bull barrel (GSX_FIT_M19_* in real_fit_1911.js), after each list's own options
rep('p:{style:"plain"}}],{category:"sight.iron",requires:["novak.dovetail"]})',
    'p:{style:"plain"}}].concat(GSX_FIT_M19_SIGHTS),{category:"sight.iron",requires:["novak.dovetail"]})')
rep('ext:18},65)],{category:"magazine",requires:["1911.mag.45"]})',
    'ext:18},65)].concat(GSX_FIT_M19_MAGS),{category:"magazine",requires:["1911.mag.45"]})')
rep('"Six-inch barrel for a long slide: more sight radius and velocity.")],{category:"barrel",requires:["1911.govt"]})',
    '"Six-inch barrel for a long slide: more sight radius and velocity.")].concat(GSX_FIT_M19_BARRELS),{category:"barrel",requires:["1911.govt"]})')
rep('if (def.id !== "pistol") return { sys: null, label: def.id === "m1911" ? "1911 optic plate (see the Optic plate slot)"',
    'if (def.id === "m1911" && fa) { var gfs19 = gsxFitSysFor(fa); if (gfs19) return gfs19; }\n  if (def.id !== "pistol") return { sys: null, label: def.id === "m1911" ? "1911 optic plate (see the Optic plate slot)"')
# Beretta step (12-19): a rear sight in the optic cut's filler plate leaves with it (APX A1 Carry): no irons in the co-witness view
rep('function gsxIronFromBuild(plat) {', 'function gsxIronFromBuild(plat) { var __gi = gsxFitIronFromBuild(plat); if (__gi) return __gi;')
hook('Da', 'gsxPriceDa')  # optic plates (gsxFitDa), then the landing page's checked prices (real_home.js)
rep('function Vm({product:t,stacked:e,className:r}){let n=Da(t);return Fm(n)?',
    'function Vm({product:t,stacked:e,className:r,gsxFac:gf}){let n=Da(t);if(gf)return gsxFacTag(e,r);if(t.p&&(t.p.gsxInBox||t.p.gsxGunBox))return gsxFitInBox(e,r,t);return Fm(n)?')
# option lists: the slot page, the desktop accordion, the phone carousel
rep('y=t.options.filter(v=>v.id===m||!a.products.has(v.id)).map(v=>({p:v,v:gu(e,r,t,v)}))',
    'y=gsxFitOrder(r,t,t.options.filter(v=>v.id===m||!a.products.has(v.id)&&!gsxFitHide(r,t,v))).map(v=>({p:v,v:gu(e,r,t,v)}))')
rep('m=t.options.filter(k=>k.id===f||!o.products.has(k.id))', 'm=gsxFitOrder(a,t,t.options.filter(k=>k.id===f||!o.products.has(k.id)&&!gsxFitHide(a,t,k)))')
rep('l=ed(t.options.filter(c=>c.id===i||!n.products.has(c.id)),o,', 'l=ed(gsxFitOrder(r,t,t.options.filter(c=>c.id===i||!n.products.has(c.id)&&!gsxFitHide(r,t,c))),o,')
rep('children:e.brand}),(0,oa.jsx)(Sw,{state:a.state})]})', 'children:e.brand}),(0,oa.jsx)(Sw,{state:a.state}),gsxFitTag(a)]})')
rep('(0,ai.jsx)(Sw,{state:d.state}),(0,ai.jsx)(Vm,{product:c,stacked:!0})', 'gsxFitSw(Sw,d),(0,ai.jsx)(Vm,{product:c,stacked:!0})')
rep('(0,Pn.jsx)(Cc,{state:k.state,short:!0}),M?', '(0,Pn.jsx)(Cc,{state:k.state,short:!0}),gsxFitTag(k),M?')
rep('t.hint?(0,oa.jsx)("p",{className:"px-1 pb-1 text-xs leading-relaxed text-fog-500",children:t.hint}):null',
    'gsxFitNote(t,0)||(t.hint?(0,oa.jsx)("p",{className:"px-1 pb-1 text-xs leading-relaxed text-fog-500",children:t.hint}):null)')
rep('t.hint?(0,Pn.jsx)("p",{className:"mt-0.5 text-xs leading-relaxed text-fog-400",children:t.hint}):null',
    'gsxFitNote(t,2)||(t.hint?(0,Pn.jsx)("p",{className:"mt-0.5 text-xs leading-relaxed text-fog-400",children:t.hint}):null)')
rep('(0,ai.jsx)(zCt,{slot:o}),r!=="peek"?', '(0,ai.jsx)(zCt,{slot:o}),r!=="peek"?gsxFitNote(o,1):null,r!=="peek"?')
# where slots are listed (phone groups, loadout panel) and pinned on the 3D model
rep('let n=t.slots.filter(a=>K7(a)===r.id);', 'let n=t.slots.filter(a=>K7(a)===r.id&&gsxFitShown(t,a,"list"));')
rep('t.slots.filter(l=>l.section===s).map(l=>(0,Xn.jsx)(XMt,{slot:l},l.id))', 't.slots.filter(l=>l.section===s&&gsxFitShown(t,l,"list")).map(l=>(0,Xn.jsx)(XMt,{slot:l},l.id))')
rep('for(let I of E){let P=o.current.get(I.id);if(!P)continue;', 'for(let I of E){let P=o.current.get(I.id);if(!P)continue;if(!gsxFitShown(v.def,I,"pin")){c(P);continue}')
# the mounting panel for a model with no optic cut: the fit table's note where it has one (GSX_FIT_NONE: an
# optics-ready version sold separately, or optics mounted another way), with the page it rests on
rep('sys && sys.none ? gsxH("p", { className: "gsx-d" }, "This model has no factory optic cut. An optic needs a version of the gun that is cut for one, or a rear-sight dovetail mount where one is listed.") : null,',
    'sys && sys.none ? gsxH("p", { className: "gsx-d" }, sys.noneTxt || "This model has no factory optic cut. An optic needs a version of the gun that is cut for one, or a rear-sight dovetail mount where one is listed.", gsxFitNoneSrc(sys)) : null,')
# the mounting panel and the optics guide
rep('  if (direct.length) return { sys: null, direct: direct, label: "Direct-mount optic cut" };',
    '  var gfs = gsxFitSysFor(fa); if (gfs) return gfs;\n  if (direct.length) return { sys: null, direct: direct, label: "Direct-mount optic cut" };')
rep('function gsxMountsFor(o) { return GSX_MOUNTS.filter(function (m) { return m.fp.some(',
    'function gsxMountsFor(o) { gsxFitInit(); return GSX_MOUNTS.filter(function (m) { return gsxFitPlateOk(m, o) && m.fp.some(')
rep('  var list = gsxMountsFor(o);\n  var mine = sys && sys.sys ?', '  var list = gsxMountsFor(o), gfd = gsxFitDirectNote(o, sys);\n  var mine = sys && sys.sys ?')
rep('  return gsxH("div", null,\n    gsxH("p", { className: "gsx-d", style: { marginBottom: "6px" } }, list.length + " plates and mounts fit the "',
    '  return gsxH("div", null, gfd,\n    gsxH("p", { className: "gsx-d", style: { marginBottom: "6px" } }, list.length + " plates and mounts fit the "')
# HK's CC9 is a striker-fired micro-compact pistol (HK USA: "micro-compact, striker-fired, pistol", 3.32" barrel,
# optics ready with the "RMSc / 407k footprint"); the catalog filed it as an HK SP5 pistol-caliber carbine (12-19)
rep('Wr("hk-cc9",yo,"CC9","HK SP5","handgun.large",{variant:"CC9"})', 'Wr("hk-cc9",yo,"CC9","HK CC9","handgun.striker")')
# Holosun EPS Carry (holosun.com, 12-18): 1.23 oz; red, green or gold; the plate in its box is RMSc-to-K
rep('{ id: "holo-eps-carry", b: "Holosun", n: "EPS Carry", cat: "pistol", fp: ["k", "eps"], oz: 1.0,',
    '{ id: "holo-eps-carry", b: "Holosun", n: "EPS Carry", cat: "pistol", fp: ["k", "eps"], oz: 1.23,')
rep('col: ["red", "green"], tiers: [["Green 6 MOA dot", "MSRP $405.87 (Holosun)"]', 'col: ["red", "green", "gold"], tiers: [["Green 6 MOA dot", "MSRP $405.87 (Holosun)"]')
rep('["Footprint","K, with RMR adapter plate"]', '["Footprint","Holosun K (an RMSc-to-K plate comes in the box)"]')
# the plain G43X, the MOS's sister variant (GLOCK's g43x-us page, 12-18: "The frame features the GLOCK Mounting rail slim",
# 10 rounds, 3.41 in barrel, no optic cut): slim railed frame, plain slide, slim magazine. Ho (GLOCK's catalog helper)
# passes a loadout through.
rep('summary:t.summary,loadout:{},finishes:{},regulatory:t.over10?', 'summary:t.summary,loadout:t.loadout??{},finishes:{},regulatory:t.over10?')
rep('Ho({id:"glock-43x",model:"G43X",family:"Glock 43X",path:"commercial-firearms/pistols/g43x-us",caliber:is,capacity:"10",barrel:3.41,weight:16.4,',
    'Ho({id:"glock-43x",model:"G43X",family:"Glock 43X",path:"commercial-firearms/pistols/g43x-us",caliber:is,capacity:"10",barrel:3.41,weight:16.4,loadout:{frame:"pf-fr-slim-rail",slide:"pf-sl-34-plain",magazine:"pf-mag-slim10"},')
# the single-stack subcompacts (GLOCK's G42 and G43 pages, 12-18: 6 rounds, 105 and 108 mm tall with the magazine):
# a slim frame with the short two-finger grip, and its flush 6-round magazine (GSX_FIT_LO in real_fit.js opens them so)
rep('["pf-fr-slim-rail","Slimline compact frame with rail","compact",ff,"short",{slim:!0},"The slimline frame with a short rail for the small lights made for it."]]',
    '["pf-fr-slim-rail","Slimline compact frame with rail","compact",ff,"short",{slim:!0},"The slimline frame with a short rail for the small lights made for it."],'
    '["gx-fr-slim-sub","Slimline subcompact frame","subcompact",58,"none",{slim:!0},"Single-stack-width short grip, as on the GLOCK 42 and 43: two fingers on the grip, no rail."],'
    '["gx-fr-slim-sub-rail","Slim micro-compact frame with rail","subcompact",58,"short",{slim:!0},"Slim short grip for a 10-round flush magazine, with a short accessory rail, as on the SIG P365 and P365-380."],'
    '["gx-fr-slim-macro","Slim full-length frame with rail","compact",90,"short",{slim:!0},"Slim frame with a full-length grip for a 17-round flush magazine and a short rail, as on the SIG P365-XMACRO and the P365-FUSE."]]')
rep('{id:"pf-mag-slim12",brand:"Factory",name:"Slimline 12-round extended magazine",price:35,blurb:"Longer slimline magazine with a sleeve that gives the little finger somewhere to go.",...QMe(12),p:{rounds:12,end:90,style:"slim"}}]',
    '{id:"pf-mag-slim12",brand:"Factory",name:"Slimline 12-round extended magazine",price:35,blurb:"Longer slimline magazine with a sleeve that gives the little finger somewhere to go.",...QMe(12),p:{rounds:12,end:90,style:"slim"}},'
    '{id:"gx-mag-slim6",brand:"Factory",name:"Single-stack 6-round magazine",price:30,blurb:"The flush 6-round magazine of single-stack subcompacts such as the GLOCK 42 (.380) and 43 (9mm), the S&W Bodyguard 380 and the Ruger LCP II .380.",p:{rounds:6,end:58,style:"slim"}},...gsxFitMags()]')

# ---------- other makers' pistols (2026-12-18, S&W step; code in real_fit.js): the base pistol is a GLOCK 19, so a
# non-GLOCK catalog pistol opened with GLOCK's trigger, sights and magazines and listed GLOCK-only parts. Factory
# stand-ins with no GLOCK name (trigger, sights, magazines by grip and capacity) go in the lists, and the factory
# chooser gives them to other makers' guns (gsxFitHide hides GLOCK-only parts on those guns and the stand-ins on GLOCKs).
rep('{id:"pt-oem",brand:"Glock",name:"Factory trigger",price:25,blurb:"Curved polymer trigger with the Safe Action tab, about 5.5 lb.",p:{flat:!1,tab:"polymer",shape:"curved"}}',
    '{id:"pt-oem",brand:"Glock",name:"Factory trigger",price:25,blurb:"Curved polymer trigger with the Safe Action tab, about 5.5 lb.",p:{flat:!1,tab:"polymer",shape:"curved"}},...gsxFitTriggers()')
rep('{id:"ps-oem",brand:"Glock",name:"Steel white-dot sights",price:40,blurb:"Standard-height steel sights with white dots.",specs:[["Height","Standard"],["Dots","White"]],p:{tall:!1,dot:"white"}}',
    '{id:"ps-oem",brand:"Glock",name:"Steel white-dot sights",price:40,blurb:"Standard-height steel sights with white dots.",specs:[["Height","Standard"],["Dots","White"]],p:{tall:!1,dot:"white"}},...gsxFitSights()')
rep('    if (slot.id === "trigger") return find("pt-oem");',
    '    if (slot.id === "trigger") return find(gsxBrandEq(fa.brand, "Glock") ? "pt-oem" : "gx-tr-factory");')
rep('    if (slot.id === "sights") return find(gsxBrandEq(fa.brand, "Glock") ? "pf-si-polymer" : "ps-oem");',
    '    if (slot.id === "sights") return find(gsxBrandEq(fa.brand, "Glock") ? "pf-si-polymer" : "gx-si-factory");')
rep('  if (!best && def.id === "pistol" && slot.id === "trigger") best = slot.options.find(function (o) { return o.id === "pt-oem"; }) || null;',
    '  if (!best && def.id === "pistol" && slot.id === "trigger") best = slot.options.find(function (o) { return o.id === (gsxBrandEq(fa.brand, "Glock") ? "pt-oem" : "gx-tr-factory"); }) || null;')
rep('  if (!best && def.id === "pistol" && slot.id === "sights") best = slot.options.find(function (o) { return o.id === (gsxBrandEq(fa.brand, "Glock") ? "pf-si-polymer" : "ps-oem"); }) || null;',
    '  if (!best && def.id === "pistol" && slot.id === "sights") best = slot.options.find(function (o) { return o.id === (gsxBrandEq(fa.brand, "Glock") ? "pf-si-polymer" : "gx-si-factory"); }) || null;')
# a 4" factory slide with the optic cut and front serrations (S&W's M2.0 optics-ready slides; the GLOCK 19 Gen5 MOS
# keeps its own GLOCK slide), and a threaded 3.1" barrel (S&W's Shield Plus with threaded barrel)
rep('return t!==4&&n.push({id:`pf-sl-${J_(t)}`', 'return n.push({id:`pf-sl-${J_(t)}`')
rep('return(t===4||t===4.5||t===5.3)&&r.push({id:`pf-bbl-${J_(t)}t`', 'return(t===3.1||t===4||t===4.5||t===5.3)&&r.push({id:`pf-bbl-${J_(t)}t`')
# the base app picks a catalog gun's magazine by capacity, preferring "Factory" parts: keep the stand-ins for other
# makers out of a GLOCK's pick (a G17 keeps GLOCK's 17-round magazine)
rep('for(let f of["magazine","tube","cylinder"])a(f,Zoe(e,f,"rounds",l));', 'for(let f of["magazine","tube","cylinder"])a(f,Zoe(e,f,"rounds",l,{only:gsxFitMagOnly(t)}));')

# ---------- SIG SAUER (2026-12-19; code in real_fit.js): SIG's own pistol optics (ROMEO1PRO, ROMEO-X PRO, ROMEO-X
# COMPACT) join the optics table and its sources, and the ROMEO-X COMPACT is drawn at micro size in the aim view.
rep('  // ---------- rifle red dots / holographic / prism', '  ...gsxFitSigOptics(),\n  // ---------- rifle red dots / holographic / prism')
rep('var GSX_OPT_SRC = {', 'var GSX_OPT_SRC = {\n  ...gsxFitSigOptSrc(),')
rep('var micro = /407k|507k|rmsc|r0-elite|', 'var micro = /407k|507k|rmsc|romeox-compact|r0-elite|')

# ---------- revolver optic fit (2026-12-20; code in real_fit_rv.js): a revolver in the table lists only the optics a
# mount its maker (or a mount maker) names for it carries, on that mount; the others get a note on why none fits.
# The real mounts join the Optic mount slot after the base app's three generic stand-ins.
rep('p:{mount:"barrel"}}],{category:"optic.mount",requires:["sw.kl-frame"]})',
    'p:{mount:"barrel"}}].concat(gsxRvMounts()),{category:"optic.mount",requires:["sw.kl-frame"]})')
# the base rule asks the table first (undefined keeps the base rule: adjustable rear sight, a 4-inch barrel for a rail)
rep('case"optic":case"opticMount":return Tc(t,"sights")?.p?.rear==="fixed"?',
    'case"optic":case"opticMount":{let __rv=gsxRvBlocked(t,e,r);if(__rv!==void 0)return __rv}return Tc(t,"sights")?.p?.rear==="fixed"?')
# a removed optic on a revolver in the table says why in the table's words, not "no screw holes for the rail"
rep('c==="optic"||c==="opticMount"?e.push(R0t(a)==="fixed"?', 'c==="optic"||c==="opticMount"?e.push(R0t(a)==="fixed"&&!gsxRvFitFor(a)?')
# the assembler: a mount that does not stand in for the rear sight (the T.O.R.O. plate, a factory rail) is drawn on a
# fixed-sight revolver too; a table mount is drawn in its system's style; a barrel rail keeps the rear sight
rep('M=b.p?.rear,T=M==="adjustable"?Tc(t,"opticMount"):void 0,C=M==="adjustable"?Tc(t,"optic"):void 0,E=$g(T,"mount")||(C?"strap":"")',
    'M=b.p?.rear,gRvA=M==="adjustable"||gsxRvAnyRear(t),T=gRvA?Tc(t,"opticMount"):void 0,C=gRvA?Tc(t,"optic"):void 0,E=gsxRvStyle(t,T)||$g(T,"mount")||(C?"strap":"")')
rep('}else{let Fe=!!b.p?.outline;u("rear-sight"', '}if(!E||gsxRvKeepRear(t,T)){let Fe=!!b.p?.outline;u("rear-sight"')
# factory sights the table gives a revolver (the T.O.R.O.'s blade front and top-strap gutter rear), after the base list
rep('p:{front:"sablade",rear:"fixed",outline:!1}}],{category:"sight.iron",requires:["sw.kl-frame"]})',
    'p:{front:"sablade",rear:"fixed",outline:!1}}].concat(gsxRvSights()),{category:"sight.iron",requires:["sw.kl-frame"]})')
hookpost('E0t', 'gsxRvReconcile')
hookpost('P0t', '((o,t)=>{try{gsxSbhPost(o,t)}catch(__e){gsxRErr("gsxSbhPost",__e)}return gsxRvAssemble(o,t)})')   # the Super Blackhawk's drawing (real_rev_sbh.js), then the optic notes
# the mounting panel: the revolver's own system (or why none fits), and the mounts that carry the optic on it
rep('if (def.id === "m1911" && fa) { var gfs19 = gsxFitSysFor(fa); if (gfs19) return gfs19; }',
    'if (def.id === "revolver" && fa) { var gfsRv = gsxRvSysFor(def, fa); if (gfsRv) return gfsRv; }\n  if (def.id === "m1911" && fa) { var gfs19 = gsxFitSysFor(fa); if (gfs19) return gfs19; }')
rep('function GsxPlates(props) {\n  var o = props.o, sys = props.sys;\n',
    'function GsxPlates(props) {\n  var o = props.o, sys = props.sys;\n  if (sys && sys.rv) { var __rvp = gsxRvPlates(o, sys); if (__rvp) return __rvp; }\n')

# ---------- hammer-fired optic fit (2026-12-20; code in real_fit_hf.js): an Optic plate slot after the optic, the plate
# follows the optic (ybt) and is drawn under it (wbt); the mounting panel uses the fit table as on the 1911
rep('{id:"optic",offers:["footprint.rmr"],label:"Optic",section:z8e,options:w1,defaultId:null,optional:!0,hint:"Needs the optics-ready slide."},',
    '{id:"optic",offers:["footprint.rmr"],label:"Optic",section:z8e,options:w1,defaultId:null,optional:!0,hint:"Needs the optics-ready slide."},'
    '{id:"opticPlate",offers:[],label:"Optic plate",section:z8e,options:GSX_FIT_PLATES_HF,defaultId:null,optional:!0,hint:"Sits in the slide\'s optic cut and carries an optic with another footprint."},')
hookpost('ybt', 'gsxFitReconcileHf')
hookpost('wbt', 'gsxFitAssembleHf')
rep('if (def.id === "m1911" && fa) { var gfs19 = gsxFitSysFor(fa); if (gfs19) return gfs19; }',
    'if ((def.id === "m1911" || def.id === "hammer") && fa) { var gfs19 = gsxFitSysFor(fa); if (gfs19) return gfs19; }')
rep('"footprint.sig-p211":"SIG P211 SIG-LOC PRO cut (PRO sights mount direct)"', '"footprint.sig-p211":"SIG P211 SIG-LOC PRO cut (PRO sights mount direct)","footprint.ber-90":"Beretta 90 series optic-ready slide (Beretta\'s plates)","footprint.cz-s2-or":"CZ Shadow 2 optics-ready cut (plates; the rear sight is on the cover)","footprint.sig-p2-pro":"SIG Legion PRO cut (PRO sights mount direct)","footprint.sig-p226x5":"SIG P226 XFive SIG-LOC cut (PRO sights direct; the rear sight is on the cover)","footprint.fn-fnx45t":"FN FNX-45 Tactical optic cut (FN\'s plates)"')
# a 5 inch class optics-ready slide (style "longoptic": the long slide's length and front serrations, the optic pocket
# and cover, no lightening windows) for the long guns their makers cut for optics: Shadow 2 OR, P226 X-Five, FNX-45 Tactical
rep('function o8e(t){let e=J5(t==="long")', 'function o8e(t){let e=J5(t==="long"||t==="longoptic")')
rep('t==="optic"&&o.push(X(fn.DECK_X0,fn.DECK_X1,fn.DECK_Y,20,-20,20)),t==="long"){for(let u=0;u<6;u++)s(c(e-38+u*3.4));for(let u of[128,154])s(q(Ar(u,2.2,24,6),7,14))}',
    '(t==="optic"||t==="longoptic")&&o.push(X(fn.DECK_X0,fn.DECK_X1,fn.DECK_Y,20,-20,20)),t==="long"||t==="longoptic"){for(let u=0;u<6;u++)s(c(e-38+u*3.4));if(t==="long")for(let u of[128,154])s(q(Ar(u,2.2,24,6),7,14))}')
rep('y=i.p?.style,w=y==="long",', 'y=i.p?.style,w=y==="long"||y==="longoptic",')
rep('M=y==="optic"?Bs(t,"optic"):void 0', 'M=y==="optic"||y==="longoptic"?Bs(t,"optic"):void 0')
rep('else y==="optic"&&n("optic-cover"', 'else (y==="optic"||y==="longoptic")&&n("optic-cover"')
rep('tags:["long"],p:{style:"long",lengthIn:5}}],{category:"action.part",requires:[]}),U8e=Ee([',
    'tags:["long"],p:{style:"long",lengthIn:5}},{id:"hf-sl-long-optic",brand:"Factory",name:"Long optics-ready slide, 5 inch class",price:590,blurb:"The longer slide for a 5 inch class barrel, with front serrations and a pocket milled for a red dot, closed by a cover plate. On a gun from the catalog it stands for that maker\'s own cut (see Optic plate).",tags:["optic-ready","long"],p:{style:"longoptic",lengthIn:5}}],{category:"action.part",requires:[]}),U8e=Ee([')
# the platform's one optics-ready slide stands for each maker's own cut, so it no longer claims the RMR footprint
rep('name:"Optics-ready service slide, RMR cut",price:430,blurb:"The service slide with a pocket milled ahead of the rear sight for a red dot on the RMR footprint, closed by a cover plate."',
    'name:"Optics-ready service slide",price:430,blurb:"The service slide with a pocket milled for a red dot, closed by a cover plate. On a gun from the catalog it stands for that maker\'s own cut: some take an optic straight on, others only on a plate (see Optic plate)."')

# ---------- AR-15 optic fit (2026-12-20; code in real_fit_lg.js): an Optic mount slot before the magnifier holds the
# mount an optic needs on a flat-top (fitted for you, priced; the 3D model draws the mount as part of the optic), the
# mount follows the optic (mpt), and the mounting panel shows the rifle's rail and the mounts that carry the optic
rep('{id:"magnifier",offers:["picatinny"],label:"Magnifier",section:yne,options:opt,defaultId:null,optional:!0,hint:"Flips in behind a red dot or holographic sight."}',
    '{id:"opticMount",offers:["picatinny"],label:"Optic mount",section:yne,options:GSX_LG_MOUNTS,defaultId:null,optional:!0,hint:"Fitted for you when the optic needs one; an optic whose own mount comes in its box needs none."},'
    '{id:"magnifier",offers:["picatinny"],label:"Magnifier",section:yne,options:opt,defaultId:null,optional:!0,hint:"Flips in behind a red dot or holographic sight."}')
hookpost('mpt', 'gsxLgReconcile')
# the bullpup (12-20): the same Optic mount slot before its magnifier, and the mount follows the optic (Zbt)
rep('{id:"magnifier",offers:["picatinny"],label:"Magnifier",section:woe,options:nT,defaultId:null,optional:!0,hint:"Flips in behind a red dot or holographic sight."}',
    '{id:"opticMount",offers:["picatinny"],label:"Optic mount",section:woe,options:GSX_LG_MOUNTS,defaultId:null,optional:!0,hint:"Fitted for you when the optic needs one; an optic whose own mount comes in its box needs none."},'
    '{id:"magnifier",offers:["picatinny"],label:"Magnifier",section:woe,options:nT,defaultId:null,optional:!0,hint:"Flips in behind a red dot or holographic sight."}')
hookpost('Zbt', 'gsxLgReconcile')
# the pistol-calibre carbines (12-20): the same Optic mount slot before the pcc's magnifier, and the mount follows
# the optic (V1t)
rep('{id:"magnifier",offers:["picatinny"],label:"Magnifier",section:Xie,options:nT,defaultId:null,optional:!0,hint:"Flips in behind a red dot or holographic sight."}',
    '{id:"opticMount",offers:["picatinny"],label:"Optic mount",section:Xie,options:GSX_LG_MOUNTS,defaultId:null,optional:!0,hint:"Fitted for you when the optic needs one; an optic whose own mount comes in its box needs none."},'
    '{id:"magnifier",offers:["picatinny"],label:"Magnifier",section:Xie,options:nT,defaultId:null,optional:!0,hint:"Flips in behind a red dot or holographic sight."}')
hookpost('V1t', 'gsxLgReconcile')
# the shotgun (12-20, data in real_fit_sg.js): its own Optic mount slot also lists Trijicon's MRO mounts and the rails
# for drilled and tapped receivers; the mount follows the optic (Agt); on a gun with its own rail, the rail drawn under
# the optic is named as that gun's (Rgt)
rep('{id:"opticMount",offers:["moss500"],label:"Optic mount",section:yae,options:pgt,defaultId:null,optional:!0,hint:"Empty fits the short rail when an optic is chosen."}',
    '{id:"opticMount",offers:["moss500"],label:"Optic mount",section:yae,options:pgt.concat(GSX_SG_MOUNTS),defaultId:null,optional:!0,hint:"Fitted for you when the gun or the optic needs one. Left empty, the optic goes on the receiver\'s own rail."}')
hookpost('Agt', 'gsxLgReconcile')
hookpost('Rgt', 'gsxSgAssemble')
# the AK (12-20, code in real_fit_ak.js): the side mounts, gas-tube rails and railed top covers made for each catalogued
# AK's rail pattern join its Optic mount and Top cover slots (the base AK keeps the base app's lists); after the base
# reconcile Smt, a part not made for the rifle gives way to the one that is and an optic with nowhere to go gets the
# side mount for its rail (gsxAkReconcile); the side mount and cover drawn for those parts are named as them (Mmt)
rep('{id:"dustCover",offers:["ak.akm"],label:"Top cover",section:Une,options:tAe,',
    '{id:"dustCover",offers:["ak.akm"],label:"Top cover",section:Une,options:tAe.concat(GSX_AK_COVERS),')
rep('{id:"opticMount",offers:["ak.side-rail"],label:"Optic mount",section:Une,options:vmt,',
    '{id:"opticMount",offers:["ak.side-rail"],label:"Optic mount",section:Une,options:vmt.concat(GSX_AK_MOUNTS),')
hookpost('Smt', 'gsxAkReconcile')
hookpost('Mmt', 'gsxAkAssemble')
# (12-21) Zastava's Serbian red wood, a finish of the AK's furniture: the ZPAP M70 ships in it (GSX_FEAT_FIN in
# real_home_builds.js); the base's wood finishes are walnut, brown laminate, stained birch and dark walnut
rep('birch:{id:"birch",label:"Stained Birch",color:"#8c623d",metalness:0,roughness:.52,surface:"wood"}',
    'birch:{id:"birch",label:"Stained Birch",color:"#8c623d",metalness:0,roughness:.52,surface:"wood"},serbred:{id:"serbred",label:"Serbian Red",color:"#7a3a22",metalness:0,roughness:.5,surface:"wood"}')
rep('"furniture",label:"Furniture",options:["walnut","laminate","birch","darkwalnut","black","fde","odg"],defaultId:"laminate"',
    '"furniture",label:"Furniture",options:["walnut","laminate","birch","serbred","darkwalnut","black","fde","odg"],defaultId:"laminate"')
rep('  if (!GSX_PISTOL_PLAT[def.id]) return { sys: "rifle", label: GSX_SYS_LABEL.rifle };',
    '  if (gsxLgIs(def.id)) { var gfsLg = gsxLgSysFor(def, fa); if (gfsLg) return gfsLg; }\n  if (def.id === "ak") { var gfsAk = gsxAkSysFor(def, fa); if (gfsAk) return gfsAk; }\n  if (!GSX_PISTOL_PLAT[def.id]) return { sys: "rifle", label: GSX_SYS_LABEL.rifle };')
# the co-witness of the MRO's separate mount (gsxLgCwRow) in the mounting panel and the co-witness view
rep('var opt = gsxOpt(def, build, "optic"), od = gsxOpticFor(opt), sys = gsxSystemFor(def, fa);',
    'var opt = gsxOpt(def, build, "optic"), od = gsxLgCwRow(def, build, gsxOpticFor(opt)), sys = gsxSystemFor(def, fa);')
rep('var cur = def && build ? gsxOpticFor(gsxOpt(def, build, "optic")) : null;',
    'var cur = def && build ? gsxLgCwRow(def, build, gsxOpticFor(gsxOpt(def, build, "optic"))) : null;')
rep('  if (sys && sys.rv) { var __rvp = gsxRvPlates(o, sys); if (__rvp) return __rvp; }\n',
    '  if (sys && sys.rv) { var __rvp = gsxRvPlates(o, sys); if (__rvp) return __rvp; }\n  if (sys && sys.lg) { var __lgp = gsxLgPlates(o, sys); if (__lgp) return __lgp; }\n  if (sys && sys.ak) { var __akp = gsxAkPlates(o, sys); if (__akp) return __akp; }\n')
# bolt-action rifles (12-20, code in real_fit_bolt.js): the scope bases made for each catalogued rifle's receiver, and
# what the rifle comes with (its own rail, two-piece bases, integral mounts, or a drilled receiver with no base), join
# the Scope base slot (the base bolt rifle keeps the base app's three); after the base reconcile ngt, the base follows
# the rifle and the optic (gsxBoltReconcile); the base drawn is named as the rifle's own or the base fitted, and a
# drilled receiver with no base draws none (agt); Vortex's 34 mm rings are blocked on 1-inch and 30 mm scopes (N2)
rep('{id:"scopeBase",offers:["rem700.sa"],label:"Scope base",section:aV,options:GAe,',
    '{id:"scopeBase",offers:["rem700.sa"],label:"Scope base",section:aV,options:GAe.concat(GSX_BOLT_BASES),')
hookpost('N2', 'gsxBoltBlocked')
hookpost('ngt', 'gsxBoltReconcile')
hookpost('agt', 'gsxBoltAssemble')
# the rifle is the "T3x TAC A1" (Athlon Outdoors' review and EGW's rail pages, read 12-20); the catalog had "TACT A1". The id stays.
rep('St("Tikka","T3x TACT A1","Tikka T3x",Bn,{variant:"TACT A1"})', 'St("Tikka","T3x TAC A1","Tikka T3x",Bn,{variant:"TAC A1",id:"tikka-t3x-tact-a1"})')
rep('  if (def.id === "ak") { var gfsAk = gsxAkSysFor(def, fa); if (gfsAk) return gfsAk; }\n',
    '  if (def.id === "ak") { var gfsAk = gsxAkSysFor(def, fa); if (gfsAk) return gfsAk; }\n  if (def.id === "bolt") { var gfsBo = gsxBoltSysFor(def, fa); if (gfsBo) return gfsBo; }\n')
rep('  if (sys && sys.ak) { var __akp = gsxAkPlates(o, sys); if (__akp) return __akp; }\n',
    '  if (sys && sys.ak) { var __akp = gsxAkPlates(o, sys); if (__akp) return __akp; }\n  if (sys && sys.bolt) { var __bop = gsxBoltPlates(o, sys); if (__bop) return __bop; }\n')
# the optics table: Vortex packs the StrikeFire II with a lower 1/3 co-witness mount (vortexoptics.com, 12-20), and
# Primary Arms gives the PLxC 1-8x24 a 30 mm tube (its page, 12-20)
rep('n: "StrikeFire II", cat: "dot", fp: ["pic"], oz: 7.2, ozNote: "with the included cantilever mount", em: "tube", batt: "CR2", life: "Up to 80,000 h at setting 6", cw: "abs"',
    'n: "StrikeFire II", cat: "dot", fp: ["pic"], oz: 7.2, ozNote: "with the included cantilever mount", em: "tube", batt: "CR2", life: "Up to 80,000 h at setting 6", cw: "lower"')
rep('n: "PLxC 1-8x24 FFP", cat: "lpvo", fp: ["t34"]', 'n: "PLxC 1-8x24 FFP", cat: "lpvo", fp: ["t30"]')

# ---------- part labels for the broken-down view (Dominic, 12-20; code in real_labels.js): two columns of labels
# with leaders, a caption and a walk-through. The overlay's callouts hand over while the gun is apart; the landing
# page's figure has no overlay, so its frames go to gsxLbBare; the camera's fit keeps room for the labels; the
# landing page's turning model holds still while they are up.
rep('function gsxTags(o) {\n  var st = o.st, W = o.W, H = o.H, now = performance.now(), anchors = o.anchors, cam = o.cam;',
    'function gsxTags(o) {\n  if (gsxLbFrame(o)) return;\n  var st = o.st, W = o.W, H = o.H, now = performance.now(), anchors = o.anchors, cam = o.cam;')
rep('function fCt(){return Vc(({camera:t,size:e})=>{tr.camera=t,tr.width=e.width,tr.height=e.height,tr.onFrame?.()}),null}',
    'function fCt(){return Vc(({camera:t,size:e,gl:g})=>{tr.camera=t,tr.width=e.width,tr.height=e.height,tr.onFrame?tr.onFrame():gsxLbBare(g)}),null}')
rep('{top:K,bottom:ne,left:ie,right:Me}=tr.insets', '{top:K,bottom:ne,left:ie,right:Me}=gsxLbIns(tr.insets)')
rep('ue.getState().spin&&!C.currentAction&&(C.azimuthAngle+=T*.28)', 'ue.getState().spin&&!C.currentAction&&!gsxLbHold()&&(C.azimuthAngle+=T*.28)')
# the part the labels are describing is lit in the 3D view like a selected one (a store key of its own, so
# the app's own "Pointing at" tooltip stays down)
rep('n=ue(k=>k.hovered===t.key),a=ue(k=>k.isolate&&', 'n=ue(k=>k.hovered===t.key),gsxLbN=ue(k=>k.gsxLbOn===t.key),a=ue(k=>k.isolate&&')
rep('let y=r?"selected":n?"hover":"none"', 'let y=r||gsxLbN?"selected":n?"hover":"none"')

# ---------- landing page (Dominic, 12-19; code in real_home.js): the app opens on five fully kitted builds with live totals
hook('hje', 'gsxHomeHero')
hook('avt', 'gsxAvtHold')  # builds opened on the landing page are not saved as the user's own build
rep('(gsxAugment(n),YW.set(t,n)', '(gsxAugment(n),gsxFeatAugment(n),YW.set(t,n)')
# a light made for the one-slot rail of GLOCK's slimline MOS frames (p.gsxShortRail, real_home_builds.js) fits that
# rail and no other; every other light stays blocked there, as before
rep('i==="short"?"The one-slot rail takes small lights made for it, not this one":null}',
    'i==="short"?(r.p&&r.p.gsxShortRail?null:"The one-slot rail takes small lights made for it, not this one"):r.p&&r.p.gsxShortRail?"Made for the one-slot rail of GLOCK\'s slimline MOS frames":null}')
# ...and the pistol's 3D assembler, which draws a light only on a full rail, draws that light on the one-slot rail
rep('M=l==="full"?Ko(t,"light"):void 0', 'M=l==="full"||l==="short"&&Ko(t,"light")?.p?.gsxShortRail?Ko(t,"light"):void 0')
# a compensator sold only as a set with its own unthreaded barrel (GSX_FEAT_SETS, real_home.js) needs no threaded
# barrel where that barrel fits (the reconcile then fits it), and while it is on the other barrels are blocked
rep('Ko(t,"barrel")?.p?.threaded?a&&r.tags?.includes("slideProfile")', '(Ko(t,"barrel")?.p?.threaded||gsxFeatSetFits(t,"muzzle",r,Ko))?a&&r.tags?.includes("slideProfile")')
rep('case"barrel":{let i=hf(n);return hf(r)!==i?', 'case"barrel":{let i=hf(n),__w=gsxFeatSetBlock(t,"barrel",r);if(__w)return __w;return hf(r)!==i?')
# prices: a firearm's factory parts are in its price (total = firearm + what differs from how it ships), retailers'
# listed prices are labelled as such, and the shop does not list the parts that come with the firearm
hookpost('q1', 'gsxQ1Post')
hookpost('T4', 'gsxT4Post')
# a build is priced for the platform it is on (gsxPriceKeyOf: the Micro T-2 is sold one way for an AR-15, another
# for a shotgun or bolt rifle), whichever platform is on screen; registered after the post-hooks, so it runs first
hook('q1', 'gsxQ1Ctx')
hook('T4', 'gsxT4Ctx')
hookpost('lNe', 'gsxShopSplit')
_a = src.find('n.kind==="msrp"?"text-fog-300":"text-fog-500"),title:')
_b = src.find('children:n.kind==="msrp"?"MSRP":"sample"})', _a)
assert _a > 0 and _b > _a
rep(src[_a:_b + len('children:n.kind==="msrp"?"MSRP":"sample"})')],
    'n.kind!=="sample"?"text-fog-300":"text-fog-500"),title:gsxKindTitle(n),children:gsxKindLbl(n.kind)})')
rep('children:d.kind==="msrp"?"MSRP":"sample price"', 'children:gsxKindLbl(d.kind,1)')
rep('${t.price.kind==="msrp"?"MSRP":"sample price"}', '${gsxKindLbl(t.price.kind,1)}')
rep('children:t.price.kind==="msrp"?"MSRP":"sample price"', 'children:gsxKindLbl(t.price.kind,1)')
rep('children:o.kind==="msrp"?"MSRP":"sample"', 'children:gsxKindLbl(o.kind)')
# builder summary: factory parts say so instead of showing a price; the footnote says what the prices are
rep('(0,Mn.jsx)(Vm,{product:f})', '(0,Mn.jsx)(Vm,{product:f,gsxFac:gsxIsFacPick(e,r,d.id,f.id)})')
rep('children:l?"Every line is a manufacturer\'s suggested price.":"Built from sample prices; your retailer sets the real ones."}',
    'children:l?gsxSrcNote(i,o,a):"Built from sample prices; your retailer sets the real ones."}')
rep('children:o.allSourced?"Every line is a manufacturer\'s suggested price.":"Built from sample prices; your retailer sets the real ones."',
    'children:o.allSourced?gsxSrcNote(o.lines,o.base,o.firearm):"Built from sample prices; your retailer sets the real ones."')
rep('l.length?(0,kr.jsxs)("p",{"data-testid":"shop-not-listed"', 'gsxShopWithGun(a,i),l.length?(0,kr.jsxs)("p",{"data-testid":"shop-not-listed"')
# summary button: a total that includes a retailer's listed price is not all MSRP (gsxT4Post renames the label)
rep('c?"MSRP":"estimate"', 'c?(/listed prices/.test(s)?"listed prices":"MSRP"):"estimate"')
# ...and the same on the phone's header chip
rep('children:va(a)})," ",i?"MSRP":"est.",o?"":" parts only"', 'children:va(a)})," ",i?gsxTotalWord(e,t):"est.",o?"":" parts only"')

# ---------- where to buy (Dominic, 12-20: "i want it to take you to a direct link to actually buy that specific
# part"; code and the table of pages in real_buy.js)
# Shop this build: a row's button opens the page on file that sells the part ("Buy at <seller> · <price>"), a row with
# two items (a suppressor and its mount) gets a button for each, and the firearm's row gets a button too
hookpost('Sse', 'gsxShopBuyOpt')
hookpost('lwt', 'gsxShopBuyText')
rep('buy:k?(0,kr.jsx)(HBe,{option:k,title:M,bought:f(j7(x.id))}):void 0', 'buy:gsxShopBuyEl(x.id,k,M,f(j7(x.id)))')
rep('action:"Find this firearm",open:e==="firearm"',
    'action:gsxBuyHas("fa:"+o.firearm.id)?"More sellers":"Find this firearm",buy:gsxShopFaBuyEl(o.firearm,f(kse(o.firearm.id))),open:e==="firearm"')
# "More sellers": the pages on file lead the list; a link that is a site search says so; and sellers are searched for
# the maker and model, not the part's whole display name
rep('let u=cD({listings:c.found,', 'let u=cD({listings:gsxShopFound(c.found,c.request),')
rep('children:["Take me to this at ",t.retailerName', 'children:[t.kind==="search"?"Search ":"Take me to this at ",t.retailerName')
hookpost('iC', 'gsxShopTarget')
hookpost('oNe', 'gsxShopTarget')

# ---------- home page and state gun laws (Dominic, 2026-12-20): src/real_home_quick.js, src/real_laws_home.js
# the whole home page: a simpler top bar, the builder, the store-owner sections folded away
hook('Vfe', 'gsxHomePage')
# forced reset and binary triggers: a feature of the build, and a rule per state
rep('function gsxFeatures(def, build) {',
    'function gsxFeatures(def, build) { var __x = gsxFeatures0(def, build); try { gsxRfFeat(def, build, __x); } catch (__e) { gsxRErr("gsxFeatures", __e); } return __x; }\nfunction gsxFeatures0(def, build) {')
# a rimfire build is one in a rimfire cartridge: the base engine's test (/\.22|\.17/) also caught .223 Remington, .22-250
# and .22 Creedmoor, so a semi-automatic .223 (Kel-Tec's RDB) skipped the states whose rifle test is for centerfire only
rep('var rimfire = /\\.22|\\.17|22 lr|22 wmr/i.test(cal) || type === "rifle.rimfire";',
    'var rimfire = /\\.22 ?(lr|long rifle|wmr|wsm|magnum|short)\\b|\\.17 ?(hmr|hm2|wsm|mach)|\\b22 ?(lr|wmr|wsm)\\b|rimfire/i.test(cal) || type === "rifle.rimfire";')
rep('function gsxEvalState(code, X, oal) {',
    'function gsxEvalState(code, X, oal) { var __v = gsxEvalState0(code, X, oal); try { gsxRfEval(code, X, __v); } catch (__e) { gsxRErr("gsxEvalState", __e); } return __v; }\nfunction gsxEvalState0(code, X, oal) {')
# the shotgun tests and Rhode Island's sale ban (gsxRfInit) are in place before a state's facts or summary is drawn
rep('function GsxStateFacts(props) {\n  var L = props.L, rows = [];',
    'function GsxStateFacts(props) {\n  try { gsxRfInit(); } catch (e) {}\n  var L = props.L, rows = [];')
rep('function gsxAwSummary(L) {\n  var a = L.aw;',
    'function gsxAwSummary(L) {\n  try { gsxRfInit(); } catch (e) {}\n  var a = L.aw;')
rep('  if (L.conv) add("Glock-pattern pistol rule", "Status: " + L.conv.status + (L.conv.from ? " (from " + L.conv.from + ")" : ""), L.conv.note, L.conv.src);',
    '  if (L.conv) add("Glock-pattern pistol rule", "Status: " + L.conv.status + (L.conv.from ? " (from " + L.conv.from + ")" : ""), L.conv.note, L.conv.src);\n  try { gsxRfFacts(props.code, add); } catch (e) {}')
# the all-states table: two trigger columns, and their sources
rep('"Glock-pattern rule", "This build"]', '"Glock-pattern rule", "Forced reset triggers", "Binary triggers", "This build"]')
rep('gsxH("td", null, L.conv ? L.conv.status : "—"),',
    'gsxH("td", null, L.conv ? L.conv.status : "—"),\n              (function (r) { return [gsxH("td", { key: "frt", className: "gsx-lvl-" + gsxRfLvl(r.frt) }, gsxRfWord(r.frt)), gsxH("td", { key: "bin", className: "gsx-lvl-" + gsxRfLvl(r.bin) }, gsxRfWord(r.bin))]; })(gsxRfRow(k)),')
rep('["gLcm", "gAw", "rcSupp", "rcSbr"].concat(GSX_GEN_SRC)', '["gLcm", "gAw", "rcSupp", "rcSbr"].concat(GSX_GEN_SRC).concat(gsxRfSrcKeys())')
# the builder's State laws use the state chosen on the home page, kept on this device
rep('var pick = gsxStore()(function (s) { return s.lawState; });', 'var pick = gsxLawUse();')
# a part copied for one firearm (p.gsxOnlyFa) is never another firearm's factory part (gsxFacOnlyOther, real_home.js)
rep('if (!gsxAllowedBrand(fa, o.brand) || ol == null || L == null || !!p.threaded !== thr || Math.abs(ol - L) > tol) return;',
    'if (!gsxAllowedBrand(fa, o.brand) || ol == null || L == null || !!p.threaded !== thr || Math.abs(ol - L) > tol || gsxFacOnlyOther(fa, o)) return;')
rep('    if (!gsxAllowedBrand(fa, o.brand) || o.id === (cur && cur.id)) return;',
    '    if (!gsxAllowedBrand(fa, o.brand) || o.id === (cur && cur.id) || gsxFacOnlyOther(fa, o)) return;')
# ---------- break-action shotguns (12-21; fit rules and gsxBaAssemble in real_fit_parts.js, the featured over/unders in
# real_home_builds.js). Choke tubes drawn as their makers make them: Browning's Midas Grade extended tubes in black
# oxide with a gold band ("midas"), Browning's extended Invector-DS tubes in chrome ("dsx"), and chokes bored into the
# barrels with no tube at all ("fixed", Stoeger's Double Defense); a gold-plated blade on a single trigger (Browning's
# Fire Lite on the 725); a solid recoil pad with no vents and no white line ("solid", Browning's Inflex 2); and the
# drawn parts named for what the build carries (gsxBaAssemble)
rep('goe={flush:0,briley:22,carlson:15,ported:38}', 'goe={flush:0,briley:22,carlson:15,ported:38,midas:18,dsx:13,fixed:0}')
rep('if(u.add("steel",it(r4,c,s-62,s+.4,i,o,32)),n==="flush"){for(let b of[0,180])',
    'if(u.add("steel",it(r4,c,s-62,s+.4,i,o,32)),n==="flush"||n==="fixed"){if(n==="fixed")return u.build();for(let b of[0,180])')
rep('f=n==="carlson"?"black":"steel",h=n==="ported"?"gold":n==="carlson"?"aluminum":r===0?"redAnodized":"gold"',
    'f=n==="carlson"||n==="midas"?"black":n==="dsx"?"steelBright":"steel",h=n==="ported"?"gold":n==="carlson"?"aluminum":n==="midas"?"black":n==="dsx"?"steelBright":r===0?"redAnodized":"gold"')
rep('u.add(h,fe([...w,[y+10.2,d-1.5],[y,d-1.5]],i,o,36)),u.build()}',
    'u.add(h,fe([...w,[y+10.2,d-1.5],[y,d-1.5]],i,o,36)),n==="midas"&&u.add("gold",fe([[y-2.6,d-.3],[y-2.6,d+.12],[y-1.2,d+.12],[y-1.2,d-.3]],i,o,36)),u.build()}')
rep('e==="sst"?i(0,27,2.6,"blued")', 'e==="sst"?i(0,27,2.6,r==="gold"?"gold":"blued")')
rep('else if(e==="decel")o.add("polymer",Zu([i(-2.4,.1),i(0,.1)],44)),o.add("white"',
    'else if(e==="solid")o.add("polymer",Zu([i(-2.4,.1),i(0,.1)],44)),o.add("rubber",Zu([i(-25,-4),i(-21,-.9),i(-12,.5),i(-2.4,.25)],44));else if(e==="decel")o.add("polymer",Zu([i(-2.4,.1),i(0,.1)],44)),o.add("white"')
rep('jLe={thin:12,vent:26,decel:25,leather:18,adjustable:24}', 'jLe={thin:12,vent:26,decel:25,solid:25,leather:18,adjustable:24}')
hookpost('zbt', 'gsxBaAssemble')

# 1911 lights (12-21): the base app finds too little rail for any light on a Commander-length frame. The Staccato P,
# drawn on the Commander frame, has a 4.4" barrel and a rail that takes a SureFire X300U (Safariland makes duty holsters
# for the P with one): gsxM19RailOk (real_fit_1911.js) lists such pistols. The 3D assembler already places the light at
# the rail's start when the base finds no room.
rep('case"light":return qgt(t)?$Re(r,_ae(RV(t)))===null?"Too little rail on this short dust cover":null:"Needs a rail frame"',
    'case"light":return qgt(t)?$Re(r,_ae(RV(t)))===null&&!gsxM19RailOk(t)?"Too little rail on this short dust cover":null:"Needs a rail frame"')

# California roster note (12-21): the base note read "Only Gen 3 Glocks are on it", which on a Staccato or Dan Wesson
# build sounds as if no other handgun is listed. Same facts, said of GLOCK's pistols only.
rep('Only Gen 3 Glocks are on it; the new Glock V models were not yet listed as of May 2026.',
    'Of GLOCK\'s pistols, only Gen 3 models are on it; the new GLOCK V models were not yet listed as of May 2026.')

# Assault-weapon line (12-21): the base wrote "This build has threaded barrel."; gsxLawWords (real_laws_home.js) gives
# each listed feature its article: "This build has a threaded barrel."
rep('"This build has " + labels.join(", ") + (need > 1', '"This build has " + gsxLawWords(labels) + (need > 1')

# ---------- accessory picker (2026-12-23, Dominic: "I want the names of them And I want the pictures Displayed there
# kind of like ... call of duty"; code in real_pick.js): part pictures are drawn in the scene's frame hook just before
# the gun, the picker sits on the 3D stage of every builder layout, and the desktop bottom bar steps aside while it is open
rep('gsxAimFrame(t,o,g);gsxPrEnvRot(t,o,g)', 'gsxAimFrame(t,o,g);gsxPkFrame(t,g);gsxPrEnvRot(t,o,g)')
rep('(0,Dn.jsx)(VKe,{}),', '(0,Dn.jsx)(VKe,{}),gsxPkStage(t,e),')
# the camera's close-up on a part leaves more room around a small part while the picker is open, so the part is
# seen where it sits on the gun (a grip under its handguard, a red dot on its rail), as the reel's gunsmith shows it
rep('E=Math.max(0,55-C.getSize(new G).length()/2)', 'E=Math.max(0,(typeof gsxPkUi!=="undefined"&&gsxPkUi.open?82:55)-C.getSize(new G).length()/2)')
rep('(0,ml.jsxs)("div",{className:xe("pointer-events-none absolute bottom-4 left-4 z-20 flex flex-col items-center gap-1.5",r?"right-[404px]":"right-4"),children:',
    '(0,ml.jsxs)("div",{"data-gsx-pkhide":"",className:xe("pointer-events-none absolute bottom-4 left-4 z-20 flex flex-col items-center gap-1.5",r?"right-[404px]":"right-4"),children:')

# ---------- hammer-fired pistol drawn to the CZ 75 SP-01 (2026-12-23, real_hammer_frame.js): the slide rides inside
# the frame's walls, the dust cover carries its own rail, the guard and trigger are the CZ's. The light sits on that
# rail (RAIL_Y 9.4 mm higher than the base app's hung-on rail); the trigger pin moves back to where the CZ's trigger
# hangs; the trigger bar goes up with the opening. An error in any of these falls back to the base drawing. Kept after
# the longoptic slide edits, which rewrite o8e's first line.
hook('x8e','gsxHfFrame')
hook('o8e','gsxHfSlide')
hook('I8e','gsxHfTrigger')
# Beretta 92 family (real_hammer_ber.js): the frame's p.gsxBer turns on the open-top slide, the frame without walls,
# the hoodless barrel and the front sight on the bridge; each call site hands the flag over with its own cache key
hook('h8e','gsxBerBarrel')
rep('H(`hammer/slide/${y}`,()=>o8e(y))', 'H(`hammer/slide/${y}${o.p?.gsxBer?"/ber":""}`,()=>(GSX_BER.cur=o.p?.gsxBer||null,o8e(y)))')
rep('H(`hammer/frame/${b}`,()=>x8e(b))', 'H(`hammer/frame/${b}${o.p?.gsxBer?"/ber"+(w?"L":""):""}`,()=>(GSX_BER.cur=o.p?.gsxBer?{long:w}:null,x8e(b)))')
rep('H(`hammer/barrel/${w}/${v}/${!k}`,()=>h8e(w,v,!k,v?"gold":"steel"))', 'H(`hammer/barrel/${w}/${v}/${!k}${o.p?.gsxBer?"/ber":""}`,()=>(GSX_BER.cur=o.p?.gsxBer||null,h8e(w,v,!k,o.p?.gsxBer?"gsxBerBbl":v?"gold":"steel")))')
rep('H(`hammer/front/${B}/${w}`,()=>d8e(B,w))', 'H(`hammer/front/${B}/${w}${o.p?.gsxBer?"/ber":""}`,()=>gsxBerShift(d8e(B,w),o.p?.gsxBer?GSX_BER.frontDx:0))')
hook('T8e','gsxBerControls')
rep('H(`hammer/controls/${I}`,()=>T8e(I))', 'H(`hammer/controls/${I}${o.p?.gsxBer?"/ber":""}`,()=>o.p?.gsxBer?(GSX_BER.cur=o.p.gsxBer,gsxBerDark(T8e(I))):T8e(I))')
rep('H(`hammer/slidestop/${V}`,()=>M8e(V))', 'H(`hammer/slidestop/${V}${o.p?.gsxBer?"/ber":""}`,()=>o.p?.gsxBer?gsxBerDark(M8e(V)):M8e(V))')
rep('H("hammer/takedown",k8e)', 'H("hammer/takedown"+(o.p?.gsxBer?"/ber":""),()=>o.p?.gsxBer?gsxBerDark(k8e()):k8e())')
rep('H("hammer/magcatch",A8e)', 'H("hammer/magcatch"+(o.p?.gsxBer?"/ber":""),()=>o.p?.gsxBer?gsxBerDark(A8e()):A8e())')
rep('H(`hammer/hammer/${W}`,()=>R8e(W))', 'H(`hammer/hammer/${W}${o.p?.gsxBer?"/ber":""}`,()=>o.p?.gsxBer?gsxBerDark(R8e(W)):R8e(W))')
rep('H(`hammer/trigger/${j}`,()=>I8e(j))', 'H(`hammer/trigger/${j}${o.p?.gsxBer?"/ber":""}`,()=>o.p?.gsxBer?gsxBerDark(I8e(j)):I8e(j))')
hookpost('P8e','gsxHfBar')
rep('RAIL_Y:-36,RAIL_X0:122,GUARD_FRONT:116', 'RAIL_Y:-26.6,RAIL_X0:122,GUARD_FRONT:116')
rep('TRIGGER_PIN:[92,-27.5]', 'TRIGGER_PIN:[84.2,-24.6]')
# pump shotgun receiver after the Mossberg 590A1 / Maverick 88 photos; the tang safety sits on its sloping top (real_shotgun_rcv.js)
hook('rTe','gsxSgRcv')
hookpost('nTe','gsxSgSafety')
# the M4-style pistol-grip stock after Benelli's M4 photo, drawn as one moulded solid: the butt's lower line climbs to
# the back of the grip, the comb drops to the heel, the ribbed grip comes out of a short wrist (real_shotgun_rcv.js);
# the pad reads the new outline through kTe
hookpost('kTe','gsxSgStockLines')
hook('ATe','gsxSgM4Stock')
# rimfire (10/22 pattern) receiver as one machined solid: rounded back, chamfered port, round-ended slot, pin holes (real_rimfire_rcv.js)
hook('gIe','gsxRfRcv')
# bolt action: receiver port and handle notch with chamfers, tapered bolt-handle stem with a filleted root (real_bolt_rcv.js)
hook('uAe','gsxBoltRcv')
hook('Zne','gsxBoltHandle')
# classic (M1A): the operating-rod handle as the real hook-shaped block instead of a round knob (real_classic_oprod.js)
hook('c9e','gsxClOpRod')
hookpost('u9e','gsxClSpring')
# classic (M1A): the receiver as one forging: filleted joints, broken edges, sloped heel back, chamfered ring (real_classic_rcv.js)
hook('i9e','gsxClRcv')
hookpost('s9e','gsxClBolt')
hook('o2t','gsxClInlet')
# the Ruger Mini-14 Ranch drawn after Ruger's photo (real_classic_mini.js), on the classic platform's assembler
hookpost('x2t', 'gsxMiniPost')
# hammer-fired small parts in the frame's / slide's finish (real_hammer_fin.js, 12-23)
hookpost('M8e','gsxHfFinMetal')
hookpost('k8e','gsxHfFinMetal')
hookpost('T8e','gsxHfFinMetal')
hookpost('A8e','gsxHfFinMetal')
hookpost('R8e','gsxHfFinMetal')
hookpost('c8e','gsxHfFinSlide')
# Magpul M-LOK hand stop redrawn from the kit's photos; seated on the slot like the BCM grip (real_ar_hsk.js, 12-23)
hook('kht', 'gsxHsk')
# Magpul bipod: round legs, ribbed housings, collars, round rubber feet, knurled knob (real_bipod.js, 12-23)
hook('Aht', 'gsxBpMagpul')
# ---------- break-action (over/under) receiver as one rounded body, engraved over the whole flat of each side
# (real_ba_rcv.js, after Beretta's 686 Silver Pigeon I photos); the side-by-side by real_ba_sxs.js (Stoeger Coach Gun photos)
hook('pLe', 'gsxBaRcv')
hookpost('KLe', 'gsxBaHead')
hook('uoe', 'gsxBaStockSec')
# break-action top lever along the tang, ribbed safety, slim blued guard and blued trigger plate (real_ba_ctl.js)
hook('gLe', 'gsxBaLever')
hook('bLe', 'gsxBaSafety')
hook('TLe', 'gsxBaGuard')
hookpost('kLe', 'gsxBaPlate')
hook('LLe', 'gsxBaEject')
# ---------- FN PS90 (real_bullpup_ps90.js, 2026-12-23). The PS90's factory forend copy carries p.gsxPs90; each call
# site in the bullpup assembly (Qbt, o = the forend) hands it on and keeps its own cache key. Parts the PS90 does not
# have are left out of its assembly: rear hatch, side port cover, cross pins, sling swivels, charging rod, gas block
# and op rod (it is a blowback gun), trigger bar, bolt release. Optics sit on FN's rail (or on HB Industries' low mount).
rep('gsxBerBbl:{color:"#887b66",metalness:.3,roughness:.55},', 'gsxBerBbl:{color:"#887b66",metalness:.3,roughness:.55},gsxPs90Grey:{color:"#56585b",metalness:.15,roughness:.55},gsxPs90Mag:{color:"#3b3d3f",metalness:0,roughness:.18,normal:"peel",normalScale:.05,translucent:.45},gsxEngrave:{color:"#5a5c5f",metalness:.2,roughness:.78},')
# the orange outline round the front sight's tritium vial on S&W's factory night sights, and the Performance Center's
# fiber optic rods: red-orange at the rear, yellow-green at the front, as S&W's photos of item 13255 show them
# (median colours 214/109/63 and 156-241/220-246/90-141) (src/real_pistol_shield.js)
rep('gsxEngrave:{color:"#5a5c5f",metalness:.2,roughness:.78},', 'gsxEngrave:{color:"#5a5c5f",metalness:.2,roughness:.78},gsxOrange:{color:"#e8741f",metalness:0,roughness:.45,rough:null,emissive:"#ff6a12",emissiveIntensity:.3},gsxFiberR:{color:"#d03a10",metalness:0,roughness:.45,rough:null,emissive:"#ff2a00",emissiveIntensity:.42},gsxFiberG:{color:"#a4ee3a",metalness:0,roughness:.45,rough:null,emissive:"#c4ff3a",emissiveIntensity:1.7},gsxRedPaint:{color:"#c0362c",metalness:0,roughness:.5,rough:null},')
# the dark of an opening into a part's inside (the Bodyguard 380's keyhole in the slide's rear face): S&W's photo of
# item 109381 from behind shows it black; little light and little shine, so it stays dark when it faces a light
rep('gsxRedPaint:{color:"#c0362c",metalness:0,roughness:.5,rough:null},', 'gsxRedPaint:{color:"#c0362c",metalness:0,roughness:.5,rough:null},gsxCavity:{color:"#050506",metalness:0,roughness:1,rough:null,specularIntensity:.08},')
# smooth satin black polymer (the Bodyguard 380's trigger and magazine base pad): S&W's photographs of item 109381 show
# both smooth with a soft shine, reading lighter than the matte frame beside them (trigger about 100 of 255 against the
# frame's 60 to 100), where the platform's polymer is stippled
rep('gsxCavity:{color:"#050506",metalness:0,roughness:1,rough:null,specularIntensity:.08},', 'gsxCavity:{color:"#050506",metalness:0,roughness:1,rough:null,specularIntensity:.08},gsxSmoothPoly:{color:"#3a3c40",metalness:0,roughness:.52,rough:null},')
rep('n("body","Polymer body",Y2,', 'n("body",o.p?.gsxPs90?"Synthetic stock":"Polymer body",Y2,')
rep('H("bullpup/body",g_e)', '(o.p?.gsxPs90?H("bullpup/body/ps90",()=>(GSX_PS90.cur=1,g_e())):H("bullpup/body",g_e))')
rep('"One-piece polymer chassis that wraps the action. The magazine well and hammer pack sit behind the grip, which is what makes the rifle so short for its barrel."',
    '(o.p?.gsxPs90?"FN\'s synthetic stock: the butt, and the receiver housing that carries the magazine on top. Empty cases drop out of a port in the bottom, so it suits either shoulder.":"One-piece polymer chassis that wraps the action. The magazine well and hammer pack sit behind the grip, which is what makes the rifle so short for its barrel.")')
rep('n("rear-hatch","Rear hatch"', 'o.p?.gsxPs90||n("rear-hatch","Rear hatch"')
rep('H(`bullpup/barrel/${w}`,()=>k_e(w))', '(o.p?.gsxPs90?H(`bullpup/barrel/${w}/ps90`,()=>gsxPs90Barrel(k_e(w))):H(`bullpup/barrel/${w}`,()=>k_e(w)))')
rep('H(`bullpup/pad/${k}`,()=>v_e(k))', 'H(`bullpup/pad/${k}`+(o.p?.gsxPs90?"/ps90":""),()=>(GSX_PS90.cur=o.p?.gsxPs90,v_e(k)))')
rep('n("ejection-port-cover",', 'o.p?.gsxPs90||n("ejection-port-cover",')
rep('n("top-rail","Top rail",Y2,', 'n("top-rail",o.p?.gsxPs90&&gsxPs90Top(t)==="hbi"?"Low optic mount":"Top rail",Y2,')
rep('"Steel-screwed aluminium Picatinny rail along the top of the body for optics and sights. The forend carries it on to the front."',
    '(o.p?.gsxPs90?(gsxPs90Top(t)==="hbi"?"HB Industries\' low mount in place of FN\'s rail: a billet bridge over the magazine that holds the optic lower over the bore.":"FN\'s MIL-STD 1913 rail on its mount, a bridge over the magazine for optics and sights."):"Steel-screwed aluminium Picatinny rail along the top of the body for optics and sights. The forend carries it on to the front.")')
rep('H("bullpup/rail",y_e)', '(o.p?.gsxPs90?H("bullpup/rail/ps90/"+gsxPs90Top(t),()=>gsxPs90Try("ps90 rail",()=>gsxPs90TopPart(t))):H("bullpup/rail",y_e))')
rep('n("takedown-pins",', 'o.p?.gsxPs90||n("takedown-pins",')
rep('n("sling-swivels",', 'o.p?.gsxPs90||n("sling-swivels",')
rep('T==="ambi"?"Knobs on both sides of the body above the grip. Pull either one back to cock the rifle; neither moves when it fires."',
    'o.p?.gsxPs90?"A knob on each side at the front of the receiver, above the handstop. Pull either one back to cock the carbine.":T==="ambi"?"Knobs on both sides of the body above the grip. Pull either one back to cock the rifle; neither moves when it fires."')
rep('H(`bullpup/ch/${T}`,()=>O_e(T))', '(o.p?.gsxPs90?H("bullpup/ch/ps90",()=>gsxPs90Try("ps90 ch",gsxPs90Ch)):H(`bullpup/ch/${T}`,()=>O_e(T)))')
rep('n("charging-rod",', 'o.p?.gsxPs90||n("charging-rod",')
rep('n("gas-block","Gas block and regulator"', 'o.p?.gsxPs90||n("gas-block","Gas block and regulator"')
rep('n("op-rod","Gas piston and operating rod"', 'o.p?.gsxPs90||n("op-rod","Gas piston and operating rod"')
rep('b==="std"?"Polymer forend with a moulded hand stop and short side rails under ribbed covers."',
    'o.p?.gsxPs90?"The front of FN\'s receiver round the barrel; the handstop below it keeps the support hand back from the muzzle.":b==="std"?"Polymer forend with a moulded hand stop and short side rails under ribbed covers."')
rep('H(`bullpup/forend/${b}/${!m}`,()=>b==="std"?R_e(!m):C_e(b))', '(o.p?.gsxPs90?H("bullpup/forend/ps90",()=>(GSX_PS90.cur=1,R_e(!m))):H(`bullpup/forend/${b}/${!m}`,()=>b==="std"?R_e(!m):C_e(b)))')
rep('"Curved polymer blade ahead of the magazine. Pressing it pulls the trigger bar back to the pack in the butt."',
    '(o.p?.gsxPs90?"Curved polymer blade at the back of the big trigger guard opening.":"Curved polymer blade ahead of the magazine. Pressing it pulls the trigger bar back to the pack in the butt.")')
rep('H(`bullpup/trigger/${E}`,()=>N_e(E))', '(o.p?.gsxPs90?H("bullpup/trigger/ps90",()=>gsxPs90Try("ps90 trigger",gsxPs90Trigger)):H(`bullpup/trigger/${E}`,()=>N_e(E)))')
rep('a("trigger",l)),n("trigger-bar","Trigger bar"', 'a("trigger",l)),o.p?.gsxPs90||n("trigger-bar","Trigger bar"')
rep('"Cross lever above the grip, worked by the thumb. On safe it blocks the trigger.",H("bullpup/safety",G_e)',
    '(o.p?.gsxPs90?"FN\'s rotary safety: a ribbed disc under the trigger, turned with the trigger finger from either side.":"Cross lever above the grip, worked by the thumb. On safe it blocks the trigger."),(o.p?.gsxPs90?H("bullpup/safety/ps90",()=>gsxPs90Try("ps90 safety",gsxPs90Safety)):H("bullpup/safety",G_e))')
rep('n("grip",P==="full"?"Grip and hand guard":"Grip and trigger guard",h7,P==="full"?"Pistol grip with the full-length guard loop that shields the whole hand."',
    'n("grip",o.p?.gsxPs90?"Thumbhole grip and trigger guard":P==="full"?"Grip and hand guard":"Grip and trigger guard",h7,o.p?.gsxPs90?"The lower half of FN\'s stock: a thumbhole for the firing hand, the enlarged trigger guard with the safety in it, and the handstop at the front.":P==="full"?"Pistol grip with the full-length guard loop that shields the whole hand."')
rep('H(`bullpup/grip/${P}`,()=>W_e(P))', 'H(`bullpup/grip/${P}`+(o.p?.gsxPs90?"/ps90":""),()=>(GSX_PS90.cur=o.p?.gsxPs90,W_e(P)))')
rep('"Bullpup-style paddle right behind the magazine. Push it forward with the support hand and the magazine drops.",H("bullpup/magrel",H_e)',
    '(o.p?.gsxPs90?"Catch at the back of the magazine, on the front of the butt: press it and lift the magazine off the receiver.":"Bullpup-style paddle right behind the magazine. Push it forward with the support hand and the magazine drops."),(o.p?.gsxPs90?H("bullpup/magrel/ps90",()=>gsxPs90Try("ps90 magrel",gsxPs90MagRel)):H("bullpup/magrel",H_e))')
rep('n("bolt-release",', 'o.p?.gsxPs90||n("bolt-release",')
rep('`${Y}-round AR-pattern magazine, seated behind the grip.${ae==="clear"?" The translucent body shows every round.":ae==="window"?" The side windows show the rounds left.":""}`',
    '(o.p?.gsxPs90?`${Y}-round FN magazine lying on top of the receiver: the rounds lie across it and turn 90 degrees as they feed. The translucent body shows every round.`:`${Y}-round AR-pattern magazine, seated behind the grip.${ae==="clear"?" The translucent body shows every round.":ae==="window"?" The side windows show the rounds left.":""}`)')
rep('H(`bullpup/mag/${ae}/${Y}`,()=>X_e(ae,Y)),[0,-150,0]', 'H(`bullpup/mag/${ae}/${Y}`+(o.p?.gsxPs90?"/ps90":""),()=>(GSX_PS90.cur=o.p?.gsxPs90,X_e(ae,Y))),o.p?.gsxPs90?[0,30,130]:[0,-150,0]')
rep('V=_l.RAIL_TOP,W=_l.RAIL_REAR,j=S-2', 'V=o.p?.gsxPs90?gsxPs90Line(t).top:_l.RAIL_TOP,W=o.p?.gsxPs90?gsxPs90Line(t).x0:_l.RAIL_REAR,j=o.p?.gsxPs90?gsxPs90Line(t).x1:S-2')
rep('B(LW+K.p?.seat),ae.span,W,_l.BODY_FRONT+40', 'B(o.p?.gsxPs90?gsxPs90OptX(t,K.p?.seat,ae.span):LW+K.p?.seat),ae.span,W,o.p?.gsxPs90?j+2:_l.BODY_FRONT+40')
rep('B(LW+ne.p?.seat),ae.span,W,_l.BODY_FRONT)', 'B(o.p?.gsxPs90?gsxPs90OptX(t,ne.p?.seat,ae.span):LW+ne.p?.seat),ae.span,W,o.p?.gsxPs90?j+2:_l.BODY_FRONT)')
# ---------- S&W M&P FPC drawn after Smith & Wesson's own photos (2026-12-23, real_pcc_fpc.js): only when the build's
# firearm is the FPC (gsF); its own receiver and tube, charging handle under the tube, M&P grip frame with the
# magazine in the grip, trigger under the breech, M&P magazine release, polymer handguard with its own top rail and
# the butt. The Scorpion's stock hinge, takedown pins, bolt release, hammer and safety levers are not drawn on it.
# The optic line is the handguard's rail (30.3 over the bore, from x 57), the default seat at its back.
rep('b=Z9(l),S=rW(m);a("upper-receiver"', 'b=Z9(l),S=rW(m),gsF=gsxFpcOn(t);a("upper-receiver"')
rep('a("upper-receiver","Upper receiver",lW,"One-piece aluminium upper that holds the barrel, the bolt and the charging handle. The rail on top runs its whole length.",H("pcc/upper",yPe),[0,75,0]);',
    'a("upper-receiver",gsF?"Receiver and receiver tube":"Upper receiver",lW,gsF?"Short aluminium receiver that holds the bolt; the barrel and handguard hinge off its front and swing to the left. The tube behind it holds the recoil spring and carries the stock.":"One-piece aluminium upper that holds the barrel, the bolt and the charging handle. The rail on top runs its whole length.",gsF?H("pcc/upper/fpc",()=>gsxFpcTry("upper",gsxFpcUpper)):H("pcc/upper",yPe),[0,75,0]);')
rep('a("charging-handle","Charging handle",lW,"Pull it back', 'a("charging-handle","Charging handle",lW,gsF?"Rides under the receiver tube at the back of the action with a wing on each side: pull it back to cock the bolt, or bump it to let the bolt go forward. It does not move when the gun fires.":"Pull it back')
rep('H(`pcc/ch/${x}`,()=>kPe(x)),[0,75,-70],i("chargingHandle",u)),n.chargingHandle=[Yu.CH_X,Yu.CH_Y,v?-40:x==="ball"?-42:-32],a("stock-hinge",',
    'gsF?H("pcc/ch/fpc",()=>gsxFpcTry("ch",gsxFpcCh)):H(`pcc/ch/${x}`,()=>kPe(x)),[0,75,-70],i("chargingHandle",u)),n.chargingHandle=gsF?[-140,-20,-22]:[Yu.CH_X,Yu.CH_Y,v?-40:x==="ball"?-42:-32],gsF||a("stock-hinge",')
rep('a("lower-receiver","Lower receiver (trigger housing)",JT,"Polymer lower', 'a("lower-receiver",gsF?"Grip frame":"Lower receiver (trigger housing)",JT,gsF?"Polymer frame with an M&P9 pistol grip and trigger guard: the magazine goes up through the grip as in the pistol, and the trigger sits under the breech.":"Polymer lower')
rep('H("pcc/lower",IPe),iW)', 'gsF?H("pcc/lower/fpc",()=>gsxFpcTry("frame",gsxFpcFrame)):H("pcc/lower",IPe),iW)')
rep('iW),a("takedown-pins"', 'iW),gsF||a("takedown-pins"')
rep('a("bolt-release","Bolt release",JT,', 'gsF||a("bolt-release","Bolt release",JT,')
rep('a("mag-release","Magazine release",JT,"Paddle', 'a("mag-release","Magazine release",JT,gsF?"M&P button behind the trigger guard. A screw lets it be moved to the other side for a left-handed shooter.":"Paddle')
rep('H("pcc/magrel",DPe)', 'gsF?H("pcc/magrel/fpc",()=>gsxFpcTry("magrel",gsxFpcMagRel)):H("pcc/magrel",DPe)')
rep('a("magazine","Magazine",JT,k==="drum"?', 'a("magazine","Magazine",JT,gsF?"M&P9 pistol magazine: it goes up through the grip and locks there, as in the pistol. The rifle comes with one 17-round and two 23-round magazines.":k==="drum"?')
rep('H(`pcc/mag/${k}/${he}/${ae}`,()=>zPe(he,ae,k))', 'gsF?H(`pcc/mag/fpc/${he}`,()=>gsxFpcTry("mag",()=>gsxFpcMag(he))):H(`pcc/mag/${k}/${he}/${ae}`,()=>zPe(he,ae,k))')
rep('n.magazine=d?[-34,Yu.MAG_TOP-NPe(k,d.p?.rounds)-4,0]:[-34,-100,0]', 'n.magazine=gsF?[-52,-116,0]:d?[-34,Yu.MAG_TOP-NPe(k,d.p?.rounds)-4,0]:[-34,-100,0]')
rep('a("trigger","Trigger",uW,"Pressing it trips the sear and lets the hammer fall.",', 'a("trigger","Trigger",uW,gsF?"Flat-faced M&P trigger with a hinged lower half: it cannot be pulled unless the finger presses that half too.":"Pressing it trips the sear and lets the hammer fall.",')
rep('H(`pcc/trigger/${T}/${C}`,()=>PPe(T,C)),[0,-12,0],i("trigger",M)),n.trigger=[-92,-60,12]', 'gsF?H(`pcc/trigger/fpc/${C}`,()=>gsxFpcTry("trigger",()=>gsxFpcTrigger(C))):H(`pcc/trigger/${T}/${C}`,()=>PPe(T,C)),[0,-12,0],i("trigger",M)),n.trigger=gsF?[12,-46,6]:[-92,-60,12]')
rep('a("hammer","Hammer",uW,', 'gsF||a("hammer","Hammer",uW,')
rep('a("safety-selector","Safety selector",uW,', 'gsF||a("safety-selector","Safety selector",uW,')
rep('a("stock","Stock",t8e,{fixed:', 'a("stock","Stock",t8e,gsF?"Polymer buttstock on the receiver tube, fixed at a 14.5-inch length of pull. It holds two spare magazines that the support hand can pull with the gun shouldered.":{fixed:')
rep('H(`pcc/stock/${E}`,()=>EPe(E))', 'gsF?H("pcc/stock/fpc",()=>gsxFpcTry("butt",gsxFpcButt)):H(`pcc/stock/${E}`,()=>EPe(E))')
rep('a("handguard","Handguard",$T,w==="cap"?', 'a("handguard","Handguard",$T,gsF?"Polymer handguard with M-LOK slots on both sides and underneath and a Picatinny rail along its top. It swings to the left with the barrel, so an optic on the rail stays on when the carbine folds.":w==="cap"?')
rep('H(`pcc/hg/${w}/${y}`,()=>w==="cap"?HPe(y):w==="slim"?VPe(y):w==="polymer"?GPe(y):MPe(y))', 'gsF?H("pcc/hg/fpc",()=>gsxFpcTry("hg",gsxFpcHg)):H(`pcc/hg/${w}/${y}`,()=>w==="cap"?HPe(y):w==="slim"?VPe(y):w==="polymer"?GPe(y):MPe(y))')
rep('V=Yu.RAIL_TOP,W=il(t,"optic")', 'V=gsF?GSX_FPC.railTop:Yu.RAIL_TOP,W=il(t,"optic")')
rep('ae=F("optic",L(O+W.p?.seat),he.span,oW,B)', 'ae=F("optic",gsF?gsxFpcX(t,he.span,0):L(O+W.p?.seat),he.span,gsF?GSX_FPC.railRear:oW,B)')
rep('ae=F("magnifier",L(O+j.p?.seat),he.span,oW,B)', 'ae=F("magnifier",gsF?gsxFpcX(t,he.span,1):L(O+j.p?.seat),he.span,gsF?GSX_FPC.railRear:oW,B)')
rep('Ae=P(oW-te.span[0])', 'Ae=P((gsF?GSX_FPC.railRear:oW)-te.span[0])')

# ---- FN FNX-45 Tactical (src/real_hammer_fnx.js, 12-23): the frame copy's p.gsxFnx (o = frame) turns on FN's polymer
# frame, slide, trigger, levers, base pad and rail; grip panels and their screws are left out (the grip is part of
# the frame); barrel black; front sight and extractor moved to where FN's photo has them; the light on the FNX rail
rep('H(`hammer/slide/${y}${o.p?.gsxBer?"/ber":""}`,()=>(GSX_BER.cur=o.p?.gsxBer||null,o8e(y)))',
    'H(`hammer/slide/${y}${o.p?.gsxBer?"/ber":o.p?.gsxFnx?"/fnx":""}`,()=>o.p?.gsxFnx?gsxFnxTry("slide",()=>gsxFnxSlide(y)):(GSX_BER.cur=o.p?.gsxBer||null,o8e(y)))')
rep('H(`hammer/frame/${b}${o.p?.gsxBer?"/ber"+(w?"L":""):""}`,()=>(GSX_BER.cur=o.p?.gsxBer?{long:w}:null,x8e(b)))',
    'H(`hammer/frame/${b}${o.p?.gsxBer?"/ber"+(w?"L":""):o.p?.gsxFnx?"/fnx":""}`,()=>o.p?.gsxFnx?gsxFnxTry("frame",gsxFnxFrame):(GSX_BER.cur=o.p?.gsxBer?{long:w}:null,x8e(b)))')
rep('${o.p?.gsxBer?"/ber":""}`,()=>(GSX_BER.cur=o.p?.gsxBer||null,h8e(w,v,!k,o.p?.gsxBer?"gsxBerBbl":v?"gold":"steel")))',
    '${o.p?.gsxBer?"/ber":o.p?.gsxFnx?"/fnx":""}`,()=>(GSX_BER.cur=o.p?.gsxBer||null,h8e(w,v,!k,o.p?.gsxBer?"gsxBerBbl":o.p?.gsxFnx?"gsxNitride":v?"gold":"steel")))')
rep('[0,18,32]),C==="wrap"?n("grip-wrap",',
    '[0,18,32]),o.p?.gsxFnx?0:C==="wrap"?n("grip-wrap",')
rep('n("grip-screw-left",',
    'o.p?.gsxFnx||n("grip-screw-left",')
rep('n("grip-screw-right",',
    'o.p?.gsxFnx||n("grip-screw-right",')
rep('H(`hammer/controls/${I}${o.p?.gsxBer?"/ber":""}`,()=>o.p?.gsxBer?',
    'H(`hammer/controls/${I}${o.p?.gsxBer?"/ber":o.p?.gsxFnx?"/fnx":""}`,()=>o.p?.gsxFnx?gsxFnxTry("controls",gsxFnxControls):o.p?.gsxBer?')
rep('H(`hammer/slidestop/${V}${o.p?.gsxBer?"/ber":""}`,()=>o.p?.gsxBer?',
    'H(`hammer/slidestop/${V}${o.p?.gsxBer?"/ber":o.p?.gsxFnx?"/fnx":""}`,()=>o.p?.gsxFnx?gsxFnxTry("slidestop",gsxFnxSlideStop):o.p?.gsxBer?')
rep('H("hammer/takedown"+(o.p?.gsxBer?"/ber":""),()=>o.p?.gsxBer?',
    'H("hammer/takedown"+(o.p?.gsxBer?"/ber":o.p?.gsxFnx?"/fnx":""),()=>o.p?.gsxFnx?gsxFnxTry("takedown",gsxFnxTakedown):o.p?.gsxBer?')
rep('H("hammer/magcatch"+(o.p?.gsxBer?"/ber":""),()=>o.p?.gsxBer?',
    'H("hammer/magcatch"+(o.p?.gsxBer?"/ber":o.p?.gsxFnx?"/fnx":""),()=>o.p?.gsxFnx?gsxFnxTry("magrel",gsxFnxMagRel):o.p?.gsxBer?')
rep('H(`hammer/trigger/${j}${o.p?.gsxBer?"/ber":""}`,()=>o.p?.gsxBer?',
    'H(`hammer/trigger/${j}${o.p?.gsxBer?"/ber":o.p?.gsxFnx?"/fnx":""}`,()=>o.p?.gsxFnx?gsxFnxTry("trigger",gsxFnxTrigger):o.p?.gsxBer?')
rep('H(`hammer/magpad/${me}`,()=>O8e(me))',
    'H(`hammer/magpad/${me}${o.p?.gsxFnx?"/fnx":""}`,()=>o.p?.gsxFnx?gsxFnxTry("pad",()=>gsxFnxPad(me)):O8e(me))')
rep('H("hammer/extractor",c8e)',
    'H("hammer/extractor"+(o.p?.gsxFnx?"/fnx":""),()=>o.p?.gsxFnx?gsxFnxMove(c8e(),GSX_FNX.extr[0],GSX_FNX.extr[1]):c8e())')
rep('H(`hammer/front/${B}/${w}${o.p?.gsxBer?"/ber":""}`,()=>gsxBerShift(d8e(B,w),o.p?.gsxBer?GSX_BER.frontDx:0))',
    'H(`hammer/front/${B}/${w}${o.p?.gsxBer?"/ber":o.p?.gsxFnx?"/fnx":""}`,()=>gsxBerShift(d8e(B,w),o.p?.gsxBer?GSX_BER.frontDx:o.p?.gsxFnx?GSX_FNX.frontDx:0))')
rep('ge=U1.GUARD_FRONT+2.5-oe,Ie=U1.RAIL_X0-me.span[0],Le=S.railX1-me.span[1]',
    'ge=(o.p?.gsxFnx?GSX_FNX.guardFront:U1.GUARD_FRONT)+2.5-oe,Ie=(o.p?.gsxFnx?GSX_FNX.railX0:U1.RAIL_X0)-me.span[0],Le=(o.p?.gsxFnx?GSX_FNX.railX1:S.railX1)-me.span[1]')
rep('at:[Te,U1.RAIL_Y,0]',
    'at:[Te,o.p?.gsxFnx?GSX_FNX.railY:U1.RAIL_Y,0]')
# FNX-45 Tactical: FN's slide is 190 mm (8.6 in overall with the threaded 5.3 in barrel), the platform's short slide;
# the build's long slide style would stretch it to 206 and the fit-to-size step would then squeeze the frame 12 %
rep('y=i.p?.style,w=y==="long"||y==="longoptic",b=o.p?.style',
    'y=i.p?.style,w=(y==="long"||y==="longoptic")&&!o.p?.gsxFnx,b=o.p?.style')
# ---- CZ P-09 C Nocturne (src/real_hammer_p09.js, 12-23): the frame copy's p.gsxP09 (o = frame) turns on CZ's polymer
# frame, slide, trigger, levers, extractor and base pad; grip panels, their screws and the takedown lever are left out
# (the grip is part of the frame; the P-09 comes apart on its slide stop); barrel black; front sight at the nose. The
# slide is CZ's 166 mm: J5 answers GSX_P09.len while a P-09 builds (set where the builder reads the frame), so the
# barrel, spring, guide rod, muzzle device and front sight follow; their cache keys carry "/p09"
rep('J5=t=>t?206:190', 'J5=t=>GSX_P09ON?GSX_P09.len:t?206:190')
rep('H("hammer/opticcover",s8e)', 'H(GSX_P09ON?"hammer/opticcover/p09":"hammer/opticcover",GSX_P09ON?gsxP09Cover:s8e)')
rep('y=i.p?.style,w=(y==="long"||y==="longoptic")&&!o.p?.gsxFnx,b=o.p?.style',
    'y=i.p?.style,w=(GSX_P09ON=!!o.p?.gsxP09,(y==="long"||y==="longoptic")&&!o.p?.gsxFnx&&!GSX_P09ON),b=o.p?.style')
rep('H(`hammer/slide/${y}${o.p?.gsxBer?"/ber":o.p?.gsxFnx?"/fnx":""}`,()=>o.p?.gsxFnx?gsxFnxTry("slide",()=>gsxFnxSlide(y)):',
    'H(`hammer/slide/${y}${o.p?.gsxBer?"/ber":o.p?.gsxFnx?"/fnx":o.p?.gsxP09?"/p09":""}`,()=>o.p?.gsxFnx?gsxFnxTry("slide",()=>gsxFnxSlide(y)):o.p?.gsxP09?gsxP09Try("slide",()=>gsxP09Slide(y)):')
rep('H(`hammer/frame/${b}${o.p?.gsxBer?"/ber"+(w?"L":""):o.p?.gsxFnx?"/fnx":""}`,()=>o.p?.gsxFnx?gsxFnxTry("frame",gsxFnxFrame):',
    'H(`hammer/frame/${b}${o.p?.gsxBer?"/ber"+(w?"L":""):o.p?.gsxFnx?"/fnx":o.p?.gsxP09?"/p09":""}`,()=>o.p?.gsxFnx?gsxFnxTry("frame",gsxFnxFrame):o.p?.gsxP09?gsxP09Try("frame",gsxP09Frame):')
rep('${o.p?.gsxBer?"/ber":o.p?.gsxFnx?"/fnx":""}`,()=>(GSX_BER.cur=o.p?.gsxBer||null,h8e(w,v,!k,o.p?.gsxBer?"gsxBerBbl":o.p?.gsxFnx?"gsxNitride":',
    '${o.p?.gsxBer?"/ber":o.p?.gsxFnx?"/fnx":o.p?.gsxP09?"/p09":""}`,()=>(GSX_BER.cur=o.p?.gsxBer||null,h8e(w,v,!k,o.p?.gsxBer?"gsxBerBbl":o.p?.gsxFnx||o.p?.gsxP09?"gsxNitride":')
rep('[0,18,32]),o.p?.gsxFnx?0:C==="wrap"?n("grip-wrap",', '[0,18,32]),o.p?.gsxFnx||o.p?.gsxP09?0:C==="wrap"?n("grip-wrap",')
rep('o.p?.gsxFnx||n("grip-screw-left",', 'o.p?.gsxFnx||o.p?.gsxP09||n("grip-screw-left",')
rep('o.p?.gsxFnx||n("grip-screw-right",', 'o.p?.gsxFnx||o.p?.gsxP09||n("grip-screw-right",')
rep('H(`hammer/controls/${I}${o.p?.gsxBer?"/ber":o.p?.gsxFnx?"/fnx":""}`,()=>o.p?.gsxFnx?gsxFnxTry("controls",gsxFnxControls):',
    'H(`hammer/controls/${I}${o.p?.gsxBer?"/ber":o.p?.gsxFnx?"/fnx":o.p?.gsxP09?"/p09":""}`,()=>o.p?.gsxFnx?gsxFnxTry("controls",gsxFnxControls):o.p?.gsxP09?gsxP09Try("controls",gsxP09Controls):')
rep('H(`hammer/slidestop/${V}${o.p?.gsxBer?"/ber":o.p?.gsxFnx?"/fnx":""}`,()=>o.p?.gsxFnx?gsxFnxTry("slidestop",gsxFnxSlideStop):',
    'H(`hammer/slidestop/${V}${o.p?.gsxBer?"/ber":o.p?.gsxFnx?"/fnx":o.p?.gsxP09?"/p09":""}`,()=>o.p?.gsxFnx?gsxFnxTry("slidestop",gsxFnxSlideStop):o.p?.gsxP09?gsxP09Try("slidestop",gsxP09SlideStop):')
rep(',n("takedown","Takedown lever",t4,', ',o.p?.gsxP09||n("takedown","Takedown lever",t4,')
rep('H("hammer/magcatch"+(o.p?.gsxBer?"/ber":o.p?.gsxFnx?"/fnx":""),()=>o.p?.gsxFnx?gsxFnxTry("magrel",gsxFnxMagRel):',
    'H("hammer/magcatch"+(o.p?.gsxBer?"/ber":o.p?.gsxFnx?"/fnx":o.p?.gsxP09?"/p09":""),()=>o.p?.gsxFnx?gsxFnxTry("magrel",gsxFnxMagRel):o.p?.gsxP09?gsxP09Try("magrel",gsxP09MagRel):')
rep('H(`hammer/trigger/${j}${o.p?.gsxBer?"/ber":o.p?.gsxFnx?"/fnx":""}`,()=>o.p?.gsxFnx?gsxFnxTry("trigger",gsxFnxTrigger):',
    'H(`hammer/trigger/${j}${o.p?.gsxBer?"/ber":o.p?.gsxFnx?"/fnx":o.p?.gsxP09?"/p09":""}`,()=>o.p?.gsxFnx?gsxFnxTry("trigger",gsxFnxTrigger):o.p?.gsxP09?gsxP09Try("trigger",gsxP09Trigger):')
rep('H(`hammer/magpad/${me}${o.p?.gsxFnx?"/fnx":""}`,()=>o.p?.gsxFnx?gsxFnxTry("pad",()=>gsxFnxPad(me)):',
    'H(`hammer/magpad/${me}${o.p?.gsxFnx?"/fnx":o.p?.gsxP09?"/p09":""}`,()=>o.p?.gsxFnx?gsxFnxTry("pad",()=>gsxFnxPad(me)):o.p?.gsxP09?gsxP09Try("pad",()=>gsxP09Pad(me)):')
rep('H("hammer/extractor"+(o.p?.gsxFnx?"/fnx":""),()=>o.p?.gsxFnx?gsxFnxMove(c8e(),GSX_FNX.extr[0],GSX_FNX.extr[1]):',
    'H("hammer/extractor"+(o.p?.gsxFnx?"/fnx":o.p?.gsxP09?"/p09":""),()=>o.p?.gsxFnx?gsxFnxMove(c8e(),GSX_FNX.extr[0],GSX_FNX.extr[1]):o.p?.gsxP09?gsxP09Try("extractor",gsxP09Extractor):')
rep('H(`hammer/front/${B}/${w}${o.p?.gsxBer?"/ber":o.p?.gsxFnx?"/fnx":""}`,()=>gsxBerShift(d8e(B,w),o.p?.gsxBer?GSX_BER.frontDx:o.p?.gsxFnx?GSX_FNX.frontDx:0))',
    'H(`hammer/front/${B}/${w}${o.p?.gsxBer?"/ber":o.p?.gsxFnx?"/fnx":o.p?.gsxP09?"/p09":""}`,()=>gsxBerShift(d8e(B,w),o.p?.gsxBer?GSX_BER.frontDx:o.p?.gsxFnx?GSX_FNX.frontDx:o.p?.gsxP09?GSX_P09.frontDx:0))')
rep('H(`hammer/spring/${w}`,()=>p8e(w))', 'H(`hammer/spring/${w}${o.p?.gsxP09?"/p09":""}`,()=>p8e(w))')
rep('H(`hammer/guiderod/${F}/${w}`,()=>m8e(F,w))', 'H(`hammer/guiderod/${F}/${w}${o.p?.gsxP09?"/p09":""}`,()=>m8e(F,w))')
rep('H(`hammer/muzzle/${me}/${w}`,()=>v8e(me,w))', 'H(`hammer/muzzle/${me}/${w}${o.p?.gsxP09?"/p09":""}`,()=>v8e(me,w))')
rep('ge=(o.p?.gsxFnx?GSX_FNX.guardFront:U1.GUARD_FRONT)+2.5-oe,Ie=(o.p?.gsxFnx?GSX_FNX.railX0:U1.RAIL_X0)-me.span[0],Le=(o.p?.gsxFnx?GSX_FNX.railX1:S.railX1)-me.span[1]',
    'ge=(o.p?.gsxFnx?GSX_FNX.guardFront:o.p?.gsxP09?GSX_P09.guardFront:U1.GUARD_FRONT)+2.5-oe,Ie=(o.p?.gsxFnx?GSX_FNX.railX0:o.p?.gsxP09?GSX_P09.railX0:U1.RAIL_X0)-me.span[0],Le=(o.p?.gsxFnx?GSX_FNX.railX1:o.p?.gsxP09?GSX_P09.railX1:S.railX1)-me.span[1]')
rep('at:[Te,o.p?.gsxFnx?GSX_FNX.railY:U1.RAIL_Y,0]', 'at:[Te,o.p?.gsxFnx?GSX_FNX.railY:o.p?.gsxP09?GSX_P09.railY:U1.RAIL_Y,0]')
# polymer frames say so; the P-09's barrel is 3.7 in
rep('${b==="steel"?"Steel":"Aluminium"} frame:', '${b==="steel"?"Steel":o.p?.gsxFnx||o.p?.gsxP09?"Polymer":"Aluminium"} frame:')
rep('${w?"5 inch class":"4.4 inch"} 9 mm barrel', '${w?"5 inch class":o.p?.gsxP09?"3.7 inch":"4.4 inch"} 9 mm barrel')

# ---- CZ Shadow 2 OR (src/real_hammer_s2.js, 12-24): the frame copy's p.gsxS2 (o = frame) turns on CZ's steel frame
# with its long dust cover and one-slot rail, the 199 mm slide, the traced blue panels and their screws, the tall base
# pad, the bright trigger, the thumb safety, the slide stop and the extended magazine button; no takedown lever (the
# CZ 75 comes apart on its slide stop); barrel blued; front sight at the nose. J5 answers GSX_S2.len while a Shadow 2
# builds, so the barrel, spring, guide rod, muzzle device and front sight follow; their cache keys carry "/s2"
rep('J5=t=>GSX_P09ON?GSX_P09.len:t?206:190', 'J5=t=>GSX_P09ON?GSX_P09.len:GSX_S2ON?GSX_S2.len:t?206:190')
rep('w=(GSX_P09ON=!!o.p?.gsxP09,(y==="long"||y==="longoptic")&&!o.p?.gsxFnx&&!GSX_P09ON)',
    'w=(GSX_P09ON=!!o.p?.gsxP09,GSX_S2ON=!!o.p?.gsxS2,(y==="long"||y==="longoptic")&&!o.p?.gsxFnx&&!GSX_P09ON&&!GSX_S2ON)')
rep('o.p?.gsxP09?"/p09":""}`,()=>o.p?.gsxFnx?gsxFnxTry("slide",()=>gsxFnxSlide(y)):o.p?.gsxP09?gsxP09Try("slide",()=>gsxP09Slide(y)):',
    'o.p?.gsxP09?"/p09":o.p?.gsxS2?"/s2":""}`,()=>o.p?.gsxFnx?gsxFnxTry("slide",()=>gsxFnxSlide(y)):o.p?.gsxP09?gsxP09Try("slide",()=>gsxP09Slide(y)):o.p?.gsxS2?gsxS2Try("slide",()=>gsxS2Slide(y)):')
rep('o.p?.gsxP09?"/p09":""}`,()=>o.p?.gsxFnx?gsxFnxTry("frame",gsxFnxFrame):o.p?.gsxP09?gsxP09Try("frame",gsxP09Frame):',
    'o.p?.gsxP09?"/p09":o.p?.gsxS2?"/s2":""}`,()=>o.p?.gsxFnx?gsxFnxTry("frame",gsxFnxFrame):o.p?.gsxP09?gsxP09Try("frame",gsxP09Frame):o.p?.gsxS2?gsxS2Try("frame",gsxS2Frame):')
rep('o.p?.gsxP09?"/p09":""}`,()=>(GSX_BER.cur=o.p?.gsxBer||null,h8e(w,v,!k,o.p?.gsxBer?"gsxBerBbl":o.p?.gsxFnx||o.p?.gsxP09?"gsxNitride":',
    'o.p?.gsxP09?"/p09":o.p?.gsxS2?"/s2":""}`,()=>(GSX_BER.cur=o.p?.gsxBer||null,h8e(w,v,!k,o.p?.gsxBer?"gsxBerBbl":o.p?.gsxFnx||o.p?.gsxP09?"gsxNitride":o.p?.gsxS2?"blued":')
rep('H(`hammer/grip/${C}/left/${x}${l.p?.gsxAlu?"/"+l.p.gsxAlu:""}`,()=>l.p?.gsxAlu&&gsxHfGripAlu(l.p.gsxAlu,"left",x)||vW(C,"left",x))',
    'H(`hammer/grip/${C}/left/${x}${l.p?.gsxAlu?"/"+l.p.gsxAlu:""}${o.p?.gsxS2?"/s2":""}`,()=>o.p?.gsxS2?gsxS2Try("gripL",()=>gsxS2Grip("left",l.p?.gsxAlu,C)):l.p?.gsxAlu&&gsxHfGripAlu(l.p.gsxAlu,"left",x)||vW(C,"left",x))')
rep('H(`hammer/grip/${C}/right/${x}${l.p?.gsxAlu?"/"+l.p.gsxAlu:""}`,()=>l.p?.gsxAlu&&gsxHfGripAlu(l.p.gsxAlu,"right",x)||vW(C,"right",x))',
    'H(`hammer/grip/${C}/right/${x}${l.p?.gsxAlu?"/"+l.p.gsxAlu:""}${o.p?.gsxS2?"/s2":""}`,()=>o.p?.gsxS2?gsxS2Try("gripR",()=>gsxS2Grip("right",l.p?.gsxAlu,C)):l.p?.gsxAlu&&gsxHfGripAlu(l.p.gsxAlu,"right",x)||vW(C,"right",x))')
# (a wrap-around grip has no panels to draw on this frame: the Shadow 2 keeps its panels' outline for any grip)
rep('o.p?.gsxFnx||o.p?.gsxP09?0:C==="wrap"?n("grip-wrap",', 'o.p?.gsxFnx||o.p?.gsxP09?0:C==="wrap"&&!o.p?.gsxS2?n("grip-wrap",')
rep('H(`hammer/screw/${C}/left/${x}`,()=>noe(C,"left",x))', 'H(`hammer/screw/${C}/left/${x}${o.p?.gsxS2?"/s2":""}`,()=>o.p?.gsxS2?gsxS2Try("screwL",()=>gsxS2Screw("left")):noe(C,"left",x))')
rep('H(`hammer/screw/${C}/right/${x}`,()=>noe(C,"right",x))', 'H(`hammer/screw/${C}/right/${x}${o.p?.gsxS2?"/s2":""}`,()=>o.p?.gsxS2?gsxS2Try("screwR",()=>gsxS2Screw("right")):noe(C,"right",x))')
rep('o.p?.gsxP09?"/p09":""}`,()=>o.p?.gsxFnx?gsxFnxTry("controls",gsxFnxControls):o.p?.gsxP09?gsxP09Try("controls",gsxP09Controls):',
    'o.p?.gsxP09?"/p09":o.p?.gsxS2?"/s2":""}`,()=>o.p?.gsxFnx?gsxFnxTry("controls",gsxFnxControls):o.p?.gsxP09?gsxP09Try("controls",gsxP09Controls):o.p?.gsxS2?gsxS2Try("controls",gsxS2Controls):')
rep('o.p?.gsxP09?"/p09":""}`,()=>o.p?.gsxFnx?gsxFnxTry("slidestop",gsxFnxSlideStop):o.p?.gsxP09?gsxP09Try("slidestop",gsxP09SlideStop):',
    'o.p?.gsxP09?"/p09":o.p?.gsxS2?"/s2":""}`,()=>o.p?.gsxFnx?gsxFnxTry("slidestop",gsxFnxSlideStop):o.p?.gsxP09?gsxP09Try("slidestop",gsxP09SlideStop):o.p?.gsxS2?gsxS2Try("slidestop",gsxS2SlideStop):')
rep(',o.p?.gsxP09||n("takedown","Takedown lever",t4,', ',o.p?.gsxP09||o.p?.gsxS2||n("takedown","Takedown lever",t4,')
rep('o.p?.gsxP09?"/p09":""),()=>o.p?.gsxFnx?gsxFnxTry("magrel",gsxFnxMagRel):o.p?.gsxP09?gsxP09Try("magrel",gsxP09MagRel):',
    'o.p?.gsxP09?"/p09":o.p?.gsxS2?"/s2":""),()=>o.p?.gsxFnx?gsxFnxTry("magrel",gsxFnxMagRel):o.p?.gsxP09?gsxP09Try("magrel",gsxP09MagRel):o.p?.gsxS2?gsxS2Try("magrel",gsxS2MagRel):')
rep('o.p?.gsxP09?"/p09":""}`,()=>o.p?.gsxFnx?gsxFnxTry("trigger",gsxFnxTrigger):o.p?.gsxP09?gsxP09Try("trigger",gsxP09Trigger):',
    'o.p?.gsxP09?"/p09":o.p?.gsxS2?"/s2":""}`,()=>o.p?.gsxFnx?gsxFnxTry("trigger",gsxFnxTrigger):o.p?.gsxP09?gsxP09Try("trigger",gsxP09Trigger):o.p?.gsxS2?gsxS2Try("trigger",gsxS2Trigger):')
rep('H(`hammer/magpad/${me}${o.p?.gsxFnx?"/fnx":o.p?.gsxP09?"/p09":""}`,()=>o.p?.gsxFnx?gsxFnxTry("pad",()=>gsxFnxPad(me)):o.p?.gsxP09?gsxP09Try("pad",()=>gsxP09Pad(me)):',
    'H(`hammer/magpad/${me}${o.p?.gsxFnx?"/fnx":o.p?.gsxP09?"/p09":o.p?.gsxS2?"/s2":""}`,()=>o.p?.gsxFnx?gsxFnxTry("pad",()=>gsxFnxPad(me)):o.p?.gsxP09?gsxP09Try("pad",()=>gsxP09Pad(me)):o.p?.gsxS2?gsxS2Try("pad",()=>gsxS2Pad(me)):')
rep('o.p?.gsxP09?"/p09":""}`,()=>gsxBerShift(d8e(B,w),o.p?.gsxBer?GSX_BER.frontDx:o.p?.gsxFnx?GSX_FNX.frontDx:o.p?.gsxP09?GSX_P09.frontDx:0))',
    'o.p?.gsxP09?"/p09":o.p?.gsxS2?"/s2":""}`,()=>o.p?.gsxS2?gsxS2Try("front",()=>gsxS2Front(B,w)):gsxBerShift(d8e(B,w),o.p?.gsxBer?GSX_BER.frontDx:o.p?.gsxFnx?GSX_FNX.frontDx:o.p?.gsxP09?GSX_P09.frontDx:0))')
rep('H(`hammer/spring/${w}${o.p?.gsxP09?"/p09":""}`', 'H(`hammer/spring/${w}${o.p?.gsxP09?"/p09":o.p?.gsxS2?"/s2":""}`')
rep('H(`hammer/guiderod/${F}/${w}${o.p?.gsxP09?"/p09":""}`', 'H(`hammer/guiderod/${F}/${w}${o.p?.gsxP09?"/p09":o.p?.gsxS2?"/s2":""}`')
rep('H(`hammer/muzzle/${me}/${w}${o.p?.gsxP09?"/p09":""}`', 'H(`hammer/muzzle/${me}/${w}${o.p?.gsxP09?"/p09":o.p?.gsxS2?"/s2":""}`')
rep('o.p?.gsxP09?GSX_P09.guardFront:U1.GUARD_FRONT', 'o.p?.gsxP09?GSX_P09.guardFront:o.p?.gsxS2?GSX_S2.guardFront:U1.GUARD_FRONT')
rep('o.p?.gsxP09?GSX_P09.railX0:U1.RAIL_X0', 'o.p?.gsxP09?GSX_P09.railX0:o.p?.gsxS2?GSX_S2.railX0:U1.RAIL_X0')
rep('o.p?.gsxP09?GSX_P09.railX1:S.railX1', 'o.p?.gsxP09?GSX_P09.railX1:o.p?.gsxS2?GSX_S2.railX1:S.railX1')
rep('o.p?.gsxP09?GSX_P09.railY:U1.RAIL_Y', 'o.p?.gsxP09?GSX_P09.railY:o.p?.gsxS2?GSX_S2.railY:U1.RAIL_Y')
rep('${w?"5 inch class":o.p?.gsxP09?"3.7 inch":"4.4 inch"} 9 mm barrel', '${w?"5 inch class":o.p?.gsxP09?"3.7 inch":o.p?.gsxS2?"4.9 inch":"4.4 inch"} 9 mm barrel')
# the Shadow 2's extractor sits 3.5 mm further back than the platform's (CZ's photo: from 44.5 to the port at 72.5)
rep('H("hammer/extractor"+(o.p?.gsxFnx?"/fnx":o.p?.gsxP09?"/p09":""),()=>o.p?.gsxFnx?gsxFnxMove(c8e(),GSX_FNX.extr[0],GSX_FNX.extr[1]):', 'H("hammer/extractor"+(o.p?.gsxFnx?"/fnx":o.p?.gsxP09?"/p09":o.p?.gsxS2?"/s2":""),()=>o.p?.gsxS2?gsxFnxMove(c8e(),-3.5,0):o.p?.gsxFnx?gsxFnxMove(c8e(),GSX_FNX.extr[0],GSX_FNX.extr[1]):')
# the Shadow 2's long rear sight on its cover plate, and its hammer down (as on CZ's left-side photo)
rep('H(`hammer/rear/${B}`,()=>f8e(B))', 'H(`hammer/rear/${B}${o.p?.gsxS2?"/s2":""}`,()=>o.p?.gsxS2?gsxS2Try("rear",()=>gsxS2Rear(B)):f8e(B))')
rep(', shown cocked. A double-action pull', '${o.p?.gsxS2?", shown down as CZ pictures it":", shown cocked"}. A double-action pull')
rep('H(`hammer/hammer/${W}${o.p?.gsxBer?"/ber":""}`,()=>o.p?.gsxBer?gsxBerDark(R8e(W)):R8e(W))', 'H(`hammer/hammer/${W}${o.p?.gsxBer?"/ber":o.p?.gsxS2?"/s2":""}`,()=>o.p?.gsxS2?gsxS2Try("hammer",gsxS2Hammer):o.p?.gsxBer?gsxBerDark(R8e(W)):R8e(W))')

# Kimber KDS9c (src/real_m1911_kds.js): the featured build's frame copy carries gsxKds: Kimber's one-piece aluminum frame
# with its own grip length, mainspring housing, G10 panels and one screw a side in place of the 2011 module; the
# beavertail is part of that frame (it doesn't move), so no grip safety is drawn
rep('E=C?Tm.GRIP_END_COMPACT:Tm.GRIP_END', 'E=s.p?.gsxKds?GSX_KDS.gEnd:C?Tm.GRIP_END_COMPACT:Tm.GRIP_END')
rep('n("frame","Frame",ew,T?"Steel upper with a railed dust cover on a polymer grip module: the serialised part. The wide grip takes double-stack magazines.":',
    'n("frame","Frame",ew,T?s.p?.gsxKds?GSX_KDS.txt:"Steel upper with a railed dust cover on a polymer grip module: the serialised part. The wide grip takes double-stack magazines.":')
rep('T?H(`m1911/frameds/${M}`,()=>yRe(M)):', 'T?s.p?.gsxKds?H(`m1911/kds/frame/${M}`,()=>gsxKdsTry("frame",()=>gsxKdsFrame(M))):H(`m1911/frameds/${M}`,()=>yRe(M)):')
rep('if(n("grip-safety","Grip safety",ew,', 'if(s.p?.gsxKds||n("grip-safety","Grip safety",ew,')
rep('a("mainspringHousing",w))}n("mag-catch","Magazine catch",ew,',
    'a("mainspringHousing",w))}s.p?.gsxKds&&n("msh","Mainspring housing",ew,GSX_KDS.mshTxt,H(`m1911/kds/msh/${E}`,()=>gsxKdsTry("msh",()=>gsxKdsMsh(E))),[-46,-26,0]);n("mag-catch","Magazine catch",ew,')
rep('H(`m1911/magcatch/${T}`,()=>MRe(T?14.2:11))', 'H(`m1911/magcatch/${T}${s.p?.gsxKds?"/kds":""}`,()=>MRe(s.p?.gsxKds?GSX_KDS.wCatch:T?14.2:11))')
rep('()=>Fae(ae,"right",E)),[0,-6,ve])}if(x){',
    '()=>Fae(ae,"right",E)),[0,-6,ve])}else if(s.p?.gsxKds){'
    'n("grip-left","Left grip panel",tw,c.blurb,H(`m1911/kds/grip/left/${E}/${Y}`,()=>gsxKdsTry("grip",()=>gsxKdsGrip(-1,E,Y))),[0,-6,-40],a("grips",c));'
    'n("grip-right","Right grip panel",tw,c.blurb,H(`m1911/kds/grip/right/${E}/${Y}`,()=>gsxKdsTry("grip",()=>gsxKdsGrip(1,E,Y))),[0,-6,40],a("grips",c));'
    'n("grip-screws-left","Grip screw (left)",tw,"One screw each side holds the thin G10 panel to the frame.",H("m1911/kds/screw/left",()=>gsxKdsTry("screw",()=>gsxKdsScrew(-1))),[0,-6,-66]);'
    'n("grip-screws-right","Grip screw (right)",tw,"One screw each side holds the thin G10 panel to the frame.",H("m1911/kds/screw/right",()=>gsxKdsTry("screw",()=>gsxKdsScrew(1))),[0,-6,66])}if(x){')

# the 1911 front sight's light pipe in the sight set's colour (p.fiber; the KDS9c's is green, as Kimber lists it)
rep('H(`m1911/front/${Me}/${k}`,()=>iRe(Me,k))', 'H(`m1911/front/${Me}/${k}${u.p?.fiber?"/"+u.p.fiber:""}`,()=>iRe(Me,k,u.p?.fiber))')
rep('function iRe(t,e=gn.SLIDE_LEN){try{let __g=gsxM1911Front(t,e);', 'function iRe(t,e=gn.SLIDE_LEN,__f){try{let __g=gsxM1911Front(t,e,__f);')

# the KDS9c's magazine carries its pad's material (black in Kimber's photo)
rep('holes:!!x.p?.holes}', 'holes:!!x.p?.holes,pad:x.p?.pad}')

# pump shotguns' LEO telescoping kit: the AR's M4 six-position stock on the kit's tube (src/real_ar_m4.js); its own
# butt plate replaces the base's recoil pad
rep('function ATe(t,e){try{let __g=gsxSgM4Stock(t,e);if(__g)return __g}catch(__e){gsxRErr("ATe",__e)}',
    'function ATe(t,e){try{let __g=gsxSgM4Stock(t,e);if(__g)return __g}catch(__e){gsxRErr("ATe",__e)}try{let __l=gsxSgLeoStock(t,e);if(__l)return __l}catch(__e){gsxRErr("ATe-leo",__e)}')
rep(',n("recoil-pad",ne?"Grip cap":"Recoil pad",',
    ',j==="leo"||n("recoil-pad",ne?"Grip cap":"Recoil pad",')

# Ruger Precision Rimfire (featured build): the stock copy's p.gsxRpr draws Ruger's chassis, Quick-Fit butt, grip and
# handguard (real_rimfire_rpr.js); its trigger, selector, pad and trigger group follow, the magazines move to its well
rep('C=Uie(c)?No(t,"sights"):void 0,E=l.p?.style,', 'C=Uie(c)?No(t,"sights"):void 0,E=(GSX_RPRON=gsxRprOn(l),GSX_RPRH=GSX_RPRON&&!!(f.p&&f.p.gsxRpr),l.p?.style),')
rep('Ne=H(`rimfire/stock/${E}`,()=>BIe(E))', 'Ne=GSX_RPRON?H(GSX_RPRH?"rimfire/stock/rpr":"rimfire/stock/rpr/notch",gsxRprStock):H(`rimfire/stock/${E}`,()=>BIe(E))')
rep('Te?"Rear half of the takedown stock, which stays with the receiver.":Le[E]',
    'Te?"Rear half of the takedown stock, which stays with the receiver.":GSX_RPRON?"Ruger\'s moulded glass-filled nylon chassis and Quick-Fit butt: levers set the length of pull and the comb height, a flat Picatinny bag rider and a QD sling pocket sit underneath, and the 15-inch aluminium handguard carries M-LOK slots on every side.":Le[E]')
rep('H(`rimfire/butt/${E}`,()=>NIe(E))', '(GSX_RPRON?H("rimfire/butt/rpr",gsxRprPad):H(`rimfire/butt/${E}`,()=>NIe(E)))')
rep('H(`rimfire/housing/${P}`,()=>AIe(P))', '(GSX_RPRON?H("rimfire/housing/rpr",gsxRprHousing):H(`rimfire/housing/${P}`,()=>AIe(P)))')
rep('H(`rimfire/trigger/${P}`,()=>TIe(P))', '(GSX_RPRON?H("rimfire/trigger/rpr",gsxRprTrigger):H(`rimfire/trigger/${P}`,()=>TIe(P)))')
rep('H("rimfire/safety",CIe)', '(GSX_RPRON?H("rimfire/safety/rpr",gsxRprSafety):H("rimfire/safety",CIe))')
# the RPR's action: its own receiver (port and handle slot where Ruger has them) and its own bolt handle; any other
# handle fitted on the RPR chassis moves forward to the RPR's slot (the chassis then has a notch for it)
rep('H("rimfire/boltreceiver",jIe)', '(GSX_RPRON?H("rimfire/boltreceiver/rpr",gsxRprReceiver):H("rimfire/boltreceiver",jIe))')
rep('H(`rimfire/bahandle/${te}`,()=>ZIe(te))', '(GSX_RPRH?H("rimfire/bahandle/rpr",gsxRprHandle):GSX_RPRON?H(`rimfire/bahandle/${te}/rpr`,()=>gsxBerShift(ZIe(te),GSX_RPR.handle.x-U9)):H(`rimfire/bahandle/${te}`,()=>ZIe(te)))')
rep('n.boltHandle=[U9,-12,te==="tactical"?50:42]', 'n.boltHandle=GSX_RPRH?[-116,-32,40]:[GSX_RPRON?GSX_RPR.handle.x:U9,-12,te==="tactical"?50:42]')
# rimfire barrels: the breech face leans 1.5 mm (bore edge forward), so it is never seen exactly edge-on from the
# side: an edge-on face 2.6 mm inside the receiver wall drew a hairline through the receiver and chassis
rep('i=[[ot.BREECH,2.9],[ot.BREECH,11.2],[-1,11.2],[-1,mu]]', 'i=[[ot.BREECH+1.5,2.9],[ot.BREECH,11.2],[-1,11.2],[-1,mu]]')
rep('fe([...i,[46+.5,mu],[46+.5,2.9],[ot.BREECH,2.9]],0,0,48)', 'fe([...i,[46+.5,mu],[46+.5,2.9],[ot.BREECH+1.5,2.9]],0,0,48)')
rep('fe([...i,...s,...c,[ot.BREECH,2.9]],0,0,48)', 'fe([...i,...s,...c,[ot.BREECH+1.5,2.9]],0,0,48)')
# the same for the barrels built to a maker's spec (KIe)
rep('d=[[ot.BREECH,2.9],[ot.BREECH,11.2],[-1,11.2],[-1,mu]]', 'd=[[ot.BREECH+1.5,2.9],[ot.BREECH,11.2],[-1,11.2],[-1,mu]]')
rep('...f(mu),[ot.BREECH,2.9]],0,0,48)),u.add(s,it(', '...f(mu),[ot.BREECH+1.5,2.9]],0,0,48)),u.add(s,it(')
rep('[...d,[46+.5,mu],[46+.5,2.9],[ot.BREECH,2.9]]', '[...d,[46+.5,mu],[46+.5,2.9],[ot.BREECH+1.5,2.9]]')
rep('u.add(o,fe([...d,...f(mu),[ot.BREECH,2.9]],0,0,48));else', 'u.add(o,fe([...d,...f(mu),[ot.BREECH+1.5,2.9]],0,0,48));else')
rep('[...d,...h,...f(W2(c)),[ot.BREECH,2.9]]', '[...d,...h,...f(W2(c)),[ot.BREECH+1.5,2.9]]')
rep('"Cross-bolt button at the front of the trigger guard. Push it through to block the trigger; red shows when it can fire."',
    '(GSX_RPRON?"Ruger\'s AR-pattern selector over the grip, turned 45 degrees between FIRE and SAFE; it can be fitted for either hand.":"Cross-bolt button at the front of the trigger guard. Push it through to block the trigger; red shows when it can fire.")')
rep('H(`rimfire/mag/${L}`,()=>Pie(L))', '(GSX_RPRON?H(`rimfire/mag/${L}/rpr`,()=>gsxBerShift(Pie(L),GSX_RPR.magDx)):H(`rimfire/mag/${L}`,()=>Pie(L)))')
rep('n.magazine=[(mf.MAG_X0+mf.MAG_X1)/2,qV[L]-6,0]', 'n.magazine=[(mf.MAG_X0+mf.MAG_X1)/2+(GSX_RPRON?GSX_RPR.magDx:0),qV[L]-6,0]')
rep('t==="chassis"?-41:iw(', 't==="chassis"?(GSX_RPRON&&e>0?GSX_RPR.hgBot:-41):iw(')

# Magpul X-22 Backpacker (the 10/22 Carbon Fiber Takedown's stock): drawn after Magpul's photo as one moulding split at
# the takedown joint, with its rubber pad (real_rimfire_x22.js); the magazine and the takedown screw sit flush with its
# belly; the texts say what the stock really has (the base's "carry slot through the butt" is not on it)
rep('GSX_RPRH=GSX_RPRON&&!!(f.p&&f.p.gsxRpr),l.p?.style),', 'GSX_RPRH=GSX_RPRON&&!!(f.p&&f.p.gsxRpr),GSX_X22ON=l.p?.style==="backpacker"?1:0,l.p?.style),')
rep(':H(`rimfire/stock/${E}`,()=>BIe(E))', ':GSX_X22ON?H("rimfire/stock/x22",gsxX22Stock):H(`rimfire/stock/${E}`,()=>BIe(E))')
rep('H(`rimfire/stock/${E}/rear`', 'H(`rimfire/stock/${E}${GSX_X22ON?"/x22":""}/rear`')
rep('H(`rimfire/stock/${E}/fore`', 'H(`rimfire/stock/${E}${GSX_X22ON?"/x22":""}/fore`')
rep('):Ne,[0,-V,0],i("stock",l))', '):GSX_X22ON?gsxByMat(Ne):Ne,[0,-V,0],i("stock",l))')
rep(':H(`rimfire/butt/${E}`,()=>NIe(E)))', ':GSX_X22ON?H("rimfire/butt/x22",gsxX22Pad):H(`rimfire/butt/${E}`,()=>NIe(E)))')
rep(':H(`rimfire/mag/${L}`,()=>Pie(L)))', ':GSX_X22ON?H(`rimfire/mag/${L}/x22`,()=>gsxShiftXY(Pie(L),0,GSX_X22.magDy)):H(`rimfire/mag/${L}`,()=>Pie(L)))')
rep('qV[L]-6,0]', 'qV[L]-6+(GSX_X22ON?GSX_X22.magDy:0),0]')
rep('H("rimfire/takedown",kIe)', '(GSX_X22ON?H("rimfire/takedown/x22",()=>gsxShiftXY(kIe(),0,GSX_X22.screwDy)):H("rimfire/takedown",kIe))')
rep('blurb:"Two-piece polymer stock for the takedown receiver, with a carry slot in the butt and room to stow the barrel."',
    'blurb:"Two-piece polymer stock for the 10/22 Takedown: the barrel and forend snap into the cradle under the butt to carry, the comb lifts on a hinge over room for three magazines, and the grip has a sealed compartment."')
rep('backpacker:"Polymer stock for the takedown rifle, with a carry slot through the butt."',
    'backpacker:"Magpul\'s polymer stock for the takedown rifle: the barrel and forend snap into the cradle under the butt, the comb is a hinged lid over room for three magazines, and the grip has a sealed compartment."')
rep('Te?"Rear half of the takedown stock, which stays with the receiver.":',
    'Te?(GSX_X22ON?"Magpul\'s X-22 Backpacker, rear half: for carrying, the barrel and forend snap into the cradle under the butt; the comb is a hinged lid over room for three spare magazines, the grip has an O-ring sealed compartment, and QD sling sockets sit front and rear on both sides.":"Rear half of the takedown stock, which stays with the receiver."):')
# the 10/22 trigger group after Ruger's photo (real_rimfire_tg.js): compact guard with the safety in its front block,
# curved trigger, magazine release lever; on every 10/22 build but bolt actions and the Precision Rimfire
rep('GSX_X22ON=l.p?.style==="backpacker"?1:0,l.p?.style),', 'GSX_X22ON=l.p?.style==="backpacker"?1:0,GSX_TGON=s!=="bolt"&&!GSX_RPRON?1:0,l.p?.style),')
rep('H("rimfire/housing/rpr",gsxRprHousing):H(`rimfire/housing/${P}`,()=>AIe(P))', 'H("rimfire/housing/rpr",gsxRprHousing):GSX_TGON?H(`rimfire/housing/tg/${P}/${GSX_X22ON}`,()=>gsxTgHousing(P)):H(`rimfire/housing/${P}`,()=>AIe(P))')
rep('H("rimfire/trigger/rpr",gsxRprTrigger):H(`rimfire/trigger/${P}`,()=>TIe(P))', 'H("rimfire/trigger/rpr",gsxRprTrigger):GSX_TGON?H(`rimfire/trigger/tg/${P}/${GSX_X22ON}`,()=>gsxTgTrigger(P)):H(`rimfire/trigger/${P}`,()=>TIe(P))')
rep('H("rimfire/safety/rpr",gsxRprSafety):H("rimfire/safety",CIe)', 'H("rimfire/safety/rpr",gsxRprSafety):GSX_TGON?H(`rimfire/safety/tg/${GSX_X22ON}`,gsxTgSafety):H("rimfire/safety",CIe)')
rep('H(`rimfire/release/${Ie}`,()=>EIe(Ie))', '(GSX_TGON?H(`rimfire/release/tg/${Ie}/${GSX_X22ON}`,()=>gsxTgRelease(Ie)):H(`rimfire/release/${Ie}`,()=>EIe(Ie)))')
rep('n.trigger=[mf.TRIGGER_X,-58,10]', 'n.trigger=GSX_TGON?gsxTgAt():[mf.TRIGGER_X,-58,10]')
rep('LIe=()=>X(-176,ot.MAG_X0-1.5,-90,-28,-6.5,6.5)', 'LIe=()=>GSX_TGON?X(-151.8,ot.MAG_X0-1.5,-90,-28,-6.9,6.9):X(-176,ot.MAG_X0-1.5,-90,-28,-6.5,6.5)')
rep('H(`rimfire/stock/${E}`,()=>BIe(E))', 'H(`rimfire/stock/${E}/${GSX_TGON}`,()=>BIe(E))')
# the 10/22 stock's section blends from the action's to the forend's over 30 mm (real_rimfire.js gsxRfSec)
rep('l=(e>-187&&e<.5?4.6:e<=-187?2.35:2.4)+s', 'l=(e>-187&&e<.5?4.6:e<=-187?2.35:gsxRfSec(e,4.6,2.4))+s')
rep('pt:(e>-187&&e<.5?6:e<=-187?2.35:4.6)+s', 'pt:(e>-187&&e<.5?6:e<=-187?2.35:gsxRfSec(e,6,4.6))+s')
# ---------- Ruger PC Carbine (19102) drawn after Ruger's own photo (2026-12-24, real_pcc_rpc.js): only when the
# build's firearm is the PC Carbine (gsR). Its own receiver with the rail, port and charging-handle slot; bolt and
# spring inside it; the one-piece glass-filled nylon stock (pad and spacer, rear stud) and the takedown forend with
# its under-rail and stud; the fluted barrel with its thread protector and takedown ring; the 10/22-type trigger
# housing, trigger, cross-bolt safety and bolt lock; the interchangeable magazine well with its release; the raked
# pistol magazine; the factory ghost ring and protected blade (gsRS). The Scorpion's stock hinge, buffer, takedown
# pins and hammer are not drawn. Optic, magnifier, laser and iron sights on the receiver rail; a light or grip on the
# forend's under-rail (no M-LOK section); the sling stud to stud.
rep('b=Z9(l),S=rW(m),gsF=gsxFpcOn(t);', 'b=Z9(l),S=rW(m),gsF=gsxFpcOn(t),gsR=gsxRpcOn(t),gsRS=gsR&&il(t,"sights")?.id==="ff-pcr-sights";')
rep('a("upper-receiver",gsF?"Receiver and receiver tube":"Upper receiver",lW,gsF?',
    'a("upper-receiver",gsR?"Receiver":gsF?"Receiver and receiver tube":"Upper receiver",lW,gsR?"Aluminium receiver with a Type III hard-coat anodized finish and a Picatinny rail along its top for an optic. The bolt rides inside it, with the ejection port on the right.":gsF?')
rep('gsF?H("pcc/upper/fpc",()=>gsxFpcTry("upper",gsxFpcUpper)):H("pcc/upper",yPe)',
    'gsR?H("pcc/upper/rpc",()=>gsxRpcTry("rcv",gsxRpcReceiver)):gsF?H("pcc/upper/fpc",()=>gsxFpcTry("upper",gsxFpcUpper)):H("pcc/upper",yPe)')
rep('a("charging-handle","Charging handle",lW,gsF?',
    'a("charging-handle","Charging handle",lW,gsR?"Round knob in a slot on the right side of the receiver: pull it back to cock the bolt. It can be moved to the left side for a left-handed shooter.":gsF?')
rep('gsF?H("pcc/ch/fpc",()=>gsxFpcTry("ch",gsxFpcCh)):H(`pcc/ch/${x}`,()=>kPe(x)),[0,75,-70],i("chargingHandle",u)),n.chargingHandle=gsF?',
    'gsR?H("pcc/ch/rpc",()=>gsxRpcTry("ch",gsxRpcCh)):gsF?H("pcc/ch/fpc",()=>gsxFpcTry("ch",gsxFpcCh)):H(`pcc/ch/${x}`,()=>kPe(x)),gsR?[0,40,70]:[0,75,-70],i("chargingHandle",u)),n.chargingHandle=gsR?[-47.5,-3.25,27]:gsF?')
rep('gsF||a("stock-hinge",', 'gsF||gsR||a("stock-hinge",')
rep('H("pcc/bolt",APe)', 'gsR?H("pcc/bolt/rpc",()=>gsxRpcTry("bolt",gsxRpcBolt)):H("pcc/bolt",APe)')
rep('H("pcc/spring",TPe)', 'gsR?H("pcc/spring/rpc",()=>gsxRpcTry("spring",gsxRpcSpring)):H("pcc/spring",TPe)')
rep('a("buffer","Buffer",cW,', 'gsR||a("buffer","Buffer",cW,')
rep('H(`pcc/barrel/${m}`,()=>xPe(m))', 'gsR?H(`pcc/barrel/rpc/${h?1:0}`,()=>gsxRpcTry("barrel",()=>gsxRpcBarrel(!h))):H(`pcc/barrel/${m}`,()=>xPe(m))')
rep('a("barrel-nut","Barrel nut",$T,"Threads onto the front of the receiver and clamps the barrel in place. The handguard clamps over it.",H("pcc/nut",SPe)',
    'a("barrel-nut",gsR?"Takedown ring":"Barrel nut",$T,gsR?"Knurled ring on the barrel just in front of the receiver, part of the takedown system that lets the barrel and forend come off the action.":"Threads onto the front of the receiver and clamps the barrel in place. The handguard clamps over it.",gsR?H("pcc/nut/rpc",()=>gsxRpcTry("collar",gsxRpcCollar)):H("pcc/nut",SPe)')
rep('a("handguard","Handguard",$T,gsF?',
    'a("handguard",gsR?"Forend":"Handguard",$T,gsR?"Front half of the glass-filled nylon stock, stippled where the hand goes. It comes off with the barrel at takedown; the short Picatinny rail under its front takes a light, and the stud behind it a sling swivel.":gsF?')
rep('gsF?H("pcc/hg/fpc",()=>gsxFpcTry("hg",gsxFpcHg)):H(`pcc/hg/${w}/${y}`',
    'gsR?H("pcc/hg/rpc",()=>gsxRpcTry("forend",gsxRpcForend)):gsF?H("pcc/hg/fpc",()=>gsxFpcTry("hg",gsxFpcHg)):H(`pcc/hg/${w}/${y}`')
rep('n.handguard=[Yu.REC_FRONT+y*.45,-6,Yu.MLOK_FACE+3]', 'n.handguard=gsR?[150,-24,19]:[Yu.REC_FRONT+y*.45,-6,Yu.MLOK_FACE+3]')
rep('n.barrel=f?[Kie(m)+aW*.6,0,22]:[Math.min(b+14,S-4),0,12]', 'n.barrel=gsR?[330,0,9]:f?[Kie(m)+aW*.6,0,22]:[Math.min(b+14,S-4),0,12]')
rep('a("lower-receiver",gsF?"Grip frame":"Lower receiver (trigger housing)",JT,gsF?',
    'a("lower-receiver",gsR?"Trigger housing":gsF?"Grip frame":"Lower receiver (trigger housing)",JT,gsR?"Holds the trigger, hammer and sear, built with Ruger 10/22 parts, with the trigger guard moulded on. The cross-bolt safety and the bolt lock sit at the front of the guard.":gsF?')
rep('gsF?H("pcc/lower/fpc",()=>gsxFpcTry("frame",gsxFpcFrame)):H("pcc/lower",IPe),iW)',
    'gsR?H("pcc/lower/rpc",()=>gsxRpcTry("guard",gsxRpcGuard)):gsF?H("pcc/lower/fpc",()=>gsxFpcTry("frame",gsxFpcFrame)):H("pcc/lower",IPe),iW)')
rep('gsF||a("takedown-pins"', 'gsF||gsR||a("takedown-pins"')
rep('a("mag-release","Magazine release",JT,gsF?',
    'a("mag-release","Magazine release",JT,gsR?"Button at the front of the magazine well. It comes on the left side, and the hex key in the box moves it to the other side.":gsF?')
rep('gsF?H("pcc/magrel/fpc",()=>gsxFpcTry("magrel",gsxFpcMagRel)):H("pcc/magrel",DPe),[0,-12,0]),',
    'gsR?H("pcc/magrel/rpc",()=>gsxRpcTry("magrel",gsxRpcMagRel)):gsF?H("pcc/magrel/fpc",()=>gsxFpcTry("magrel",gsxFpcMagRel)):H("pcc/magrel",DPe),[0,-12,0]),gsR&&a("mag-well","Magazine well",JT,"Interchangeable magazine well: the one fitted takes Ruger SR-Series and Security-9 magazines, and a GLOCK magazine well comes in the box.",H("pcc/rpc/well",()=>gsxRpcTry("well",gsxRpcWell)),[0,-60,0]),')
rep('gsF||a("bolt-release","Bolt release",JT,"Holds the bolt open on an empty magazine. Press it down to close the bolt on a fresh one.",H("pcc/boltrel",OPe)',
    'gsF||a("bolt-release",gsR?"Bolt lock":"Bolt release",JT,gsR?"Lever at the front of the trigger guard, as on the 10/22: with the bolt pulled back, push it up and the bolt stays open.":"Holds the bolt open on an empty magazine. Press it down to close the bolt on a fresh one.",gsR?H("pcc/boltrel/rpc",()=>gsxRpcTry("lock",gsxRpcLock)):H("pcc/boltrel",OPe)')
rep('a("magazine","Magazine",JT,gsF?',
    'a("magazine","Magazine",JT,gsR?"Pistol magazine, up through the magazine well ahead of the trigger and raked back as in a pistol grip. The well fitted takes Ruger SR-Series and Security-9 magazines; the GLOCK well in the box takes GLOCK magazines.":gsF?')
rep('gsF?H(`pcc/mag/fpc/${he}`,()=>gsxFpcTry("mag",()=>gsxFpcMag(he))):',
    'gsR?H(`pcc/mag/rpc/${he}`,()=>gsxRpcTry("mag",()=>gsxRpcMag(he))):gsF?H(`pcc/mag/fpc/${he}`,()=>gsxFpcTry("mag",()=>gsxFpcMag(he))):')
rep('n.magazine=gsF?[-52,-116,0]:', 'n.magazine=gsR?gsxRpcMagAt(d?.p?.rounds):gsF?[-52,-116,0]:')
rep('a("trigger","Trigger",uW,gsF?', 'a("trigger","Trigger",uW,gsR?"Curved trigger of the 10/22-type trigger group: pressing it lets the hammer fall.":gsF?')
rep('gsF?H(`pcc/trigger/fpc/${C}`,', 'gsR?H(`pcc/trigger/rpc/${C}`,()=>gsxRpcTry("trigger",()=>gsxRpcTrigger(C==="steel"?"black":C))):gsF?H(`pcc/trigger/fpc/${C}`,')
rep('n.trigger=gsF?[12,-46,6]:', 'n.trigger=gsR?[-128,-62,3]:gsF?[12,-46,6]:')
rep('gsF||a("hammer","Hammer",uW,', 'gsF||gsR||a("hammer","Hammer",uW,')
rep('gsF||a("safety-selector","Safety selector",uW,"Levers on both sides above the grip. On safe, the drum blocks the trigger from moving.",H("pcc/safety",_Pe)',
    'gsF||a("safety-selector",gsR?"Safety":"Safety selector",uW,gsR?"Cross-bolt safety in the front of the trigger guard, pushed across with the trigger finger or the thumb. The red band shows when it is off safe.":"Levers on both sides above the grip. On safe, the drum blocks the trigger from moving.",gsR?H("pcc/safety/rpc",()=>gsxRpcTry("safety",gsxRpcSafety)):H("pcc/safety",_Pe)')
rep('a("stock","Stock",t8e,gsF?',
    'a("stock","Stock",t8e,gsR?"Glass-filled nylon stock with stippled grip panels, a sling stud and a rubber butt pad. Three 1/2-inch spacers behind the pad set the length of pull from 12.62 to 14.12 inches; one is fitted here.":gsF?')
rep('gsF?H("pcc/stock/fpc",()=>gsxFpcTry("butt",gsxFpcButt)):H(`pcc/stock/${E}`,()=>EPe(E)),[-110,75,0],i("stock",c)),n.stock=',
    'gsR?H("pcc/stock/rpc",()=>gsxRpcTry("stock",gsxRpcStock)):gsF?H("pcc/stock/fpc",()=>gsxFpcTry("butt",gsxFpcButt)):H(`pcc/stock/${E}`,()=>EPe(E)),gsR?[-120,0,0]:[-110,75,0],i("stock",c)),n.stock=gsR?[-330,-30,20]:')
rep('V=gsF?GSX_FPC.railTop:Yu.RAIL_TOP', 'V=gsR?GSX_RPC.railTop:gsF?GSX_FPC.railTop:Yu.RAIL_TOP')
rep('ae=F("optic",gsF?gsxFpcX(t,he.span,0):L(O+W.p?.seat),he.span,gsF?GSX_FPC.railRear:oW,B)',
    'ae=F("optic",gsR?gsxRpcX(t,he.span,0):gsF?gsxFpcX(t,he.span,0):L(O+W.p?.seat),he.span,gsR?GSX_RPC.railX0+1:gsF?GSX_FPC.railRear:oW,gsR?GSX_RPC.railX1:B)')
rep('ae=F("magnifier",gsF?gsxFpcX(t,he.span,1):L(O+j.p?.seat),he.span,gsF?GSX_FPC.railRear:oW,B)',
    'ae=F("magnifier",gsR?gsxRpcX(t,he.span,1):gsF?gsxFpcX(t,he.span,1):L(O+j.p?.seat),he.span,gsR?GSX_RPC.railX0+1:gsF?GSX_FPC.railRear:oW,gsR?GSX_RPC.railX1:B)')
rep('n.optic=[L(O-65),V+4,0]', 'n.optic=gsR?[-75,V+4,0]:[L(O-65),V+4,0]')
rep('n.magnifier=[L(O-135),V+4,0]', 'n.magnifier=gsR?[-125,V+4,0]:[L(O-135),V+4,0]')
rep('Ae=P((gsF?GSX_FPC.railRear:oW)-te.span[0]),pe=I(b-3-ce.span[1]);ne=pe+ce.span[0],',
    'Ae=P((gsR?GSX_RPC.railX0+1:gsF?GSX_FPC.railRear:oW)-te.span[0]),pe=gsR?I(GSX_RPC.railX1-ce.span[1]):I(b-3-ce.span[1]);ne=gsRS?GSX_RPC.railX1+2:pe+ce.span[0],')
rep('a("rear-sight","Rear sight",q2,`Rear aperture of the ${K.name}.${he?" Folded flat under the optic.":""}`,te.geo,[-20,190,0],{...i("sights",K),at:[Ae,V,0]})',
    'a("rear-sight","Rear sight",q2,gsRS?"Adjustable ghost ring: a large rear aperture on the barrel. The eye centres the front blade in it by itself, so it is quick to aim with.":`Rear aperture of the ${K.name}.${he?" Folded flat under the optic.":""}`,gsRS?H("pcc/rpc/rear",()=>gsxRpcTry("rear",gsxRpcRear)):te.geo,[-20,190,0],{...i("sights",K),at:gsRS?[0,0,0]:[Ae,V,0]})')
rep('a("front-sight","Front sight",q2,`Front post of the ${K.name}, at the front of the handguard for the longest sight radius.`,ce.geo,[N1[0],165,0],{at:[pe,V,0]}),n.sights=[Ae,V+30,0]',
    'a("front-sight","Front sight",q2,gsRS?"Protected blade: two wings beside the front blade guard it from knocks.":`Front post of the ${K.name}, ${gsR?"at the front of the receiver rail":"at the front of the handguard for the longest sight radius"}.`,gsRS?H("pcc/rpc/front",()=>gsxRpcTry("front",gsxRpcFront)):ce.geo,[N1[0],165,0],{at:gsRS?[0,0,0]:[pe,V,0]}),n.sights=gsRS?[90,35,0]:[Ae,V+30,0]')
rep('n.sights=[oW+14,V+4,0]', 'n.sights=gsR?[-140,V+4,0]:[oW+14,V+4,0]')
rep('te=F("laser",Y,ae,Yu.REC_FRONT+4,ne-ie)', 'te=F("laser",Y,ae,gsR?GSX_RPC.railX0+1:Yu.REC_FRONT+4,ne-ie)')
rep('Je=F(he,ce,Ve.span,Yu.REC_FRONT+32,b-8);return gsxMlokDirect(ae)||a(',
    'Je=gsR?F(he,gsxRpcRailX(Ve.span),Ve.span,GSX_RPC.fx0,GSX_RPC.fx1):F(he,ce,Ve.span,Yu.REC_FRONT+32,b-8);return gsR||gsxMlokDirect(ae)||a(')
rep('at:me(Je.x,Yu.MLOK_FACE+(gsxMlokDirect(ae)?0:tW),te),roll:te,',
    'at:gsR?me(Je.x,GSX_RPC.fy,180):me(Je.x,Yu.MLOK_FACE+(gsxMlokDirect(ae)?0:tW),te),roll:gsR?180:te,')
rep('Ie=L(b-62)', 'Ie=gsR?245:L(b-62)')
rep('n.light=me(Le,Yu.MLOK_FACE+(ge?40:4),90)', 'n.light=gsR?me(Le,GSX_RPC.fy+(ge?28:4),180):me(Le,Yu.MLOK_FACE+(ge?40:4),90)')
rep('Ne=L(Yu.REC_FRONT+Math.min(y*.5,y-70))', 'Ne=gsR?245:L(Yu.REC_FRONT+Math.min(y*.5,y-70))')
rep('n.foregrip=me(st,Yu.MLOK_FACE+(Te?50:4),180)', 'n.foregrip=me(st,(gsR?GSX_RPC.fy:Yu.MLOK_FACE)+(Te?50:4),180)')
rep('H(`pcc/sling/${he}/${ae}`,()=>gsxSlingPCC(he,ae)),[250,-300,0],i("sling",Ge)),n.sling=',
    'gsR?H(`pcc/sling/rpc/${he}`,()=>gsxRpcTry("sling",()=>gsxRpcSling(he))):H(`pcc/sling/${he}/${ae}`,()=>gsxSlingPCC(he,ae)),[250,-300,0],i("sling",Ge)),n.sling=gsR?[-84,-193,-16]:')

# ---------- Marlin 336 Dark Series (70902) drawn after Marlin's own photo (2026-12-24, real_lever_m336.js): on the
# Dark Series with its own stock on, the receiver, bolt, gate, hammer, trigger, barrel, stock and pad are Marlin's
# layout; its lever, handguard (with the tube and cap), sights, rail and brake while each slot holds the factory part.
# The barrel band and the sling studs go (QD cups instead), the locking block moves to the shorter receiver.
rep('C=D9(k),E=[C,0,0],I=k==="small"',
    'C=D9(k),E=[C,0,0],gsM=gsxM36On(t)&&k==="large"&&gsxM36Fac(t,"stock"),gsMF=gsM&&gsxM36Fac(t,"forend"),gsML=gsM&&gsxM36Fac(t,"lever"),gsMS=gsM&&gsxM36Fac(t,"sights"),gsMR=gsM&&gsxM36Fac(t,"rail"),I=k==="small"')
rep('H(`lever/receiver/${k}/${M}/${T}`,()=>sEe(k,M,T))', 'gsM?H("lever/m336/receiver",()=>gsxM36Try("receiver",gsxM36Receiver)):H(`lever/receiver/${k}/${M}/${T}`,()=>sEe(k,M,T))')
rep('H(`lever/bolt/${k}`,()=>lEe(k))', 'gsM?H("lever/m336/bolt",()=>gsxM36Try("bolt",gsxM36Bolt)):H(`lever/bolt/${k}`,()=>lEe(k))')
rep('H("lever/lockblock",cEe),[-40,-70,-45],{at:E}', 'H("lever/lockblock",cEe),[-40,-70,-45],{at:gsM?[71,0,0]:E}')
rep('H(`lever/gate/${k}`,()=>dEe(k))', 'gsM?H("lever/m336/gate",()=>gsxM36Try("gate",gsxM36Gate)):H(`lever/gate/${k}`,()=>dEe(k))')
rep('H("lever/hammer",fEe)', 'gsM?H("lever/m336/hammer",()=>gsxM36Try("hammer",gsxM36Hammer)):H("lever/hammer",fEe)')
rep('H("lever/trigger",hEe)', 'gsM?H("lever/m336/trigger",()=>gsxM36Try("trigger",gsxM36Trigger)):H("lever/trigger",hEe)')
rep('H(`lever/lever/${V}/${W}/${C}`,()=>pEe(V,W,C))', 'gsML?H("lever/m336/lever",()=>gsxM36Try("lever",gsxM36Lever)):H(`lever/lever/${V}/${W}/${C}`,()=>pEe(V,W,C))')
rep('H(`lever/pivot/${k}`,()=>mEe(k))', 'gsML?H("lever/m336/pivot",()=>gsxM36Try("pivot",gsxM36Pivot)):H(`lever/pivot/${k}`,()=>mEe(k))')
rep('H(`lever/barrel/${P}/${f}/${!h}/${O}`,()=>bEe(P,f,!h,O))', 'gsM?H(`lever/m336/barrel/${B}/${!h}`,()=>gsxM36Try("barrel",()=>gsxM36Barrel(B,!h))):H(`lever/barrel/${P}/${f}/${!h}/${O}`,()=>bEe(P,f,!h,O))')
rep('H(`lever/tube/${P}/${L}/${!T}`,()=>vEe(P,L,!T))', 'gsMF?H("lever/m336/tube",()=>gsxM36Try("tube",gsxM36Tube)):H(`lever/tube/${P}/${L}/${!T}`,()=>vEe(P,L,!T))')
rep('()=>yEe(P,L)),[150,40,0])', '()=>yEe(P,L)),[150,40,0],gsMF?{at:[0,4.3,0]}:{})')
rep('n("tube-band","Barrel band"', '!gsMF&&n("tube-band","Barrel band"')
rep('H(`lever/muzzle/${Y}`,()=>KEe(Y))', '(gsM&&gsxM36Fac(t,"muzzle")?H(`lever/m336/brake/${B}`,()=>gsxM36Try("brake",()=>gsxM36Brake(B))):H(`lever/muzzle/${Y}`,()=>KEe(Y)))')
rep('H(`lever/hg/${Y}/${te}/${ce}`,()=>kEe(Y,te,ce))', 'gsMF?H("lever/m336/hg",()=>gsxM36Try("hg",gsxM36Handguard)):H(`lever/hg/${Y}/${te}/${ce}`,()=>kEe(Y,te,ce))')
rep('H(`lever/stock/${w}`,()=>REe(w))', 'gsM?H("lever/m336/stock",()=>gsxM36Try("stock",gsxM36Stock)):H(`lever/stock/${w}`,()=>REe(w))')
rep('H(`lever/pad/${w}`,()=>EEe(w))', 'gsM?H("lever/m336/pad",()=>gsxM36Try("pad",gsxM36Pad)):H(`lever/pad/${w}`,()=>EEe(w))')
rep('''"Thick rubber pad that spreads the .45-70's recoil over the shoulder."''',
    '''gsM?"Rubber recoil pad, open at the sides so it gives under the shoulder and softens the .30-30's kick.":"Thick rubber pad that spreads the .45-70's recoil over the shoulder."''')
rep('n("sling-studs","Sling studs"', '!gsM&&n("sling-studs","Sling studs"')
rep('n("front-sight","Front sight",KT,`',
    'n("front-sight","Front sight",KT,gsMS?"Fiber-optic post with a tritium ring, on a ramped base near the muzzle: the fiber gathers daylight into a bright dot, the tritium glows in the dark.":`')
rep('H(`lever/front/${P}/${ge}/${O}`,()=>NEe(P,ge,O))', 'gsMS?H("lever/m336/front",()=>gsxM36Try("front",gsxM36Front)):H(`lever/front/${P}/${ge}/${O}`,()=>NEe(P,ge,O))')
rep('H(`lever/ghost/${Y}`,()=>UEe(Y))', 'gsMS?H("lever/m336/ghost",()=>gsxM36Try("ghost",gsxM36Ghost)):H(`lever/ghost/${Y}`,()=>UEe(Y))')
rep('"Aperture on the rear of the receiver. Look through the ring, not at it: the eye centres the front sight by itself."',
    'gsMS?"Ghost ring at the rear of the rail, adjustable for windage and elevation. Look through the ring, not at it: the eye centres the front sight by itself.":"Aperture on the rear of the receiver. Look through the ring, not at it: the eye centres the front sight by itself."')
rep('H(`lever/rail/${Ne}/${O}`,()=>VEe(Ne,O))', 'gsMR?H("lever/m336/rail",()=>gsxM36Try("rail",gsxM36Rail)):H(`lever/rail/${Ne}/${O}`,()=>VEe(Ne,O))')
rep('let Y=wie[Ne],te=Qr(d.p?.model)', 'let Y=gsMR?GSX_M36.optic:wie[Ne],te=Qr(d.p?.model)')
rep('let st=nIe(s),Ge=Y=>m?{y:lr.HG_Y,z:lr.HG_SIDE}', 'let st=gsMF?344:nIe(s),Ge=Y=>gsMF?{y:-16.7,z:19.6}:m?{y:lr.HG_Y,z:lr.HG_SIDE}')
rep('H(`lever/sling/${Y}/${te.join(",")}/${ce.join(",")}`,()=>gsxSlingLever(te,ce,Y,me))',
    'gsM?H(`lever/m336/sling/${Y}`,()=>gsxM36Try("sling",()=>gsxM36Sling(Y))):H(`lever/sling/${Y}/${te.join(",")}/${ce.join(",")}`,()=>gsxSlingLever(te,ce,Y,me))')
rep('saddleRing:[-186+C,-30,-gie(k)-10]};',
    'saddleRing:[-186+C,-30,-gie(k)-10]};gsM&&Object.assign(ae,{receiver:[-70,0,16],lever:[-180,-114,6],stock:[-380,-40,22],barrel:[300,10,0]}),gsMF&&(ae.forend=[130,-36,21]),gsMS&&(ae.sights=[352,27,0]),gsMR&&(ae.rail=[-40,21,0]);')
rep('${I?"pistol-cartridge":".45-70"}', '${gsxM36On(t)?".30-30 Winchester":I?"pistol-cartridge":".45-70"}')

# ---------- Ruger American Gen II (real_bolt_rag.js): Ruger's gun metal gray Cerakote and the gray splatter stock as finishes
rep('ivory:{id:"ivory",label:"Ivory Polymer",color:"#d9cfb8",metalness:0,roughness:.45,surface:"polymer"}}',
    'ivory:{id:"ivory",label:"Ivory Polymer",color:"#d9cfb8",metalness:0,roughness:.45,surface:"polymer"},gunmetal:{id:"gunmetal",label:"Gun Metal Gray",color:"#80848a",metalness:.5,roughness:.5},splatter:{id:"splatter",label:"Gray Splatter",color:"#54575b",metalness:0,roughness:.62,surface:"polymer"},'
    # Bergara B-14 HMR (real_bolt_hmr.js): graphite black Cerakote on the barrel and action, the brown stock with black speckles
    'graphite:{id:"graphite",label:"Graphite Black Cerakote",color:"#4b4e52",metalness:.45,roughness:.5},speckle:{id:"speckle",label:"Brown Speckle",color:"#b8917f",metalness:0,roughness:.62,surface:"polymer"},'
    # Ruger Precision Rifle 18095 (real_bolt_rpr.js): Ruger's Smoked Bronze Cerakote on the chassis, handguard and stock body
    'smokedbronze:{id:"smokedbronze",label:"Smoked Bronze Cerakote",color:"#846b54",metalness:.25,roughness:.58}}')

# ---------- CZ 457 Varmint MTR drawn after CZ's photo (real_rimfire_cz.js): its parts replaced and placed after the rimfire
# builder runs; the size fit to CZ's printed 34 in overall is not applied (the drawing is the photo at true size)
hookpost('R1t', 'gsxCzPost')
hookpost('Q2t', '((o,t,e)=>gsxCzFitPost(o,t,e)||gsxS2FitPost(o,t,e)||gsxHmrFitPost(o,t,e)||gsxHelFitPost(o,t,e)||gsxMiniFitPost(o,t,e)||gsxX95FitPost(o,t,e)||gsxSbhFitPost(o,t,e)||gsxPrrFitPost(o,t,e)||(typeof gsxMpFitPost==="function"?gsxMpFitPost(o,t,e):null))')   # one post hook per function: a second would hide the first
# its stock is oil-finished Turkish walnut (CZ's page: walnut, oil finish; Shooting Times): a finish of its own, drawn
# with the turkwalnut species in real_render.js (lighter, warmer, satin)
rep('gunmetal:{id:"gunmetal",', 'turkwalnut:{id:"turkwalnut",label:"Turkish Walnut",color:"#7a4724",metalness:0,roughness:.55,surface:"wood"},gunmetal:{id:"gunmetal",')
rep('if(r==="walnut"||r==="darkwalnut"||r==="rosewood")return gi.wood(e.color,"walnut",.28);', 'if(r==="walnut"||r==="darkwalnut"||r==="rosewood"||r==="turkwalnut")return gi.wood(e.color,"walnut",.28);')
# ---------- plain fit answers (2026-12-28, Dominic: "put in the stuff where it will tell you if something would fit or
# not"; code in real_fit_ui.js). The fit badges say Fits / Should fit / Check fit / Won't fit from the verdict itself
# (callers that have the verdict now pass it as v), "should fit" verdicts get their own headline, the build summary counts
# all four and names the parts to check or swap, and the stats chip counts only those.
hookpost('gu', 'gsxFitGuPost')
rep('function Cc({state:t,short:e,className:r}){', 'function Cc(__p){let{state:t,short:e,className:r}=__p;try{let __g=gsxFitCc(__p);if(__g)return __g}catch(__e){gsxRErr("Cc",__e)}')
rep('function Sw({state:t,className:e}){', 'function Sw(__p){let{state:t,className:e}=__p;try{let __g=gsxFitDotBadge(__p);if(__g)return __g}catch(__e){gsxRErr("Sw",__e)}')
for a, b in [('(Cc,{state:u.verdict.state})', '(Cc,{state:u.verdict.state,v:u.verdict})'),
             ('(Cc,{state:h.state,short:!0,className:"mt-1"})', '(Cc,{state:h.state,short:!0,className:"mt-1",v:h})'),
             ('(Sw,{state:h.state,className:"mt-1"})', '(Sw,{state:h.state,className:"mt-1",v:h})'),
             ('(Cc,{state:k.state,short:!0})', '(Cc,{state:k.state,short:!0,v:k})'),
             ('(Cc,{state:i.state,short:!0,className:"mt-1"})', '(Cc,{state:i.state,short:!0,className:"mt-1",v:i})'),
             ('(Cc,{state:s.state,short:!0})', '(Cc,{state:s.state,short:!0,v:s})'),
             ('(0,vp.jsx)(Cc,{state:t.state})', '(0,vp.jsx)(Cc,{state:t.state,v:t})'),
             ('(Sw,{state:v.state})', '(Sw,{state:v.state,v:v})'),
             ('(Sw,{state:a.state})', '(Sw,{state:a.state,v:a})'),
             ('t.fit?(0,fr.jsx)(Cc,{state:t.fit.state}):(0,fr.jsx)(Na,', 't.fit?(0,fr.jsx)(Cc,{state:t.fit.state,v:t.fit}):(0,fr.jsx)(Na,'),
             ('(0,fr.jsx)(Na,{children:"No 3D preview"}),t.fit?(0,fr.jsx)(Cc,{state:t.fit.state}):null', '(0,fr.jsx)(Na,{children:"No 3D preview"}),t.fit?(0,fr.jsx)(Cc,{state:t.fit.state,v:t.fit}):null')]:
    rep(a, b)
# the build summary's fit counts: four columns, and a line naming the parts that won't fit or need checking
rep('(0,Mn.jsx)("div",{className:"grid grid-cols-3 gap-2",children:["CONFIRMED","UNVERIFIED","INCOMPATIBLE"].map(d=>(0,Mn.jsxs)("div",{className:"rounded-md border border-ink-600 px-2.5 py-2",children:[(0,Mn.jsx)("p",{className:xe("gs-num text-2xl font-semibold",d==="CONFIRMED"?"text-ok":d==="UNVERIFIED"?"text-warn":"text-bad"),children:u[d]}),(0,Mn.jsx)("p",{className:"mt-0.5 font-display text-[11px] font-semibold uppercase tracking-[0.1em] text-fog-400",children:d==="CONFIRMED"?"Documented":d==="UNVERIFIED"?"Unverified":"No fit"})]},d))}),u.UNVERIFIED>0?(0,Mn.jsxs)("p",{className:"mt-2 text-xs leading-relaxed text-warn",children:[u.UNVERIFIED===1?"One part has":`${u.UNVERIFIED} parts have`," ","no documented fit on this firearm. Ask the retailer or manufacturer to confirm before you buy."]}):null',
    'gsxH(GsxFitSummary,{lines:i})')
# the stats chip over the 3D view
rep('l=s.UNVERIFIED+s.INCOMPATIBLE,c=Ze.getState()', 'l=gsxFitToCheck(n),c=Ze.getState()')
rep('l?(0,Ir.jsxs)("span",{className:"text-warn",children:[" \\xB7 ",l," to check"]}):null', 'l?gsxFitChipNote(n):null')
# the first-visit tour's "What the fit labels mean": the four answers
rep('oPt=[{state:"CONFIRMED",text:"A source says it fits this firearm."},{state:"UNVERIFIED",text:"Also called Check fit. No source confirms it yet, so ask before you buy."},{state:"INCOMPATIBLE",text:"A source says it will not fit."}]',
    'oPt=[{state:"CONFIRMED",text:"A source says it fits this firearm: the maker lists it for this gun, or the gun comes with it."},{state:"UNVERIFIED",k:"should",v:{state:"UNVERIFIED",gsxLevel:"should"},text:"Both use the same standard mount, such as a Picatinny rail or a 1/2x28 thread, but no maker page confirms this exact pair."},{state:"UNVERIFIED",text:"Nothing on file says either way, so ask the seller or the maker before you buy."},{state:"INCOMPATIBLE",text:"A source, the gun\'s own size or another part on the build rules it out."}]')
rep('children:[(0,vb.jsx)(Cc,{state:t.state}),(0,vb.jsx)("span",{className:"text-[13px] leading-snug text-fog-300",children:t.text})]},t.state))',
    'children:[(0,vb.jsx)(Cc,{state:t.state,v:t.v}),(0,vb.jsx)("span",{className:"text-[13px] leading-snug text-fog-300",children:t.text})]},t.k||t.state))')
# the desktop stats chip (kVe) counts the same way; parts that won't fit show in red ahead of the ones to check
rep('counts:l,allSourced:c,base:u}=T4(e,r),d=l.UNVERIFIED+l.INCOMPATIBLE;', 'counts:l,allSourced:c,base:u}=T4(e,r),d=gsxFitToCheck(i),gfx=gsxFitTally(i);')
rep('(0,qr.jsxs)("span",{className:"flex items-center gap-1.5 text-xs text-warn",children:[(0,qr.jsx)("span",{className:"h-1.5 w-1.5 rounded-full bg-warn","aria-hidden":"true"}),d," to check"]})',
    '(0,qr.jsxs)("span",{className:xe("flex items-center gap-1.5 text-xs",gfx.no.length?"text-bad":"text-warn"),children:[(0,qr.jsx)("span",{className:xe("h-1.5 w-1.5 rounded-full",gfx.no.length?"bg-bad":"bg-warn"),"aria-hidden":"true"}),gfx.no.length?gfx.no.length+" won\\u2019t fit"+(gfx.check.length?", "+gfx.check.length+" to check":""):d+" to check"]})')

# ---------- one way to change parts (2026-12-28, Dominic: "make the tabs and all the stuff you need to click on more
# user friendly and organized"; real_pick.js gsxPkGroup): the desktop part tabs and the phone's "Choose what to change"
# cards open the picture picker on their group (a group with nothing to choose there keeps the list drawer), and
# "Finish" is called "Colors", as the picker calls it
rep('onClick:()=>{let d=Ze.getState();l.id==="firearm"?d.setBrowserOpen(!d.browserOpen):d.setDrawer(u?null:{kind:"group",group:l.id,slot:null})}',
    'onClick:()=>{let d=Ze.getState();l.id==="firearm"?d.setBrowserOpen(!d.browserOpen):gsxPkGroup(l.id)||d.setDrawer(u?null:{kind:"group",group:l.id,slot:null})}')
rep('onClick:()=>o.id==="firearm"?r.setBrowserOpen(!0):r.setDrawer({kind:"group",group:o.id,slot:null})',
    'onClick:()=>o.id==="firearm"?r.setBrowserOpen(!0):gsxPkGroup(o.id)||r.setDrawer({kind:"group",group:o.id,slot:null})')
rep('{id:"finish",label:"Finish",short:"Finish"}', '{id:"finish",label:"Colors",short:"Colors"}')

# ---------- how it works (2026-12-28, Dominic: "look at the recent reels i saved on ig ... use what they have that i
# dont and add it here as features"; code in real_how.js): a guided walk through one firing cycle on the 3D stage.
# The stage mounts it next to the picker; each part's frame loop asks it where the part sits (the carrier, slide,
# bolt, pump, lever, cylinder or barrels moving through the cycle, set directly while it moves); gsxLook fades the
# parts a step doesn't light and keeps a step's solid parts out of the x-ray look; the camera gets a framing for
# several parts at once (tr.gsxFrame).
rep('gsxPkStage(t,e),', 'gsxPkStage(t,e),gsxHwStage(t,e),')
rep('let E=C+f.current*.14,Q=gsxEx(t,E),I=t.at[0]+Q[0],P=t.at[1]+Q[1],L=t.at[2]+Q[2];h.current?(T.position.x=',
    'let E=C+f.current*.14,Q=gsxEx(t,E),__w=gsxHwOff(T,t),I=t.at[0]+Q[0]+__w[0],P=t.at[1]+Q[1]+__w[1],L=t.at[2]+Q[2]+__w[2];h.current&&!__w[3]?(T.position.x=')
rep('var xr = !!st.gsxXray && !!p.__gsxShell;', 'var xr = !!st.gsxXray && !!p.__gsxShell && !gsxHwSolid(p);')
rep('var d = st.gsxXray || st.selected === p.key || st.hovered === p.key ? 0 : gsxDimAmt(p, st.explode);',
    'var d = gsxHwDim(p); if (d < 0) d = st.gsxXray || st.selected === p.key || st.hovered === p.key ? 0 : gsxDimAmt(p, st.explode);')
rep('tr.fit=()=>{lu(),S(!0)},tr.orbit=',
    'tr.fit=()=>{lu(),S(!0)},tr.gsxFrame=(K2,V2,E2,H2)=>{let P2=y.current.parts.filter(I2=>K2.indexOf(I2.key)>=0);if(!P2.length)return!1;lu();let U2=new Kr;for(let I2 of P2)U2.union(i0(I2,ue.getState().explode));if(H2)U2.min.y=Math.max(U2.min.y,U2.max.y-H2);U2.expandByScalar(E2!=null?E2:Math.max(16,Math.min(42,44-U2.getSize(new G).length()*.06)));b([U2],!0,V2,.14);h.current=!0;m.current=null;return!0},tr.orbit=')
rep('tr.fit=()=>{},tr.orbit=()=>{}', 'tr.fit=()=>{},tr.gsxFrame=null,tr.orbit=()=>{}')
# desktop camera-view chips: room for all eight (the last one, X-ray, was cut off at 560 px)
rep('(0,ml.jsx)(cq,{className:"pointer-events-auto max-w-[min(560px,60vw)]"})', '(0,ml.jsx)(cq,{className:"pointer-events-auto gsx-cq-wide"})')
# the walk's camera framing survives a card resize, a window resize and the explode reset
rep('tr.onInsets=()=>{d.current||h.current&&m.current&&k(m.current)||S(!0)}', 'tr.onInsets=()=>{d.current||gsxHwReframe()||h.current&&m.current&&k(m.current)||S(!0)}')
rep('(0,Ef.useEffect)(()=>{d.current||h.current&&m.current&&k(m.current)||S(!0)},[o,a.width,a.height])', '(0,Ef.useEffect)(()=>{d.current||gsxHwReframe()||h.current&&m.current&&k(m.current)||S(!0)},[o,a.width,a.height])')

# ---------- build check (2026-12-28, from the same reels: a 3D design app that tests a part against its limits, each
# test with a value, a limit and a pass or fail; code in real_check.js). The stage mounts it after the walkthrough;
# gsxLook fades the parts a picked test is not about.
rep('gsxPkStage(t,e),gsxHwStage(t,e),', 'gsxPkStage(t,e),gsxHwStage(t,e),gsxCkStage(t,e),')
rep('var d = gsxHwDim(p); if (d < 0) d = st.gsxXray', 'var d = gsxHwDim(p); if (d < 0) d = gsxCkDim(p); if (d < 0) d = st.gsxXray')
# the check's framing survives a window resize and the explode reset too
rep('tr.onInsets=()=>{d.current||gsxHwReframe()||', 'tr.onInsets=()=>{d.current||gsxHwReframe()||gsxCkReframe()||')
rep('(0,Ef.useEffect)(()=>{d.current||gsxHwReframe()||', '(0,Ef.useEffect)(()=>{d.current||gsxHwReframe()||gsxCkReframe()||')
# ... and a camera view chip, another firearm, or parts that change the gun's size (the base fit keeps its target
# inside the gun's box, which would sink the gun behind the phone panel)
rep('S(T,s.name==="hero"?x():TKe[s.name])},[s,u])', 'gsxCkReframe(s.name==="hero"?x():TKe[s.name])||S(T,s.name==="hero"?x():TKe[s.name])},[s,u])')
rep('(Math.abs(T-E.w)/E.w>.05||Math.abs(C-E.h)/E.h>.22)&&S(!0)},[t])', '(Math.abs(T-E.w)/E.w>.05||Math.abs(C-E.h)/E.h>.22)&&(gsxCkReframe()||S(!0))},[t])')

# ---------- catalog wording (12-30)
# S&W's M&P9 M2.0 3.6 Inch Optics Ready Compact (item 13571) is the compact frame: S&W's photos show the compact grip,
# and the entry itself lists 15 rounds. Its summary said a full-size grip.
rep('summary:"Shorter-barrel Compact M&P9 M2.0 on a full-size grip with swappable back straps, listed with no thumb safety."',
    'summary:"Compact M&P9 M2.0 with the shorter 3.6-inch barrel on the compact grip, with swappable back straps, listed with no thumb safety."')
# S&W's page for the M&P9 Shield Plus with Threaded Barrel (item 14095, read 12-30): "OPTIC READY: YES", "SIGHTS: NIGHT
# SIGHTS", "10, 13, and 15 Round Magazine included" (three magazines, not a choice of one)
rep('summary:"Shield Plus with a longer threaded barrel and magazine options of 10, 13 and 15 rounds."',
    'summary:"Shield Plus with a longer threaded barrel, an optics-ready slide and night sights, sold with 10, 13 and 15-round magazines."')
# S&W's M&P380 Shield EZ pages (read 12-30): "ACTION: INTERNAL HAMMER FIRED", as the 9mm EZ's entry already says. The
# generic entry had no action line.
rep('$n("smith-wesson-mp380-shield-ez","M&P380 Shield EZ","S&W M&P Shield EZ","handgun.striker",void 0,".380 ACP")',
    '{...$n("smith-wesson-mp380-shield-ez","M&P380 Shield EZ","S&W M&P Shield EZ","handgun.striker",void 0,".380 ACP"),action:"Internal hammer-fired semi-automatic"}')
