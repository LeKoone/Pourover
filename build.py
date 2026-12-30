#!/usr/bin/env python3
"""Puts everything into one file, index.html. It loads nothing from elsewhere and may not send anything anywhere."""
import base64, pathlib
d = pathlib.Path(__file__).parent; src = d / 'src'; t = lambda n: (src / n).read_text()
font = base64.b64encode((src / 'hanken-grotesk.woff2').read_bytes()).decode()
page = f"""<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8">
<title>Pourover</title>
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; font-src data:; img-src data:; base-uri 'none'; form-action 'none'">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="robots" content="noindex">
<meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="Pourover">
<meta name="theme-color" content="#fbfbfa" media="(prefers-color-scheme: light)"><meta name="theme-color" content="#101112" media="(prefers-color-scheme: dark)">
<style>
@font-face{{font-family:"Hanken Grotesk";font-weight:400 600;src:url(data:font/woff2;base64,{font}) format("woff2")}}
{t('style.css')}</style></head><body>
<div id="app"><div id="phone">
{t('page.html')}</div>
<script>
{t('scale.js')}</script>
<script>
{t('brew.js')}</script>
<script>
{{
{t('app.js')}}}
</script></body></html>
"""
(d / 'index.html').write_text(page); print(len(page) // 1024, 'KB')
