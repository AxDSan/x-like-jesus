import json, base64, subprocess, os, urllib.request
os.chdir(os.path.dirname(os.path.abspath(__file__)))
ORIGINAL='https://abs.twimg.com/hashflags/HolidaysCustomLikeAnimation2026/HolidaysCustomLikeAnimation2026_sakura_0.json'
# first entry is the default
PRESETS={'family':('Holy Family','mary_joseph_emoji.png'),'baby':('Baby Jesus','baby.png')}

def magick(*args):
    return subprocess.check_output(['magick',*args])

def encode(src):
    """Trim transparent padding and centre on a 192px square."""
    box=magick(src,'-alpha','extract','-threshold','5%','-format','%@','info:').decode()
    webp=magick(src,'-crop',box,'+repage','-resize','192x192','-background','none','-gravity','center',
                '-extent','192x192','-define','webp:alpha-quality=95','-quality','90','webp:-')
    return 'data:image/webp;base64,'+base64.b64encode(webp).decode()

if not os.path.exists('anim.json'):
    urllib.request.urlretrieve(ORIGINAL,'anim.json')
anim=json.load(open('anim.json'))
# drop the reindeer; the userscript puts the chosen image in its place
anim['assets'][0]['layers']=[{**anim['assets'][0]['layers'][0],'shapes':[]}]
presets={key:{'name':name,'src':encode(src)} for key,(name,src) in PRESETS.items()}

js=open('template.js').read()
for token,value in (('__BASE__',anim),('__PRESETS__',presets)):
    js=js.replace(token,json.dumps(value,separators=(',',':')))
open('x-like-jesus.user.js','w').write(js)
