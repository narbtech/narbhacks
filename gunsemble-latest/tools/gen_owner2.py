#!/usr/bin/env python3
"""Round-2 owner data (2026-12-09): builds src/owner2_data.js from research/round2/*.json, research/round3/*.json,
research/round4/*.json, research/round5/loads3.json and research/round6/*.json.

    python3 tools/gen_owner2.py

What it writes (plain data, read by src/owner2_tools.js):
  GSX_SPEC_RECS   researched catalog records for guns that were maker-and-model only (the hook in owner2_hooks.py
                  adds them to the catalog; a researched record replaces a listed one with the same id)
  GSX_SPEC_META   per upgraded gun: must the owner confirm the chamber (c), calibers the maker offers (o), which
                  version the figures are for (f)
  more cartridges, names, SAAMI rules and household mix-ups (merged into the round-1 tables); carts3() adds the third
                  and fourth batches (research/round5/loads3.json, research/round6/loads4.json): the cartridges makers
                  list for researched guns, and recoil rows for round-2 cartridges
  GSX_CARRY       holster-fit facts, hard cases, TSA rules
  GSX_CANS        suppressors: maker's rating, mounts, size; GSX_PITCH_TYP typical thread pitches
  GSX_CTRL        control sides by family (makers' manuals and pages)
Rules: values come only from research records with a source. Anything the QA pass (data:validate-data) found to be
inferred is replaced by what the page states (ACTION_FIX) or left for the owner to confirm (confirm()).
"""
import json, os, re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
R2 = os.path.join(ROOT, 'research', 'round2')
OUT = os.path.join(ROOT, 'src', 'owner2_data.js')
TODAY = '2026-12-09'
J = lambda x: json.dumps(x, separators=(',', ':'), ensure_ascii=False)
load = lambda n: json.load(open(os.path.join(R2, n), encoding='utf-8'))
R3 = os.path.join(ROOT, 'research', 'round3')
load3 = lambda n: json.load(open(os.path.join(R3, n), encoding='utf-8')) if os.path.exists(os.path.join(R3, n)) else {}
R4 = os.path.join(ROOT, 'research', 'round4')
load4 = lambda n: json.load(open(os.path.join(R4, n), encoding='utf-8')) if os.path.exists(os.path.join(R4, n)) else {}
R6 = os.path.join(ROOT, 'research', 'round6')
load6 = lambda n: json.load(open(os.path.join(R6, n), encoding='utf-8')) if os.path.exists(os.path.join(R6, n)) else {}
S = lambda s: {'t': s.get('title') or s['publisher'], 'p': s['publisher'], 'u': s['url']}

# ---------------------------------------------------------------- 1) spec records for listed guns
# QA: these pages do not print the firing mechanism; the helper filled it from the app's type or from memory.
ACTION_FIX = {
    'ruger-lcp-max-manual-safety': 'Semi-automatic', 'ruger-lcp-ii-22-lr': 'Semi-automatic', 'ruger-max-9': 'Semi-automatic',
    'ruger-security-9': 'Semi-automatic', 'ruger-security-9-compact': 'Semi-automatic', 'ruger-ruger-57': 'Semi-automatic',
    'mossberg-mc2c': 'Semi-automatic', 'mossberg-mc2sc': 'Semi-automatic', 'savage-arms-stance': 'Semi-automatic',
    'inland-m1-carbine': 'Semi-automatic', 'savage-arms-impulse-elite-precision': 'Straight-pull bolt-action',
}
# Not used: the page read was for a different model than the catalog entry.
EXCLUDE = {'iwi-masada': 'figures are from the Masada Slim page, a different model'}
# Which version the page's figures describe (from the helper's notes), shown as a spec row.
FIG = {
    'ruger-single-six': 'Model 0661: .17 HMR, 6.5 in barrel', 'ruger-new-vaquero': 'Model 5101: .45 Colt, 5.5 in barrel',
    'ruger-super-redhawk-alaskan': 'Model 5301: .454 Casull', 'ruger-super-wrangler': 'Model 2032 (.22 LR and .22 WMR cylinders)',
    'ruger-wrangler': 'Model 2024', 'ruger-max-9': 'Model 3514', 'ruger-security-9': 'Model 3840, 4 in barrel',
    'ruger-security-9-compact': 'Model 3818', 'ruger-lcp-ii-22-lr': 'Model 13714', 'ruger-lcp-max-manual-safety': 'Model 13766',
    'ruger-ruger-57': 'Model 16412', 'smith-wesson-model-500': '8.38 in barrel version', 'ithaca-model-37': 'Featherlight, 12 gauge, 28 in barrel',
    'mossberg-mvp-patrol': 'Model 27716, 5.56 NATO', 'savage-arms-a22': 'A22 Timber Tactical page (capacity only)',
    'savage-arms-mark-ii': 'Mark II F page (capacity only)', 'accuracy-international-at-x': 'AT-X Mil page',
    'savage-stevens-555': '12 gauge, 28 in barrel version', 'mossberg-gold-reserve': '12 gauge, 30 in barrel version',
    'inland-m1-carbine': 'M1 1945 model', 'mossberg-mc2c': "Mossberg's launch announcement", 'mossberg-mc2sc': "Mossberg's launch announcement",
    'daniel-defense-dd5-v4': '7.62x51mm version', 'kalashnikov-usa-kp-9': 'KP-9 pistol',
}
DETACH = re.compile(r'^(handgun\.(striker|hammer|1911|large)|rifle\.(ar|ar10|ak|pcc|bullpup|classic|modern))$')
SEMI_HG = re.compile(r'^handgun\.(striker|hammer|1911|large)$')
FIXED_RIFLE = re.compile(r'^rifle\.(ar|ar10|ak|pcc|bullpup|classic|modern)$')
CAL_IN_NAME = re.compile(r'(\b9\s*mm\b|\.?\b380\b|\.22\b|\b22\s*lr\b|\.?\b45\s*acp\b|\b10\s*mm\b|\.357\b|\.38\b|\.44\b|\.40\b|\b5\.56\b|\.223\b|\.?308\b|6\.5|\b12\s*(ga|gauge)\b|\b20\s*(ga|gauge)\b|\.410\b|7\.62|\.300\b|5\.7)', re.I)
CAL_HINT = re.compile(r'other (?:\w+ )*(?:chamber|caliber|calibre|gauge)|chamberings', re.I)
SEMI_ACTION = re.compile(r'semi|gas|blowback', re.I)


