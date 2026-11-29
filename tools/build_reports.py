#!/usr/bin/env python3
"""Builds the episode write-up pages from tools/episodes.py.
Run from the repo root:  python3 tools/build_reports.py [--with-ep5]
Every number in episodes.py must come from a dated results file (see the source notes there).
Ep5 stays out of the series list until its video is public (pass --with-ep5 on publish day)."""
import sys, json, html, importlib.util, pathlib
ROOT = pathlib.Path(__file__).resolve().parent.parent
spec = importlib.util.spec_from_file_location("episodes", ROOT / "tools" / "episodes.py")
E = importlib.util.module_from_spec(spec); spec.loader.exec_module(E)
WITH_EP5 = "--with-ep5" in sys.argv
SITE = "https://homeailabhq.github.io/"

def series(cur):
    items = []
    for ep in E.EPISODES:
        if ep["ep"] == 5 and not WITH_EP5:
            continue
        cur_attr = ' aria-current="page"' if ep["slug"] == cur else ""
        items.append(f'<li{cur_attr}><a href="{ep["slug"]}"><small>Episode {ep["ep"]}, {ep["date_short"]}</small><strong>{ep["h1"]}</strong></a></li>')
    items.append(f'<li><a href="https://www.youtube.com/watch?v={E.TOUR_ID}"><small>Start here</small><strong>The lab tour, on YouTube</strong></a></li>')
    return "\n      ".join(items)

def bars(rows, unit="", max_v=None, better="higher", label=""):
    max_v = max_v or max(r[2] for r in rows)
    out = [f'<div class="chart" role="table" aria-label="{html.escape(label)}">']
    for name, sub, v, color in rows:
        w = max(0.6, v / max_v * 100)
        small = f"<small>{sub}</small>" if sub else ""
        shown = str(v)
        out.append(f'<div class="row" role="row"><span class="m" role="rowheader">{name}{small}</span><span class="track"><i class="fill" style="width:{w:.1f}%;background:var(--{color})"></i></span><b role="cell">{shown}{unit}</b></div>')
    out.append("</div>")
    return "\n".join(out)

def page(ep):
    vid = ep["video_id"]
    watch = f"https://www.youtube.com/watch?v={vid}" if vid else "https://www.youtube.com/@homeailabhq"
    ld = {"@context": "https://schema.org", "@type": "Article", "headline": ep["seo_title"],
          "description": ep["meta"], "datePublished": ep["date_iso"], "author": {"@type": "Organization", "name": "The Home AI Lab"},
          "mainEntityOfPage": SITE + ep["slug"]}
    if vid:
        ld["video"] = {"@type": "VideoObject", "name": ep["yt_title"], "description": ep["meta"], "uploadDate": ep["date_iso"],
                    "thumbnailUrl": f"https://i.ytimg.com/vi/{vid}/hqdefault.jpg", "embedUrl": f"https://www.youtube.com/embed/{vid}",
                    "contentUrl": watch}
    og_img = f'<meta property="og:image" content="https://i.ytimg.com/vi/{vid}/hqdefault.jpg">' if vid else ""
    toc = "".join(f'<a href="#{i}">{t}</a>' for i, t in ep["toc"])
    nums = "".join(f"<div><b>{b}</b><span>{s}</span></div>" for b, s in ep["nums"])
    tested = "".join(f"<li>{x}</li>" for x in ep["tested"])
    limits = "".join(f"<li>{x}</li>" for x in ep["limits"])
    dls = "".join(f'<a class="btn" href="{h}">{t}</a>' for t, h in ep["downloads"])
    body = ep["body"](bars)
    return f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{ep["seo_title"]} | The Home AI Lab</title>
<link rel="canonical" href="{SITE}{ep["slug"]}">
<meta name="description" content="{html.escape(ep["meta"])}">
<meta property="og:type" content="article">
<meta property="og:title" content="{html.escape(ep["seo_title"])}">
<meta property="og:description" content="{html.escape(ep["meta"])}">
<meta property="og:url" content="{SITE}{ep["slug"]}">
{og_img}
<meta name="twitter:card" content="summary_large_image">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Mona+Sans:wdth,wght@100,400;100,500;100,700;125,300;125,400&display=swap" rel="stylesheet">
<link rel="stylesheet" href="assets/report.css">
<script type="application/ld+json">{json.dumps(ld, ensure_ascii=False)}</script>
</head>
<body>
<header class="top"><div class="wrap">
  <a class="mark" href="./index.html">The Home AI Lab</a>
  <nav aria-label="Main"><a href="./index.html#tests">Experiments</a><a href="./index.html#fit">Benchmarks</a><a href="./portfolio.html">Portfolio</a><a href="./index.html#lab">The lab</a></nav>
</div></header>

<main class="wrap">
  <p class="crumb"><a href="./index.html#tests">Experiments</a> / Episode {ep["ep"]}, {ep["date_long"]}</p>
  <article class="lead">
    <div>
      <h1>{ep["h1"]}</h1>
      <p class="dek">{ep["dek"]}</p>
      <div class="verdict" role="note"><i class="chip" aria-hidden="true"></i><p><strong>Bottom line:</strong> {ep["verdict"]}</p></div>
      <div class="btns"><a class="btn solid" href="{watch}">Watch the episode</a><a class="btn" href="#data">Get the data</a></div>
    </div>
    <aside class="margin" aria-label="Benji explains">
      <img src="assets/benji-idle.webp" width="520" height="900" alt="Benji, the lab's benchmark robot">
      <div><h2>Benji's note: {ep["benji_title"]}</h2><p>{ep["benji"]}</p></div>
    </aside>
  </article>
  <nav class="toc" aria-label="On this page">{toc}</nav>
  <section class="sect" id="numbers" aria-label="Key numbers"><div class="nums">{nums}</div></section>
{body}
  <section class="sect grid2" id="data">
    <div>
      <h3>What we tested</h3>
      <ul>{tested}</ul>
      <div class="dl">{dls}</div>
    </div>
    <div>
      <h3>Limits</h3>
      <ul>{limits}</ul>
      <h3 style="margin-top:1.5rem">Corrections</h3>
      <p class="sub">{ep.get("corrections", "None so far.")}</p>
    </div>
  </section>
  <section class="next">
    <div><h2 style="font-size:clamp(1.5rem,3vw,2rem)">{ep["ask"]}</h2><p>{ep["ask_sub"]}</p></div>
    <a class="btn solid" href="{watch}">Comment on YouTube</a>
  </section>
</main>
<section class="series" aria-label="All episodes"><div class="wrap">
  <h2>Every episode</h2>
  <ol>
      {series(ep["slug"])}
  </ol>
</div></section>
<footer><div class="wrap"><span>The Home AI Lab. Every number comes from the lab's own dated test reports. Benji is built on RobotExpressive by Tomás Laulhé (Quaternius), CC0.</span><nav aria-label="Footer"><a href="#data">How we test</a><a href="privacy.html">Privacy</a><a href="https://www.youtube.com/@homeailabhq">YouTube</a></nav></div></footer>
</body>
</html>
"""

for ep in E.EPISODES:
    if ep["ep"] == 5 and not (ROOT / ep["slug"]).exists() and not WITH_EP5:
        continue
    (ROOT / ep["slug"]).write_text(page(ep))
    print("wrote", ep["slug"])
