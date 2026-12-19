# Fit a downloaded optic model (USD/USDZ export, e.g. from Sketchfab) to Gunsemble's part frame and write a GLB.
#
# usage: usd2glb_fit.py <model id> <in.usdc> <texture dir> <out.glb>
#
# Part frame (what the app's optic parts use): millimetres, x toward the muzzle, y up, z to the gun's right;
# y = 0 is the top of the rail the optic clamps to. Every mesh is moved into that frame, then the meshes are merged
# by what they are made of, and each merged mesh gets a material named gsx:<key>[:<variant>] that the app swaps
# for its own studio material (black hard-coat, steel, rubber, glass, the reticle's red). Decal maps (logos, dial
# markings, labels) are laid onto the hard-coat colour here, so they read right as the colour map of a white
# material. Untextured groups get box texture coordinates in mm/64, the same scale as the app's own parts.
import sys, json, struct, io, os, re
import numpy as np
from PIL import Image
from pxr import Usd, UsdGeom, UsdShade

FITS = {
    # NIXO (nixo_design), "( FREE ) EOTECH HWS EXPS3(TM) Holographic Sight", CC BY 4.0,
    # https://sketchfab.com/3d-models/free-eotech-hws-exps3tm-holographic-sight-9067cce773a84154ae7dcd4e09430df5
    # Model units: y up, front (battery) at -z, window at +z, the right side (dials, battery cap, QD lever) at +x.
    # Scale: EOTech's catalog gives 3.8 x 2.3 x 2.9 in (L x W x H); the model is 59.0 x 37.2 x 46.0 units, so the
    # mean of the length and height ratios, 1.619 mm per unit (length 95.5 mm, height 74.5, width 60.2).
    'exps3': {
        'scale': 1.619,
        'rail_top_y': 83.8,   # model mm: the ceiling of the rail channel under the base (measured on a section)
        'axis_x': 1.83,       # model mm: the reticle's centre across the sight
        'centre_x': 1.7,      # part mm: lengthwise centre of the app's own drawn EXPS3, kept so it seats the same
        'classes': [
            (r'^Emissive_White', 'red', False),
            (r'^Glass_', 'glass', False),
            (r'^Rubber__', 'rubber', 'normal'),
            (r'^scope3__', 'rubber', False),
            (r'^Rusty_Scratched_Steel', 'steel', False),
            (r'^Hard_Rough_Plastic', 'black', False),
            (r'^Physically_Based__188___(5|6|4__2|4__3)$', 'black', 'decal'),
            (r'^Physically_Based', 'black', False),
        ],
    },
}
HARDCOAT = (0x1d, 0x1e, 0x21)  # sRGB: the app's black hard-coat (GSX_PR_FAM.hardcoatM.c)
FALLBACK = {  # used only if the app's material swap does not run: a plain look close to the app's
    'black': dict(c=HARDCOAT, r=0.42, m=0.0), 'steel': dict(c=(0x3a, 0x3b, 0x39), r=0.8, m=0.0),
    'rubber': dict(c=(0x26, 0x26, 0x28), r=0.87, m=0.0), 'polymer': dict(c=(0x2c, 0x2c, 0x2e), r=0.64, m=0.0),
    'glass': dict(c=(0x10, 0x14, 0x18), r=0.04, m=0.0, a=0.35), 'red': dict(c=(0xff, 0x20, 0x10), r=0.5, m=0.0, e=1),
}

model, src, texdir, out = sys.argv[1], sys.argv[2], sys.argv[3], sys.argv[4]
F = FITS[model]
st = Usd.Stage.Open(src)
mpu = UsdGeom.GetStageMetersPerUnit(st) or 0.01
assert UsdGeom.GetStageUpAxis(st) == 'Y'

def lin(c8):
    c = np.array(c8, dtype=np.float64) / 255.0
    return [float(x) for x in np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)]