def confirm(inp, r):
    """True when the chamber must come from the owner: the maker sells this catalog entry in more than one
    chambering, or the page read was for one version of a family that the model name does not pin down."""
    if len(r.get('calibersOffered') or []) >= 2:
        return True
    name = ' '.join(x for x in (inp.get('model'), inp.get('variant')) if x)
    if CAL_IN_NAME.search(name):
        return False
    if CAL_HINT.search(r.get('notes') or ''):
        return True
    t = inp['type']
    return not (SEMI_HG.match(t) or FIXED_RIFLE.match(t))


def max_cap(cap):
    if not cap:
        return None
    s = re.sub(r'\+\s*1\b', '', str(cap))  # "10+1" is a magazine of 10
    n = [int(x) for x in re.findall(r'\d+', s)]
    return max(n) if n else None


def mag_tags(t, cap):
    # cumulative, as the app's own tagging does: over 15 is also over 10; only detachable-magazine types
    if not DETACH.match(t):
        return []
    m = max_cap(cap)
    if m is None:
        return []
    return (['magazine.over-10'] if m > 10 else []) + (['magazine.over-15'] if m > 15 else [])


def qa_apply(r, fx):
    """Rounds 3, 4 and 6: the QA pass's changes (research/round3/specs3-qa.json, round4/specs4-qa.json,
    round6/specs6-qa.json) on a helper's record.
    Returns the record, the extra chamberings ({caliber, as?, source}) from other maker pages, the page that lists
    calibersOffered, and the chamberings the maker's page marks as no longer made (round 4)."""
    r = dict(r)
    for k, v in (fx or {}).get('set', {}).items():
        r[k] = v
    for k in (fx or {}).get('drop', []):
        r.pop(k, None)
    cand = list(r.pop('alsoMadeIn', None) or []) + list((fx or {}).get('also', []))  # round 4: a helper may name them too
    also = []
    for a in cand:
        if a['caliber'] != r['caliber'] and a['caliber'] not in (r.get('calibersOffered') or []) and all(a['caliber'] != b['caliber'] for b in also):
            also.append(a)
    if also:  # confirm() and the chamber chips see every chambering the maker sells
        r['calibersOffered'] = (r.get('calibersOffered') or [r['caliber']]) + [a['caliber'] for a in also]
    past = [c for c in (fx or {}).get('past', []) if c != r['caliber'] and c not in (r.get('calibersOffered') or [])]
    return r, also, (fx or {}).get('offeredSource'), past


def spec_rounds():
    """(inputs, records, the catalog's own tags, QA fixes, foundBy, days) per research round. days: the day the pages
    were read, and the day the QA pass re-read the pages whose records it changes."""
    yield load('specs-input.json'), load('specs.json'), load('listed-tags.json'), {}, 'gunsemble-research-r2', (TODAY, TODAY)
    if load3('specs3.json'):
        yield load3('specs3-input.json'), load3('specs3.json'), load3('listed-tags3.json'), load3('specs3-qa.json').get('fixes', {}), 'gunsemble-research-r3', (TODAY, TODAY)
    if load4('specs4.json'):
        yield load4('specs4-input.json'), load4('specs4.json'), load4('listed-tags4.json'), load4('specs4-qa.json').get('fixes', {}), 'gunsemble-research-r4', (TODAY, TODAY)
    if load6('specs6.json'):  # read 2026-12-10, QA 2026-12-13 (round 11 of the owner tools)
        yield load6('specs6-input.json'), load6('specs6.json'), load6('listed-tags6.json'), load6('specs6-qa.json').get('fixes', {}), 'gunsemble-research-r6', ('2026-12-10', '2026-12-13')


def spec_records():
    recs, meta, skipped, seen = [], {}, [], set()
    for inp_doc, spec_doc, listed_tags, qa, found_by, days in spec_rounds():
        inp = {x['id']: x for b in inp_doc['batches'] for x in b['records']}
        stray = set(qa) - {r['id'] for b in spec_doc['batches'] for r in b['records']}
        assert not stray, ('QA fixes for guns with no record', sorted(stray))
        for r in (r for b in spec_doc['batches'] for r in b['records']):
            i = r['id']
            if i in seen or i not in inp:
                continue
            seen.add(i)
            why_not = EXCLUDE.get(i) or (qa.get(i) or {}).get('exclude')
            if why_not:
                skipped.append((i, why_not))
                continue
            rec, meta[i] = spec_record(inp[i], r, listed_tags.get(i), qa.get(i), found_by, days[1] if qa.get(i) else days[0])
            recs.append(rec)
    return recs, meta, skipped


