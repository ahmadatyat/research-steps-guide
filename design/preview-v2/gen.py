import json, re, os, sys
import os; HERE=os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE,'src')
OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE,'out','project')
os.makedirs(OUT, exist_ok=True)
css = open(SRC + '/app.css').read()
html = open(SRC + '/app.html').read()
js = open(SRC + '/app.js').read()

# phone rules also apply to the PC page when it is narrower than 760px
head, phone_rules = css.split('/*PHONE*/')
reduced = phone_rules[phone_rules.index('@media (prefers-reduced-motion'):]
phone_rules = phone_rules[:phone_rules.index('@media (prefers-reduced-motion')]
pc_narrow = re.sub(r'\.phone ', '.pc ', phone_rules)
extra = '.phone .tools .search{display:none}.phone .create{width:40px;height:40px;padding:0;justify-content:center}.phone .ctl{display:none}.phone .actions:empty{display:none}\n'
css = head + phone_rules + extra + '@media (max-width:760px){' + pc_narrow + '.pc .hdr{flex-wrap:wrap;height:auto;gap:10px}.pc .nav{order:3;width:100%;overflow-x:auto}.pc .tools .search{display:none}}\n' + reduced

ICONS = {
    'burger': 'M4 7h16M4 12h16M4 17h16', 'moon': 'M20.8 14.1A9 9 0 0 1 9.9 3.2 9 9 0 1 0 20.8 14.1Z',
    'sun': 'M12 8a4 4 0 1 0 .1 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5',
    'clock': 'M12 3a9 9 0 1 0 .1 0M12 7v5l3 2', 'download': 'M12 4v11M7 10l5 5 5-5M5 20h14',
    'doc': 'M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 15h6M9 18h4', 'close': 'M6 6l12 12M18 6 6 18',
    'sync': 'M20 7a8 8 0 0 0-14.5 1M4 4v4h4M4 17a8 8 0 0 0 14.5-1M20 20v-4h-4', 'search': 'M10 3a7 7 0 1 0 .1 0M15 15l6 6',
    'bell': 'M5 16V9a7 7 0 0 1 14 0v7l2 2H3zM10 21h4', 'plus': 'M12 5v14M5 12h14'
}
def icon(name, size=16, cls=''):
    c = (' class="%s"' % cls) if cls else ''
    return ('<svg%s width="%s" height="%s" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" '
            'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="%s"></path></svg>') % (c, size, size, ICONS[name])

TOOLS = ('<div class="tools">'
         '<button class="pill search" onClick="{{ openSearch }}" aria-label="Search">' + icon('search') + '<span>Search…</span><span class="kbd">⌘K</span></button>'
         '<button class="pill round theme" onClick="{{ toggleTheme }}" aria-label="Change theme">' + icon('moon', 19, 'moon') + icon('sun', 19, 'sun') + '</button>'
         '<button class="primary round bell" onClick="{{ openNotif }}" aria-label="Notifications">' + icon('bell', 17) +
         '<sc-if value="{{ hasUnread }}" hint-placeholder-val="{{ true }}"><sup>{{ unread }}</sup></sc-if></button>'
         '<button class="avatar acct" onClick="{{ openAccount }}" aria-label="Account">SH</button>'
         '<button class="primary create" onClick="{{ openNew }}" aria-label="New">' + icon('plus') + '<span class="ctl">New</span></button>'
         '</div>')
STATS = ('<div class="grid stats" style="--n: 4"><sc-for list="{{ stats }}" as="s" hint-placeholder-count="4">'
         '<div class="card stat {{ s.cls }}">{{ s.label }}<strong aria-label="{{ s.final }}">{{ s.value }}</strong>'
         '<small><sc-if value="{{ s.hasUp }}" hint-placeholder-val="{{ false }}"><span class="up">↑ {{ s.up }}</span></sc-if>{{ s.note }}</small></div>'
         '</sc-for></div>')
TITLE_OPEN = ('<div class="row title"><div class="grow"><h1 class="h1" aria-label="{{ T.title }}"><span class="mask" aria-hidden="true">'
              '<sc-for list="{{ T.letters }}" as="l" hint-placeholder-count="8"><span style="--letter: {{ l.i }}">{{ l.c }}</span></sc-for>'
              '</span></h1><p>{{ T.sub }}</p></div><div class="actions">')
