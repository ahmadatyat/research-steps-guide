"""Turn the approved preview v2 stylesheet (design/preview-v2/src/app.css) into assets/v2.css for the real site.

Run: python3 scripts/v2css.py
- Every v2 class gets a "v-" prefix, so it never clashes with the older classes in assets/style.css.
- The v2 root class .rs becomes .v. Element rules (button, p, strong ...) skip anything inside .legacy,
  where older content (teaching folds, tools, the AI box) keeps its own look.
- .dark becomes the site's dark theme switch; .phone rules move into a phone media query.
- Every colour maps to a token from the top of assets/style.css, so light and dark both work.
- Keyframes get a "v-" prefix too.
Hand additions for the real site live in the ADD block at the end of this file.
"""
import re, os
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
src = re.sub(r'/\*.*?\*/', '', open(os.path.join(root, 'design/preview-v2/src/app.css')).read(), flags=re.S)

# ---------- colours -> tokens ----------
ROOT = ('.v{--paper:var(--bg);--panel:var(--surface);--light:var(--surface-2);--sub:var(--ink-3);'
        '--gap:16px;--ease:cubic-bezier(.22,1,.36,1);--okb:var(--ok-bg);--okf:var(--ok);--wab:var(--warn-bg);--waf:var(--warn-ink);'
        '--dob:var(--info-bg);--dof:var(--info-ink);--bab:var(--bad-bg);--baf:var(--bad);--tob:var(--accent-soft);--tof:var(--ink-3);'
        'position:relative;color:var(--ink);font:500 14px/1.4 Urbanist,system-ui,sans-serif;-webkit-font-smoothing:antialiased}')
COLOURS = [
    ('background:#080808;color:#eee;--sub:#bdbdbd;--line:#383838;--light:#1c1c1c;--ink:#fafafa;--panel:#151515',
     'background:var(--dark);color:var(--on-dark);--sub:var(--on-dark-2);--line:var(--dark-line);--light:var(--dark-2);--ink:var(--dark-ink);--panel:var(--dark-panel)'),
    ('#15231d;color:#7fc79b', 'var(--up-bg);color:var(--up-ink)'),
    ('color:#b74738;background:#fae2df', 'color:var(--urgent-ink);background:var(--urgent-bg)'),
    ('#ffffff59', 'var(--column)'),
    ('#1c1c1c', 'var(--column)'),
    ('#646464;color:#fafafa', 'var(--av1-bg);color:var(--av1-ink)'),
    ('background:#646464', 'background:var(--bar)'),
    ('background:#8a8a8a', 'background:var(--bar)'),
    ('#f7f6f2', 'var(--doc-paper)'), ('#d6d4cf', 'var(--doc-line)'), ('#9a988f', 'var(--doc-head)'),
    ('background:#2f6fe0;color:#fff', 'background:var(--gdoc);color:var(--gdoc-ink)'),
    ('#16151160', 'var(--scrim)'),
    ('0 10px 20px -12px #080808bf', 'var(--shadow-primary)'),
    ('background:#242424', 'background:var(--black)'),
    ('#282828', 'var(--dark-hover)'),
    ('#8883', 'var(--blk-mark)'), ('#8881', 'var(--hover)'),
    ('#9993', 'var(--area)'),
    ('#3a9a62', 'var(--dot-on)'), ('#c99a2e', 'var(--dot-paid)'),
    ('#0000001f', 'var(--knob-shadow)'), ('#08080813', 'var(--line-2)'),
    ('#0004', 'var(--tile-shadow)'), ('#0009', 'var(--pop-shadow)'), ('#0007', 'var(--pop-shadow)'), ('#0006', 'var(--pop-shadow)'),
    ('#0008', 'var(--pop-shadow)'), ('#050505', 'var(--dark)'),
    ('#fff3', 'var(--dark-line)'), ('#151515', 'var(--dark-panel)'), ('#fff2', 'var(--dark-line)'),
    ('color:#f08a80;background:#2b1715', 'color:var(--urgent-ink);background:var(--urgent-bg)'),
]
KEYFRAMES = set(re.findall(r'@keyframes ([\w-]+)', src))

def colours(decl):
    for a, b in COLOURS:
        decl = decl.replace(a, b)
    for k in KEYFRAMES:
        decl = re.sub(r'(animation(?:-name)?:[^;}]*?)(?<![\w-])' + re.escape(k) + r'(?![\w-])', lambda m: m.group(1) + 'v-' + k, decl)
    return decl

ELEMENT_ROOTS = ('button', 'input', 'select', 'textarea', 'small', 'p', 'h2', 'strong', 'b', ':focus-visible', 'details', 'summary', '*')