def spec_record(x, r, tags, fx, found_by, day=TODAY):
    """One researched catalog record and its GSX_SPEC_META entry. tags: the catalog's own tags for the listed record
    (kept and only added to, unless the QA pass names a tag the maker's page contradicts). fx: the QA pass's changes
    for this gun, if any (rounds 3, 4 and 6). day: when the record's figures were last checked against the maker's page."""
    i = r['id']
    r, also, off_src, past = qa_apply(r, fx)
    fig = FIG.get(i) or (fx or {}).get('figures') or r.get('figures')
    src = dict(r['source'])
    src.setdefault('retrievedAt', TODAY)
    action = ACTION_FIX.get(i, r['action'])
    reg = [t for t in (tags or []) if t not in ((fx or {}).get('dropTags') or [])]  # round 4: only a tag the maker's page contradicts is dropped
    base = 'firearm.handgun' if x['type'].startswith('handgun.') else 'firearm.shotgun' if x['type'].startswith('shotgun.') else 'firearm.rifle'
    add = [base]
    if base == 'firearm.rifle' and SEMI_ACTION.search(action):
        add.append('firearm.semi-auto-rifle')
    add += mag_tags(x['type'], r.get('capacity'))
    if re.search(r'thread', ' '.join(x.get(k) or '' for k in ('model', 'variant')), re.I):
        add.append('barrel.threaded')
    for t in add:
        if t not in reg:
            reg.append(t)
    offered = [c for c in (r.get('calibersOffered') or []) if c]
    extra = {a['caliber'] for a in also}
    own = [c for c in offered if c not in extra]  # the calibers that the record's page (or offeredSource) lists
    specs, sources = [], [src]
    if len(own) >= 2:
        specs.append({'label': 'Calibers offered', 'value': ', '.join(own), 'source': dict(off_src) if off_src else src})
    for a in also:  # one row per further chambering, citing the maker page that shows it (the firearm panel links each row's source)
        specs.append({'label': 'Also made in', 'value': a['caliber'] + (' (' + a['as'] + ')' if a.get('as') else ''), 'source': dict(a['source'])})
    for s_ in ([off_src] if off_src else []) + [a['source'] for a in also]:
        if all(s_['url'] != t['url'] for t in sources):
            sources.append(dict(s_))
    if past:  # round 4: the maker's page still lists them, marked as no longer made; an owner may have one
        specs.append({'label': 'No longer made in', 'value': ', '.join(past), 'source': src})
    if fig:
        specs.append({'label': 'Figures shown', 'value': fig, 'source': src})
    assert len({(row['label'], row['value']) for row in specs}) == len(specs), i  # the firearm panel keys rows by label and value
    rec = {'id': i, 'brand': x['brand'], 'model': x['model']}
    for k in ('family', 'generation', 'variant'):
        if x.get(k):
            rec[k] = x[k]
    rec.update({'type': x['type'], 'platform': x['platform'], 'status': 'researched', 'caliber': r['caliber'], 'action': action})
    if r.get('capacity'):
        rec['capacity'] = str(r['capacity'])
    for k in ('barrelLengthIn', 'weightOz', 'msrpUsd'):
        if isinstance(r.get(k), (int, float)) and r[k] > 0:
            rec[k] = r[k]
    rec.update({'summary': r['summary'].strip(), 'loadout': {}, 'finishes': {}, 'interfaces': {}, 'regulatory': reg, 'specs': specs,
                'sources': sources, 'listings': [], 'lastVerified': day, 'origin': 'catalog'})
    L = r.get('listing')
    if L and str(L.get('url', '')).startswith('https://'):
        rid = L.get('retailerId') or x['brand']
        rid = re.sub(r'[^a-z0-9.-]+', '-', rid.lower()).strip('-')
        rec['listings'].append({'retailerId': rid, 'kind': 'manufacturer-page', 'url': L['url'], 'title': L.get('title') or x['model'],
                                'foundBy': found_by, 'checkedAt': day})
    pick = offered + past if offered else ([r['caliber']] + past if past else [])  # every chambering the owner can pick
    m = {'c': 1 if confirm(x, dict(r, calibersOffered=pick)) else 0}
    if len(pick) >= 2:
        m['o'] = pick
    if fig:
        m['f'] = fig
    return rec, m


# ---------------------------------------------------------------- 2) cartridges (loads2)
CAL_KEY2 = {
    '.410 bore': '410', '.410': '410', '16 gauge': '16ga', '28 gauge': '28ga', '.17 hmr': '17hmr', '.30 carbine': '30carbine', '.357 sig': '357sig',
    '.38 super': '38super', '.38 super +p': '38super', '.44 special': '44spl', '.44 s&w special': '44spl', '.41 remington magnum': '41mag', '.41 magnum': '41mag',
    '.327 federal magnum': '327fed', '.460 s&w magnum': '460sw', '.500 s&w magnum': '500sw', '.30 super carry': '30sc',
    '.44-40 winchester': '4440', '7mm-08 remington': '7mm08', '.22-250 remington': '22250', '.25-06 remington': '2506',
    '7mm remington magnum': '7rm', '.300 prc': '300prc', '.300 winchester short magnum': '300wsm', '.338 lapua magnum': '338lm',
    '6.5 grendel': '65g', '.350 legend': '350leg', '.450 bushmaster': '450bm', '.277 sig fury': '277fury', '6mm arc': '6arc',
    '.224 valkyrie': '224v', '6.8 spc': '68spc', '7.62x54mmr': '762x54r', '.375 h&h magnum': '375hh', '.280 ackley improved': '280ai',
}
SRC_ALIAS = {'saamiIcx': 'saamiInter'}