def surface(mat):
    for c in Usd.PrimRange(mat.GetPrim()):
        if c.IsA(UsdShade.Shader) and UsdShade.Shader(c).GetIdAttr().Get() == 'UsdPreviewSurface':
            return UsdShade.Shader(c)
    return None

def tex_of(sh, name):
    i = sh.GetInput(name) if sh else None
    if not i: return None
    s = i.GetConnectedSources()[0]
    if not s: return None
    f = UsdShade.Shader(s[0].source.GetPrim()).GetInput('file').Get()
    return os.path.basename(str(f.path)) if f else None

mats = {}
for p in st.Traverse():
    if p.IsA(UsdShade.Material):
        sh = surface(UsdShade.Material(p))
        mats[str(p.GetPath())] = dict(name=p.GetName(), color=tex_of(sh, 'diffuseColor'), normal=tex_of(sh, 'normal'))

def classify(name):
    for rx, key, keep in F['classes']:
        if re.search(rx, name): return key, keep
    raise Exception('no class for material ' + name)

# ---- gather meshes in model mm
raw = []
xc = UsdGeom.XformCache()
for p in st.Traverse():
    if not p.IsA(UsdGeom.Mesh) or UsdGeom.Imageable(p).ComputeVisibility() == 'invisible': continue
    m = UsdGeom.Mesh(p)
    pts = np.array(m.GetPointsAttr().Get(), dtype=np.float64)
    fvc = np.array(m.GetFaceVertexCountsAttr().Get()); fvi = np.array(m.GetFaceVertexIndicesAttr().Get())
    assert (fvc == 3).all(), 'non-triangle faces in ' + str(p.GetPath())
    M = np.array(xc.GetLocalToWorldTransform(p)).reshape(4, 4)  # row vectors: p' = p M
    P = (np.c_[pts, np.ones(len(pts))] @ M)[:, :3] * mpu * 1000.0
    pv = UsdGeom.PrimvarsAPI(p)
    nv = pv.GetPrimvar('normals')
    if nv and nv.HasValue():
        N = np.array(nv.Get(), dtype=np.float64); ni = nv.GetIndices(); interp = nv.GetInterpolation()
    else:
        N = np.array(m.GetNormalsAttr().Get() or [], dtype=np.float64); ni = None; interp = m.GetNormalsInterpolation()
    if ni is not None and len(ni): N = N[np.array(ni)]
    if interp == 'faceVarying': Nf = N
    elif interp in ('vertex', 'varying'): Nf = N[fvi]
    else: raise Exception('normals interpolation ' + str(interp) + ' in ' + str(p.GetPath()))
    Nf = Nf @ np.linalg.inv(M[:3, :3]).T
    sv = pv.GetPrimvar('st'); UV = None
    if sv and sv.HasValue():
        S = np.array(sv.Get(), dtype=np.float64); si = sv.GetIndices()
        if si is not None and len(si): S = S[np.array(si)]
        UV = S if sv.GetInterpolation() == 'faceVarying' else S[fvi]
    rel = p.GetRelationship('material:binding'); tg = rel.GetTargets() if rel else []
    mat = mats[str(tg[0])]
    raw.append(dict(name=p.GetName(), mat=mat, P=P[fvi], N=Nf, UV=UV, ds=bool(m.GetDoubleSidedAttr().Get())))

# ---- the fit: model mm -> part mm (a turn of -90 degrees about y, then scale and shift)
allP = np.concatenate([r['P'] for r in raw])
lo, hi = allP.min(0), allP.max(0)
s = F['scale']
oz = -s * F['axis_x']
oy = -s * F['rail_top_y']
ox = F['centre_x'] + s * (lo[2] + hi[2]) / 2
def to_part(P): return np.c_[-s * P[:, 2] + ox, s * P[:, 1] + oy, s * P[:, 0] + oz]
def to_part_n(N):
    n = np.c_[-N[:, 2], N[:, 1], N[:, 0]]
    return n / np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-12)

