#!/usr/bin/env python3
"""Bulmaca Sayfası: App Store Connect durumunu YALNIZ OKUR (hiçbir şeyi değiştirmez).
Sürümler, inceleme gönderimleri, son derlemeler ve Apple'ın çözüm merkezi mesajları yazdırılır."""
import json, os, time, urllib.request, urllib.error
import jwt

API = "https://api.appstoreconnect.apple.com/v1"
APP_ID = "6843054341"


def token():
    now = int(time.time())
    return jwt.encode({"iss": os.environ["ASC_ISSUER_ID"], "iat": now, "exp": now + 1000, "aud": "appstoreconnect-v1"},
                      os.environ["ASC_KEY_P8"], algorithm="ES256", headers={"kid": os.environ["ASC_KEY_ID"], "typ": "JWT"})


def get(path):
    req = urllib.request.Request(API + path if not path.startswith("http") else path,
                                 headers={"Authorization": "Bearer " + token()})
    try:
        with urllib.request.urlopen(req) as r:
            return json.load(r)
    except urllib.error.HTTPError as e:
        print("HATA", path, e.code, e.read().decode()[:400])
        return {"data": []}


print("== Sürümler")
for v in get(f"/apps/{APP_ID}/appStoreVersions?limit=6&fields[appStoreVersions]=versionString,appStoreState,appVersionState,releaseType,createdDate")["data"]:
    a = v["attributes"]
    print(f"  {a.get('versionString')}: {a.get('appStoreState')} / {a.get('appVersionState')} (yayın: {a.get('releaseType')}, açıldı {a.get('createdDate')})")

print("== İnceleme gönderimleri")
for s in get(f"/reviewSubmissions?filter[app]={APP_ID}&limit=6")["data"]:
    a = s["attributes"]
    print(f"  {s['id']}: {a.get('state')} gönderildi {a.get('submittedDate')}")

print("== Son derlemeler")
for b in get(f"/builds?filter[app]={APP_ID}&sort=-uploadedDate&limit=4")["data"]:
    a = b["attributes"]
    print(f"  {a.get('version')}: {a.get('processingState')} yüklendi {a.get('uploadedDate')}")

print("== Çözüm merkezi (ret mesajları)")
for t in get(f"/apps/{APP_ID}/reviewSubmissions?limit=3")["data"][:0]:
    pass
try:
    th = get(f"/resolutionCenterThreads?filter[app]={APP_ID}&limit=3")
    for t in th.get("data", []):
        print("  konu:", t["id"], t["attributes"])
        msgs = get(f"/resolutionCenterThreads/{t['id']}/resolutionCenterMessages?limit=5")
        for m in msgs.get("data", []):
            print("   -", json.dumps(m["attributes"], ensure_ascii=False)[:1500])
except Exception as e:
    print("  okunamadı:", e)
print("Bitti.")
