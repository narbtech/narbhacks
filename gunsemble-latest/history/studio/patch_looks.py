# pass 2: dim the lower while the upper lifts, x-ray, pop-up callouts
rep('Vc((k,M)=>{let T=e.current;if(!T)return;let C=ue.getState().explode;',
    'Vc((k,M)=>{let T=e.current;if(!T)return;gsxLook(T,t);let C=ue.getState().explode;')
# callout layout: whole placement loop replaced by gsxTags
import re as _re
_i=src.index('let M=[];for(let I of k){let P=i.current.get(I);if(!P)continue;let L=x.get(I);')
_j=src.index('M.push(W),u(P,W[0],W[1])}',_i)+len('M.push(W),u(P,W[0],W[1])}')
rep(src[_i:_j],'gsxTags({parts:t,order:k,els:i.current,anchors:x,st:v,cam:w,W:b,H:S,clear:h(),v3:l,hide:c,root:s.current});')
rep('.concat([(0,Tf.jsx)(gsxCwChip,{big:e},"gsx-cw")])','.concat([(0,Tf.jsx)(gsxCwChip,{big:e},"gsx-cw"),(0,Tf.jsx)(gsxXrayChip,{big:e},"gsx-xr")])')
rep('(0,Ln.jsx)(gsxCwTool,{}),','(0,Ln.jsx)(gsxCwTool,{}),(0,Ln.jsx)(gsxXrayTool,{}),')
rep('function AVe({stage:t,compact:e}){let r=ue(h=>h.spin),','function AVe({stage:t,compact:e}){let gx=ue(h=>!!h.gsxXray),r=ue(h=>h.spin),')
rep('children:"Part labels"}),','children:"Part labels"}),(0,qr.jsx)(F4,{checked:gx,onCheckedChange:()=>gsxSetXray(!gx),children:"X-ray view"}),')