def sw(key, extra=''):
    return ('<div class="sw %s" role="group" style="--n: {{ %s.n }}"><i class="gl" aria-hidden="true" style="width: {{ %s.gw }}; transform: translateX({{ %s.gx }}%%)"></i>'
            '<sc-for list="{{ %s.opts }}" as="o" hint-placeholder-count="2"><button class="{{ o.cls }}" aria-pressed="{{ o.on }}" onClick="{{ o.pick }}">{{ o.label }}</button></sc-for></div>') % (extra, key, key, key, key)
def tabs(key):
    return ('<div class="tabs" role="tablist"><sc-for list="{{ %s }}" as="t" hint-placeholder-count="2"><button class="{{ t.cls }}" role="tab" aria-selected="{{ t.on }}" onClick="{{ t.pick }}">{{ t.label }}</button></sc-for></div>') % key
def dyn_icon(var):
    return ('<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="{{ %s.icon }}"></path></svg>') % var

m = html
m = m.replace('<<TOOLS>>', TOOLS).replace('<<STATS>>', STATS)
m = m.replace('<<TITLE>>', TITLE_OPEN).replace('<</TITLE>>', '</div></div>')
m = re.sub(r'<<SW (\w+)(?: (\w+))?>>', lambda x: sw(x.group(1), x.group(2) or ''), m)
m = re.sub(r'<<TABS (\w+)>>', lambda x: tabs(x.group(1)), m)
m = re.sub(r'<<ICON (\w+)>>', lambda x: dyn_icon(x.group(1)), m)
m = re.sub(r'<<I (\w+) (\d+)(?: (\w+))?>>', lambda x: icon(x.group(1), x.group(2), x.group(3) or ''), m)
m = m.replace('value="{{ ai }}" onChange="{{ setAi }}"', 'value="{{ ai_ }}" onChange="{{ setAi }}"')
assert '<<' not in m, re.findall(r'<<[^>]*>>', m)[:5]

PROPS_BASE = {"device": {"editor": "enum", "options": ["pc", "phone"], "default": "pc"},
              "screen": {"editor": "enum", "options": ["start", "home", "steps", "step", "cal", "paper", "team", "progress", "library", "settings", "help"], "default": "home"},
              "theme": {"editor": "enum", "options": ["Light", "Dark", "Match system"], "default": "Light"},
              "tab": {"editor": "text", "default": ""}, "open": {"editor": "text", "default": ""}}

def page(title, device, screen, w, h, theme='Light', tab='', open_=''):
    props = json.loads(json.dumps(PROPS_BASE))
    props['device']['default'] = device; props['screen']['default'] = screen; props['theme']['default'] = theme
    props['tab']['default'] = tab; props['open']['default'] = open_
    props['$preview'] = {"width": w, "height": h}
    pj = json.dumps(props, ensure_ascii=False).replace('&', '&amp;').replace("'", '&#39;')
    # defaults reach this.props only through the tweak panel, so pass them in through a small wrapper
    j = js.replace('__DEFAULTS__', json.dumps({'device': device, 'screen': screen, 'theme': theme, 'tab': tab, 'open': open_}))
    return ('<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<title>%s</title>\n<script src="./support.js"></script>\n</head>\n<body>\n<x-dc>\n<helmet>\n'
            '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Urbanist:wght@400;500;600;700;800&amp;display=swap">\n<style>\n%s\n</style>\n</helmet>\n%s\n</x-dc>\n'
            '<script type="text/x-dc" data-dc-script data-props=\'%s\'>\n%s\n</script>\n</body>\n</html>\n') % (title, css, m, pj, j)

