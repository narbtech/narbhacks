import json,sys,re
# usage: extract.py chunkfile outfile -> prints offset,next_offset,total_lines
d=json.load(open(sys.argv[1]))
meta=None;doc=None
for x in d:
    t=x['text']
    if t.startswith('{"notice"'):
        meta=json.loads(t)
    m=re.match(r'<(untrusted-document-[0-9a-f]+)>',t)
    if m:
        tag=m.group(1)
        end='</'+tag+'>'
        assert t.endswith(end)
        doc=t[len(m.group(0)):-len(end)]
open(sys.argv[2],'w',encoding='utf-8').write(doc)
print(meta['offset'],meta.get('next_offset'),meta['total_lines'],len(doc),doc.count('\n'))
