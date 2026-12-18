rep('(0,ji.useEffect)(()=>(t.background=gsxStudioBg(gz.width,gz.height,m2,ra),()=>{t.background=null}),[t,gk])','(0,ji.useEffect)(()=>(t.background=gsxStudioBg(gz.width,gz.height,m2,ra,a),()=>{t.background=null}),[t,gk,a])')
rep('NKe=fA,uCt=Cf.NEUTRAL,','NKe=6,uCt=Cf.AGX,')
rep('b=(M,T,C,E=.07)=>{','b=(M,T,C,E=.13)=>{')
rep('iCt=[{at:[0,9,1],size:[16,9],rgb:[3.9,3.75,3.5]},{at:[0,5.2,9.5],size:[22,1.5],rgb:[6.2,6.1,5.9]},{at:[0,-1.4,10],size:[22,.7],rgb:[4.2,4.7,5.6]},{at:[0,2.8,-10],size:[24,1.7],rgb:[4.6,4.9,5.4]},{at:[0,.6,12],size:[28,9],rgb:[2.4,2.4,2.5],gradient:!0},{at:[12,2.5,1.5],size:[6,7],rgb:[1.6,1.45,1.25]},{at:[-12,2.5,1.5],size:[6,7],rgb:[1.1,1.25,1.45]},{at:[0,-8,0],size:[30,30],rgb:[.12,.12,.125]},{at:[0,-4.6,8.5],size:[26,3],rgb:[0,0,0],flag:!0},{at:[0,-3.2,-8.5],size:[26,3.4],rgb:[0,0,0],flag:!0}],dfe=.08',
    'iCt=[{at:[0,9,1],size:[16,9],rgb:[4.6,4.45,4.2]},{at:[0,5.2,9.5],size:[22,1.5],rgb:[4.4,4.3,4.1]},{at:[0,-1.4,10],size:[22,.7],rgb:[1.6,1.8,2.1]},{at:[0,2.8,-10],size:[24,1.7],rgb:[5.2,5.3,5.6]},{at:[0,.6,12],size:[28,9],rgb:[.7,.7,.72],gradient:!0},{at:[12,2.5,1.5],size:[6,7],rgb:[1.3,1.18,1.0]},{at:[-12,2.5,1.5],size:[6,7],rgb:[.8,.9,1.05]},{at:[0,-8,0],size:[30,30],rgb:[.05,.05,.05]},{at:[0,-4.6,8.5],size:[26,3],rgb:[0,0,0],flag:!0},{at:[0,-3.2,-8.5],size:[26,3.4],rgb:[0,0,0],flag:!0}],dfe=.035')
rep('zKe=1,OKe=1.9','zKe=1,OKe=1.6')
rep('contact:{value:.85},ambient:{value:.8}','contact:{value:.55},ambient:{value:.45}')
# refits keep the camera's intended angles: setTarget keeps the old position, so without this every
# refit during the explode tilted the view a little more (on phones, with a sheet open, to top-down)
rep('I.normalizeRotations();let B=I.azimuthAngle,F=I.polarAngle;','I.normalizeRotations();let B=I._sphericalEnd?.theta??I.azimuthAngle,F=I._sphericalEnd?.phi??I.polarAngle;')
rep('I.setTarget(O.x,O.y,O.z,T),I.dollyTo(st,T),C&&I.rotateTo(B,F,T),st}','I.setTarget(O.x,O.y,O.z,T),I.dollyTo(st,T),I.rotateTo(B,F,T),st}')
rep('VD=[{id:"hero",label:"Hero"}','VD=[{id:"hero",label:"Studio"}')
