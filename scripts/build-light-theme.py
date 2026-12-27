"""Builds src/app/light-theme.css (the day theme) from the dark stylesheets.
Run after changing colours in any file listed in scripts/light-theme-sources.txt:
  pip install tinycss2 && python3 scripts/build-light-theme.py
Every colour declaration is copied under html[data-theme=light]: dark neutrals become light ones,
accents used as text or borders are darkened for contrast, accent backgrounds stay.
"""
import re, sys, os, colorsys, tinycss2
HEX=re.compile(r'#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3,4})\b')
RGB=re.compile(r'rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*([\d.]+%?)\s*)?\)')
NAMED=re.compile(r'(?<![\w-])(white|black)(?![\w-])')
FG={'color','border','border-color','border-top','border-bottom','border-left','border-right','border-top-color','border-bottom-color','border-left-color','border-right-color','border-inline-start','border-inline-end','border-block-start','border-block-end','border-inline-start-color','border-inline-end-color','outline','outline-color','fill','stroke','text-decoration-color','caret-color','column-rule','accent-color','-webkit-text-fill-color','-webkit-text-stroke','text-emphasis-color'}
PTS=[(0,1.0),(0.09,1.0),(0.13,0.972),(0.18,0.94),(0.26,0.86),(0.35,0.72),(0.58,0.42),(0.8,0.24),(0.93,0.14),(1,0.09)]
def lmap(l):
    for (a,fa),(b,fb) in zip(PTS,PTS[1:]):
        if l<=b: return fa+(fb-fa)*(l-a)/(b-a)
    return PTS[-1][1]
def is_accent(r,g,b):
    h,l,s=colorsys.rgb_to_hls(r,g,b); return s>=0.45 and 0.22<l<0.86
def conv(r,g,b,mode,a):
    h,l,s=colorsys.rgb_to_hls(r,g,b)
    if is_accent(r,g,b):
        if mode=='fg': return colorsys.hls_to_rgb(h,min(l,0.32),min(1,s)),a
        if mode=='var': return colorsys.hls_to_rgb(h,min(l,0.35),s),a
        return (r,g,b),a
    if s<0.06 and l<0.03 and mode=='shadow': return (r,g,b),a*0.35   # black shadows lighter
    if mode=='shadow' and l<0.2: return (r,g,b),a*0.3
    return colorsys.hls_to_rgb(h if s>0.02 else 215/360,lmap(l),min(s,0.18)),a
def hx(rgb,a):
    c='#%02x%02x%02x'%tuple(max(0,min(255,round(v*255))) for v in rgb)
    return c if a>=0.999 else c+'%02x'%round(a*255)
def recolor(val,mode):
    def fh(m):
        t=m.group(0)[1:]
        if len(t) in (3,4): t=''.join(c*2 for c in t)
        rgb=[int(t[i:i+2],16)/255 for i in (0,2,4)]; a=int(t[6:8],16)/255 if len(t)==8 else 1
        return hx(*conv(*rgb,mode,a))
    def fr(m):
        rgb=[int(m.group(i))/255 for i in (1,2,3)]; av=m.group(4)
        a=float(av[:-1])/100 if av and av.endswith('%') else float(av) if av else 1
        return hx(*conv(*rgb,mode,a))
    def fn(m): return hx(*conv(*([1,1,1] if m.group(1)=='white' else [0,0,0]),mode,1))
    v=HEX.sub(fh,val); v=RGB.sub(fr,v)
    if mode!='shadow': v=NAMED.sub(fn,v)
    return v
def has_color(v): return bool(HEX.search(v) or RGB.search(v) or (NAMED.search(v) and not v.strip().startswith('var(')))
def scope(sel):
    out=[]
    for s in sel.split(','):
        s=s.strip()
        if not s: continue
        if re.match(r'html(?=$|[\s\[:.>])',s): out.append('html[data-theme=light]'+s[4:])
        elif s.startswith(':root'): out.append(':root[data-theme=light]'+s[5:])
        else: out.append('html[data-theme=light] '+s)
    return ','.join(out)
def rule(r):
    sel=tinycss2.serialize(r.prelude).strip()
    decls=tinycss2.parse_blocks_contents(r.content,skip_whitespace=True,skip_comments=True)
    ds=[(d.lower_name,tinycss2.serialize(d.value).strip(),d.important) for d in decls if d.type=='declaration']
    def solid_accent(m):
        t=m.group(0)[1:]
        if len(t) not in (6,8) or (len(t)==8 and int(t[6:],16)<160): return False
        return is_accent(*[int(t[i:i+2],16)/255 for i in (0,2,4)])
    # A rule that paints a solid accent background keeps its own (dark) text colour.
    def paints_accent(v):
        cols=list(HEX.finditer(v))
        if not cols: return False
        return all(solid_accent(m) for m in cols) if 'gradient' in v else any(solid_accent(m) for m in cols)
    accent_bg=any(n in('background','background-color','background-image') and paints_accent(v) for n,v,_ in ds)
    out=[]
    for n,v,imp in ds:
        colorish = n in FG or n.startswith('background') or 'shadow' in n or n in ('border-image','filter')
        if not has_color(v):
            # Same-property declarations without literal colours (var(), none, transparent) are copied too,
            # so later rules still beat earlier ones inside the light scope.
            if colorish and not n.startswith('--'): out.append(f'{n}:{v}'+('!important' if imp else ''))
            continue
        if n.startswith('--'):
            mode='shadow' if 'shadow' in n or 'glow' in n else 'var'
        elif n in FG: 
            if n=='color' and accent_bg: continue
            mode='fg'
        elif 'shadow' in n: mode='shadow'
        else: mode='bg'
        nv=recolor(v,mode)
        out.append(f'{n}:{nv}'+('!important' if imp else ''))
    return f'{scope(sel)}{{{";".join(out)}}}' if out else ''
def walk(rules):
    res=[]
    for r in rules:
        if r.type=='qualified-rule':
            x=rule(r); x and res.append(x)
        elif r.type=='at-rule' and r.lower_at_keyword in('media','supports','layer','container') and r.content is not None:
            inner=walk(tinycss2.parse_rule_list(r.content,skip_whitespace=True,skip_comments=True))
            if inner: res.append(f'@{r.at_keyword}{tinycss2.serialize(r.prelude)}{{{"".join(inner)}}}')
    return res
out=['/* Generated by scripts/build-light-theme.py from the dark stylesheets: the light (day) theme. Do not edit by hand; rerun the script. */']
ROOT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..')
APP=os.path.join(ROOT,'src','app')
files=[l.strip() for l in open(os.path.join(ROOT,'scripts','light-theme-sources.txt')) if l.strip()]
for f in files:
    rs=tinycss2.parse_stylesheet(open(os.path.join(APP,f)).read(),skip_whitespace=True,skip_comments=True)
    w=walk(rs)
    if w: out.append(f'/* {f} */'); out+=w
open(os.path.join(APP,'light-theme.css'),'w').write('\n'.join(out)+'\n')
