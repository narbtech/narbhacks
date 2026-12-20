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
rep('polymer:t=>({color:O7(t,B7),metalness:0,roughness:.58,normal:"stipple",normalScale:.3,specularIntensity:.75,sheen:.25,sheenRoughness:.55,sheenColor:"#6b6e73"})',
    'polymer:t=>({color:O7(t,B7),metalness:0,roughness:.6,normal:"stipple",normalScale:.34,specularIntensity:.7,sheen:.22,sheenRoughness:.6,sheenColor:"#62656a"})')
# wood: real grain texture and an oil finish
rep('walnut:()=>Qu(ose("walnut"),300,150)', 'walnut:()=>Qu(gsxWood("walnut"),300,150)')
rep('birch:()=>Qu(ose("birch"),300,150)', 'birch:()=>Qu(gsxWood("birch"),300,150)')
rep('wood:(t,e,r)=>({color:svt(t),metalness:0,roughness:.55,albedo:e,normal:"woodNormal",normalScale:.4,rough:"woodRough",clearcoat:r,clearcoatRoughness:.3})',
    'wood:(t,e,r)=>({color:svt(t),metalness:0,roughness:.5,albedo:e,normal:"woodNormal",normalScale:.05,rough:"woodRough",clearcoat:r,clearcoatRoughness:.22})')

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

# ---------- area-weighted crease normals: big flat faces stay flat next to small bevel facets (no more diagonal
# shading bands across receivers, slides and frames); bevels and curves still blend smoothly
rep('let o=Math.cos(e),s=(1+1e-10)*100,l=a/3,c=new Float64Array(l*3);', 'let o=Math.cos(e),s=(1+1e-10)*100,l=a/3,c=new Float64Array(l*3),gA=new Float64Array(l*3);')
rep('c[3*v+0]=ie*oe,c[3*v+1]=Me*oe,c[3*v+2]=me*oe}', 'c[3*v+0]=ie*oe,c[3*v+1]=Me*oe,c[3*v+2]=me*oe,gA[3*v]=ie,gA[3*v+1]=Me,gA[3*v+2]=me}')
rep('M*K+T*ne+C*ie>o&&(L+=K,O+=ne,B+=ie)', 'M*K+T*ne+C*ie>o&&(L+=gA[j],O+=gA[j+1],B+=gA[j+2])')
hook('Sht', 'gsxAfg')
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
rep('ovt={grain:', 'ovt={knurl:()=>{let fr=x=>x-Math.floor(x),r=Y1(256,(n,a)=>{let i=fr(9*(a+n))*2-1,o=fr(9*(a-n))*2-1;return 1-Math.max(Math.abs(i),Math.abs(o))});return Qu(j1(256,r,2.6),9)},scroll:()=>Qu(j1(512,gsxScrollField(512),1),46),scrollTone:()=>{let h=gsxScrollField(512),r=new Float32Array(h.length);for(let i=0;i<h.length;i++)r[i]=.62+.38*h[i];return Qu(ise(512,r,!0),46)},check:()=>{let fr=x=>x-Math.floor(x),r=Y1(256,(n,a)=>{let i=fr(11*a-4*n)*2-1,o=fr(11*a+4*n)*2-1;return 1-Math.max(Math.abs(i),Math.abs(o))});return Qu(j1(256,r,3.4),18)},grain:')
rep('function fvt(t,e){let r=e.id;', 'function fvt(t,e){if(t==="furnitureCheck"){let b=fvt("furniture",e);return{...b,normal:"check",normalScale:.95,roughness:Math.min(.86,(b.roughness??.5)+.14),clearcoat:0,rough:void 0}}if(t==="receiverEngr"){let b=fvt("receiver",e);return{...b,normal:"scroll",normalScale:.85,albedo:b.albedo||"scrollTone"}}let r=e.id;')
rep('return new U().add(r,Zr(f),Zr(m))', 'return new U().add(r==="furniture"?"furnitureCheck":r,Zr(f)).add(r,Zr(m))')
rep('let m=new y2(new b2(h,!0,"centripetal"),72,.6,5,!0)', 'let m=new y2(new b2(h,!0,"centripetal"),72,.42,5,!0)')
# ---------- break-action receiver: the side panel inside the engraved border carries scroll engraving (cut lines with
# bright-cut shading, darker in the cuts); the oval stays polished.
rep('for(let C of[S,x,v]){let E=q(C,Math.min(M,T),Math.max(M,T),.22,1);a.add("receiver",iLe(E,o))}', 'for(let C of[S,x,v]){let E=q(C,Math.min(M,T),Math.max(M,T),.22,1);a.add(C===x?"receiverEngr":"receiver",iLe(E,o))}')
# ---------- hammer-fired pistol: flat band trigger guard filleted into the dust cover (real_hammer.js)
hook('ibt','gsxHammerGuard')
# ---------- single-action revolver frame: filleted solid with strap guard (real_revolver.js)
hook('zCe','gsxRevSaFrame')

