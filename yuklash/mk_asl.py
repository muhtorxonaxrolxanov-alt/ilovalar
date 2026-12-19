# 🛡 Asl APK ro'yxati (2026-12-19): har APK ning SHA-256 xeshi -> yuklash/apk/asl.json.
# Yuklash sahifasi shu bilan «yuklagan faylingiz asl nusxami?» ni telefonning o'zida tekshiradi (soxta, virusli nusxalardan himoya).
import hashlib, json, os, sys, time
d = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'apk')
out = {'cert': '5f3b8a74702cb5bf49ea5d0c233fff358abe4a584742a000a68fdf04ceb122b6', 'apk': {}}
for f in sorted(os.listdir(d)):
    if not f.endswith('.apk'): continue
    p = os.path.join(d, f); h = hashlib.sha256(open(p, 'rb').read()).hexdigest()
    out['apk'][f] = {'sha': h, 'size': os.path.getsize(p), 'date': time.strftime('%Y-%m-%d', time.localtime(os.path.getmtime(p)))}
json.dump(out, open(os.path.join(d, 'asl.json'), 'w'), indent=1)
print('asl.json:', len(out['apk']), 'ta APK')
