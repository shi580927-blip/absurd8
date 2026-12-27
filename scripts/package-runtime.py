#!/usr/bin/env python3
"""Build/verify the exact, offline-reproducible game runtime ZIP (no store media).
This package is the autonomous SDK-free web release, not a platform submission. No platform calls are made here.
"""
from __future__ import annotations
import argparse, json, os, re, subprocess, tempfile, zipfile
from html.parser import HTMLParser
from pathlib import Path, PurePosixPath

ROOT=Path(__file__).resolve().parent.parent
LIMIT=100*1024*1024
SAFE=re.compile(r'^[A-Za-z0-9._/-]+$')
STATIC_ASSET=re.compile(r'assets/[A-Za-z0-9._/-]+\.(?:png|webp|jpg|jpeg|svg|mp3|ogg|json|woff2?)(?![A-Za-z0-9._/-])',re.I)
# V16 license register AUDIO-LICENSES.md covers these 22 MP3 runtime assets.
# A new audio dependency requires an explicit license review/register update; no
# unknown archival bytes (notably zoomies.*) may enter the public runtime archive.
LICENSED_AUDIO={f'assets/audio/{name}.mp3' for name in (
 'buy','cat-food','cat-happy-2','cat-happy','cat-purr-15','cat-soft','chair-rip','chair-scratch','chef-theme','error','feed','level','reward','toy-feather','toy-fish','toy-mouse','toy-slipper','toy-yarn','tygydyk-owner','ui-click','vase-break','vase-tap')}
FORBIDDEN_PATHS={'assets/audio/zoomies.mp3','assets/audio/zoomies.ogg'}
EXTERNAL_HTML=set() # every runtime dependency must be local

def require(condition,message):
 if not condition: raise ValueError(message)

def check_name(name):
 p=PurePosixPath(name)
 require(name and SAFE.fullmatch(name) and not p.is_absolute() and '..' not in p.parts and name==p.as_posix() and not any(part.startswith('.') for part in p.parts),f'Unsafe release path: {name}')
 return name

class Dependencies(HTMLParser):
 def __init__(self): super().__init__();self.refs=set()
 def handle_starttag(self,tag,attrs):
  attrs=dict(attrs);key='href' if tag=='link' else 'src' if tag in {'script','img','source','audio','video','iframe'} else None
  if key and attrs.get(key):
   name=attrs[key].split('?',1)[0].split('#',1)[0]
   if name not in EXTERNAL_HTML:self.refs.add(check_name(name))

def html_refs(data):
 parser=Dependencies();parser.feed(data);return parser.refs

def exact_replace(data,before,after):
 require(data.count(before)==1,f'Release debug guard missing/ambiguous: {before}')
 return data.replace(before,after,1)

def guarded_source(name,text):
 # Only generated archive bytes are changed; the review/source tree is untouched.
 # Fail closed if a future runtime changes any of these precise entry guards.
 if name=='game.js':
  text=exact_replace(text,"const testMode=queryParams.get('test')==='1';",'const testMode=false; // packaged runtime: QA disabled')
  text=exact_replace(text,"const layoutEditorMode=queryParams.get('layout')==='1';",'const layoutEditorMode=false; // packaged runtime: layout editor disabled')
  text=exact_replace(text,'function setLayoutMode(on){','function setLayoutMode(on){if(on&&!testMode&&!layoutEditorMode)return;')
 if name=='index.html':
  text=exact_replace(text,'const params=new URLSearchParams(location.search);',"const params=new URLSearchParams(location.search);\n['test','review','layout','clean','level'].forEach(key=>params.delete(key));")
 return text