def and_list(xs):
    return xs[0] if len(xs) == 1 else ', '.join(xs[:-1]) + ' and ' + xs[-1]


def carts2():
    L = load('loads2.json')
    src = {k: {'t': v['t'], 'u': v['u']} for k, v in L['sources'].items() if k not in SRC_ALIAS}
    al = lambda k: SRC_ALIAS.get(k, k)
    out, rules = {}, {}
    for c in L['cartridges']:
        o = {'n': c['name'], 'aka': c.get('aka') or [], 'kind': c['kind']}
        if c.get('long'):
            g = c['long']
            o['long'] = {'len': g['len'], 'gain': g['gain'], 'src': al(g['src']), 'lenSrc': al(g['lenSrc']) if g.get('lenSrc') else None}
        o['loads'] = []
        for l in c.get('loads', []):
            x = {'id': l['id'], 'l': l['label'], 'w': l['w'], 'v': l['v'], 'bbl': l.get('bbl'), 'vSrc': al(l['vSrc'])}
            if l.get('vent'):
                x['vent'] = True
            if l.get('bc'):
                x.update({'bc': l['bc'], 'm': l.get('bcModel') or 'G1', 'bcFrom': l.get('bcFrom'), 'bcSrc': al(l.get('bcSrc') or l['vSrc'])})
            o['loads'].append(x)
        out[c['key']] = o
        s = c.get('saami') or {}
        if s.get('also'):
            rules.setdefault(c['key'], {})['also'] = [[and_list(s['also']), 'saamiInter']]
    for v in CAL_KEY2.values():
        assert v in out, v
    gauges = "Shorter shells are fine in a longer chamber of the same gauge, never longer shells in a shorter chamber. The chamber length is marked on the barrel."
    for k in ('410', '16ga', '28ga'):
        rules.setdefault(k, {})['note'] = [['Shell length', 'saamiInter', gauges]]
    rules['16ga']['never'] = [['12, 20 or 28 gauge shells', 'saamiInter', 'SAAMI: different gauges are never interchangeable, and it names 20 gauge shells in a 16 gauge gun as a known hazard.']]
    rules['28ga']['never'] = [['12, 16 or 20 gauge shells', 'saamiInter', 'SAAMI: different gauges are never interchangeable.']]
    rules['410']['never'] = [['Any gauge shell', 'saamiInter', 'SAAMI: different gauges are never interchangeable.']]
    rules['44spl'] = {'note': [['.44 Magnum ammunition', 'saamiInter', 'SAAMI lists .44 Special as generally safe in .44 Magnum guns. It lists nothing else for a .44 Special chamber, so fire only .44 Special in a gun marked .44 Special.']]}
    # Mixes across saved builds that SAAMI's interchangeability document names (16 in 12, 20 in 16, 28 in 20).
    g = lambda a, b, t, d: {'a': [a], 'b': [b], 'lvl': 'bad', 't': t, 'd': d, 'src': ['saamiInter']}
    mixes = [
        g('12ga', '16ga', '12 and 16 gauge in the same house', "SAAMI: different gauges are never interchangeable, and it names a 16 gauge shell in a 12 gauge chamber as a known hazard. Keep the shells in separate places."),
        g('16ga', '12ga', '12 and 16 gauge in the same house', "SAAMI: different gauges are never interchangeable, and it names a 16 gauge shell in a 12 gauge chamber as a known hazard. Keep the shells in separate places."),
        g('16ga', '20ga', '16 and 20 gauge in the same house', "SAAMI names a 20 gauge shell in a 16 gauge chamber as a known hazard. Keep the shells in separate places."),
        g('20ga', '16ga', '16 and 20 gauge in the same house', "SAAMI names a 20 gauge shell in a 16 gauge chamber as a known hazard. Keep the shells in separate places."),
        g('20ga', '28ga', '20 and 28 gauge in the same house', "SAAMI names a 28 gauge shell in a 20 gauge chamber as a known hazard. Keep the shells in separate places."),
        g('28ga', '20ga', '20 and 28 gauge in the same house', "SAAMI names a 28 gauge shell in a 20 gauge chamber as a known hazard. Keep the shells in separate places."),
        {'a': ['44spl'], 'b': ['44mag'], 'lvl': 'warn', 't': '.44 Magnum ammunition is not for this .44 Special', 'd': 'SAAMI lists .44 Special as generally safe in .44 Magnum guns, but not .44 Magnum in .44 Special guns.', 'src': ['saamiInter']},
        {'a': ['454'], 'b': ['460sw'], 'lvl': 'warn', 't': '.460 S&W Magnum ammunition is not for this .454 Casull', 'd': 'SAAMI lists .454 Casull as generally safe in .460 S&W Magnum guns, but not the reverse.', 'src': ['saamiInter']},
    ]
    return src, out, rules, mixes


# ---------------------------------------------------------------- 2b) cartridges, third batch (loads3)
R5 = os.path.join(ROOT, 'research', 'round5')


