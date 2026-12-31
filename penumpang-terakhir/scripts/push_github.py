#!/usr/bin/env python3
import base64, json, os, sys, time, urllib.request, urllib.error
sys.path.insert(0, "/opt/muse/skills/custom-connector-setup/bin")
from dynamic_credentials import add_surrogate_to_request

REPO = "riswik/render-video"
BASE = os.path.expanduser("~/workspace/video-projects/penumpang-terakhir")
PREFIX = "penumpang-terakhir"

def call(method, path, body=None, raw=False):
    req = urllib.request.Request(
        f"https://api.github.com{path}",
        data=json.dumps(body).encode() if body is not None else None, method=method)
    add_surrogate_to_request(req, "custom.github", allowed_hosts=["api.github.com"])
    req.add_header("Accept", "application/vnd.github+json")
    req.add_header("X-GitHub-Api-Version", "2022-11-28")
    if body is not None:
        req.add_header("Content-Type", "application/json")
    try:
        with urllib.request.urlopen(req, timeout=180) as r:
            data = r.read()
            return r.status, (data if raw else json.loads(data or b"{}"))
    except urllib.error.HTTPError as e:
        data = e.read()
        return e.code, (data if raw else json.loads(data or b"{}"))

def collect():
    files = []
    for root, dirs, names in os.walk(BASE):
        dirs[:] = [d for d in dirs if d not in ("node_modules", "out", "frames")]
        for n in names:
            full = os.path.join(root, n)
            rel = os.path.relpath(full, BASE)
            if rel.startswith("scripts/narasi.wav"):
                continue
            files.append((f"{PREFIX}/{rel}", full))
    return sorted(files)

def push():
    files = collect()
    print(len(files), "files")
    s, ref = call("GET", f"/repos/{REPO}/git/ref/heads/main")
    head = ref["object"]["sha"]
    s, commit = call("GET", f"/repos/{REPO}/git/commits/{head}")
    base_tree = commit["tree"]["sha"]
    tree = []
    for path, full in files:
        content = base64.b64encode(open(full, "rb").read()).decode()
        s, blob = call("POST", f"/repos/{REPO}/git/blobs", {"content": content, "encoding": "base64"})
        assert s == 201, (path, s, blob)
        tree.append({"path": path, "mode": "100644", "type": "blob", "sha": blob["sha"]})
        print("blob", path)
    s, new_tree = call("POST", f"/repos/{REPO}/git/trees", {"base_tree": base_tree, "tree": tree})
    assert s == 201, (s, new_tree)
    s, new_commit = call("POST", f"/repos/{REPO}/git/commits", {
        "message": "Tambah proyek Penumpang Terakhir (Ara lip-sync, TTS Muse)",
        "tree": new_tree["sha"], "parents": [head]})
    assert s == 201, (s, new_commit)
    s, upd = call("PATCH", f"/repos/{REPO}/git/refs/heads/main", {"sha": new_commit["sha"]})
    print("push", s, new_commit["sha"])
    return new_commit["sha"]

def dispatch():
    s, d = call("POST", f"/repos/{REPO}/actions/workflows/render-video.yml/dispatches", {
        "ref": "main",
        "inputs": {"project": "penumpang-terakhir", "composition": "PenumpangTerakhir",
                   "output": "penumpang-terakhir.mp4", "concurrency": "4"}})
    print("dispatch", s, d if s != 204 else "")
    assert s == 204

def latest_run(after_id=0):
    s, runs = call("GET", f"/repos/{REPO}/actions/runs?per_page=5")
    for r in runs.get("workflow_runs", []):
        if r["id"] > after_id:
            return r
    return None

if __name__ == "__main__":
    cmd = sys.argv[1]
    if cmd == "push":
        push()
    elif cmd == "dispatch":
        before = latest_run()
        before_id = before["id"] if before else 0
        dispatch()
        for _ in range(30):
            time.sleep(5)
            r = latest_run(before_id)
            if r:
                print("RUN", r["id"], r["status"], r["html_url"], r["created_at"])
                break
    elif cmd == "status":
        r = latest_run()
        print("RUN", r["id"], r["status"], r.get("conclusion"), r["html_url"], r["created_at"], r["updated_at"])
        s, jobs = call("GET", f"/repos/{REPO}/actions/runs/{r['id']}/jobs")
        for j in jobs.get("jobs", []):
            for st in j.get("steps", []):
                print(" ", st["name"], st["status"], st.get("conclusion"), st.get("started_at"), st.get("completed_at"))
    elif cmd == "artifact":
        r = latest_run()
        s, arts = call("GET", f"/repos/{REPO}/actions/runs/{r['id']}/artifacts")
        for a in arts.get("artifacts", []):
            print("ARTIFACT", a["id"], a["name"], a["size_in_bytes"])
            # download zip (redirect to signed URL; do not forward credential)
            req = urllib.request.Request(a["archive_download_url"])
            add_surrogate_to_request(req, "custom.github", allowed_hosts=["api.github.com"])
            class NoAuthRedirect(urllib.request.HTTPRedirectHandler):
                def redirect_request(self, req, fp, code, msg, headers, newurl):
                    new = urllib.request.Request(newurl)
                    return new
            opener = urllib.request.build_opener(NoAuthRedirect())
            with opener.open(req, timeout=300) as resp:
                data = resp.read()
            out = os.path.join(BASE, "out", "artifact.zip")
            os.makedirs(os.path.dirname(out), exist_ok=True)
            open(out, "wb").write(data)
            print("saved", out, len(data))
