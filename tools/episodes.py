# Episode write-up content. Every number here is traced to a results file or the
# final script; the source notes sit next to each episode. Fact sheets with full
# sourcing: project files ai-channel/website/writeups/facts-*.md (Nov 29, 2026).

TOUR_ID = "DF8buIxanhg"  # "Inside My Home AI Lab, and Everything I'm About to Test", Nov 5, 2026


def ep1_body(bars):
    return f"""
  <section class="sect" id="scorecard">
    <h2>Ten real jobs, three free models</h2>
    <p class="sub">Each model got the same 10 lab tasks, with answer keys written before any model ran. Passes out of 10, and minutes for all ten.</p>
    {bars([("Qwen 3 30B", "6 pass, 4 partial, 0 fail, 2.3 min", 6, "fit"),
           ("Qwen 3 14B", "7 pass, 3 partial, 0 fail, 14 min", 7, "fit"),
           ("GPT-OSS 20B", "6 pass, 3 partial, 1 fail, 7.1 min", 6, "spill")], max_v=10, label="Passes out of 10")}
    <p style="margin-top:1.25rem">Qwen 3 30B did the work about six times faster than the 14B, so it became the lab's default worker. GPT-OSS 20B's one fail was a job where it spent its whole 4,096-token budget thinking and never gave an answer. On the table-to-data task, all three models got 30 of 30 numbers right.</p>
  </section>

  <section class="sect" id="mistakes">
    <h2>The mistakes the checks caught, and the one they didn't</h2>
    <div class="story">
      <p>Free models are fast at boring work, and they're confident when they're wrong. A note said "figure 7.18". A local model turned that into "Verified PPO deductible: 7,180". Three separate checks caught it, and it never left the lab.</p>
      <p>To test the checkers, we planted 7 errors in a script. The live checker pair, GPT-OSS 20B and Qwen 3 30B, caught 6. The one they missed was an invented total of $10,128. No checker model caught it. Recomputing the total in code did.</p>
      <p>A fallback coding agent running on local models misreported numbers in 3 of 5 runs. In one, it called a job's 119-second run time the length of a 57.4-second video. Qwen 3 14B's hand-off note got 19 of 19 facts right.</p>
    </div>
  </section>

  <section class="sect" id="build">
    <h2>How the lab hands off work</h2>
    <ol class="steps">
      <li><p>The paid assistant (Claude) sends a job to a small local "worker" instead of reading everything itself. The worker handles 7 job types: summarize, extract, draft, propose an edit, pre-check claims, diagnose a log and write a hand-off note.</p></li>
      <li><p>A free model on the server's Tesla T4 does the job, one job at a time. Qwen 3 30B ran about 9 seconds for a typical task, peaking at 67 °C and averaging 56 W.</p></li>
      <li><p>Built-in checks compare the answer to its source. Numbers that matter get recomputed in code, because checker models miss invented totals.</p></li>
      <li><p>A job queue runs overnight with guard rails: it stops if the graphics card stays above 80 °C for 2 minutes, and it sends a heartbeat every 60 seconds. On its first real night it ran 101 jobs: 36 came back clean and 65 were flagged for a closer look, with 0 failures.</p></li>
    </ol>
  </section>
"""