def carts3(src, out, rules):
    """Adds the later ammo batches to the tables carts2() built, in order: research/round5/loads3.json (the cartridges
    makers list for researched guns that Gunsemble did not know, plus recoil rows and loads for round-2 cartridges that
    had none) and research/round6/loads4.json (the 9 cartridges the round-6 maker specs name).
    Returns the lowercase-name map for the new cartridges."""
    names = {}
    for p in (os.path.join(R5, 'loads3.json'), os.path.join(R6, 'loads4.json')):
        if os.path.exists(p):
            carts_batch(json.load(open(p, encoding='utf-8')), src, out, names)
    if '7x57' in out:
        # One cartridge, three printed names: SAAMI's standard has "7mm Mauser (7x57)", Federal's and Winchester's pages
        # sell "7mm Mauser", and Ruger lists the No. 1's chamber as ".275 Rigby (7x57)".
        rules['7x57'] = {'note': [['Sold as 7mm Mauser or 7x57', 'saamiRifle',
                                   "SAAMI's standard names this cartridge 7mm Mauser (7x57), and Federal and Winchester sell it as 7mm Mauser. "
                                   "Ruger lists the same chamber as .275 Rigby (7x57). If your barrel or manual says something else, go by that."]]}
    return names


def carts_batch(L, src, out, names):
    """One batch file in the loads3.json shape: its new pages, new cartridges (and their printed names, added to
    names) and patches to cartridges from earlier rounds."""
    r1 = open(os.path.join(ROOT, 'src', 'owner_data.js'), encoding='utf-8').read()
    t1 = open(os.path.join(ROOT, 'src', 'owner_tools.js'), encoding='utf-8').read()  # a few pages are cited there
    in_r1 = lambda k, tail='{': ('"%s":%s' % (k, tail)) in r1 or (tail == '{' and ('GSX_OWN_SRC.%s =' % k) in t1)
    for k, v in L['sources'].items():
        if v.get('known'):  # a page an earlier round already cites: must really be there
            assert k in src or in_r1(k), k
        else:
            assert k not in src and not in_r1(k), k
            assert v['u'].startswith('https://'), v['u']
            src[k] = {'t': v['t'], 'u': v['u']}
    known = lambda k: k in src or in_r1(k)

    def ld(l):
        x = {'id': l['id'], 'l': l['label'], 'w': l['w'], 'v': l['v'], 'bbl': l.get('bbl'), 'vSrc': l['vSrc']}
        assert known(l['vSrc']), l['vSrc']
        if l.get('bblSrc'):  # where the test-barrel length comes from, when the speed's own page does not state it
            assert known(l['bblSrc']), l['bblSrc']
            x['bblSrc'] = l['bblSrc']
        if l.get('bc'):
            assert known(l.get('bcSrc') or l['vSrc']) and l.get('bcFrom'), l['id']
            x.update({'bc': l['bc'], 'm': l.get('bcModel') or 'G1', 'bcFrom': l['bcFrom'], 'bcSrc': l.get('bcSrc') or l['vSrc']})
        return x

    def rc(r):
        assert known(r['src']), r['src']
        x = {'w': r['w'], 'v': r['v'], 'lb': r['gunLb'], 'e': r['e'], 'src': r['src']}
        if r.get('row'):
            x['row'] = r['row']
        if r.get('gunLbDerived'):  # the table prints recoil energy and velocity, not the gun's weight
            x['der'] = True
        return x

    for c in L['cartridges']:
        assert c['key'] not in out and not in_r1(c['key'], '{"n"'), c['key']
        o = {'n': c['name'], 'aka': c.get('aka') or [], 'kind': c['kind'], 'loads': [ld(l) for l in c['loads']]}
        if c.get('recoil'):
            o['rc'] = rc(c['recoil'])
        out[c['key']] = o
        for n in c['names']:
            assert n == n.lower().strip() and n not in CAL_KEY2 and n not in names, n
            names[n] = c['key']
    for k, pch in L['patches'].items():
        o = out[k]  # every patched cartridge is a round-2 one
        if pch.get('recoil'):
            assert 'rc' not in o, k
            o['rc'] = rc(pch['recoil'])
        for l in pch.get('loads', []):
            assert l['id'] not in {y['id'] for y in o['loads']}, l['id']
            o['loads'].append(ld(l))
    ids = [l['id'] for o in out.values() for l in o['loads']]
    assert len(ids) == len(set(ids)), 'load ids repeat'


# ---------------------------------------------------------------- 3) holster, case, TSA
def carry():
    c = load('carry.json')
    facts = {}
    for f in c['facts']:
        facts.setdefault(f['key'], []).append({'s': f['statement'], 'src': S(f['source'])})
    c3 = load3('cases.json')  # round 3 (2026-12-09): Vault by Peli long and small cases, TSA's airline line
    cs = lambda xs: sorted(({'b': x['brand'], 'n': x['model'], 'in': x['interiorIn'], 'ex': x.get('exteriorIn'), 'src': S(x['source'])} for x in xs), key=lambda x: x['in'][0])
    tsa_pts = c['tsa']['points'] + [x['point'] for x in c3.get('tsaExtra', []) if x['source']['url'] == c['tsa']['source']['url']]
    return {'facts': facts, 'look': [{'m': x['maker'], 'u': x['url'], 'how': x['how']} for x in c.get('fitLookups', [])],
            'cases': cs(c.get('longCases', []) + c3.get('longCases', [])), 'small': cs(c3.get('smallCases', [])),
            'tsa': {'pts': tsa_pts, 'src': S(c['tsa']['source'])}}


