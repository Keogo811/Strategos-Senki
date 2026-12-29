import sys,base64,io
from playwright.sync_api import sync_playwright
from PIL import Image
args=sys.argv[1]; out=sys.argv[2]
with sync_playwright() as p:
    b=p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox","--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader","--ignore-gpu-blocklist"])
    g=b.new_page(viewport={"width":800,"height":600}); g.on("console",lambda m:(m.type in("error","warning") and "GPU" not in m.text and "404" not in m.text) and print("C",m.text[:900])); g.on("pageerror",lambda e:print("ERR",e))
    g.goto("http://localhost:8099/rendu.html?"+args); g.wait_for_function("window.fini",timeout=560000)
    d=g.evaluate("document.getElementById('c').toDataURL('image/png')"); im=Image.open(io.BytesIO(base64.b64decode(d.split(',')[1]))); im.save(out); print(im.size); b.close()
