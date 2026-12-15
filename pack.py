from pathlib import Path
import re
root=Path(__file__).resolve().parent
def read(name):return (root/name).read_text(encoding='utf8')
def script(m):
    source=read(m[1])
    assert '</script' not in source.lower()
    return '<script>\n'+source+'\n</script>'
html=read('index.html').replace('<link rel=stylesheet href=style.css>', '<style>'+read('style.css')+'</style>')
html=re.sub(r'<script src=([\w.]+)></script>',script,html)
html=html.replace('</body>','<!--\n'+read('LICENSE-three.txt')+'\n--></body>')
(root.parent/'FreeDrive.html').write_text(html,encoding='utf8')