def cls(sel):
    return re.sub(r'\.(?!v\b)([a-zA-Z][\w-]*)', r'.v-\1', sel)

def one(sel):
    """Return (selector, is_phone) or None to drop."""
    s = sel.strip()
    if s in ('body', '.rs.pc', '.rs.phone') or s.startswith('.rs.phone') or s.startswith(':root.rs-revealing'):
        return None
    phone = False
    if s.startswith('.phone '):
        phone, s = True, s[len('.phone '):]
        if s.startswith('.rs '):
            s = s[4:]
    if s == '.rs.dark':
        return None
    # Specificity is kept exactly as in v2: .rs becomes .v (one class, as before); a v2 rule that had no .rs
    # gets :where(.v), which adds nothing; .dark becomes [data-theme="dark"] (one attribute = one class).
    # A phone rule keeps one extra class (.v), as .phone gave it.
    scope = '.v ' if phone else ':where(.v) '
    if s.startswith('.rs.dark'):
        s = '[data-theme="dark"] .v' + s[len('.rs.dark'):]
    if s.startswith('.dark '):
        s = '[data-theme="dark"] :where(.v) ' + cls(s[len('.dark '):])
    elif s.startswith('.rs:not(.dark) '):
        s = ':root:not([data-theme="dark"]) .v ' + cls(s[len('.rs:not(.dark) '):])
    elif s.startswith('.rs '):
        s = '.v ' + cls(s[4:])
    elif s == '.rs':
        s = '.v'
    elif s.startswith(':root'):
        pass
    elif re.match(r'^[a-z]', s):
        s = scope + s
    else:
        s = scope + cls(s) if not s.startswith('.v') else cls(s)
    # element rules must not reach older content kept inside .legacy
    last = re.split(r'[\s>+~]+', s)[-1]
    if '.v-' not in last and s != '.v':
        s = ':is(' + s + '):not(:where(.legacy, .legacy *))'
    return s, phone

out, phone_rules, i, n = [], [], 0, len(src)
def blocks(text):
    """Yield (prelude, body) at depth 0."""
    j, depth, start, pre = 0, 0, 0, None
    while j < len(text):
        c = text[j]
        if c == '{':
            if depth == 0:
                pre, start = text[start:j].strip(), j + 1
            depth += 1
        elif c == '}':
            depth -= 1
            if depth == 0:
                yield pre, text[start:j]
                start = j + 1
        j += 1

for pre, body in blocks(src):
    if pre.startswith('@keyframes'):
        name = pre.split()[1]
        if name.startswith('rs-'):
            continue
        out.append('@keyframes v-%s{%s}' % (name, body))
        continue
    if pre.startswith('@media'):
        if 'prefers-reduced-motion' in pre:
            out.append('@media (prefers-reduced-motion: reduce){.v *,.v *:before,.v *:after{animation:none !important;transition:none !important}}')
            continue
        inner = []
        for p2, b2 in blocks(body):
            sels = [one(x) for x in p2.split(',')]
            sels = [x[0] for x in sels if x]
            if sels:
                inner.append(','.join(sels) + '{' + colours(b2) + '}')
        out.append(pre + '{' + ''.join(inner) + '}')
        continue
    if pre in ('.rs', '.rs.dark'):
        continue
    keep, ph = [], []
    for x in pre.split(','):
        # v2's phone rules for its own 390x844 demo frame (.frame, .col, .ov, .drw, .grip, .toast) describe the
        # preview's frame, not a page: the real phone page scrolls normally, and assets/v2-site.css places the
        # overlays, the drawer sheet and the toast for a real window.
        if x.strip().startswith('.phone ') and re.search(r'\.(frame|col|ov|drw|grip|toast)\b', x):
            continue
        r = one(x)
        if not r:
            continue
        (ph if r[1] else keep).append(r[0])
    if keep:
        out.append(','.join(keep) + '{' + colours(body) + '}')
    if ph:
        phone_rules.append(','.join(ph) + '{' + colours(body) + '}')

css = ('/* Generated by scripts/v2css.py from design/preview-v2/src/app.css. Do not edit by hand: edit the script and run it again. */\n'
       + ROOT + '\n' + '\n'.join(out)
       + '\n/* phone (the v2 .phone frame) */\n@media (max-width: 760px){' + ''.join(phone_rules) + '}\n')

ADD = open(os.path.join(root, 'scripts/v2-site.css')).read()
open(os.path.join(root, 'assets/v2.css'), 'w').write(css + '\n' + ADD)
left = sorted(set(re.findall(r'#[0-9a-fA-F]{3,8}\b', css)))
print('assets/v2.css written;', len(out), 'rules,', len(phone_rules), 'phone rules; colours left:', left)
