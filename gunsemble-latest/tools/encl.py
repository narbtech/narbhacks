# print the enclosing named function around a marker: encl.py "<marker>" [maxchars]
import os,sys,re
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import jsx
S=jsx.load()
mk=sys.argv[1]; mx=int(sys.argv[2]) if len(sys.argv)>2 else 20000
i=S.find(mk); assert i>=0,'marker not found'
# walk back over 'function NAME(' candidates and pick the innermost one that encloses i
best=None
for m in re.finditer(r'function ([A-Za-z0-9_$]+)\(', S[max(0,i-400000):i]):
    st=max(0,i-400000)+m.start()
    p=S.find('(',st); pe=jsx._match(S,p,'(',')'); b=S.find('{',pe); be=jsx._match(S,b,'{','}')
    if be>i: best=(st,be,m.group(1))
print('ENCL',best[2],best[0],best[1],best[1]-best[0])
print(S[best[0]:min(best[1]+1,best[0]+mx)])
