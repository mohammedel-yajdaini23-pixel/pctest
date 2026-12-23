/* ==========================================================================
   PC Test (PCTest) — Cosmos Black Hole Animation, Hero Search & New PDF Tools
   ========================================================================== */
(function () {
  "use strict";

  /* -----------------------------------------------------------------------
     1. EXACT ORBIT COSMIC ANIMATION
        - 4 glowing plasma energy orbs orbiting the accretion disk (additive)
        - 150 curved accretion-disk dust particles following the disk arc
        - 190 drifting deep-space stars with 4-point diamond flare glints
     ----------------------------------------------------------------------- */
  var canvas = document.getElementById("vxCosmosStars");
  var bgImg = document.querySelector(".vx-cosmos-img");
  var pauseBtn = document.getElementById("vxCosmosPause");
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var motionOn = !reduceMotion;
  var rafId = null;

  var cw = 0, ch = 0, scale = 1, bhX = 0, bhY = 0;
  var tAcc = 0, lastTs = 0;
  var starCount = document.documentElement.classList.contains("vx-lite") ? 180 : 340;
  var particles = [];
  for (var i = 0; i < starCount; i++) {
    particles.push([Math.random(), Math.random(), Math.random(), Math.random() * Math.PI * 2]);
  }

  function resizeCosmic() {
    if (!canvas || !bgImg) return;
    var ctx = canvas.getContext("2d");
    if (!ctx) return;
    var dpr = Math.min(2, window.devicePixelRatio || 1);
    var cRect = canvas.getBoundingClientRect();
    var iRect = bgImg.getBoundingClientRect();
    cw = Math.max(1, canvas.clientWidth);
    ch = Math.max(1, canvas.clientHeight);
    canvas.width = Math.round(cw * dpr);
    canvas.height = Math.round(ch * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    scale = Math.max(iRect.width, iRect.height * 3);
    var posParts = (getComputedStyle(bgImg).objectPosition || "50% 46%").split(" ");
    var posX = parseFloat(posParts[0]) / 100;
    var posY = parseFloat(posParts[1] || "46%") / 100;
    if (isNaN(posX)) posX = 0.5;
    if (isNaN(posY)) posY = 0.46;

    bhX = iRect.left - cRect.left + (iRect.width - scale) * posX + scale * 0.705;
    bhY = iRect.top - cRect.top + (iRect.height - scale / 3) * posY + scale * 0.151;
  }

  function drawCosmic(ts) {
    if (!canvas) return;
    var ctx = canvas.getContext("2d");
    if (!ctx) return;
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
    if (!motionOn || document.hidden) {
      ctx.clearRect(0, 0, cw, ch);
      return;
    }
    rafId = requestAnimationFrame(drawCosmic);
    if (ts - lastTs < 24) return;
    tAcc += Math.min(60, Math.max(0, ts - lastTs)) * 0.001;
    lastTs = ts;

    ctx.clearRect(0, 0, cw, ch);

    /* A) Orbiting plasma energy orbs + photon ring arcs */
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    for (var o = 0; o < 4; o++) {
      var ang = tAcc * (0.48 + 0.04 * o) + o * 1.57;
      var rad = scale * (0.106 + 0.007 * o);
      var ox = bhX + rad * Math.cos(ang);
      var oy = bhY + rad * Math.sin(ang);
      var gRad = scale * 0.044;
      var grad = ctx.createRadialGradient(ox, oy, 0, ox, oy, gRad);
      grad.addColorStop(0, o % 2 ? "rgba(161,125,255,0.72)" : "rgba(255,147,102,0.52)");
      grad.addColorStop(1, "rgba(195,119,255,0)");
      ctx.fillStyle = grad;
      ctx.fillRect(ox - gRad, oy - gRad, gRad * 2, gRad * 2);

      ctx.strokeStyle = "rgba(255,249,255,0.72)";
      ctx.lineWidth = o % 2 ? 1.1 : 0.7;
      ctx.beginPath();
      ctx.arc(bhX, bhY, rad, ang - 0.19, ang);
      ctx.stroke();
    }
    ctx.restore();

    /* B) Accretion-disk dust stream + twinkling deep-space stars with cross flares */
    var diskCut = Math.floor(particles.length * 0.44);
    for (var idx = 0; idx < particles.length; idx++) {
      var p = particles[idx];
      var px0 = p[0], py0 = p[1], speed = p[2], phase = p[3];
      var x = (px0 * cw + tAcc * (speed + 1) * 3.0) % cw;
      var y = py0 * ch + 3.2 * Math.sin(phase + tAcc);
      var extraR = 0;

      if (idx < diskCut) {
        var frac = (tAcc * (0.038 + speed * 0.024) + px0) % 1;
        if (frac < 0.04 || frac > 0.96) continue;
        var u = (frac - 0.5) * 0.57;
        x = bhX + scale * u;
        y = bhY + scale * (0.051 - 0.22 * u - 0.55 * u * u + (py0 - 0.5) * 0.012);
        extraR = scale * 0.0028 * speed;
      } else {
        if (Math.hypot(x - bhX, y - bhY) < scale * 0.1) continue;
      }

      ctx.globalAlpha = 0.46 + 0.44 * Math.sin(phase + tAcc * (speed + 1));
      ctx.fillStyle = idx % 3 ? "#fff4fb" : "#bdb6ff";
      ctx.beginPath();
      ctx.ellipse(x, y, 0.48 + speed + extraR, 0.42 + speed * 0.65, -0.21, 0, Math.PI * 2);
      ctx.fill();

      if (idx >= diskCut && speed > 0.88 && Math.cos(tAcc * 1.7 + phase) > 0.68) {
        var spike = (Math.cos(tAcc * 1.7 + phase) - 0.68) * 18;
        ctx.fillRect(x - spike, y - 0.4, spike * 2, 0.8);
        ctx.fillRect(x - 0.4, y - spike, 0.8, spike * 2);
      }
    }
    ctx.globalAlpha = 1;
  }

  function syncPauseBtn() {
    if (!pauseBtn) return;
    pauseBtn.setAttribute("aria-pressed", motionOn ? "false" : "true");
    pauseBtn.title = motionOn ? "Pause cosmic animation" : "Resume cosmic animation";
    pauseBtn.setAttribute("aria-label", pauseBtn.title);
    pauseBtn.innerHTML = motionOn
      ? '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="8" y1="5" x2="8" y2="19"/><line x1="16" y1="5" x2="16" y2="19"/></svg>'
      : '<svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor"><polygon points="7,4 20,12 7,20"/></svg>';
    document.body.classList.toggle("vx-cosmos-still", !motionOn);
  }

  if (canvas && bgImg) {
    resizeCosmic();
    syncPauseBtn();
    lastTs = performance.now();
    drawCosmic(lastTs);

    window.addEventListener("resize", function () {
      resizeCosmic();
      if (motionOn) drawCosmic(performance.now());
    }, { passive: true });
    document.addEventListener("visibilitychange", function () {
      if (!document.hidden && motionOn) {
        lastTs = performance.now();
        drawCosmic(lastTs);
      }
    });
    if (pauseBtn) {
      pauseBtn.addEventListener("click", function () {
        motionOn = !motionOn;
        syncPauseBtn();
        lastTs = performance.now();
        drawCosmic(lastTs);
      });
    }
  }

  /* -----------------------------------------------------------------------
     2. FULLSCREEN COSMIC ARTWORK VIEWER
     ----------------------------------------------------------------------- */
  var expandBtn = document.getElementById("vxCosmosExpand");
  var modal = document.getElementById("vxCosmosModal");
  var closeBtn = document.getElementById("vxCosmosModalClose");
  function closeModal() { if (modal) modal.hidden = true; }
  if (expandBtn && modal) {
    expandBtn.addEventListener("click", function () { modal.hidden = false; });
    if (closeBtn) closeBtn.addEventListener("click", closeModal);
    modal.addEventListener("click", function (e) { if (e.target === modal) closeModal(); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !modal.hidden) closeModal(); });
  }

  /* -----------------------------------------------------------------------
     3. INSTANT LIVE HERO TOOL SEARCH
     ----------------------------------------------------------------------- */
  var searchIn = document.getElementById("vxHeroSearch");
  var clearBtn = document.getElementById("vxHeroSearchClear");
  var resultsBox = document.getElementById("vxHeroResults");
  var toolIndex = [];
  var activeIdx = -1;

  function buildToolIndex() {
    var seen = {};
    toolIndex = [];
    document.querySelectorAll(".rail .tab[data-t]").forEach(function (btn) {
      var id = btn.getAttribute("data-t");
      if (!id || seen[id]) return;
      seen[id] = true;
      var raw = (btn.textContent || "").replace(/\s+/g, " ").trim();
      var grp = btn.closest(".rail-grp");
      var gLabel = grp ? (grp.querySelector(".rail-gt, .grp-h, summary") || {}).textContent || "" : "";
      gLabel = gLabel.replace(/\s+/g, " ").trim();
      toolIndex.push({ id: id, name: raw || id, cat: gLabel });
    });
  }

  function launchTool(id) {
    if (resultsBox) resultsBox.hidden = true;
    if (searchIn) searchIn.blur();
    if (typeof window.switchTab === "function") {
      window.switchTab(id, true);
      var studio = document.getElementById("studio");
      if (studio) studio.scrollIntoView({ behavior: "smooth", block: "start" });
    } else {
      var btn = document.querySelector('.rail .tab[data-t="' + id + '"]');
      if (btn) btn.click();
    }
  }

  function renderResults(q) {
    if (!resultsBox) return;
    if (!toolIndex.length) buildToolIndex();
    var term = (q || "").trim().toLowerCase();
    if (clearBtn) clearBtn.hidden = !term;
    if (!term) { resultsBox.hidden = true; activeIdx = -1; return; }
    var matches = toolIndex.filter(function (t) {
      return t.name.toLowerCase().indexOf(term) !== -1 ||
        t.cat.toLowerCase().indexOf(term) !== -1 ||
        t.id.toLowerCase().indexOf(term) !== -1;
    }).slice(0, 8);
    resultsBox.innerHTML = "";
    activeIdx = -1;
    if (!matches.length) {
      var empty = document.createElement("div");
      empty.className = "vx-hr-empty";
      empty.textContent = 'No tool found for "' + q.trim() + '" — press Enter for All Tools.';
      resultsBox.appendChild(empty);
    } else {
      matches.forEach(function (item) {
        var b = document.createElement("button");
        b.type = "button";
        b.className = "vx-hr-item";
        b.setAttribute("role", "option");
        var span = document.createElement("span");
        span.textContent = item.name;
        var small = document.createElement("small");
        small.textContent = item.cat || "Open";
        b.appendChild(span);
        b.appendChild(small);
        b.addEventListener("click", function () { launchTool(item.id); });
        resultsBox.appendChild(b);
      });
    }
    resultsBox.hidden = false;
  }

  if (searchIn) {
    searchIn.addEventListener("input", function () { renderResults(searchIn.value); });
    searchIn.addEventListener("focus", function () { if (searchIn.value.trim()) renderResults(searchIn.value); });
    searchIn.addEventListener("keydown", function (e) {
      var items = resultsBox ? resultsBox.querySelectorAll(".vx-hr-item") : [];
      if (e.key === "ArrowDown" && items.length) {
        e.preventDefault();
        activeIdx = (activeIdx + 1) % items.length;
        items.forEach(function (el, i) { el.classList.toggle("act", i === activeIdx); });
      } else if (e.key === "ArrowUp" && items.length) {
        e.preventDefault();
        activeIdx = (activeIdx - 1 + items.length) % items.length;
        items.forEach(function (el, i) { el.classList.toggle("act", i === activeIdx); });
      } else if (e.key === "Enter") {
        if (activeIdx >= 0 && items[activeIdx]) { e.preventDefault(); items[activeIdx].click(); }
        else if (items.length) { e.preventDefault(); items[0].click(); }
        else if (typeof window.openCmd === "function") { e.preventDefault(); window.openCmd(); }
      } else if (e.key === "Escape") {
        resultsBox.hidden = true;
        searchIn.blur();
      }
    });
    if (clearBtn) {
      clearBtn.addEventListener("click", function () {
        searchIn.value = "";
        renderResults("");
        searchIn.focus();
      });
    }
    document.addEventListener("click", function (e) {
      var wrap = searchIn.closest(".vx-hero-search-wrap");
      if (wrap && !wrap.contains(e.target) && resultsBox) resultsBox.hidden = true;
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "/" && !e.ctrlKey && !e.metaKey && !e.altKey) {
        var tag = (document.activeElement && document.activeElement.tagName || "").toLowerCase();
        if (tag !== "input" && tag !== "textarea" && tag !== "select" && !document.activeElement.isContentEditable) {
          e.preventDefault();
          searchIn.focus();
          searchIn.scrollIntoView({ behavior: "smooth", block: "center" });
        }
      }
    });
  }

  /* -----------------------------------------------------------------------
     Helpers for the 3 New Client-Side PDF Tools
     ----------------------------------------------------------------------- */
  function fmtBytes(b) {
    if (b < 1024) return b + " B";
    if (b < 1048576) return (b / 1024).toFixed(1) + " KB";
    return (b / 1048576).toFixed(2) + " MB";
  }
  function triggerDl(blob, filename) {
    var a = document.createElement("a");
    var url = URL.createObjectURL(blob);
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
  }
  function bindDrop(dropEl, inputEl, onFile) {
    if (!dropEl || !inputEl) return;
    dropEl.addEventListener("click", function () { inputEl.click(); });
    inputEl.addEventListener("click", function (e) { e.stopPropagation(); });
    inputEl.addEventListener("change", function () {
      if (inputEl.files && inputEl.files[0]) onFile(inputEl.files[0]);
      inputEl.value = "";
    });
    ["dragenter", "dragover"].forEach(function (ev) {
      dropEl.addEventListener(ev, function (e) { e.preventDefault(); dropEl.classList.add("over"); });
    });
    ["dragleave", "drop"].forEach(function (ev) {
      dropEl.addEventListener(ev, function (e) {
        e.preventDefault();
        dropEl.classList.remove("over");
        if (ev === "drop" && e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0]) {
          onFile(e.dataTransfer.files[0]);
        }
      });
    });
  }
  function getPdfJs() {
    var lib = window.pdfjsLib || window["pdfjs-dist/build/pdf"];
    if (lib && lib.GlobalWorkerOptions && !lib.GlobalWorkerOptions.workerSrc) {
      lib.GlobalWorkerOptions.workerSrc = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";
    }
    return lib;
  }
  function setStatus(el, msg, cls) {
    if (!el) return;
    el.textContent = msg;
    el.className = "st" + (cls ? " " + cls : "");
  }

  /* -----------------------------------------------------------------------
     4. NEW PDF TOOL #1 — Compress PDF (pdf.js + pdf-lib)
     ----------------------------------------------------------------------- */
  var pcFile = null;
  var pcLbl = document.getElementById("pcLbl");
  var pcRun = document.getElementById("pcRun");
  var pcSt = document.getElementById("pcSt");
  var pcProg = document.getElementById("pcProg");
  var pcProgFill = document.getElementById("pcProgFill");
  var pcOrig = document.getElementById("pcOrig");
  var pcNew = document.getElementById("pcNew");
  var pcSave = document.getElementById("pcSave");
  var pcPages = document.getElementById("pcPages");
  var pcPreset = document.getElementById("pcPreset");

  bindDrop(document.getElementById("pcDrop"), document.getElementById("pcIn"), function (f) {
    if (!/pdf$/i.test(f.name) && f.type !== "application/pdf") {
      return setStatus(pcSt, "Please select a valid PDF file.", "err");
    }
    pcFile = f;
    if (pcLbl) pcLbl.textContent = f.name + " (" + fmtBytes(f.size) + ")";
    if (pcOrig) pcOrig.textContent = fmtBytes(f.size);
    if (pcNew) pcNew.textContent = "—";
    if (pcSave) pcSave.textContent = "—";
    if (pcPages) pcPages.textContent = "—";
    if (pcRun) pcRun.disabled = false;
    setStatus(pcSt, "Ready! Choose a preset and click Compress & Download PDF.", "ok");
  });

  if (pcRun) {
    pcRun.addEventListener("click", async function () {
      if (!pcFile) return;
      var pdfjs = getPdfJs();
      var pdflib = window.PDFLib;
      if (!pdfjs || !pdflib) {
        return setStatus(pcSt, "PDF libraries are still loading. Wait a moment and try again.", "err");
      }
      if (typeof window.openSmartLink === "function") window.openSmartLink();
      pcRun.disabled = true;
      if (pcProg) pcProg.hidden = false;
      if (pcProgFill) pcProgFill.style.width = "4%";
      setStatus(pcSt, "Loading PDF pages...");
      try {
        var preset = pcPreset ? pcPreset.value : "balanced";
        var scaleVal = preset === "small" ? 1.0 : (preset === "high" ? 1.65 : 1.35);
        var jpegQ = preset === "small" ? 0.58 : (preset === "high" ? 0.88 : 0.76);

        var bytes = new Uint8Array(await pcFile.arrayBuffer());
        var srcDoc = await pdfjs.getDocument({ data: bytes }).promise;
        var total = srcDoc.numPages;
        if (pcPages) pcPages.textContent = String(total);

        var outDoc = await pdflib.PDFDocument.create();
        for (var p = 1; p <= total; p++) {
          var page = await srcDoc.getPage(p);
          var vp = page.getViewport({ scale: scaleVal });
          var cv = document.createElement("canvas");
          cv.width = Math.max(1, Math.round(vp.width));
          cv.height = Math.max(1, Math.round(vp.height));
          var cx = cv.getContext("2d");
          cx.fillStyle = "#ffffff";
          cx.fillRect(0, 0, cv.width, cv.height);
          await page.render({ canvasContext: cx, viewport: vp }).promise;

          var dataUrl = cv.toDataURL("image/jpeg", jpegQ);
          var jpgBytes = await (await fetch(dataUrl)).arrayBuffer();
          var jpgImg = await outDoc.embedJpg(jpgBytes);
          var origVp = page.getViewport({ scale: 1.0 });
          var newPage = outDoc.addPage([origVp.width, origVp.height]);
          newPage.drawImage(jpgImg, { x: 0, y: 0, width: origVp.width, height: origVp.height });

          var pct = Math.round((p / total) * 100);
          if (pcProgFill) pcProgFill.style.width = pct + "%";
          setStatus(pcSt, "Compressing page " + p + " of " + total + " (" + pct + "%)...");
        }
        var outBytes = await outDoc.save({ useObjectStreams: true });
        var blob = new Blob([outBytes], { type: "application/pdf" });
        var diffPct = Math.round((1 - blob.size / pcFile.size) * 100);
        if (pcNew) pcNew.textContent = fmtBytes(blob.size);
        if (pcSave) pcSave.textContent = (diffPct >= 0 ? "-" + diffPct + "%" : "+" + Math.abs(diffPct) + "%");
        triggerDl(blob, pcFile.name.replace(/\.pdf$/i, "") + "-compressed.pdf");
        setStatus(pcSt, diffPct > 0
          ? "Done! Saved " + fmtBytes(pcFile.size - blob.size) + " (" + diffPct + "% smaller)."
          : "Done! Original was already compact — try 'Smallest Size' for stronger compression.", "ok");
      } catch (err) {
        setStatus(pcSt, "Could not compress PDF: " + (err && err.message ? err.message : "unknown error"), "err");
      }
      pcRun.disabled = false;
    });
  }

  /* -----------------------------------------------------------------------
     5. NEW PDF TOOL #2 — PDF Text Extractor (pdf.js)
     ----------------------------------------------------------------------- */
  var ptxFullText = "";
  var ptxFileName = "document";
  var ptxLbl = document.getElementById("ptxLbl");
  var ptxSt = document.getElementById("ptxSt");
  var ptxOut = document.getElementById("ptxOut");
  var ptxFilter = document.getElementById("ptxFilter");
  var ptxMeta = document.getElementById("ptxMeta");
  var ptxPages = document.getElementById("ptxPages");
  var ptxWords = document.getElementById("ptxWords");
  var ptxChars = document.getElementById("ptxChars");
  var ptxCopy = document.getElementById("ptxCopy");
  var ptxTxt = document.getElementById("ptxTxt");
  var ptxMd = document.getElementById("ptxMd");

  bindDrop(document.getElementById("ptxDrop"), document.getElementById("ptxIn"), async function (f) {
    if (!/pdf$/i.test(f.name) && f.type !== "application/pdf") {
      return setStatus(ptxSt, "Please select a valid PDF file.", "err");
    }
    var pdfjs = getPdfJs();
    if (!pdfjs) return setStatus(ptxSt, "PDF reader is still loading. Try again in a second.", "err");
    ptxFileName = f.name.replace(/\.pdf$/i, "");
    if (ptxLbl) ptxLbl.textContent = f.name;
    setStatus(ptxSt, "Extracting text locally...");
    try {
      var bytes = new Uint8Array(await f.arrayBuffer());
      var doc = await pdfjs.getDocument({ data: bytes }).promise;
      var chunks = [];
      for (var p = 1; p <= doc.numPages; p++) {
        var page = await doc.getPage(p);
        var tc = await page.getTextContent();
        var line = tc.items.map(function (it) { return it.str + (it.hasEOL ? "\n" : " "); }).join("").replace(/[ \t]+\n/g, "\n").trim();
        chunks.push("## Page " + p + "\n\n" + (line || "(No selectable text on this page)"));
      }
      ptxFullText = chunks.join("\n\n---\n\n");
      if (ptxOut) ptxOut.value = ptxFullText;
      var words = (ptxFullText.match(/\S+/g) || []).length;
      if (ptxPages) ptxPages.textContent = String(doc.numPages);
      if (ptxWords) ptxWords.textContent = String(words);
      if (ptxChars) ptxChars.textContent = String(ptxFullText.length);
      if (ptxMeta) ptxMeta.hidden = false;
      [ptxCopy, ptxTxt, ptxMd].forEach(function (b) { if (b) b.disabled = false; });
      setStatus(ptxSt, "Extracted " + words + " words across " + doc.numPages + " page(s).", "ok");
    } catch (err) {
      setStatus(ptxSt, "Could not extract text: " + (err && err.message ? err.message : "unknown error"), "err");
    }
  });

  if (ptxFilter) {
    ptxFilter.addEventListener("input", function () {
      if (!ptxOut) return;
      var q = ptxFilter.value.trim().toLowerCase();
      if (!q) { ptxOut.value = ptxFullText; return; }
      var filtered = ptxFullText.split("\n").filter(function (ln) {
        return ln.toLowerCase().indexOf(q) !== -1;
      });
      ptxOut.value = filtered.length ? filtered.join("\n") : 'No lines matched "' + ptxFilter.value + '".';
    });
  }
  if (ptxCopy) {
    ptxCopy.addEventListener("click", function () {
      if (!ptxOut || !ptxOut.value) return;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(ptxOut.value).then(function () {
          setStatus(ptxSt, "Copied extracted text to clipboard!", "ok");
        }).catch(function () { ptxOut.select(); document.execCommand("copy"); setStatus(ptxSt, "Copied!", "ok"); });
      } else {
        ptxOut.select();
        document.execCommand("copy");
        setStatus(ptxSt, "Copied!", "ok");
      }
    });
  }
  if (ptxTxt) {
    ptxTxt.addEventListener("click", function () {
      if (!ptxFullText) return;
      triggerDl(new Blob([ptxFullText], { type: "text/plain;charset=utf-8" }), ptxFileName + ".txt");
    });
  }
  if (ptxMd) {
    ptxMd.addEventListener("click", function () {
      if (!ptxFullText) return;
      triggerDl(new Blob([ptxFullText], { type: "text/markdown;charset=utf-8" }), ptxFileName + ".md");
    });
  }

  /* -----------------------------------------------------------------------
     6. NEW PDF TOOL #3 — PDF Page Numbers & Headers (pdf-lib)
     ----------------------------------------------------------------------- */
  var pnFile = null;
  var pnLbl = document.getElementById("pnLbl");
  var pnRun = document.getElementById("pnRun");
  var pnSt = document.getElementById("pnSt");
  var pnFmt = document.getElementById("pnFmt");
  var pnPos = document.getElementById("pnPos");
  var pnStart = document.getElementById("pnStart");
  var pnSize = document.getElementById("pnSize");
  var pnHeader = document.getElementById("pnHeader");
  var pnColor = document.getElementById("pnColor");
  var pnSkipFirst = document.getElementById("pnSkipFirst");
  var pnPrevHead = document.getElementById("pnPrevHead");
  var pnPrevFoot = document.getElementById("pnPrevFoot");

  function fmtPageNum(fmt, n, total) {
    if (fmt === "slash") return n + " / " + total;
    if (fmt === "dash") return "- " + n + " -";
    if (fmt === "plain") return String(n);
    return "Page " + n + " of " + total;
  }
  function updatePnPreview() {
    var fmt = pnFmt ? pnFmt.value : "of";
    var pos = pnPos ? pnPos.value : "bc";
    var start = Math.max(1, parseInt(pnStart ? pnStart.value : "1", 10) || 1);
    var head = pnHeader ? pnHeader.value.trim() : "";
    var col = pnColor ? pnColor.value : "#334155";
    var label = fmtPageNum(fmt, start, start + 11);
    var align = pos.endsWith("r") ? "right" : (pos.endsWith("l") ? "left" : "center");
    if (pnPrevHead) {
      pnPrevHead.style.color = col;
      pnPrevHead.style.textAlign = pos.startsWith("t") ? align : "center";
      pnPrevHead.textContent = pos.startsWith("t") ? (head ? head + "  ·  " + label : label) : head;
    }
    if (pnPrevFoot) {
      pnPrevFoot.style.color = col;
      pnPrevFoot.style.textAlign = align;
      pnPrevFoot.textContent = pos.startsWith("b") ? label : "";
    }
  }
  [pnFmt, pnPos, pnStart, pnHeader, pnColor].forEach(function (el) {
    if (el) el.addEventListener("input", updatePnPreview);
  });
  updatePnPreview();

  bindDrop(document.getElementById("pnDrop"), document.getElementById("pnIn"), function (f) {
    if (!/pdf$/i.test(f.name) && f.type !== "application/pdf") {
      return setStatus(pnSt, "Please select a valid PDF file.", "err");
    }
    pnFile = f;
    if (pnLbl) pnLbl.textContent = f.name + " (" + fmtBytes(f.size) + ")";
    if (pnRun) pnRun.disabled = false;
    setStatus(pnSt, "Ready! Customize format & position, then click Stamp & Download PDF.", "ok");
  });

  function hexToRgbNorm(hex) {
    var m = (hex || "#334155").replace("#", "");
    if (m.length !== 6) m = "334155";
    return [parseInt(m.slice(0, 2), 16) / 255, parseInt(m.slice(2, 4), 16) / 255, parseInt(m.slice(4, 6), 16) / 255];
  }

  if (pnRun) {
    pnRun.addEventListener("click", async function () {
      if (!pnFile) return;
      var pdflib = window.PDFLib;
      if (!pdflib) return setStatus(pnSt, "pdf-lib is still loading. Try again in a second.", "err");
      if (typeof window.openSmartLink === "function") window.openSmartLink();
      pnRun.disabled = true;
      setStatus(pnSt, "Stamping page numbers...");
      try {
        var bytes = new Uint8Array(await pnFile.arrayBuffer());
        var doc = await pdflib.PDFDocument.load(bytes);
        var font = await doc.embedFont(pdflib.StandardFonts.Helvetica);
        var pages = doc.getPages();
        var total = pages.length;
        var fmt = pnFmt ? pnFmt.value : "of";
        var pos = pnPos ? pnPos.value : "bc";
        var start = Math.max(1, parseInt(pnStart ? pnStart.value : "1", 10) || 1);
        var size = Math.min(24, Math.max(7, parseInt(pnSize ? pnSize.value : "10", 10) || 10));
        var head = pnHeader ? pnHeader.value.trim() : "";
        var skipFirst = !!(pnSkipFirst && pnSkipFirst.checked);
        var rgbArr = hexToRgbNorm(pnColor ? pnColor.value : "#334155");
        var color = pdflib.rgb(rgbArr[0], rgbArr[1], rgbArr[2]);

        pages.forEach(function (pg, i) {
          if (skipFirst && i === 0) return;
          var sz = pg.getSize();
          var margin = 26;
          var label = fmtPageNum(fmt, start + i, start + total - 1);
          var tw = font.widthOfTextAtSize(label, size);
          var x = pos.endsWith("r") ? sz.width - tw - margin : (pos.endsWith("l") ? margin : (sz.width - tw) / 2);
          var y = pos.startsWith("t") ? sz.height - margin : margin * 0.72;
          pg.drawText(label, { x: Math.max(10, x), y: y, size: size, font: font, color: color });
          if (head && !pos.startsWith("t")) {
            var hw = font.widthOfTextAtSize(head, size);
            pg.drawText(head, { x: Math.max(10, (sz.width - hw) / 2), y: sz.height - margin, size: size, font: font, color: color });
          }
        });

        var outBytes = await doc.save();
        triggerDl(new Blob([outBytes], { type: "application/pdf" }), pnFile.name.replace(/\.pdf$/i, "") + "-numbered.pdf");
        setStatus(pnSt, "Done! Stamped " + (skipFirst ? Math.max(0, total - 1) : total) + " page(s).", "ok");
      } catch (err) {
        setStatus(pnSt, "Could not stamp PDF: " + (err && err.message ? err.message : "unknown error"), "err");
      }
      pnRun.disabled = false;
    });
  }
})();

