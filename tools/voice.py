#!/usr/bin/env python3
"""影片配音：逐段合成 -> 词级对齐 -> 按句停顿重排 -> m4a 与时间表。
python3 tools/voice.py tts [ep..]   合成（有缓存）
python3 tools/voice.py align [ep..] 对齐并输出 public/voice"""
import subprocess, sys, json, hashlib, os, re, wave, array, difflib, concurrent.futures as cf
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); RAW = R + '/tools/voice-raw'; OUT = R + '/public/voice'
TTS = os.path.expanduser('~/.config/magpie/library/skills/tts/scripts/tts.py')
STYLE = 'friendly, clear and confident documentary narrator speaking natural Mandarin Chinese, conversational, medium pace, warm, with quiet wit'
eps = json.loads(subprocess.run(['bun', '-e', "import {EPISODES} from './src/content/episodes.ts'; console.log(JSON.stringify(EPISODES))"], cwd=R, capture_output=True, text=True, check=True).stdout)
segs = [(e, s) for e in eps for s in e['segs']]
def text(s): return '\n\n'.join(b['vo'] for b in s['beats'] if b.get('vo'))
def raw(e, s): return f"{RAW}/{e['id']}-{s['id']}-{hashlib.sha1((STYLE + text(s)).encode()).hexdigest()[:8]}.wav"
def tts(x):
    e, s = x; f = raw(e, s)
    if os.path.exists(f): return f, 'cache'
    for k in range(3):
        p = subprocess.run([TTS, text(s), '--voice', 'Charon', '--style', STYLE, '-o', f], capture_output=True, text=True)
        if p.returncode == 0 and os.path.exists(f): return f, 'ok'
    return f, 'FAIL ' + p.stderr[-300:]