groups = {}
for r in raw:
    key, keep = classify(r['mat']['name'])
    var = ''
    if keep == 'decal' and r['mat']['color']: var = 'decal' + re.sub(r'\D', '', r['mat']['color'].split('_')[-2])[-4:]
    if keep == 'normal' and r['mat']['normal']: var = 'n' + re.sub(r'\D', '', r['mat']['normal'].split('_')[-2])
    g = groups.setdefault((key, var), dict(key=key, var=var, mat=r['mat'], keep=keep if var else False, parts=[], names=[], ds=False))
    g['parts'].append(r); g['names'].append(r['name']); g['ds'] = g['ds'] or r['ds']

def box_uv(P, N):
    a = np.abs(N); uv = np.empty((len(P), 2))
    sx = (a[:, 0] >= a[:, 1]) & (a[:, 0] >= a[:, 2]); sy = ~sx & (a[:, 1] >= a[:, 2]); sz = ~sx & ~sy
    uv[sx] = np.c_[P[sx, 2], P[sx, 1]]; uv[sy] = np.c_[P[sy, 0], P[sy, 2]]; uv[sz] = np.c_[P[sz, 0], P[sz, 1]]
    return uv / 64.0

# ---- glTF
bin_parts = []
def add_bin(b):
    off = sum(len(x) for x in bin_parts); bin_parts.append(b + b'\x00' * ((4 - len(b) % 4) % 4)); return off, len(b)
gl = {'asset': {'version': '2.0', 'generator': 'gunsemble usd2glb_fit'}, 'scenes': [{'nodes': []}], 'scene': 0,
      'nodes': [], 'meshes': [], 'materials': [], 'accessors': [], 'bufferViews': [], 'buffers': [], 'images': [], 'textures': [],
      'samplers': [{'magFilter': 9729, 'minFilter': 9987, 'wrapS': 33071, 'wrapT': 33071}]}
def acc(arr, comp, typ, minmax=False, target=None):
    off, ln = add_bin(arr.tobytes())
    bv = {'buffer': 0, 'byteOffset': off, 'byteLength': ln}
    if target: bv['target'] = target
    gl['bufferViews'].append(bv)
    a = {'bufferView': len(gl['bufferViews']) - 1, 'componentType': comp, 'count': int(arr.shape[0]), 'type': typ}
    if minmax: a['min'] = [float(x) for x in arr.min(0)]; a['max'] = [float(x) for x in arr.max(0)]
    gl['accessors'].append(a); return len(gl['accessors']) - 1
def png_tex(im, name):
    b = io.BytesIO(); im.save(b, 'PNG'); off, ln = add_bin(b.getvalue())
    gl['bufferViews'].append({'buffer': 0, 'byteOffset': off, 'byteLength': ln})
    gl['images'].append({'bufferView': len(gl['bufferViews']) - 1, 'mimeType': 'image/png', 'name': name})
    gl['textures'].append({'sampler': 0, 'source': len(gl['images']) - 1}); return len(gl['textures']) - 1