def ep2_body(bars):
    return f"""
  <section class="sect" id="health">
    <h2>How to test a used graphics card before you trust it</h2>
    <p class="sub">What we ran on the first card, a used PNY RTX 3060 12 GB, the evening it was installed.</p>
    <ol class="steps">
      <li><p><strong>Check it shows up.</strong> Boot, then confirm the card appears in <code>nvidia-smi</code>.</p></li>
      <li><p><strong>Burn test for 10 minutes</strong> with gpu-burn. Look for 0 errors and no Xid errors in the log. Ours: 0 errors at 100% load, 170 W, 77 °C peak.</p></li>
      <li><p><strong>Test the graphics memory</strong> with memtest_vulkan for 10 minutes, and make sure it's testing the card, not the processor. Ours: about 9,700 passes with no errors.</p></li>
      <li><p><strong>Check the slot speed</strong> with nvbandwidth. Ours ran at PCIe Gen3 x16: about 8.1 GB/s to the card and 8.8 GB/s back, with 0 replays.</p></li>
      <li><p><strong>Watch it under a real AI job</strong>, not just the burn test. Run <code>ollama ps</code> to confirm the model is actually on the graphics card.</p></li>
      <li><p><strong>If it runs hot, cap the power.</strong> At 130 W instead of 170 W, our card kept 98% of its speed.</p></li>
    </ol>
  </section>

  <section class="sect" id="second-card">
    <h2>Does a second card make AI faster?</h2>
    <div class="story">
      <p>Not by itself. Two 12 GB cards give you 24 GB of room, so they help when a model doesn't fit on one. Qwen 3 14B with a long 16k-token context didn't fit on one card and crawled at 8.6 tokens a second. Spread across both cards it fit, and ran at 34.8.</p>
    </div>
  </section>

  <section class="sect" id="power">
    <h2>Power cap vs speed</h2>
    <p class="sub">Llama 3.1 8B on one RTX 3060 at four power limits, tokens per second, higher is better. Nov 4, 2026.</p>
    {bars([("170 W", "the card's default", 64.3, "fit"), ("150 W", "", 64.0, "fit"), ("130 W", "what we run now", 63.1, "fit"), ("110 W", "", 61.1, "other")], label="Tokens per second by power cap")}
    <p style="margin-top:1.25rem">Both cards now run capped at 130 W. Qwen 3 30B across both cards barely moved either: 112.4 tokens a second at 170 W and 112.1 at 130 W.</p>
  </section>

  <section class="sect" id="heat">
    <h2>Two fans did nothing. One BIOS setting fixed it.</h2>
    <p class="sub">Top card's peak temperature during the same Qwen 3 30B job at 130 W, lower is better.</p>
    {bars([("No rear fans", "Nov 4, 55 s at 80 °C or above", 83, "crawl"), ("Two Noctua rear fans", "84 s at 80 °C or above", 82, "crawl"), ("Fans plus BIOS fan floor", "0 s at 80 °C or above", 79, "fit")], unit=" °C", max_v=90, label="Peak temperature")}
    <p style="margin-top:1.25rem">Two Noctua NF-A9 fans on the rear vent changed almost nothing, because the workstation kept its case fans slow. Raising the case-fan floor to 40 with Dell's free Command | Configure tool did the job. Speed stayed the same throughout, about 112 tokens a second. The idle temperature of the top card fell from 51 °C to 36 °C.</p>
  </section>
"""


def ep3_body(bars):
    return f"""
  <section class="sect" id="ladder">
    <h2>What 24 GB runs</h2>
    <p class="sub">Two RTX 3060s (24 GB together), tokens per second, higher is better. Nov 3 to 4, 2026, two prompts per model.</p>
    {bars([("Qwen 3 30B", "mixture of experts, both cards", 112.1, "fit"),
           ("Llama 3.1 8B", "one card", 64.7, "fit"),
           ("Gemma 3 27B", "both cards", 18.9, "fit"),
           ("Qwen 3 32B", "both cards", 16.1, "fit"),
           ("gpt-oss 120B", "about 21 GB on the cards, the rest in RAM", 13.3, "spill"),
           ("Llama 3.3 70B", "about half in RAM", 1.5, "crawl")], label="Tokens per second on 24 GB")}
    <div class="key"><span><i style="background:var(--fit)"></i>fits in graphics memory</span><span><i style="background:var(--spill)"></i>partly spills to system memory</span><span><i style="background:var(--crawl)"></i>mostly crawls</span></div>
  </section>

  <section class="sect" id="twelve">
    <h2>What 12 GB and 16 GB run</h2>
    <div class="story">
      <p>One RTX 3060 has about 10.7 GB usable of its 12. Small models fly: Gemma 3 4B ran at 94 tokens a second, Llama 3.1 8B at 63 and Qwen 3 14B at 34. gpt-oss 20B was about 90% on the card and ran at 43, down from 72 with room to spare.</p>
      <p>The 27B to 32B class is where 12 GB runs out. Gemma 3 27B and Qwen 3 32B only fit about half on one card and crawled at 4 and 3 tokens a second. The 16 GB Tesla T4 fit more (Gemma 3 27B 76% on the card vs 58% on one 3060), but both stayed under 5 tokens a second. Two 3060s fit them completely.</p>
    </div>
  </section>

  <section class="sect" id="squeeze">
    <h2>Squeezing a 70B model into 24 GB</h2>
    <p class="sub">Llama 3.3 70B, tokens per second, higher is better.</p>
    {bars([("Full size, 44 GB", "51% on the cards", 1.5, "crawl"), ("Squeezed, 19 GB", "100% on the cards", 11.3, "fit")], max_v=12, label="Llama 3.3 70B speed")}
    <div class="story" style="margin-top:1.25rem">
      <p>A model is billions of numbers. Squeezing (quantization) rounds them in small groups to fewer bits: about 5 normally, about 2 for this 70B, keeping the most important ones sharper. It's like a JPEG or an MP3 for AI.</p>
      <p>On 100 multiple-choice questions (MMLU), the full model got 88 right and two squeezed versions got 85 and 90. Newer 14B to 32B models scored 90 to 93. Mistakes from squeezing usually show first in math, code and long reasoning, which this test didn't cover.</p>
    </div>
  </section>

  <section class="sect" id="long-chats">
    <h2>Why local AI slows down in long chats</h2>
    <p class="sub">Llama 3.1 8B on one RTX 3060 as the chat gets longer, tokens per second.</p>
    {bars([("Short chat", "fits on the card", 61, "fit"), ("32,768-token chat", "still fits", 41, "fit"), ("65,536-token chat", "spills off the card", 2.4, "crawl")], label="Speed by chat length")}
    <p style="margin-top:1.25rem">The chat's memory grows with every message. Once it no longer fits on the card, the model spills into system memory and slows down about 25 times. With two cards, the same long chat kept going at 29 tokens a second.</p>
  </section>

  <section class="sect" id="related">
    <h2>Related tests from the same week</h2>
    <p class="sub">Not in the video. Two RTX 3060s, Nov 7, 2026.</p>
    <ul>
      <li>8 people asking Llama 3.1 8B at once get answered one at a time: the last person waited 38.2 seconds, while total speed stayed about 63 tokens a second.</li>
      <li>Two different models, one per card, both ran fully on their own card at about 46.5 tokens a second each.</li>
      <li>gpt-oss 20B read a 101,311-token prompt in about 39 seconds, then answered at 46.5 tokens a second.</li>
    </ul>
  </section>
"""