KEEP = re.compile(r'[\w]', re.U)
def norm(t): return [c.lower() for c in t if KEEP.match(c)]
def align():
    import mlx_whisper
    for e in [e for e in eps if len(sys.argv) < 3 or e['id'] in sys.argv[2:]]:
        tl = {}
        for s in e['segs']:
            f = raw(e, s); cache = f[:-4] + '.json'
            if not os.path.exists(cache):
                # 偶尔会漏听后半段，换几组参数取覆盖率最高的
                want = norm(text(s)); top = (-1, None)
                for kw in ({'initial_prompt': '以下是普通话的句子。' + text(s)[:120]}, {}, {'temperature': .2, 'no_speech_threshold': None}, {'initial_prompt': '以下是普通话的句子。', 'hallucination_silence_threshold': 2.0}):
                    r = mlx_whisper.transcribe(f, path_or_hf_repo='mlx-community/whisper-large-v3-turbo', language='zh', word_timestamps=True, condition_on_previous_text=False, **kw)
                    w = [[w['word'], float(w['start']), float(w['end'])] for g in r['segments'] for w in g['words']]; got = [c for x in w for c in norm(x[0])]
                    cov = sum(b[2] for b in difflib.SequenceMatcher(None, want, got, autojunk=False).get_matching_blocks()) / len(want)
                    if cov > top[0]: top = (cov, w)
                    if cov > .9: break
                json.dump(top[1], open(cache, 'w'), ensure_ascii=False)
            W = json.load(open(cache)); hc, ht = [], []
            for w, a, b in W:
                cs = norm(w)
                for i, c in enumerate(cs): hc.append(c); ht.append((float(a) + (float(b) - float(a)) * i / len(cs), float(a) + (float(b) - float(a)) * (i + 1) / len(cs)))
            beats = [b for b in s['beats']]; sc = []; own = []
            for bi, b in enumerate(beats):
                for ci, c in enumerate(b.get('vo') or ''):
                    if KEEP.match(c): sc.append(c.lower()); own.append((bi, ci))
            t = [None] * len(sc); m = difflib.SequenceMatcher(None, sc, hc, autojunk=False)
            for a, b, n in m.get_matching_blocks():
                for k in range(n): t[a + k] = ht[b + k]
            cover = sum(x is not None for x in t) / len(t)
            last = 0.0; i = 0
            while i < len(t):
                if t[i] is None:
                    j = i
                    while j < len(t) and t[j] is None: j += 1
                    nx = t[j][0] if j < len(t) else (ht[-1][1] if ht else last)
                    for k in range(i, j): t[k] = (last + (nx - last) * (k - i) / (j - i), last + (nx - last) * (k - i + 1) / (j - i))
                    i = j
                else: last = t[i][1]; i += 1
            wv = wave.open(f); sr = wv.getframerate(); pcm = array.array('h', wv.readframes(wv.getnframes())); dur = len(pcm) / sr
            win = int(sr * .01); env = [max(abs(v) for v in pcm[i:i + win]) if i + win <= len(pcm) else 0 for i in range(0, len(pcm), win)]
            # 每拍的起止：在两拍之间找最安静的位置切
            rng = {}
            for (bi, ci), tt in zip(own, t): a = rng.setdefault(bi, [tt[0], tt[1]]); a[1] = tt[1]
            ks = sorted(rng); cut = [0.0]
            for a, b in zip(ks, ks[1:]):
                lo, hi = rng[a][1] - .25, rng[b][0] + .25; lo, hi = max(0, lo), max(lo + .1, hi)
                xs = range(int(lo * 100), min(len(env), int(hi * 100) + 1)); best = None
                run = 0
                for x in xs:
                    run = run + 1 if env[x] < 420 else 0
                    if run and (best is None or run > best[0]): best = (run, x)
                cut.append((best[1] - best[0] / 2) / 100 if best else min(xs, key=lambda x: env[x]) / 100)
            cut.append(dur); out = array.array('h'); B = []; HEAD = .35
            out.extend([0] * int(sr * HEAD)); vi = 0
            for bi, b in enumerate(beats):
                st = len(out) / sr
                if b.get('vo'):
                    a, z = cut[vi], cut[vi + 1]; vi += 1
                    ia, iz = int(a * 100), min(len(env), int(z * 100))
                    while ia < iz and env[ia] < 420: ia += 1
                    while iz > ia and env[iz - 1] < 420: iz -= 1
                    a, z = max(a, ia / 100 - .08), min(z, iz / 100 + .12); clip = pcm[int(a * sr):int(z * sr)]; n = int(sr * .012)
                    for k in range(min(n, len(clip))): clip[k] = int(clip[k] * k / n); clip[-1 - k] = int(clip[-1 - k] * k / n)
                    out.extend(clip); ch = [None] * len(b['vo'])
                    for (q, ci), tt in zip(own, t):
                        if q == bi: ch[ci] = round(max(0, tt[0] - a), 2)
                    p = 0
                    for k in range(len(ch)):
                        if ch[k] is None: ch[k] = p
                        p = ch[k] = max(p, ch[k])
                    vend = len(out) / sr - st
                else: ch = []; vend = 0; out.extend([0] * int(sr * (b.get('len') or 2)))
                out.extend([0] * int(sr * (b.get('pause') or .35))); B.append({'t': round(st, 3), 'd': round(len(out) / sr - st, 3), 'v': round(vend, 3), 'ch': ch})
            tmp = f'{RAW}/{e["id"]}-{s["id"]}-mix.wav'; o = wave.open(tmp, 'wb'); o.setnchannels(1); o.setsampwidth(2); o.setframerate(sr); o.writeframes(out.tobytes()); o.close()
            subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', tmp, '-af', 'highpass=f=70,loudnorm=I=-16:TP=-1.5:LRA=9', '-ar', '48000', '-c:a', 'aac', '-b:a', '96k', '-movflags', '+faststart', f'{OUT}/{e["id"]}-{s["id"]}.m4a'], check=True)
            tl[s['id']] = {'d': round(len(out) / sr, 3), 'beats': B}; print(e['id'], s['id'], f'{len(out) / sr:.1f}s', f'对齐 {cover:.0%}', flush=True)
        json.dump(tl, open(f'{OUT}/{e["id"]}.json', 'w'), ensure_ascii=False, separators=(',', ':'))
if sys.argv[1] == 'tts':
    pick = [x for x in segs if len(sys.argv) < 3 or x[0]['id'] in sys.argv[2:]]
    with cf.ThreadPoolExecutor(5) as ex:
        for f, st in ex.map(tts, pick): print(os.path.basename(f), st, flush=True)
else: align()