PC_W = 1440
boards = [
    # file, title, device, screen, w, h, theme, tab, open, row
    ('Main.dc.html', 'PC 1 · Start: idea to project', 'pc', 'start', PC_W, 1000, 'Light', '', '', 'pc1'),
    ('Home.dc.html', 'PC 2 · Project home (top bar)', 'pc', 'home', PC_W, 1250, 'Light', '', '', 'pc1'),
    ('HomeDark.dc.html', 'PC 2b · Project home, dark theme', 'pc', 'home', PC_W, 1250, 'Dark', '', '', 'pc1'),
    ('Steps.dc.html', 'PC 3 · Steps (all 18)', 'pc', 'steps', PC_W, 2300, 'Light', '', '', 'pc1'),
    ('Step.dc.html', 'PC 4 · Step page: subtasks + Use your AI', 'pc', 'step', PC_W, 1500, 'Light', '', '', 'pc1'),
    ('Calendar.dc.html', 'PC 5 · Calendar', 'pc', 'cal', PC_W, 1000, 'Light', '', '', 'pc1'),
    ('Timeline.dc.html', 'PC 5b · Timeline (drag steps)', 'pc', 'cal', PC_W, 900, 'Light', 'Timeline', '', 'pc2'),
    ('Team.dc.html', 'PC 6 · Team', 'pc', 'team', PC_W, 1500, 'Light', '', '', 'pc2'),
    ('Workload.dc.html', 'PC 6b · Team workload', 'pc', 'team', PC_W, 900, 'Light', 'Workload', '', 'pc2'),
    ('Paper.dc.html', 'PC 7 · Paper (Google Docs organiser)', 'pc', 'paper', PC_W, 1650, 'Light', '', '', 'pc2'),
    ('Progress.dc.html', 'PC 8 · Progress', 'pc', 'progress', PC_W, 1400, 'Light', '', '', 'pc2'),
    ('Library.dc.html', 'PC 9 · Library', 'pc', 'library', PC_W, 1900, 'Light', '', '', 'pc2'),
    ('Settings.dc.html', 'PC 10 · Settings: AI connections', 'pc', 'settings', PC_W, 1000, 'Light', 'AI connections', '', 'pc3'),
    ('Help.dc.html', 'PC 11 · Help', 'pc', 'help', PC_W, 1100, 'Light', '', '', 'pc3'),
    ('Files.dc.html', 'PC 3b · Steps: files', 'pc', 'steps', PC_W, 900, 'Light', 'Files', '', 'pc3'),
    ('SearchOpen.dc.html', 'PC overlay · Search (⌘K)', 'pc', 'home', PC_W, 900, 'Light', '', 'search', 'pc3'),
    ('DrawerOpen.dc.html', 'PC overlay · Step drawer', 'pc', 'steps', PC_W, 900, 'Light', '', 'step', 'pc3'),
    ('PhoneStart.dc.html', 'Phone 1 · Start', 'phone', 'start', 390, 844, 'Light', '', '', 'ph1'),
    ('PhoneHome.dc.html', 'Phone 2 · Project home', 'phone', 'home', 390, 844, 'Light', '', '', 'ph1'),
    ('PhoneHomeDark.dc.html', 'Phone 2b · Home, dark', 'phone', 'home', 390, 844, 'Dark', '', '', 'ph1'),
    ('PhoneSteps.dc.html', 'Phone 3 · Steps', 'phone', 'steps', 390, 844, 'Light', '', '', 'ph1'),
    ('PhoneStep.dc.html', 'Phone 4 · Step page', 'phone', 'step', 390, 844, 'Light', '', '', 'ph1'),
    ('PhoneCalendar.dc.html', 'Phone 5 · Calendar', 'phone', 'cal', 390, 844, 'Light', '', '', 'ph1'),
    ('PhoneTeam.dc.html', 'Phone 6 · Team', 'phone', 'team', 390, 844, 'Light', '', '', 'ph1'),
    ('PhonePaper.dc.html', 'Phone 7 · Paper', 'phone', 'paper', 390, 844, 'Light', '', '', 'ph2'),
    ('PhoneProgress.dc.html', 'Phone 8 · Progress', 'phone', 'progress', 390, 844, 'Light', '', '', 'ph2'),
    ('PhoneLibrary.dc.html', 'Phone 9 · Library', 'phone', 'library', 390, 844, 'Light', '', '', 'ph2'),
    ('PhoneSettings.dc.html', 'Phone 10 · Settings: AI', 'phone', 'settings', 390, 844, 'Light', 'AI connections', '', 'ph2'),
    ('PhoneMore.dc.html', 'Phone · More sheet open', 'phone', 'home', 390, 844, 'Light', '', 'more', 'ph2'),
    ('PhoneDrawer.dc.html', 'Phone · Step details sheet', 'phone', 'steps', 390, 844, 'Light', '', 'step', 'ph2'),
]
only = os.environ.get('ONLY')
for b in boards:
    if only and b[0] not in only.split(','):
        continue
    open(os.path.join(OUT, b[0]), 'w').write(page(b[1].split(' · ', 1)[-1], b[2], b[3], b[4], b[5], b[6], b[7], b[8]))
json.dump([b[:6] + (b[9],) for b in boards], open(os.path.join(HERE,'boards.json'), 'w'))
print('wrote', len(boards), 'artboards; sample size', len(page('x', 'pc', 'home', 1440, 900)))