# ---------- single-action hammer: hooked spur with a knurled thumb piece (real_revolver.js); knurl material
rep('steelBright:{color:"#a3a7ac",metalness:1,roughness:.24,normal:"brushed",normalScale:.05,anisotropy:.35,anisotropyRotation:lX},stainless:gi.stainless(!1)',
    'steelBright:{color:"#a3a7ac",metalness:1,roughness:.24,normal:"brushed",normalScale:.05,anisotropy:.35,anisotropyRotation:lX},steelCheck:{...gi.phosphate("#484a4a"),normal:"knurl",normalScale:1,roughness:.7},stainless:gi.stainless(!1)')
rep('var GSX_METAL = { steel: 1, steelBright: 1,', 'var GSX_METAL = { steel: 1, steelCheck: 1, steelBright: 1,')
hook('ECe','gsxRevHammerAll')
# ---------- pistol-caliber carbine lower: moulded SDF solid with a slim guard and flared, textured well (real_pcc.js)
hook('IPe','gsxPccLower')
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
# ---------- the backdrop: the glow sits below the gun, darker behind its top edge and in the corners; faint, soft contours
rep('var cx = W * 0.5, cy = H * (aspect >= 1 ? 0.56 : 0.5), R = Math.max(W, H) * 0.78;', 'var cx = W * 0.5, cy = H * (aspect >= 1 ? 0.6 : 0.54), R = Math.max(W, H) * 0.78;')
rep('g.fillStyle = "#0a0a0a"; g.fillRect(0, 0, W, H);', 'g.fillStyle = "#090909"; g.fillRect(0, 0, W, H);')
rep('rg.addColorStop(0, "#363633"); rg.addColorStop(0.16, "#2e2e2c"); rg.addColorStop(0.36, "#20211f");', 'rg.addColorStop(0, "#2a2a28"); rg.addColorStop(0.12, "#262624"); rg.addColorStop(0.32, "#171716");')
rep('rg.addColorStop(0.62, "#141514"); rg.addColorStop(1, "#0a0b0a");', 'rg.addColorStop(0.6, "#0e0e0d"); rg.addColorStop(1, "#090909");')
rep('lg.strokeStyle = "rgba(236,230,214,1)"; lg.lineWidth = Math.max(1, W / 1500); lg.stroke();', 'lg.strokeStyle = "rgba(236,230,214,1)"; lg.lineWidth = Math.max(1, W / 1500) * 2.8; lg.globalAlpha = 0.35; lg.stroke(); lg.lineWidth = Math.max(1, W / 1500) * 1.1; lg.globalAlpha = 0.7; lg.stroke(); lg.globalAlpha = 1;')
rep('mg.addColorStop(0, "rgba(0,0,0,0.115)"); mg.addColorStop(0.35, "rgba(0,0,0,0.085)"); mg.addColorStop(1, "rgba(0,0,0,0.04)");', 'mg.addColorStop(0, "rgba(0,0,0,0.018)"); mg.addColorStop(0.3, "rgba(0,0,0,0.028)"); mg.addColorStop(0.65, "rgba(0,0,0,0.038)"); mg.addColorStop(1, "rgba(0,0,0,0.034)");')
rep('lut = comp ? gsxAgxInverseLut() : null;', 'lut = comp ? gsxPrBgLut(gsxAgxInverseLut()) : null;')
rep('camera:{fov:26,near:.05,far:400,position:[6,3,14]}', 'camera:{fov:GSX_PR.fov,near:.05,far:400,position:[6,3,14]}')