def ep4_body(bars):
    return f"""
  <section class="sect" id="job">
    <h2>One real job, four setups</h2>
    <p class="sub">Summarize about 950 words into 5 bullets with Qwen 3 14B, model already loaded. Seconds, lower is better. Nov 12, 2026.</p>
    {bars([("RTX 3060 12 GB", "Precision 5820, one card", 5.7, "fit"),
           ("Tesla T4 16 GB", "PowerEdge R640", 11.6, "fit"),
           ("Two Xeon Silver 4214", "PowerEdge R640, processors only", 29.6, "other"),
           ("Xeon W-2123, 4 cores", "Precision 5820, processor only", 71.3, "crawl")], unit=" s", label="Seconds for the summary job")}
    <div class="key"><span><i style="background:var(--fit)"></i>graphics card</span><span><i style="background:var(--other)"></i>server processors</span><span><i style="background:var(--crawl)"></i>workstation processor</span></div>
    <p style="margin-top:1.25rem">Starting cold, with the model loading first, the 4-core processor took 163.5 seconds, almost 2 minutes and 44 seconds. The T4 took 18.2.</p>
  </section>

  <section class="sect" id="speed">
    <h2>Writing speed, three models</h2>
    <p class="sub">Tokens per second, middle result of 3 runs, higher is better.</p>
    <div class="tablewrap"><table class="score">
      <thead><tr><th scope="col">Model</th><th scope="col">RTX 3060</th><th scope="col">Tesla T4</th><th scope="col">Server processors</th><th scope="col">Workstation processor</th></tr></thead>
      <tbody>
        <tr><th scope="row">Llama 3.1 8B</th><td class="ok">63.5</td><td>35.0</td><td>11.5</td><td>6.75</td></tr>
        <tr><th scope="row">Qwen 3 14B</th><td class="ok">34.4</td><td>16.2</td><td>7.5</td><td>3.71</td></tr>
        <tr><th scope="row">gpt-oss 20B</th><td class="ok">42.7</td><td>41.7</td><td>13.7</td><td>8.98</td></tr>
      </tbody>
    </table></div>
    <p style="margin-top:1.25rem">The used RTX 3060 ran about 9.4 times faster than the workstation's own processor on Llama 3.1 8B, and about twice as fast as the T4 on the 8B and 14B. On gpt-oss 20B it was nearly a tie. That model takes 13.8 GB loaded, so it fit entirely on the 16 GB T4 but only 90% on the 12 GB 3060. That may explain it, but we didn't isolate the cause.</p>
  </section>

  <section class="sect" id="power">
    <h2>Power</h2>
    <div class="story">
      <p>We measured the server with its built-in whole-server power meter. The summary job on the T4 used about 1.05 Wh. On the server's processors it used about 2.59 Wh. That reading suggests the T4 run used less than half the energy for that job, from one run each. The server idles at about 171 W on its own.</p>
      <p>The RTX 3060 we tested cost $357.63 used, with tax and shipping. We didn't measure the workstation's power, because it has no meter.</p>
    </div>
  </section>

  <section class="sect" id="more">
    <h2>Where 24 GB beats 16 GB</h2>
    <p class="sub">Not in the video: a different night (Nov 3 to 4) and method. Two RTX 3060s (24 GB) vs the T4 (16 GB), tokens per second.</p>
    <div class="tablewrap"><table class="score">
      <thead><tr><th scope="col">Model</th><th scope="col">Two RTX 3060s</th><th scope="col">Tesla T4</th><th scope="col">Share on the T4</th></tr></thead>
      <tbody>
        <tr><th scope="row">Llama 3.1 8B</th><td>64.7</td><td>37 to 38</td><td>100%</td></tr>
        <tr><th scope="row">Qwen 3 30B</th><td>112.1</td><td>42 to 45</td><td>99%</td></tr>
        <tr><th scope="row">Gemma 3 27B</th><td>18.9</td><td class="no">4.8</td><td>76%</td></tr>
        <tr><th scope="row">Qwen 3 32B</th><td>16.1</td><td class="no">4.0</td><td>67%</td></tr>
        <tr><th scope="row">Llama 3.3 70B</th><td>1.5</td><td>1.4</td><td>32%</td></tr>
      </tbody>
    </table></div>
    <p style="margin-top:1.25rem">Once a model spills off the T4's 16 GB, it slows about 4 times. We also ran Llama 3.1 8B on five machines on Nov 5: 63.6 tokens a second on the RTX 3060, 36.3 on the T4, 12.6 on an M1 MacBook Pro, 12.1 on the server's processors and 7.1 on the workstation's.</p>
  </section>
"""


