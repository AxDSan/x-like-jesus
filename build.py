import json, base64, subprocess, os, urllib.request
os.chdir(os.path.dirname(os.path.abspath(__file__)))
SRC='baby.png'
ORIGINAL='https://abs.twimg.com/hashflags/HolidaysCustomLikeAnimation2026/HolidaysCustomLikeAnimation2026_sakura_0.json'
if not os.path.exists('anim.json'):
    urllib.request.urlretrieve(ORIGINAL,'anim.json')
# trim transparent padding, centre on a square canvas
png=subprocess.check_output(['magick',SRC,'-crop','944x773+320+495','+repage','-resize','192x192',
  '-background','none','-gravity','center','-extent','192x192','-define','webp:alpha-quality=95','-quality','90','webp:-'])
a=json.load(open('anim.json'))
pre=next(l for l in a['layers'] if l.get('refId')=='0')
asset=a['assets'][0]
cx,cy=asset['layers'][0]['ks']['p']['k'][:2]
SIZE=137.76  # precomp units; 1.68x the reindeer's footprint
# precomps clip to their w/h: pad every side so the bigger, rotating image fits
PAD=48
pre['w']+=2*PAD; pre['h']+=2*PAD
pre['ks']['p']['k']=[v-PAD for v in pre['ks']['p']['k'][:2]]
cx+=PAD; cy+=PAD
# decaying wiggle: degrees every 3 frames while the baby is on screen
ANGLES=[0,-12,12,-11,11,-10,10,-8,8,-6,6,-3,0]
ease={"i":{"x":[0.6],"y":[1]},"o":{"x":[0.4],"y":[0]}}
SHAKE=[{"t":12+3*i,"s":[v],**ease} for i,v in enumerate(ANGLES)]
asset['layers']=[{"ddd":0,"ind":1,"ty":2,"refId":"jesus","cl":"aj-jesus","sr":1,"ip":0,"op":60,"st":0,"bm":0,
  "ks":{"o":{"a":0,"k":100},"r":{"a":1,"k":SHAKE},"p":{"a":0,"k":[cx,cy,0]},"a":{"a":0,"k":[96,96,0]},
        "s":{"a":0,"k":[SIZE/192*100]*2+[100]}}}]
a['assets'].append({"id":"jesus","w":192,"h":192,"u":"","e":1,"p":"data:image/webp;base64,"+base64.b64encode(png).decode()})
data=json.dumps(a,separators=(',',':'))
js='''// ==UserScript==
// @name         X holiday like: baby Jesus
// @namespace    aj.local
// @version      1.2
// @downloadURL  https://raw.githubusercontent.com/AxDSan/x-like-jesus/main/x-like-jesus.user.js
// @updateURL    https://raw.githubusercontent.com/AxDSan/x-like-jesus/main/x-like-jesus.user.js
// @description  Swaps the reindeer in X's holiday like animation
// @match        https://x.com/*
// @match        https://twitter.com/*
// @run-at       document-start
// @inject-into  page
// @grant        none
// ==/UserScript==
(() => {
  const TARGET = /\\/hashflags\\/HolidaysCustomLikeAnimation2026\\/[^?#]*\\.json/;
  const DATA = %s;
  const url = URL.createObjectURL(new Blob([DATA], { type: 'application/json' }));
  const swap = (u) => (TARGET.test(String(u)) ? url : u);

  // the baby is larger than the animation canvas, which lottie clips to
  const style = document.createElement('style');
  style.textContent = 'svg:has(.aj-jesus){overflow:visible!important}svg:has(.aj-jesus)>g[clip-path]{clip-path:none}';
  (document.head || document.documentElement).append(style);

  // lottie-web loads `path` animations through XHR
  const open = XMLHttpRequest.prototype.open;
  XMLHttpRequest.prototype.open = function (method, u, ...rest) {
    return open.call(this, method, swap(u), ...rest);
  };

  // in case X prefetches the JSON and passes it as animationData
  const realFetch = window.fetch;
  window.fetch = function (input, init) {
    const u = input instanceof Request ? input.url : input;
    return TARGET.test(String(u)) ? realFetch.call(this, url) : realFetch.call(this, input, init);
  };
})();
''' % json.dumps(data)
open('x-like-jesus.user.js','w').write(js)