# ---------------------------------------------------------------- 4) suppressors
# The maker's rating by cartridge key. l = named by the maker; r = inside a range the maker states (".223 to .300 WM",
# "pistol calibers up to 9mm") or the same bullet as a named cartridge, shown as "in the maker's stated range, confirm
# with the maker"; x = named with a condition; chk = at the edge of the stated range, ask the maker; no = the maker says
# not rated. min = shortest barrel the maker states for that cartridge (inches). Anything else is "not in the rating as read".
R556 = ['556nato', '223rem', '223wylde']
SMALL = ['224v', '22250', '6arc', '243win', '65cm', '65g', '2506']          # .224 to .264 in rifle cartridges
MID = ['270win', '277fury', '68spc', '7mm08', '280ai']                       # .277 to .284 in
R30 = ['308win', '762nato', '3006', '300blk', '3030', '762x39', '762x54r', '30carbine']
MAG = ['65prc', '7prc', '7rm', '300wm', '300wsm', '300prc']
# Round 8 cartridges, grouped the same way and placed by the same rule: inside the range the maker states. The bullet
# diameters are the cartridges' own designations; the muzzle energies of these 15 cartridges' loads in
# research/round5/loads3.json run from 1,095 to 3,939 ft-lb, under the ceilings the makers print (Sandman-S: .300 RUM and 4,200 ft-lb, .30 bore;
# Ultra 9: .300 RUM, or 6.5 mm for the 6.5 version; Omega 36M: .338 Lapua Magnum; Omega 300: .300 WM, where other
# magnums are "ask the maker", as in round 2). Wider bullets (.348 and up) are in no maker's rating as read.
SMALL3 = ['222rem', '22arc', '22cm', '6cm', '6gt', '25cm']                   # .224 to .257 in, standard cases
MID3 = ['7x57']                                                              # .284 in, standard case
MAG3_S = ['257wby', '264wm']                                                 # magnums, .257 and .264 in
MAG3_M = ['270wsm', '68w', '7wsm', '28nos']                                  # magnums, .277 and .284 in
BIG3 = ['325wsm', '338wm']                                                   # .323 and .338 in, below .338 Lapua Magnum
# Round 11 cartridges (research/round6/loads4.json), placed by the same rule. Their loads run from 968 to 4,195 ft-lb;
# the highest, Weatherby's .300 Weatherby Magnum 180 gr, is under the Sandman-S's printed 4,200 ft-lb. The 5.45x39mm
# bullet (.221 in) is narrower than the 5.56 NATO / .223 that the Omega 36M's and Omega 300's ranges start from, so it
# is inside only the "up to" ratings (Sandman-S, Ultra 9); no 5.56 can names it.
SMALL4 = ['545x39']                                                          # .221 in, intermediate
MAG4_S = ['240wby', '25rpm', '65rpm', '65300wby']                            # Weatherby magnums and RPMs, .243 to .264 in
MAG4_M = ['270wby', '7bc']                                                   # .277 and .284 in
MAG4_30 = ['300wby']                                                         # .308 in magnum, below .300 RUM
BIG4 = ['338rpm']                                                            # .338 in, below .338 Lapua Magnum
RATE = {
    'SOCOM556-RC2': {'l': ['556nato', '223rem'], 'r': ['223wylde'], 'min': {'556nato': 10, '223rem': 10, '223wylde': 10}},
    'Flow 556K': {'l': ['556nato', '17hmr', '57x28'], 'r': ['223rem', '223wylde']},
    'Saker 556': {'l': ['556nato', '223rem'], 'r': ['223wylde'], 'note': "Figures are from SilencerCo's Saker 556K page; check that it is the model you have."},
    'Omega 36M': {'l': ['57x28', '9mm', '556nato', '338lm', '350leg'], 'r': ['223rem', '223wylde'] + SMALL + MID + R30 + MAG + ['380', '32acp', '30sc', '357sig', '38super'] + SMALL3 + MID3 + MAG3_S + MAG3_M + BIG3
                       + MAG4_S + MAG4_M + MAG4_30 + BIG4,
                  'min': {'556nato': 10, '223rem': 10, '223wylde': 10, '308win': 16, '762nato': 16, '300wm': 20, '338lm': 18}},
    'Omega 9K': {'l': ['9mm', '300blk'], 'no': ['45acp', '10mm']},
    'Sandman-S': {'r': R556 + ['57x28'] + SMALL + MID + R30 + MAG + SMALL3 + MID3 + MAG3_S + MAG3_M + SMALL4 + MAG4_S + MAG4_M + MAG4_30},
    'Omega 300': {'l': ['223rem', '556nato', '300wm'], 'r': ['223wylde', '57x28'] + SMALL + MID + R30 + SMALL3 + MID3, 'chk': ['65prc', '7prc', '7rm', '300wsm', '300prc'] + MAG3_S + MAG3_M + MAG4_S + MAG4_M + MAG4_30},
    'Osprey 45': {'l': ['9mm', '45acp'], 'r': ['380', '40sw'], 'chk': ['10mm', '357sig', '38super'], 'x': {'300blk': 'subsonic only'}},
    'Sparrow 22': {'l': ['22lr', '17hmr', '22wmr', '57x28']},
    'Ultra 9': {'r': R556 + SMALL + ['65prc'] + SMALL3 + MAG3_S + SMALL4 + MAG4_S,
                'x': {k: 'the .30 caliber version only' for k in MID + R30 + ['7prc', '7rm', '300wm', '300wsm', '300prc'] + MID3 + MAG3_M + MAG4_M + MAG4_30},
                'note': 'Thunder Beast sells this in a .30 caliber and a 6.5 mm bore. A 6.5 mm can is only for 6.5 mm and smaller bullets: check the marking on yours.'},
    'Obsidian 45': {'r': ['380', '32acp', '9mm', '40sw', '45acp', '38super', '357sig', '30sc', '57x28'], 'chk': ['10mm'],
                    'x': {'300blk': 'subsonic only', '350leg': '', '450bm': ''}, 'min': {'300blk': 8, '350leg': 16, '450bm': 16}},
    'Obsidian 9': {'l': ['9mm'], 'r': ['380', '32acp', '30sc', '57x28'], 'chk': ['357sig', '38super'],
                   'x': {'300blk': 'subsonic only', '350leg': ''}, 'min': {'300blk': 8, '350leg': 16}},
    'Wolfman 9 mm': {'l': ['9mm', '556nato', '300blk', '762x39', '350leg', '357mag'], 'r': ['223rem', '223wylde', '380', '38spl']},
    'Mustang22': {'l': ['22lr']},  # round 3: "Full-Auto Rated for 22LR", nothing else named
}
# QD systems: the app's muzzle devices from the same maker system that the suppressor maker's mount text names.
QD = {
    'SureFire Fast-Attach': {'ids': ['mz-prong', 'ax-mz-surefire-warcomp-556', 'bu-mz-prong', 'bu-mz-brake'],
                             'how': "SureFire's page says this suppressor mounts on SureFire Fast-Attach adapters: its flash hiders, muzzle brakes and WARCOMPs."},
    'ASR': {'ids': ['pc-mz-prong'], 'how': "SilencerCo's ASR mount takes SilencerCo's ASR muzzle devices."},
}
# Size wording where the maker's figures depend on the setup or conflict (taken from each page's asStated text).
SIZE = {
    'SOCOM556-RC2': {'alt': 'the maker says actual length varies with the adapter'},
    'Omega 36M': {'lenTxt': '4.90 to 6.85 in long', 'ozTxt': '9.8 to 12.5 oz', 'alt': 'depending on configuration'},
    'Osprey 45': {'szNote': "Size not shown: SilencerCo's 2024 catalog gives two different lengths and weights for it."},
    'Obsidian 45': {'alt': 'standard setup; short setup 6.7 in and 10.7 oz'},
    'Obsidian 9': {'alt': 'standard setup; short setup 4.85 in and 8.7 oz'},
    'Wolfman 9 mm': {'alt': 'long setup without a mount; short setup 5.13 in and 9.8 oz'},
    'Ultra 9': {'ozTxt': '10.0 oz with the CB mount, 11.8 oz direct thread'},
    'Mustang22': {'alt': 'standard setup; short setup 3.4 in and 2.4 oz'},
}
NAME_KEY = [('SOCOM556', 'SOCOM556-RC2'), ('Flow 556K', 'Flow 556K'), ('Saker', 'Saker 556'), ('Omega 36M', 'Omega 36M'), ('Omega 9K', 'Omega 9K'),
            ('Sandman', 'Sandman-S'), ('Omega 300', 'Omega 300'), ('Osprey', 'Osprey 45'), ('Sparrow', 'Sparrow 22'), ('Ultra 9', 'Ultra 9'),
            ('Obsidian 45', 'Obsidian 45'), ('Obsidian 9', 'Obsidian 9'), ('Wolfman', 'Wolfman 9 mm'), ('Mustang22', 'Mustang22')]