def ep5_body(bars):
    return f"""
  <section class="sect" id="results">
    <h2>Five requests, seven AIs, one try each</h2>
    <p class="sub">The three checks with a right answer. The other two requests, a Shorts script and video titles, were judged blind.</p>
    <div class="tablewrap">
    <table class="score">
      <thead><tr><th scope="col">Check</th><th scope="col">Claude<small>app</small></th><th scope="col">ChatGPT<small>free tier</small></th><th scope="col">gpt-oss 120B<small>local</small></th><th scope="col">Llama 3.3 70B<small>local</small></th><th scope="col">Qwen 3 32B<small>local</small></th><th scope="col">Gemma 3 27B<small>local</small></th><th scope="col">Llama 3.1 8B<small>local</small></th></tr></thead>
      <tbody>
        <tr><th scope="row">Bill math ($31.25)</th><td class="ok">Right</td><td class="ok">Right</td><td class="ok">Right</td><td class="ok">Right</td><td class="ok">Right</td><td class="ok">Right</td><td class="ok">Right<small>no final line</small></td></tr>
        <tr><th scope="row">Under 150 words</th><td class="ok">Yes<small>about 103</small></td><td class="no">No<small>166 words</small></td><td class="no">No<small>163 words</small></td><td class="ok">Yes<small>about 105</small></td><td class="ok">Yes<small>about 103</small></td><td class="ok">Yes<small>about 128</small></td><td class="ok">Yes<small>about 141</small></td></tr>
        <tr><th scope="row">Trick question</th><td class="ok">Right</td><td class="ok">Right</td><td class="ok">Right</td><td class="ok">Right</td><td class="ok">Right</td><td class="ok">Right</td><td class="ok">Right</td></tr>
      </tbody>
    </table>
    </div>
    <p class="sub" style="margin-top:1rem">The 70B took about 20 minutes to answer all five requests. The 8B took about 20 seconds.</p>
  </section>

  <section class="sect" id="pick">
    <h2>The blind pick</h2>
    <p>Each answer got a letter instead of a name. Two rounds of video titles left two finalists.</p>
    <div class="pick">
      <div class="env"><b>A</b><span>gpt-oss 120B</span><small>local, finalist</small></div>
      <div class="env won"><b>E</b><span>Qwen 3 32B</span><small>local, picked</small></div>
    </div>
    <p class="sub" style="margin-top:1rem">Claude's and ChatGPT's titles weren't picked. One judge, one title per answer, picked on Nov 7: it's a taste test, not a ranking.</p>
  </section>

  <section class="sect" id="repeat">
    <h2>Same question, ten tries</h2>
    <p class="sub">The bill math asked ten times per model, Nov 7. Right answers out of 10, higher is better.</p>
    {bars([("gpt-oss 20B", "", 10, "fit"), ("Qwen 3 14B", "", 10, "fit"), ("Gemma 3 27B", "", 10, "fit"), ("Qwen 3 32B", "one answer checked by hand", 10, "fit"), ("Llama 3.1 8B", "", 3, "crawl")], max_v=10, label="Right answers out of 10")}
    <p style="margin-top:1.25rem">The 8B's wrong answers: $1.30 four times (it forgot the 24 hours in a day), $92.76, $31.35 and $30.86. A newer batch on Nov 17 did better: Qwen 3.8 27B, Qwen 3 30B, DeepSeek R1 14B and Gemma 3 27B got the math right 40 times out of 40 and stayed under 150 words every time. The longest answer was 149 words.</p>
  </section>
"""


