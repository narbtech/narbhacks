s=open('/home/user/gs/live/index.html',encoding='utf-8').read()
css=open('/home/user/gs/src/studio.css',encoding='utf-8').read()
anchor='<div id="gunsemble" class="gs-root">'
assert s.count(anchor)==1
s=s.replace(anchor,css+anchor)
open('/home/user/gs/work/index.html','w',encoding='utf-8').write(s)
print('html ok')