PITCH_ID = ['ar556', 'ar556b', '300blk', '308', 'ak74', '9us', '9gsh', '45', '22lr', '308bolt', 'mini14']


def cans():
    m = load('muzzle.json')
    out = []
    for s in m['suppressors'] + load3('muzzle3.json').get('suppressors', []):
        key = next(k for n, k in NAME_KEY if n in s['model'])
        rt = RATE[key]
        mounts = []
        for mt in s.get('mounts', []):
            qd = 'SureFire Fast-Attach' if 'Fast-Attach' in mt['name'] else 'ASR' if 'ASR' in mt['name'] else None
            mounts.append({'k': mt['kind'], 'n': mt['name'], 'needs': mt.get('needs') or '', 'p': mt.get('pitches') or [], 'qd': qd})
        a = re.search(r'adds ([\d.]+) in', s.get('asStated') or '')
        out.append({'ids': s['appIds'], 'b': s['brand'], 'n': key, 'rated': s.get('ratedFor') or [], 'rate': rt, 'mounts': mounts,
                    'len': s.get('lengthIn'), 'dia': s.get('diameterIn'), 'oz': s.get('weightOz'), 'adds': float(a.group(1)) if a else None,
                    'said': s.get('asStated') or '', 'src': S(s['source'])})
        out[-1].update(SIZE.get(key, {}))
    typ = []
    assert len(m['typical']) == len(PITCH_ID)
    for pid, t in zip(PITCH_ID, m['typical']):
        typ.append({'id': pid, 'what': t['what'], 'p': t['pitch'], 's': t['statement'], 'src': S(t['source'])})
    for t in load3('muzzle3.json').get('typical', []):  # round 3: .40 S&W
        typ.append({'id': t['id'], 'what': t['what'], 'p': t['pitch'], 's': t['statement'], 'src': S(t['source'])})
    return out, typ