/* ==========================================================================
   7. CUSTOM CLEAN WHITE ARROW CURSOR (NO TIP DOT) + GLOW TRAIL + RIPPLE
   ========================================================================== */
(function () {
  if (!window.matchMedia || !window.matchMedia("(pointer: fine)").matches) return;
  if (document.getElementById("vxArrowCursor")) return;

  document.documentElement.classList.add("vx-has-cursor");

  var cursor = document.createElement("div");
  cursor.id = "vxArrowCursor";
  cursor.setAttribute("aria-hidden", "true");
  /* Sleek white delta/arrow pointer matching reference shape — NO dot at the tip */
  cursor.innerHTML =
    '<svg viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg">' +
    '<path d="M3.5 3.2L24.2 12.1L14.6 15.2L11.4 24.6L3.5 3.2Z" fill="#FFFFFF" stroke="rgba(255,255,255,0.9)" stroke-width="0.6" stroke-linejoin="round"/>' +
    '</svg>';

  var trail = document.createElement("div");
  trail.id = "vxArrowTrail";
  trail.setAttribute("aria-hidden", "true");

  document.body.appendChild(trail);
  document.body.appendChild(cursor);

  var mx = -100, my = -100;
  var tx = -100, ty = -100;
  var visible = false;
  var interactiveSel = 'a,button,[role="button"],[role="tab"],[role="option"],select,label,.drop,.vx-pc,.tab,.chip,.theme-card';

  function tickTrail() {
    tx += (mx - tx) * 0.2;
    ty += (my - ty) * 0.2;
    var r = trail.classList.contains("is-hover") ? 24 : 17;
    trail.style.transform = "translate3d(" + (tx - r).toFixed(1) + "px," + (ty - r).toFixed(1) + "px,0)";
    requestAnimationFrame(tickTrail);
  }
  requestAnimationFrame(tickTrail);

  window.addEventListener("pointermove", function (e) {
    mx = e.clientX;
    my = e.clientY;
    cursor.style.transform = "translate3d(" + (mx - 3) + "px," + (my - 3) + "px,0)";
    if (!visible) {
      visible = true;
      tx = mx;
      ty = my;
      cursor.classList.add("is-visible");
      trail.classList.add("is-visible");
    }
    var tEl = e.target && e.target.nodeType === 1 ? e.target : (e.target && e.target.parentElement);
    var hit = tEl && tEl.closest ? tEl.closest(interactiveSel) : null;
    cursor.classList.toggle("is-hover", !!hit);
    trail.classList.toggle("is-hover", !!hit);
  }, { passive: true });

  window.addEventListener("pointerdown", function (e) {
    cursor.classList.add("is-down");
    var rip = document.createElement("div");
    rip.className = "vx-cur-ripple";
    rip.style.left = e.clientX + "px";
    rip.style.top = e.clientY + "px";
    document.body.appendChild(rip);
    setTimeout(function () { rip.remove(); }, 500);
  }, { passive: true });

  window.addEventListener("pointerup", function () {
    cursor.classList.remove("is-down");
  }, { passive: true });

  document.addEventListener("mouseleave", function () {
    visible = false;
    cursor.classList.remove("is-visible");
    trail.classList.remove("is-visible");
  });
})();
