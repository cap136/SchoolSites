"""Builds the school copy: every site in sites.txt, under the same paths as cap136.github.io,
with links to cap136.github.io pointed at the school address (host.txt)."""
import os, re, shutil, subprocess, sys, html
OWNER = "cap136"
HOME = OWNER + ".github.io"
HOST = open("host.txt").read().strip()
OUT = sys.argv[1] if len(sys.argv) > 1 else "out"
TEXT = (".html", ".htm", ".js", ".mjs", ".css", ".json", ".txt", ".md", ".svg", ".webmanifest", ".xml", ".csv")
MAX = 25 * 1024 * 1024
sites = [l.strip() for l in open("sites.txt") if l.strip() and not l.startswith("#")]
for f in os.listdir(OUT) if os.path.isdir(OUT) else []:
    if f != ".git": p = os.path.join(OUT, f); shutil.rmtree(p) if os.path.isdir(p) else os.remove(p)
os.makedirs(OUT, exist_ok=True)
tmp = "/tmp/src"; shutil.rmtree(tmp, ignore_errors=True); os.makedirs(tmp)
used = set(); done = []
INCLUDED = {n.lower() for n in sites}
def swap(m):
    """Point links at the school copy only for sites that are in it; others keep their github.io address."""
    tail = m.group(1)
    if tail is None or tail[1:].lower() in INCLUDED: return HOST + (tail or "")
    return m.group(0)
for name in sites:
    src = os.path.join(tmp, name)
    r = subprocess.run(["git", "clone", "-q", "--depth", "1", f"https://github.com/{OWNER}/{name}.git", src])
    if r.returncode: print("skip (could not copy)", name); continue
    dst = os.path.join(OUT, name)
    for root, dirs, files in os.walk(src):
        dirs[:] = [d for d in dirs if d not in (".git", ".github")]
        for fn in files:
            a = os.path.join(root, fn); rel = os.path.relpath(a, src); b = os.path.join(dst, rel)
            if os.path.getsize(a) > MAX: print("skip (over 25 MB)", name, rel); continue
            os.makedirs(os.path.dirname(b), exist_ok=True)
            if fn.lower().endswith(TEXT):
                try: t = open(a, encoding="utf-8").read()
                except UnicodeDecodeError: shutil.copy2(a, b); continue
                for m in re.finditer(re.escape(HOME) + r"/([A-Za-z0-9_.-]+)", t, re.I): used.add(m.group(1))
                t = re.sub(re.escape(HOME) + r"(/[A-Za-z0-9_.-]+)?", swap, t, flags=re.I)
                open(b, "w", encoding="utf-8").write(t)
            else: shutil.copy2(a, b)
    done.append(name)
# GitHub Pages ignores capital letters in a site's name; this host doesn't, so send other spellings to the right folder.
red = []
for name in done:
    vs = {u for u in used if u.lower() == name.lower() and u != name} | ({name.lower()} - {name})
    for v in sorted(vs): red += [f"/{v} /{name}/ 301", f"/{v}/* /{name}/:splat 301"]
for name in done: red.append(f"/{name} /{name}/ 301")
open(os.path.join(OUT, "_redirects"), "w").write("\n".join(red) + "\n")
cards = "".join(f'<li><a href="/{n}/">{html.escape(n)}</a></li>' for n in done)
open(os.path.join(OUT, "index.html"), "w").write(f"""<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>School copy of my sites</title><style>body{{font:16px/1.5 system-ui,sans-serif;max-width:720px;margin:40px auto;padding:0 16px;color:#1d2a28}}
ul{{list-style:none;padding:0;display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:10px}}a{{display:block;padding:12px 14px;border:1px solid #d6dedb;border-radius:12px;color:#1f5f56;text-decoration:none;font-weight:600}}a:hover{{background:#eef5f3}}</style></head>
<body><h1>My sites (school copy)</h1><p>The same sites as cap136.github.io, for networks that block GitHub. This copy updates by itself.</p><ul>{cards}</ul></body></html>""")
print("built", len(done), "sites:", ", ".join(done))
