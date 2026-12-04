#!/usr/bin/env python3
"""Assemble src/ into the standalone ANCD_ENGINEERING_PLATFORM.html (no external resources)."""
import pathlib
root=pathlib.Path(__file__).parent;src=root/'src'
order=['data1','data2','data3','core','site1','site2','sim','tests','docs','ws1','ws2','app']
js="'use strict';\n"+"\n".join((src/f'{n}.js').read_text(encoding='utf8').replace("'use strict';\n",'',1) for n in order)
import base64
def ff(fam,file,w,style='normal',rng=None):
    d=base64.b64encode((src/'fonts'/file).read_bytes()).decode()
    return f'@font-face{{font-family:"{fam}";font-style:{style};font-weight:{w};font-display:swap;src:url(data:font/woff2;base64,{d}) format("woff2");'+(f'unicode-range:{rng};' if rng else '')+'}\n'
fonts=''.join([ff('Plex Sans','sans-400.woff2',400),ff('Plex Sans','sans-500.woff2',500),ff('Plex Sans','sans-600.woff2',600),ff('Plex Sans','rupee.woff2','400 600',rng='U+20B9'),
 ff('Plex Mono','mono-400.woff2',400),ff('Plex Mono','mono-500.woff2',500),
 ff('Source Serif','serif-600.woff2',600),ff('Source Serif','serif-700.woff2',700),ff('Source Serif','serif-600i.woff2',600,'italic')])
css=fonts+(src/'style.css').read_text(encoding='utf8')
html=f'''<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>ANCD — Engineering Research & Internship Platform (Interactive Prototype)</title>
<meta name="description" content="ANCD OUT OF THE DARK ORGANIZATION — Robotics, Artificial Intelligence & Engineering Research Internship Programme 2026–27. Offline interactive prototype.">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='2' fill='%230A1A2F'/%3E%3Cpath d='M6 25L16 6l10 19' fill='none' stroke='%23FF9567' stroke-width='3'/%3E%3C/svg%3E">
<style>
{css}</style></head><body><div id="app"></div><noscript>This interactive platform requires JavaScript.</noscript>
<script>
{js}
</script></body></html>
'''
out=root/'ANCD_ENGINEERING_PLATFORM.html';out.write_text(html,encoding='utf8')
(root/'.build.js').write_text(js,encoding='utf8')
print('wrote',out,len(html)//1024,'KB')
