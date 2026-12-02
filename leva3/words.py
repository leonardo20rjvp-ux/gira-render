import asyncio, json, os, sys
import edge_tts

VOICE = 'pt-BR-AntonioNeural'
RATE = '+8%'
SRC = r'C:\claude-teste\social\leva3'
OUT = r'C:\claude-teste\social\remotion\public'

async def one(k):
    txt = open(os.path.join(SRC, k + '.txt'), encoding='utf-8').read().strip()
    comm = edge_tts.Communicate(txt, VOICE, rate=RATE, boundary='WordBoundary')
    words = []
    with open(os.path.join(OUT, k + '.mp3'), 'wb') as f:
        async for ch in comm.stream():
            if ch['type'] == 'audio':
                f.write(ch['data'])
            elif ch['type'] == 'WordBoundary':
                words.append({'t': ch['offset'] / 1e7, 'd': ch['duration'] / 1e7, 'w': ch['text']})
    json.dump({'words': words, 'text': txt}, open(os.path.join(OUT, k + '.json'), 'w', encoding='utf-8'), ensure_ascii=False)
    print('OK', k, len(words), flush=True)

async def main(keys):
    for k in keys:
        if os.path.exists(os.path.join(OUT, k + '.json')):
            continue
        for attempt in range(3):
            try:
                await one(k); break
            except Exception as e:
                print('ERR', k, e, flush=True); await asyncio.sleep(5)

keys = sys.argv[1:] or ['L%02d' % i for i in range(1, 21)]
asyncio.run(main(keys))