def runtime_contents():
 # Determine scripts/styles from the actual HTML bootstrap, not a stale cp list.
 html={name:(ROOT/name).read_text(encoding='utf-8') for name in ('index.html','scene.html')}
 files={'index.html','scene.html'}
 for data in html.values():files.update(html_refs(data))
 runtime={name for name in files if name.endswith(('.html','.js','.css')) and '/' not in name}
 require({'index.html','scene.html','game.js','live-chef-economy.js'}<=runtime,'Incomplete runtime bootstrap')
 source={name:(ROOT/name).read_text(encoding='utf-8') for name in sorted(runtime)}
 resolved=json.loads(subprocess.check_output(['node',str(ROOT/'scripts/runtime-asset-refs.js')],cwd=ROOT,text=True))
 dynamic=set(resolved['dynamic']);key_only=set(resolved['premiumKeyOnly']);static=set()
 # Exclude an unconverted premium key literal only if all occurrences really are
 # inside its replacement declaration, and nowhere else in runtime source.
 require(not any(re.search(r'YaGames|yandexSdkPromise|/sdk\.js|showRewardedVideo|GameplayAPI|LoadingAPI|VKWebApp|vkBridge|FAPI\.UI', text) for text in source.values()),'SDK in standalone archive')
 game=source['game.js'];first=game.index('const carpetFood=');last=game.index('const treatUnlockLevels=',first)
 for name,data in source.items():
  for ref in STATIC_ASSET.findall(data):
   only_key=(name=='game.js' and ref in key_only and game.count(ref)==game[first:last].count(ref) and ref not in dynamic)
   if not only_key:static.add(ref)
 files.update(dynamic);files.update(static)
 audio={name for name in files if name.startswith('assets/audio/')}
 require(not (files&FORBIDDEN_PATHS),'Unlicensed archived zoomies track referenced by runtime')
 require(audio<=LICENSED_AUDIO,f'Audio needs explicit license review: {sorted(audio-LICENSED_AUDIO)}')
 payload={}
 for name in sorted(files):
  check_name(name)
  require(name in runtime or name.startswith('assets/'),f'Non-runtime artifact in package: {name}')
  file=ROOT/name;require(file.is_file() and not file.is_symlink() and file.stat().st_size>0,f'Missing/empty runtime dependency: {name}')
  payload[name]=guarded_source(name,source[name]).encode('utf-8') if name in runtime else file.read_bytes()
 size=sum(map(len,payload.values()));require(size<LIMIT,f'Unpacked runtime size {size} >= {LIMIT}')
 return payload

def verify(path,payload):
 with zipfile.ZipFile(path) as archive:
  infos=archive.infolist();names=[check_name(info.filename) for info in infos]
  require(len(names)==len(set(names)),'Duplicate ZIP names');require(set(names)==set(payload),'ZIP members differ from current runtime dependency closure')
  require('index.html' in names and 'scene.html' in names,'Missing root HTML entrypoint')
  require(not any(name.startswith(('scripts/','submission-assets/','design-source/','test/','debug/')) or name.endswith(('.md','.ogg','.zip')) for name in names),'Archive contains non-runtime/test/media/source files')
  require(not (set(names)&FORBIDDEN_PATHS),'Archive includes forbidden legacy audio')
  size=sum(info.file_size for info in infos);require(size<LIMIT,f'Archive unpacked size {size} >= {LIMIT}')
  require(archive.testzip() is None,'Corrupt ZIP member')
  for name in names:require(archive.read(name)==payload[name],f'Unexpected ZIP bytes for {name}')
  with tempfile.TemporaryDirectory(prefix='chef-runtime-verify-') as tmp:
   dest=Path(tmp);archive.extractall(dest)
   for name in ('index.html','scene.html'):
    for ref in html_refs((dest/name).read_text(encoding='utf-8')):require((dest/ref).is_file(),f'Extracted {name} has missing dependency {ref}')
   for name in names:
    if name.endswith('.js'):subprocess.run(['node','--check',str(dest/name)],check=True)
   subprocess.run(['node',str(ROOT/'scripts/check-runtime-bootstrap.js'),tmp],cwd=ROOT,check=True)
  print(f'PASS runtime ZIP: {len(names)} files, {size:,} bytes unpacked, clean root/bootstrap/media/license gate')

def build(output,payload):
 require(not output.exists(),f'Output already exists; preserve it and choose a new version/path: {output}')
 output.parent.mkdir(parents=True,exist_ok=True)
 # Sorted paths, fixed archive timestamps, identical file modes and compression.
 # Verify before promoting this temporary candidate to a new output file.
 with tempfile.NamedTemporaryFile(prefix='.chef-runtime-',suffix='.zip',dir=output.parent,delete=False) as f:tmp=Path(f.name)
 try:
  with zipfile.ZipFile(tmp,'w',compression=zipfile.ZIP_DEFLATED,compresslevel=9) as archive:
   for name,data in sorted(payload.items()):
    info=zipfile.ZipInfo(name,date_time=(1980,1,1,0,0,0));info.compress_type=zipfile.ZIP_DEFLATED;info.create_system=3;info.external_attr=0o100644<<16
    archive.writestr(info,data,compress_type=zipfile.ZIP_DEFLATED,compresslevel=9)
  verify(tmp,payload)
  # Link fails instead of overwriting if a same-name output appeared concurrently.
  os.link(tmp,output)
 finally:tmp.unlink(missing_ok=True)

if __name__=='__main__':
 parser=argparse.ArgumentParser(description=__doc__);mode=parser.add_mutually_exclusive_group(required=True);mode.add_argument('--output',type=Path);mode.add_argument('--verify',type=Path)
 args=parser.parse_args()
 try:
  payload=runtime_contents()
  if args.output:build(args.output.resolve(),payload);print(f'Created {args.output} ({args.output.stat().st_size:,} bytes compressed)')
  else:verify(args.verify.resolve(),payload)
 except (ValueError,RuntimeError,OSError,subprocess.CalledProcessError,zipfile.BadZipFile) as exc:parser.exit(1,f'RELEASE GATE FAILED: {exc}\n')
