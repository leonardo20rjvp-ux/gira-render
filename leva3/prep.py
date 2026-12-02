import json, os, re, sys, unicodedata
BASE = r'C:\claude-teste\social\remotion'
PUB = os.path.join(BASE, 'public')
cfg = json.load(open(r'C:\claude-teste\social\leva3\scenes.json', encoding='utf-8'))
cards = os.listdir(os.path.join(PUB, 'cartas'))
def find_card(p):
    for c in sorted(cards):
        if c.lower().startswith(p.lower()):
            return c
    return None
os.makedirs(os.path.join(BASE, 'props'), exist_ok=True)
keys = sys.argv[1:] or sorted(cfg)
for k in keys:
    jp = os.path.join(PUB, k + '.json')
    if not os.path.exists(jp):
        print('skip', k); continue
    d = json.load(open(jp, encoding='utf-8'))
    text, words = d['text'], d['words']
    # offsets of words in text
    pos = 0
    for w in words:
        i = text.find(w['w'], pos)
        if i < 0 or i - pos > 40:
            i = pos
        w['o'] = i; pos = i + len(w['w'])
    # sentence starts
    sents = [0] + [m.end() for m in re.finditer(r'[.!?]+["”]?\s+', text)]
    def sent_of(o):
        s = 0
        for i, st in enumerate(sents):
            if o >= st: s = i
        return s
    for w in words: w['s'] = sent_of(w['o'])
    def sent_time(c):
        c = min(c, sents[-1] and len(sents) - 1)
        for w in words:
            if w['s'] >= c: return w['t']
        return words[-1]['t']
    dur = words[-1]['t'] + words[-1]['d'] + 0.6
    # chunks
    chunks, cur = [], []
    for i, w in enumerate(words):
        if cur and (len(cur) >= 3 or w['s'] != cur[-1]['s'] or w['t'] - (cur[-1]['t'] + cur[-1]['d']) > 0.45):
            chunks.append(cur); cur = []
        cur.append(w)
    if cur: chunks.append(cur)
    ch = []
    for i, c in enumerate(chunks):
        end = chunks[i + 1][0]['t'] if i + 1 < len(chunks) else c[-1]['t'] + c[-1]['d'] + 0.4
        if end - (c[-1]['t'] + c[-1]['d']) > 0.6: end = c[-1]['t'] + c[-1]['d'] + 0.35
        ch.append({'start': c[0]['t'], 'end': end, 'words': [{'w': x['w'], 't': x['t']} for x in c]})
    scenes = []
    imgdir = os.path.join(PUB, 'img')
    credits = json.load(open(os.path.join(imgdir, 'credits.json'), encoding='utf-8')) if os.path.exists(os.path.join(imgdir, 'credits.json')) else {}
    for si, sc in enumerate(cfg[k]['scenes']):
        ik = '%s_%d' % (k, si)
        if 'cards' not in sc and not sc.get('noimg') and os.path.exists(os.path.join(imgdir, ik + '.jpg')) and ik in credits:
            cr = credits[ik]
            st = 0 if sc['c'] == 0 else sent_time(sc['c'])
            b = sc['big']
            scenes.append({'start': st, 'big': b['text'], 'size': int(b.get('size', 120)), 'small': (sc.get('small') or {}).get('text'),
                           'img': ik + '.jpg', 'credit': 'Imagem: %s · %s · Wikimedia Commons' % (cr['artist'], cr['license'])})
            continue
        st = 0 if sc['c'] == 0 else sent_time(sc['c'])
        if 'cards' in sc:
            cs = [find_card(p) for p in sc['cards']]
            cs = [c for c in cs if c]
            if cs:
                scenes.append({'start': st, 'cards': cs, 'label': sc.get('label', ''), 'rot': bool(sc.get('rots'))}); continue
            scenes.append({'start': st, 'big': cfg[k]['title'], 'size': 100}); continue
        b = sc['big']
        scenes.append({'start': st, 'big': b['text'], 'size': int(b.get('size', 120)), 'small': (sc.get('small') or {}).get('text')})
    scenes.sort(key=lambda s: s['start'])
    th = cfg[k].get('theme') or {'bg1': [28, 22, 14], 'bg2': [5, 3, 2], 'accent': [212, 175, 105]}
    props = {'audio': k + '.mp3', 'title': cfg[k]['title'], 'tag': cfg[k].get('tag', 'CARTAS NA MESA'), 'theme': th,
             'duration': dur, 'chunks': ch, 'scenes': scenes}
    json.dump(props, open(os.path.join(BASE, 'props', k + '.json'), 'w', encoding='utf-8'), ensure_ascii=False)
    print('props', k, round(dur, 1), len(ch), len(scenes))
