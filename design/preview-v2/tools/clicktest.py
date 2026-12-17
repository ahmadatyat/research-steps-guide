# usage: python3 clicktest.py PROJECT_DIR STEPS_JSON WIDTH HEIGHT
import json, os, re, subprocess, sys, tempfile
from playwright.sync_api import sync_playwright
COMMAND, SHELL_DIR, RUNTIME_DIR, WORK_DIR = "/usr/local/bin/frame-emulator", "/opt/frame-emulator/sets/825e2d779dfc41463b74c69279b7b5c7313cbbc707ce9e959529ba41c04da838/shell", "/opt/frame-emulator/sets/825e2d779dfc41463b74c69279b7b5c7313cbbc707ce9e959529ba41c04da838/runtime", "/opt/frame-emulator/run"
TYPE_FILES = "/opt/frame-emulator/run/type-bysjdlve"
PROJECT, STEPS, W, H = sys.argv[1], json.load(open(sys.argv[2])), int(sys.argv[3]), int(sys.argv[4])
THEME = sys.argv[5] if len(sys.argv) > 5 else ''
os.environ.setdefault("NO_PROXY", "127.0.0.1,localhost")
for name in ("NODE_OPTIONS", "NODE_PATH", "NODE_COMPILE_CACHE", "PLAYWRIGHT_NODEJS_PATH"):
    os.environ.pop(name, None)
os.environ["WS_NO_BUFFER_UTIL"] = os.environ["WS_NO_UTF_8_VALIDATE"] = "1"
out = tempfile.mkdtemp(prefix="click-", dir=WORK_DIR)
serve = subprocess.Popen([COMMAND, "serve", TYPE_FILES, "--shell-dir", SHELL_DIR, "--runtime-dir", RUNTIME_DIR, "--contract", "0.2.47", "--caps-from-meta", "--project", PROJECT], stdout=subprocess.PIPE, stderr=subprocess.DEVNULL, text=True)
log = []
try:
    ready = json.loads(serve.stdout.readline())
    with sync_playwright() as pw:
        browser = pw.chromium.connect_over_cdp(ready["cdp"])
        page = browser.contexts[0].new_page()
        page.set_viewport_size({"width": W, "height": H})
        errs = []
        page.on("pageerror", lambda e: errs.append("uncaught: " + str(e)[:300]))
        page.on("console", lambda m: m.type == "error" and 'attribute d' not in m.text and 'Content-Security' not in m.text and 'Failed to load' not in m.text and errs.append(m.text[:300]))
        url = ready["shellUrl"]
        if THEME: page.emulate_media(color_scheme=THEME)
        page.goto(url)
        page.wait_for_function("() => (window.__frameEmulator?.diag()?.marks ?? []).some(m => m.ev === 'ready')", timeout=20000)
        page.wait_for_timeout(2500)
        def app():
            for f in page.frames:
                try:
                    if f.locator('.rs').count() > 0: return f
                except Exception: pass
            return None
        f = app()
        log.append('app frame found: %s' % bool(f))
        n = 0
        def shot(tag):
            global n
            n += 1
            p = '%s/%02d-%s.png' % (out, n, tag)
            page.screenshot(path=p); log.append('shot ' + p)
        shot('start')
        for st in STEPS:
            act = st[0]
            try:
                f = app()
                if act == 'click':
                    f.locator(st[1] + ' >> visible=true').first.click(timeout=4000)
                elif act == 'text':
                    f.get_by_text(st[1]).locator('visible=true').first.click(timeout=4000)
                elif act == 'role':
                    f.get_by_role(st[1], name=st[2], exact=True).first.click(timeout=4000)
                elif act == 'key':
                    page.keyboard.press(st[1])
                elif act == 'type':
                    page.keyboard.type(st[1], delay=30)
                elif act == 'hover':
                    f.locator(st[1] + ' >> visible=true').first.hover(timeout=4000)
                elif act == 'drag':
                    b = f.locator(st[1] + ' >> visible=true').first.bounding_box()
                    x, y = b['x'] + 30, b['y'] + b['height'] / 2
                    page.mouse.move(x, y); page.mouse.down(); 
                    for k in range(1, 11): page.mouse.move(x + st[2] * k / 10, y); page.wait_for_timeout(30)
                    page.mouse.up()
                elif act == 'html5drag':
                    f.locator(st[1]).first.drag_to(f.locator(st[2]).first, timeout=5000)
                elif act == 'count':
                    log.append('count %s = %d' % (st[1], f.locator(st[1]).count()))
                elif act == 'text?':
                    log.append('text %s = %r' % (st[1], f.locator(st[1]).first.inner_text(timeout=3000)[:160]))
                elif act == 'scroll':
                    f.evaluate("(y) => { const c = document.querySelector('.rs .col'); if (c && c.scrollHeight > c.clientHeight) c.scrollTop = y; else window.scrollTo(0, y); }", st[1])
                elif act == 'mclick':
                    b = f.locator(st[1] + ' >> visible=true').first.bounding_box(); log.append('bbox %s' % b)
                    page.mouse.click(b['x'] + b['width']/2, b['y'] + b['height']/2)
                elif act == 'peval':
                    log.append('peval -> %r' % page.evaluate(st[1]))
                elif act == 'feval':
                    for fr in page.frames:
                        try: log.append('feval %s -> %r' % (fr.url[:60], fr.evaluate(st[1])))
                        except Exception as e: log.append('feval err %s' % fr.url[:60])
                elif act == 'js':
                    f.locator(st[1] + ' >> visible=true').first.evaluate('el => el.click()')
                elif act == 'eval':
                    log.append('eval %s -> %r' % (st[1][:60], f.evaluate(st[1])))
                elif act == 'wait':
                    page.wait_for_timeout(st[1]); continue
                page.wait_for_timeout(st[-1] if isinstance(st[-1], int) and act not in ('drag', 'scroll', 'wait') else 800)
                if act not in ('count', 'text?', 'type', 'hover') or (len(st) > 2 and st[-1] == 'shot'):
                    shot(re.sub(r'\W+', '_', str(st[1]))[:30])
            except Exception as e:
                log.append('FAIL %s: %s' % (st, str(e).split('\n')[0][:200]))
                shot('fail')
        log.append('errors: %s' % errs[:10])
finally:
    serve.terminate()
print('\n'.join(log))
