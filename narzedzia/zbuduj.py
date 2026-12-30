# Składa wersję na zwykłą stronę z plików gry: python3 zbuduj.py [adres strony]
import shutil,os,sys,re
S='/home/user/miasto';D='/home/user/ferajna-strona/docs';H=os.path.dirname(os.path.abspath(__file__));U=sys.argv[1] if len(sys.argv)>1 else ''
os.makedirs(D,exist_ok=True)
for d in ('js','img'): shutil.copytree(f'{S}/{d}',f'{D}/{d}',dirs_exist_ok=True)
shutil.copy(f'{S}/style.css',D);shutil.copy(f'{H}/pokoj.js',f'{D}/js/');shutil.copy(f'{H}/peerjs.min.js',f'{D}/js/')
for f in ('ikona.png','podglad.jpg'):
  if os.path.exists(f'{H}/{f}'): shutil.copy(f'{H}/{f}',D)
s=open(f'{S}/index.html').read()
s=re.sub(r'<meta name="claude:search"[^>]*>\n?','',s)
s=re.sub(r'<claude-share.*?</claude-share>','<button id="inv">Zaproś kolegę</button>',s)
s=s.replace('<link rel="stylesheet" href="style.css">',f'''<link rel="stylesheet" href="style.css">
<meta name="description" content="Gra 3D na telefon i komputer. Zima w Porcie Wilczym, auta, misje i wspólna gra z kolegami.">
<meta property="og:title" content="Ferajna"><meta property="og:description" content="Zagraj ze mną! Otwórz link i kliknij Graj."><meta property="og:image" content="{U}podglad.jpg">
<meta name="apple-mobile-web-app-capable" content="yes"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-status-bar-style" content="black-translucent"><meta name="apple-mobile-web-app-title" content="Ferajna"><meta name="theme-color" content="#0d1014">
<style>@media(max-height:430px){{#title>p:first-of-type{{display:none}}#title{{padding-bottom:calc(14px + var(--b))}}}}</style>
<link rel="apple-touch-icon" href="ikona.png"><link rel="icon" href="ikona.png">''')
s=s.replace('<p id="netst" aria-live="polite"></p>','<p id="netst" aria-live="polite"></p>\n  <p id="tip" hidden></p>')
s=s.replace('<script src="js/net.js">','<script src="js/peerjs.min.js"></script><script src="js/pokoj.js"></script><script src="js/net.js">')
assert 'id="inv"' in s and 'pokoj.js' in s and 'id="tip"' in s and 'apple-touch' in s
open(f'{D}/index.html','w').write(s);open(f'{D}/.nojekyll','w').write('')
