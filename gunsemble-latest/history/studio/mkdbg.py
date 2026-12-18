import sys
s=open('/home/user/gs/work/app.js',encoding='utf-8').read()
a='function VKe(){'
assert s.count(a)==1
s=s.replace(a,'function VKe(){window.__gs={ue,tr,lu};')
open('/home/user/gs/var/dbg/app.js','w',encoding='utf-8').write(s)
open('/home/user/gs/var/dbg/index.html','w',encoding='utf-8').write(open('/home/user/gs/work/index.html',encoding='utf-8').read())
print('dbg ok')
