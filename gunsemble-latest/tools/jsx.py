import os,re,sys
S=None
# default: the base build that tools/build.py patches (gunsemble-latest/base/app.js)
BASE_APP=os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),'base','app.js')
def load(path=BASE_APP):
    global S
    S=open(path,encoding='utf-8').read()
    return S
def _match(s,k,open_c,close_c):
    d=0; instr=None
    while k<len(s):
        c=s[k]
        if instr:
            if c=='\\': k+=2; continue
            if c==instr: instr=None
        else:
            if c in '"\'`': instr=c
            elif c==open_c: d+=1
            elif c==close_c:
                d-=1
                if d==0: return k
        k+=1
    return -1
def func(name,s=None):
    s=s or S
    i=s.find('function %s('%name)
    if i<0: return None
    p=s.find('(',i)
    pe=_match(s,p,'(',')')
    b=s.find('{',pe)
    be=_match(s,b,'{','}')
    return s[i:be+1]
if __name__=='__main__':
    load()
    for n in sys.argv[1:]:
        f=func(n)
        print(f if f else 'NOTFOUND '+n)
        print()