report = []
tris = 0
for (key, var), g in sorted(groups.items()):
    P = np.concatenate([to_part(r['P']) for r in g['parts']]); N = np.concatenate([to_part_n(r['N']) for r in g['parts']])
    if g['keep']:
        UV = np.concatenate([np.c_[r['UV'][:, 0], 1.0 - r['UV'][:, 1]] for r in g['parts']])
    else:
        UV = box_uv(P, N)
    allv = np.c_[P, N, UV].astype(np.float32)
    _, first, inv = np.unique(np.round(allv, 5), axis=0, return_index=True, return_inverse=True)
    V = allv[first]; idx = inv.reshape(-1).astype(np.uint32)
    fb = FALLBACK[key]
    mat = {'name': 'gsx:' + key + (':' + var if var else ''), 'pbrMetallicRoughness': {
        'baseColorFactor': lin(fb['c']) + [fb.get('a', 1.0)], 'metallicFactor': fb['m'], 'roughnessFactor': fb['r']}}
    if fb.get('a', 1.0) < 1: mat['alphaMode'] = 'BLEND'
    if fb.get('e'): mat['emissiveFactor'] = lin(fb['c'])
    if g['ds']: mat['doubleSided'] = True
    if g['keep'] == 'decal':
        im = Image.open(os.path.join(texdir, g['mat']['color'])).convert('RGB')
        a = np.asarray(im, dtype=np.uint16) + np.array(HARDCOAT, dtype=np.uint16)  # paint laid onto the hard-coat
        im = Image.fromarray(np.minimum(a, 255).astype(np.uint8))
        mat['pbrMetallicRoughness']['baseColorTexture'] = {'index': png_tex(im, g['mat']['color'])}
        mat['pbrMetallicRoughness']['baseColorFactor'] = [1, 1, 1, 1]
    if g['keep'] == 'normal':
        im = Image.open(os.path.join(texdir, g['mat']['normal'])).convert('RGB')
        mat['normalTexture'] = {'index': png_tex(im, g['mat']['normal'])}
    gl['materials'].append(mat)
    attrs = {'POSITION': acc(np.ascontiguousarray(V[:, 0:3]), 5126, 'VEC3', True, 34962),
             'NORMAL': acc(np.ascontiguousarray(V[:, 3:6]), 5126, 'VEC3', False, 34962),
             'TEXCOORD_0': acc(np.ascontiguousarray(V[:, 6:8]), 5126, 'VEC2', False, 34962)}
    small = V.shape[0] < 65536
    ia = acc(idx.astype(np.uint16) if small else idx, 5123 if small else 5125, 'SCALAR', False, 34963)
    nm = key + ('.' + var if var else '')
    gl['meshes'].append({'name': nm, 'primitives': [{'attributes': attrs, 'indices': ia, 'mode': 4, 'material': len(gl['materials']) - 1}]})
    gl['nodes'].append({'name': nm, 'mesh': len(gl['meshes']) - 1})
    gl['scenes'][0]['nodes'].append(len(gl['nodes']) - 1)
    tris += len(idx) // 3
    report.append(dict(mesh=nm, tris=len(idx) // 3, verts=int(V.shape[0]), from_meshes=len(g['parts']), ds=g['ds'],
                       box=[[round(float(x), 1) for x in P.min(0)], [round(float(x), 1) for x in P.max(0)]]))

# the numbers the app's aim view and sight-height card read: optical centre, glass, housing (part mm)
red = [r for r in raw if classify(r['mat']['name'])[0] == 'red']
glass = [r for r in raw if classify(r['mat']['name'])[0] == 'glass']
dot = min(red, key=lambda r: np.ptp(r['P'][:, 0]))
ax = to_part(dot['P']).mean(0)
gP = to_part(np.concatenate([r['P'] for r in glass]))
hP = to_part(allP)
info = {'axis': [round(float(x), 2) for x in ax], 'glass': [[round(float(x), 2) for x in gP.min(0)], [round(float(x), 2) for x in gP.max(0)]],
        'box': [[round(float(x), 2) for x in hP.min(0)], [round(float(x), 2) for x in hP.max(0)]], 'tris': tris}
gl['scenes'][0]['extras'] = {'gsx': info}

binb = b''.join(bin_parts)
gl['buffers'] = [{'byteLength': len(binb)}]
js = json.dumps(gl, separators=(',', ':')).encode(); js += b' ' * ((4 - len(js) % 4) % 4)
total = 12 + 8 + len(js) + 8 + len(binb)
with open(out, 'wb') as f:
    f.write(struct.pack('<III', 0x46546C67, 2, total))
    f.write(struct.pack('<II', len(js), 0x4E4F534A)); f.write(js)
    f.write(struct.pack('<II', len(binb), 0x004E4942)); f.write(binb)
for r in report: print(r)
print(json.dumps(info))
print('meshes', len(gl['meshes']), 'tris', tris, 'images', len(gl['images']), 'bytes', total)
