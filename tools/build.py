"""构建网页版。仓库只保存程序和校验值，公开运行依赖按固定清单写入 dist。"""
from pathlib import Path, PurePosixPath
from zipfile import ZipFile
from hashlib import sha256
import json, re, subprocess, sys, io
ROOT=Path(__file__).resolve().parents[1]
src=ROOT/'src'
out=ROOT/'dist'
manifest=json.loads((ROOT/'tools/runtime.json').read_text())
def verify(data,digest,name):
    if sha256(data).hexdigest()!=digest:
        raise ValueError(f'文件与校验清单不符，已停止构建 {name}')
    return data

def make():
    # 只处理运行包的指定文件，私人参考文件永远不参与打包。
    out.mkdir(exist_ok=True)
    archive=None
    if '--local' not in sys.argv:
        url='https://github.com/506218109-oss/tachen-game/releases/download/'+manifest['release']+'/'+manifest['name']
        raw=subprocess.check_output(['curl','-q','--fail','--silent','--show-error','--location','--proto','=https','--proto-redir','=https','--max-time','130','--max-filesize','24500000',url])
        archive=ZipFile(io.BytesIO(verify(raw,manifest['sha256'],'网页运行包')))
        if sorted(archive.namelist())!=sorted(manifest['files']):
            raise ValueError('依赖文件列表已更改')
    for key,digest in manifest['files'].items():
        if not re.fullmatch(r'(models|textures|fonts|vendor)/[A-Za-z0-9_-]+\.[a-z0-9]+',key):raise ValueError(key)
        data=archive.read(key) if archive else (ROOT/'assets'/key).read_bytes()
        target=out/'assets'/key
        target.parent.mkdir(exist_ok=True,parents=True)
        target.write_bytes(verify(data,digest,key))
    if archive:archive.close()
    order=['底图','造物','行者','衣冠','山河','关卡','骑阵','招式','放映']
    code="'use strict';\n(async()=>{\n"+'\n'.join((src/(n+'.js')).read_text(encoding='utf8') for n in order)+'\n})().catch(window.reportBoot);\n'
    ver=sha256(code.encode()).hexdigest()[:12]
    page=(src/'界面.html').read_text(encoding='utf8').replace('__VER__',ver).replace('__BATTLE__',(src/'骑战.css').read_text(encoding='utf8'))
    for key in ['.zcode/','/Users/','localhost:','__VER__','__LIBRARY__','PACK.','SKETCHFAB_TOKEN','testRun=']:
        if key in page+code:raise ValueError('网页中不应包含 '+key)
    (out/'index.html').write_text(page,encoding='utf8')
    (out/'play.js').write_text(code,encoding='utf8')
    (out/'CREDITS.md').write_bytes((ROOT/'CREDITS.md').read_bytes())
    files={'index.html','play.js','CREDITS.md'} | {'assets/'+k for k in manifest['files']}
    actual={p.relative_to(out).as_posix() for p in out.rglob('*') if p.is_file()}
    if actual!=files:raise ValueError('输出目录包含发布清单以外的文件')
    print('游戏版本',ver,'已校验文件',len(files))

if __name__=='__main__':
    make()
