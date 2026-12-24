"""site/body.html 하나를 메뉴별 페이지(주소) 6개로 나눠 site/pages/*.html 로 만든다.
각 파일 = 공통 머리(헤더·폰메뉴) + 그 페이지 내용 하나 + 공통 꼬리(상담 띠·회사정보·하단·폰 버튼)
다른 페이지를 가리키는 '#아이디' 링크는 '/페이지#아이디' 로 바꾼다.
사용: python3 tools/build_pages.py <css·js 커밋 7자리>
"""
import re, sys, os
H = sys.argv[1]
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
s = open(os.path.join(ROOT, 'site/body.html'), encoding='utf-8').read()

starts = [m.start() for m in re.finditer(r'<main class="fx-page" id="p-', s)]
first = s.rfind('<!-- ===== 메인 ===== -->', 0, starts[0])
tail_at = s.index('<!-- 공통: 상담 띠 + 하단 -->')
head, tail = s[:first], s[tail_at:]
pages = {}
for i, a in enumerate(starts):
    b = starts[i + 1] if i + 1 < len(starts) else tail_at
    chunk = s[a:b]
    # 앞쪽 주석(다음 페이지 제목 주석)은 떼어냄
    cut = chunk.rfind('</main>') + len('</main>')
    pid = re.match(r'<main class="fx-page" id="p-([a-z]+)"', chunk).group(1)
    pages[pid] = chunk[:cut]

# 아이디 → 어느 페이지에 있는지
owner = {}
for pid, html in pages.items():
    for m in re.finditer(r'\sid="([^"]+)"', html):
        owner.setdefault(m.group(1), pid)

URL = {'home': '/', 'about': '/about', 'guide': '/guide', 'system': '/system', 'cases': '/cases', 'location': '/location'}
COMMON = set(re.findall(r'\sid="([^"]+)"', head + tail))

def fix_links(html, cur):
    def rep(m):
        x = m.group(1)
        if x in URL:  # 페이지 자체
            return 'href="%s"' % URL[x]
        if x in COMMON and x not in owner:
            return m.group(0)
        pg = owner.get(x)
        if pg is None or pg == cur:
            return m.group(0)
        return 'href="%s#%s"' % (URL[pg], x)
    return re.sub(r'href="#([A-Za-z0-9_-]+)"', rep, html)

out_dir = os.path.join(ROOT, 'site/pages'); os.makedirs(out_dir, exist_ok=True)
for pid, html in pages.items():
    body = head + html.replace('class="fx-page" id="p-%s"' % pid, 'class="fx-page fx-show" id="p-%s"' % pid, 1) + '\n\n' + tail
    body = fix_links(body, pid)
    pre = ('<link rel="preload" as="image" href="https://cdn.jsdelivr.net/gh/chosbulmaeul/first-claim-assets@e5db6c7/img/r-building.jpg">\n' if pid == 'home' else '')
    w = (pre + '<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/chosbulmaeul/first-claim-assets@%s/site/site.css">\n' % H
         + body.rstrip('\n') + '\n<script src="https://cdn.jsdelivr.net/gh/chosbulmaeul/first-claim-assets@%s/site/site.js"></script>\n' % H)
    open(os.path.join(out_dir, pid + '.html'), 'w', encoding='utf-8').write(w)
    left = re.findall(r'href="#([A-Za-z0-9_-]+)"', w)
    bad = [x for x in left if x not in re.findall(r'\sid="([^"]+)"', w)]
    print(pid, len(w), 'missing in-page anchors:', sorted(set(bad)))
