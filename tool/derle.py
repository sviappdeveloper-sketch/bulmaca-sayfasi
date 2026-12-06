#!/usr/bin/env python3
"""public/index.html'i üretir: tool/oyun-kaynak.html + tool/kelime-bankasi.txt + tool/cengeller.json
Kullanım: python3 tool/derle.py"""
import json, os
D = os.path.dirname(os.path.abspath(__file__))
src = open(os.path.join(D, 'oyun-kaynak.html'), encoding='utf-8').read()
bank = open(os.path.join(D, 'kelime-bankasi.txt'), encoding='utf-8').read().strip()
cg = open(os.path.join(D, 'cengeller-orta.json'), encoding='utf-8').read().strip()  # 7×7 (1.6'dan beri); eski 10×8 set cengeller.json olarak duruyor
cgk = open(os.path.join(D, 'cengeller-kucuk.json'), encoding='utf-8').read().strip()
kp = os.path.join(D, 'firebase-web-key.txt')
fbkey = open(kp).read().strip() if os.path.exists(kp) else ''
assert '`' not in bank and '${' not in bank
out = src.replace('__BANK__', bank, 1).replace('__FBKEY__', fbkey, 1).replace('__CGK__', cgk, 1).replace('__CG__', cg, 1)
open(os.path.join(D, '..', 'public', 'index.html'), 'w', encoding='utf-8').write(out)
print('public/index.html yazıldı', len(out))