# ---------------------------------------------------------------- 5) controls
# Catalog ids for the third-wave families (matched by family and model names in the catalog, 2026-12-09).
C_IDS = {
    'Ruger 10/22': ['ruger-1022-carbine-31210', 'ruger-1022-takedown-21133', 'ruger-1022-target-21186', 'ruger-1022-compact-31114'],
    'Tikka T3x': ['tikka-t3x-lite-223', 'tikka-t3x-ctr', 'tikka-t3x-superlite', 'tikka-t3x-upr', 'tikka-t3x-tact-a1', 'tikka-t3x-super-varmint'],
    'Benelli M4': ['benelli-m4-tactical', 'benelli-m4-h2o-tactical', 'benelli-m4-tactical-pistol-grip'],
    'Walther PDP': ['walther-pdp-compact-4', 'walther-pdp-full-size-4-5', 'walther-pdp-f-series-pro-3-5', 'walther-pdp-steel-frame-match-full-size-5', 'walther-pdp-pro',
                    'walther-pdp-steel-frame', 'walther-pdp-full-size-4', 'walther-pdp-full-size-5', 'walther-pdp-compact-3-5', 'walther-pdp-f-series-pro-4', 'walther-pdp-match'],
    'Springfield Hellcat': ['springfield-armory-hellcat-osp', 'springfield-armory-hellcat-pro-osp'],
    'HK VP9': ['hk-vp9', 'hk-vp9-tactical', 'hk-vp9l', 'hk-vp9sk'],
}
# controls-long's Tikka entry rests on a search-result title that was never read; the Tikka manual (controls-c) replaces it.
SKIP_FAM = {('controls-long.json', 'Tikka T3x')}
FIELDS = ('safety', 'magRelease', 'slideStop', 'boltRelease', 'chargingHandle', 'boltHandle', 'decocker', 'cylinderRelease', 'ejection')


def controls():
    out = {'fam': [], 'plat': {}}
    seen = set()
    for f in ('controls-hand.json', 'controls-long.json', 'controls-c.json'):
        d = load(f)
        for k, v in (d.get('platformDefaults') or {}).items():
            e = {kk: v.get(kk) for kk in FIELDS if v.get(kk)}
            e.update({'note': v.get('safetyNote') or '', 'said': v.get('asStated') or '', 'src': S(v['source'])})
            out['plat'][k] = e
        for x in d.get('families') or []:
            if (f, x['family']) in SKIP_FAM:
                continue
            ids = x.get('ids') or C_IDS.get(x['family']) or []
            if not ids:
                continue
            e = {kk: x.get(kk) for kk in FIELDS if x.get(kk)}
            if x['family'] == 'Mossberg 590R':
                continue  # no 590R in the catalog
            e.update({'fam': x['family'] + (' ' + x['generation'] if x.get('generation') else ''), 'ids': ids, 'note': x.get('safetyNote') or '',
                      'said': x.get('asStated') or '', 'src': S(x['source'])})
            if x.get('leftHandVersion'):
                e['lh'] = x['leftHandVersion']
            if x['family'] == 'Tikka T3x':
                e['lhNote'] = "Tikka's manual mentions a left-handed model."
            if x['family'] == 'HK VP9':
                e['magNote'] = 'Two magazine releases were sold: a paddle the article calls ambidextrous, and a push button it calls reversible. They are chosen when buying and are not convertible.'
            for i in ids:
                assert i not in seen, i
                seen.add(i)
            out['fam'].append(e)
    return out


def main():
    recs, meta, skipped = spec_records()
    src2, c2, rules2, mixes2 = carts2()
    names3 = carts3(src2, c2, rules2)
    carry_ = carry()
    cans_, typ = cans()
    ctrl = controls()
    s = '// ---------- owner tools round 2: sourced data (generated by tools/gen_owner2.py from research/round2; checked ' + TODAY + ')\n'
    s += 'Object.assign(GSX_OWN_SRC, ' + J(src2) + ');\n'
    s += 'Object.assign(GSX_CARTS, ' + J(c2) + ');\n'
    s += 'Object.assign(GSX_CAL_KEY, ' + J(dict(CAL_KEY2, **names3)) + ');\n'
    s += 'var GSX_AMMO_RULES2 = ' + J(rules2) + ';\n'
    s += 'var GSX_MIXES2 = ' + J(mixes2) + ';\n'
    s += 'var GSX_SPEC_RECS = ' + J(recs) + ';\n'
    s += 'var GSX_SPEC_META = ' + J(meta) + ';\n'
    s += 'var GSX_CARRY = ' + J(carry_) + ';\n'
    s += 'var GSX_CANS = ' + J(cans_) + ';\n'
    s += 'var GSX_PITCH_TYP = ' + J(typ) + ';\n'
    s += 'var GSX_CAN_QD = ' + J(QD) + ';\n'
    s += 'var GSX_CTRL = ' + J(ctrl) + ';\n'
    open(OUT, 'w', encoding='utf-8').write(s)
    conf = sum(1 for v in meta.values() if v['c'])
    print(f'owner2_data.js {len(s)} chars; {len(recs)} spec records ({conf} ask the owner to confirm the chamber), '
          f'{len(c2)} cartridges, {len(cans_)} suppressors, {len(typ)} typical pitches, {len(ctrl["fam"])} control families '
          f'({sum(len(f["ids"]) for f in ctrl["fam"])} guns), platform defaults {list(ctrl["plat"])}; skipped {skipped}')


if __name__ == '__main__':
    main()