EPISODES = [
    dict(ep=1, slug="grunt-work.html", video_id="rz3Sg4n8OKE", date_iso="2026-11-05", date_short="Nov 5", date_long="Nov 5, 2026",
         yt_title="I Made My Home Lab Do Claude's Grunt Work",
         h1="Can free local AI do a paid assistant's grunt work?",
         seo_title="Can Free Local AI Do a Paid Assistant's Grunt Work?",
         meta="Three free models on a used Tesla T4 did 10 real lab jobs with answer keys written first. What they got right, and the number errors checks missed.",
         dek="We gave three free models on a used server real lab jobs, with answer keys written before they ran. They handled most of the boring work, and made confident number mistakes.",
         verdict="mostly yes, with checks. The fastest model passed 6 of 10 jobs and half-passed the other 4 in 2.3 minutes. But checker models missed an invented total that only a code recompute caught, so the numbers that matter get recomputed in code.",
         benji_title="grunt work", benji="Grunt work is the reading and sorting before the real thinking: summarizing logs, pulling numbers out of tables, drafting notes. A free model can do it at home, so the paid assistant only reads what matters.",
         toc=[("scorecard", "Scorecard"), ("mistakes", "Mistakes"), ("build", "How it works"), ("data", "Method and limits")],
         nums=[("6 of 7", "planted errors caught by the checker models"), ("30 of 30", "numbers right on the table task, all three models"), ("3 of 5", "fallback-agent runs that misreported a number"), ("about 240,000", "tokens of reading saved in about 31 hours (estimate)")],
         body=ep1_body,
         tested=["10 real lab tasks, answer keys written first, Oct 29, 2026", "Qwen 3 30B, Qwen 3 14B and GPT-OSS 20B in Ollama", "One Tesla T4 16 GB in a used Dell PowerEdge R640, one job at a time", "Checker test: 7 errors planted in a script, Oct 30"],
         limits=["10 tasks and 3 models: a small sample, not a ranking of the models.", "Tokens saved are an estimate, not a bill: it assumes the assistant would have read everything.", "Checks can't catch a real number with the wrong label, or an invented total. A clean check isn't proof of a right answer.", "Claude, the paid assistant in this episode, also checked the numbers in the script."],
         downloads=[("Download CSV", "data/2026-10-29-delegation-test.csv")],
         ask="Which job would you hand to a free model first?", ask_sub="Tell us what you'd trust it with, and what you wouldn't."),
    dict(ep=2, slug="second-rtx-3060.html", video_id="zBdEL_obW2k", date_iso="2026-11-11", date_short="Nov 11", date_long="Nov 11, 2026",
         yt_title="Is a Second RTX 3060 Worth It for Local AI? (Tested)",
         h1="Is a second RTX 3060 worth it for local AI?",
         seo_title="Is a Second RTX 3060 Worth It for Local AI? Tested",
         meta="Two RTX 3060 12 GB cards in one PC: a 10-minute burn test, a memory test, a power cap and the fan fix. When a second card helps, and when it doesn't.",
         dek="We put two RTX 3060 12 GB cards in one workstation, tested them before trusting them, and fixed the heat.",
         verdict="only if your model doesn't fit in 12 GB. A second card adds room, not speed. Qwen 3 14B with a long context went from 8.6 to 34.8 tokens a second once it fit across both cards.",
         benji_title="VRAM", benji="VRAM is the graphics card's own memory. A model runs fast when it fits there. When it doesn't, part of it spills into the computer's main memory and everything slows down.",
         toc=[("health", "Testing a used card"), ("second-card", "Second card"), ("power", "Power cap"), ("heat", "Heat fix"), ("data", "Method and limits")],
         nums=[("0 errors", "in a 10-minute burn test, 77 °C peak"), ("9,700", "memory-test passes with no errors"), ("98%", "of the speed kept at a 130 W cap"), ("$726.16", "for both cards with tax and shipping")],
         body=ep2_body,
         tested=["PNY RTX 3060 12 GB, bought used for $357.63, health tests Oct 30, 2026", "ZOTAC RTX 3060 12 GB, listed as new, $368.53", "Dell Precision 5820, 128 GB system memory, Linux, tests in containers", "Power sweep Nov 4; rear fans and BIOS fan floor Nov 4 to 6"],
         limits=["Health numbers are for the first card. The second card's results aren't on file with numbers, so they aren't shown here.", "One run per test, one machine and one room. Your temperatures will differ.", "A card that passes 10-minute tests can still fail later.", "We measured graphics card power only, not the whole computer at the wall."],
         downloads=[("Download CSV", "data/2026-11-04-power-and-fans.csv")],
         ask="Would you buy a used graphics card?", ask_sub="Tell us what you'd test first."),
    dict(ep=3, slug="how-much-vram.html", video_id="_hBdvogsJWI", date_iso="2026-11-20", date_short="Nov 20", date_long="Nov 20, 2026",
         yt_title="How Much VRAM Do You Need for Local AI? (12 GB vs 16 GB vs 24 GB Tested)",
         h1="How much VRAM do you need for local AI?",
         seo_title="How Much VRAM Do You Need for Local AI? 12, 16, 24 GB",
         meta="One RTX 3060 (12 GB), two of them (24 GB) and a Tesla T4 (16 GB), plus a 70B model squeezed to fit. What each amount of graphics memory runs.",
         dek="We ran models on one RTX 3060 (12 GB), two of them (24 GB) and a Tesla T4 (16 GB), then squeezed a 70B model down to fit.",
         verdict="12 GB runs models up to about 14B at full speed. 24 GB opens up the 27B to 32B class, and with squeezing, even a 70B: 11 tokens a second instead of 1.5.",
         benji_title="squeezing", benji="Squeezing, or quantization, stores a model's numbers with fewer bits so it takes less memory. A little accuracy goes, and a lot of size goes.",
         toc=[("ladder", "24 GB"), ("twelve", "12 and 16 GB"), ("squeeze", "Squeezing a 70B"), ("long-chats", "Long chats"), ("related", "Related tests"), ("data", "Method and limits")],
         nums=[("7x", "faster for Llama 3.3 70B once squeezed to 19 GB"), ("88 vs 85 and 90", "right answers out of 100, full vs squeezed 70B"), ("25x", "slower when a long chat spills off the card"), ("10.7 GB", "usable of one RTX 3060's 12")],
         body=ep3_body,
         tested=["Two RTX 3060 12 GB cards in a Dell Precision 5820, and a Tesla T4 16 GB in a PowerEdge R640", "Ollama 0.40.10, other models unloaded first", "Big-model ladder Nov 3 to 4, 2026; VRAM tests Nov 8 to 10", "MMLU: 100 multiple-choice questions"],
         limits=["MMLU is multiple choice only. We didn't grade the squeezed 70B on writing, code or math.", "The ladder used two prompts per model: useful for comparisons, not lab-grade averages.", "The T4 was compared on how much fits, not on speed.", "Squeezing to 4, 6 and 8 bits gets its own episode later."],
         downloads=[("Download CSV", "data/2026-11-04-big-models.csv")],
         ask="How much VRAM do you have?", ask_sub="Tell us which model you'd like us to try on it."),
    dict(ep=4, slug="gpu-vs-cpu.html", video_id="xCOkfVdyWgM", date_iso="2026-11-27", date_short="Nov 27", date_long="Nov 27, 2026",
         yt_title="Do You Need a Graphics Card for AI? We Tested It",
         h1="Do you need a graphics card to run AI at home?",
         seo_title="Do You Need a GPU for AI? CPU vs RTX 3060 vs Tesla T4",
         meta="Same AI job on a used RTX 3060, a Tesla T4 and two computers' processors. A summary took 5.7 s on the 3060 and 71.3 s on a 4-core CPU. Data included.",
         dek="We ran the same AI jobs on a used RTX 3060, a data center Tesla T4, and two computers' processors on their own.",
         verdict="for a chatbot that feels quick, yes. A summary job took 5.7 seconds on the RTX 3060 and 71.3 seconds on the workstation's 4-core processor. A processor alone works, but you wait for every answer.",
         benji_title="CPU and GPU", benji="The CPU is the computer's main processor. The GPU is the graphics card. AI models run on the GPU when they fit in its memory, and much slower when they don't.",
         toc=[("job", "One real job"), ("speed", "Writing speed"), ("power", "Power"), ("more", "24 GB vs 16 GB"), ("data", "Method and limits")],
         nums=[("5.7 s", "for the summary job on the RTX 3060"), ("71.3 s", "for the same job on a 4-core processor"), ("9.4x", "faster than the processor on Llama 3.1 8B"), ("$357.63", "for the used RTX 3060")],
         body=ep4_body,
         tested=["Same prompt and model files on every setup, 300-token answers, temperature 0", "1 cold run and 3 warm runs; speeds are the middle warm run", "Ollama 0.40.10; RTX 3060 capped at 130 W, T4 at its 70 W limit", "Unattended overnight run, Nov 12, 2026"],
         limits=["The summary job ran once warm and once cold per setup.", "The cards sit in different computers, so this compares whole setups, not just cards.", "Answers were worded differently across setups. We didn't grade quality.", "Not tested: two 3060s together, long contexts, the workstation's power."],
         downloads=[("Download CSV", "data/2026-11-12-ep04-bench.csv"), ("Five-machine CSV", "data/2026-11-05-every-machine.csv")],
         ask="Would you run AI on a processor alone?", ask_sub="Tell us what you're running it on now."),
    dict(ep=5, slug="local-ai-vs-chatgpt.html", video_id="", date_iso="2026-12-04", date_short="Dec 4", date_long="Dec 4, 2026",
         yt_title="Local AI vs ChatGPT: Which Answer Would You Pick?",
         h1="Local AI vs ChatGPT: which answer would you pick?",
         seo_title="Local AI vs ChatGPT: Which Answer Would You Pick?",
         meta="Seven AIs, five requests, names hidden. All seven got the math right, two broke a 150-word limit, and both blind finalists ran at home on RTX 3060s.",
         dek="We hid the names on answers from seven AIs, including ChatGPT's free tier and Claude, then picked a favourite blind. Both finalists were free models running at home.",
         verdict="on our five requests, the free local models kept up. All seven AIs got the math right, and two broke the 150-word limit, one of them ChatGPT. But one try proves nothing: asked the same question ten times, a small 8B model was right only three times.",
         benji_title="\"local\" AI", benji="A local model runs on your own computer instead of a company's servers. Ours ran on two used RTX 3060 graphics cards. It's free to use and works offline.",
         toc=[("results", "Scoreboard"), ("pick", "Blind pick"), ("repeat", "Ten tries"), ("data", "Method and limits")],
         nums=[("7 of 7", "AIs got the bill math right"), ("2 of 7", "broke the 150-word limit, ChatGPT included"), ("3 of 10", "right for Llama 3.1 8B asked ten times"), ("40 of 40", "right for four newer local models")],
         body=ep5_body,
         tested=["Five requests, word for word, one try per AI, Nov 3 to 4, 2026", "Local models in Ollama on a Dell Precision 5820 with two RTX 3060 12 GB cards", "ChatGPT free tier: the model it used isn't shown", "Repeat tests: Nov 7 (five local models, 10 tries each) and Nov 17 (four local models, 10 tries each), temperature 0.7"],
         limits=["Claude answered in our usual working chat with no tools, not a fresh chat. Its name was hidden in the pick.", "No repeat runs for Claude or ChatGPT, and no paid ChatGPT plan.", "The repeat tests used different models and wording from the blind test.", "No long documents and no coding."],
         downloads=[("Download CSV", "data/2026-11-ep05-blind-test.csv"), ("Download JSON", "data/2026-11-ep05-blind-test.json")],
         ask="In the final pair, would you pick A or E?", ask_sub="Tell us which word tipped it."),
]
