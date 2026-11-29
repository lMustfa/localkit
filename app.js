(() => {
  "use strict";

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const { PDFDocument } = window.PDFLib || {};

  /* ---------------- utils ---------------- */

  let idCounter = 0;
  const uid = () => ++idCounter;

  function fmt(bytes) {
    if (bytes === null || bytes === undefined) return "—";
    if (bytes < 1024) return bytes + " B";
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
    return (bytes / 1024 / 1024).toFixed(2) + " MB";
  }

  const baseName = (name) => name.replace(/\.[^.]+$/, "");
  const extFor = (mime) =>
    ({ "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" }[mime] || "bin");

  function download(blob, name) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 10000);
  }

  let toastTimer = null;
  function toast(message, isError = false) {
    const el = $("#toast");
    el.textContent = message;
    el.classList.toggle("error", isError);
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("show"), 3800);
  }

  function makeItem({ thumbNode, title, subtitle, actions }) {
    const li = document.createElement("li");
    li.className = "item";

    const thumb = document.createElement("div");
    thumb.className = "thumb";
    if (thumbNode) thumb.appendChild(thumbNode);

    const meta = document.createElement("div");
    meta.className = "meta";
    const name = document.createElement("div");
    name.className = "name";
    name.textContent = title;
    const sub = document.createElement("div");
    sub.className = "sub";
    if (subtitle instanceof Node) sub.appendChild(subtitle);
    else sub.textContent = subtitle;
    meta.append(name, sub);

    const act = document.createElement("div");
    act.className = "actions";
    actions.forEach((b) => act.appendChild(b));

    li.append(thumb, meta, act);
    return li;
  }

  function iconButton(label, title, onClick, extraClass = "") {
    const b = document.createElement("button");
    b.className = "icon " + extraClass;
    b.textContent = label;
    b.title = title;
    b.addEventListener("click", onClick);
    return b;
  }

  /* ---------------- tabs ---------------- */

  $$(".tab").forEach((tab) => {
    tab.setAttribute("aria-selected", tab.classList.contains("active") ? "true" : "false");
    tab.addEventListener("click", () => {
      $$(".tab").forEach((t) => {
        const on = t === tab;
        t.classList.toggle("active", on);
        t.setAttribute("aria-selected", on ? "true" : "false");
      });
      $$(".panel").forEach((p) => p.classList.toggle("active", p.id === "tab-" + tab.dataset.tab));
    });
  });

  /* ---------------- drop zones ---------------- */

  function wireDrop(drop, input, onFiles) {
    const open = () => input.click();
    drop.addEventListener("click", open);
    drop.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        open();
      }
    });
    input.addEventListener("change", () => {
      const files = Array.from(input.files || []);
      input.value = "";
      if (files.length) onFiles(files);
    });
    ["dragenter", "dragover"].forEach((ev) =>
      drop.addEventListener(ev, (e) => {
        e.preventDefault();
        drop.classList.add("over");
      })
    );
    ["dragleave", "drop"].forEach((ev) =>
      drop.addEventListener(ev, (e) => {
        e.preventDefault();
        drop.classList.remove("over");
      })
    );
    drop.addEventListener("drop", (e) => {
      const files = Array.from(e.dataTransfer?.files || []);
      if (files.length) onFiles(files);
    });
  }

  /* ================= IMAGES ================= */

  const imgState = [];
  const imgList = $("#imgList");
  const imgRun = $("#imgRun");

  $("#quality").addEventListener("input", (e) => {
    $("#qualityVal").textContent = e.target.value;
  });

  wireDrop($("#imgDrop"), $("#imgInput"), (files) => {
    const images = files.filter((f) => f.type.startsWith("image/"));
    if (!images.length) return toast("Those files are not images.", true);
    images.forEach((file) => {
      imgState.push({ id: uid(), file, url: URL.createObjectURL(file), out: null, outName: null });
    });
    renderImages();
  });

  function renderImages() {
    imgList.textContent = "";
    imgState.forEach((item) => {
      const thumbImg = document.createElement("img");
      thumbImg.src = item.url;
      thumbImg.alt = "";

      let subtitle;
      if (item.out) {
        const pct = Math.round((1 - item.out.size / item.file.size) * 100);
        subtitle = document.createElement("span");
        subtitle.innerHTML =
          `${fmt(item.file.size)} → <b>${fmt(item.out.size)}</b> · ` +
          (pct > 0
            ? `<span class="good">${pct}% smaller</span>`
            : pct < 0
            ? `<span class="bad">${Math.abs(pct)}% larger</span>`
            : `<span>same size</span>`);
      } else {
        subtitle = fmt(item.file.size);
      }

      const dl = iconButton("Download", "Download result", () => {
        if (item.out) download(item.out, item.outName);
      });
      dl.disabled = !item.out;

      const del = iconButton(
        "✕",
        "Remove",
        () => {
          URL.revokeObjectURL(item.url);
          imgState.splice(imgState.indexOf(item), 1);
          renderImages();
        },
        "danger"
      );

      imgList.appendChild(
        makeItem({ thumbNode: thumbImg, title: item.file.name, subtitle, actions: [dl, del] })
      );
    });
    imgRun.disabled = imgState.length === 0;
  }

  async function compressOne(item) {
    const file = item.file;
    const bitmap = await createImageBitmap(file);
    const maxW = Math.max(0, Number($("#maxWidth").value) || 0);
    let w = bitmap.width;
    let h = bitmap.height;
    if (maxW && w > maxW) {
      h = Math.round((h * maxW) / w);
      w = maxW;
    }

    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");

    const chosen = $("#format").value;
    let type = chosen === "auto" ? file.type : chosen;
    if (!["image/jpeg", "image/png", "image/webp"].includes(type)) type = "image/png";
    if (type === "image/jpeg") {
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, w, h);
    }
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(bitmap, 0, 0, w, h);
    if (bitmap.close) bitmap.close();

    const quality = Number($("#quality").value) / 100;
    const blob = await new Promise((resolve, reject) =>
      canvas.toBlob(
        (b) => (b ? resolve(b) : reject(new Error("Could not encode image"))),
        type,
        type === "image/png" ? undefined : quality
      )
    );

    item.out = blob;
    item.outName = baseName(file.name) + "." + extFor(type);
  }

  imgRun.addEventListener("click", async () => {
    if (!imgState.length) return;
    const label = imgRun.textContent;
    imgRun.disabled = true;
    imgRun.textContent = "Working…";

    let failed = 0;
    for (const item of imgState) {
      try {
        await compressOne(item);
      } catch (err) {
        failed++;
        console.error(err);
      }
    }

    renderImages();
    imgRun.textContent = label;
    imgRun.disabled = false;

    const before = imgState.reduce((s, i) => s + i.file.size, 0);
    const after = imgState.reduce((s, i) => s + (i.out ? i.out.size : i.file.size), 0);
    if (failed) toast(`${failed} file(s) could not be processed.`, true);
    else toast(`Done: ${fmt(before)} → ${fmt(after)}`);
  });

  /* ================= PDF ================= */

  const pdfState = [];
  const pdfList = $("#pdfList");
  const pdfMerge = $("#pdfMerge");
  const pdfSplit = $("#pdfSplit");
  const splitFile = $("#splitFile");

  wireDrop($("#pdfDrop"), $("#pdfInput"), (files) => {
    const pdfs = files.filter(
      (f) => f.type === "application/pdf" || /\.pdf$/i.test(f.name)
    );
    if (!pdfs.length) return toast("Those files are not PDFs.", true);
    pdfs.forEach(addPdf);
  });

  function addPdf(file) {
    const item = { id: uid(), file, pages: null };
    pdfState.push(item);
    renderPdfs();

    file
      .arrayBuffer()
      .then((bytes) => PDFDocument.load(bytes, { ignoreEncryption: true }))
      .then((doc) => {
        item.pages = doc.getPageCount();
      })
      .catch(() => {
        item.pages = -1;
      })
      .finally(renderPdfs);
  }

  function move(arr, item, delta) {
    const i = arr.indexOf(item);
    const j = i + delta;
    if (j < 0 || j >= arr.length) return;
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }

  function renderPdfs() {
    pdfList.textContent = "";

    pdfState.forEach((item) => {
      const thumb = document.createElement("div");
      thumb.textContent = "PDF";

      const pagesLabel =
        item.pages === null
          ? "reading…"
          : item.pages === -1
          ? "could not read"
          : `${item.pages} page${item.pages === 1 ? "" : "s"}`;

      const up = iconButton("↑", "Move up", () => {
        move(pdfState, item, -1);
        renderPdfs();
      });
      const down = iconButton("↓", "Move down", () => {
        move(pdfState, item, 1);
        renderPdfs();
      });
      const del = iconButton(
        "✕",
        "Remove",
        () => {
          pdfState.splice(pdfState.indexOf(item), 1);
          renderPdfs();
        },
        "danger"
      );

      pdfList.appendChild(
        makeItem({
          thumbNode: thumb,
          title: item.file.name,
          subtitle: `${pagesLabel} · ${fmt(item.file.size)}`,
          actions: [up, down, del],
        })
      );
    });

    pdfMerge.disabled = pdfState.length < 2;
    $("#pdfHint").textContent =
      pdfState.length < 2 ? "Add at least 2 PDFs to merge" : `${pdfState.length} PDFs ready`;

    const previous = splitFile.value;
    splitFile.textContent = "";
    pdfState.forEach((item, i) => {
      const opt = document.createElement("option");
      opt.value = String(i);
      opt.textContent = item.file.name;
      splitFile.appendChild(opt);
    });
    if (previous && Number(previous) < pdfState.length) splitFile.value = previous;

    pdfSplit.disabled = pdfState.length === 0;
  }

  pdfMerge.addEventListener("click", async () => {
    if (pdfState.length < 2) return;
    const label = pdfMerge.textContent;
    pdfMerge.disabled = true;
    pdfMerge.textContent = "Merging…";
    try {
      const out = await PDFDocument.create();
      for (const item of pdfState) {
        const doc = await PDFDocument.load(await item.file.arrayBuffer(), {
          ignoreEncryption: true,
        });
        const pages = await out.copyPages(doc, doc.getPageIndices());
        pages.forEach((p) => out.addPage(p));
      }
      const bytes = await out.save();
      download(new Blob([bytes], { type: "application/pdf" }), "merged.pdf");
      toast(`Merged ${pdfState.length} PDFs into ${out.getPageCount()} pages.`);
    } catch (err) {
      console.error(err);
      toast("Merge failed. One of the PDFs may be encrypted or broken.", true);
    } finally {
      pdfMerge.textContent = label;
      pdfMerge.disabled = pdfState.length < 2;
    }
  });

  function parseRange(text, max) {
    const picked = new Set();
    text.split(",").forEach((part) => {
      const chunk = part.trim();
      if (!chunk) return;
      const range = chunk.match(/^(\d+)\s*-\s*(\d+)$/);
      if (range) {
        let a = Number(range[1]);
        let b = Number(range[2]);
        if (a > b) [a, b] = [b, a];
        for (let i = a; i <= b; i++) if (i >= 1 && i <= max) picked.add(i);
      } else if (/^\d+$/.test(chunk)) {
        const n = Number(chunk);
        if (n >= 1 && n <= max) picked.add(n);
      }
    });
    return Array.from(picked).sort((a, b) => a - b);
  }

  pdfSplit.addEventListener("click", async () => {
    const item = pdfState[Number(splitFile.value)];
    if (!item) return;
    pdfSplit.disabled = true;
    try {
      const doc = await PDFDocument.load(await item.file.arrayBuffer(), {
        ignoreEncryption: true,
      });
      const total = doc.getPageCount();
      const pages = parseRange($("#pageRange").value, total);
      if (!pages.length) {
        toast(`Enter a page range between 1 and ${total}.`, true);
        return;
      }
      const out = await PDFDocument.create();
      const copied = await out.copyPages(doc, pages.map((p) => p - 1));
      copied.forEach((p) => out.addPage(p));
      const bytes = await out.save();
      download(
        new Blob([bytes], { type: "application/pdf" }),
        baseName(item.file.name) + "-pages.pdf"
      );
      toast(`Extracted ${pages.length} page${pages.length === 1 ? "" : "s"}.`);
    } catch (err) {
      console.error(err);
      toast("Could not extract pages from this PDF.", true);
    } finally {
      pdfSplit.disabled = pdfState.length === 0;
    }
  });

  /* ================= IMAGES → PDF ================= */

  const i2pState = [];
  const i2pList = $("#i2pList");
  const i2pRun = $("#i2pRun");

  wireDrop($("#i2pDrop"), $("#i2pInput"), (files) => {
    const images = files.filter((f) => f.type.startsWith("image/"));
    if (!images.length) return toast("Those files are not images.", true);
    images.forEach((file) => {
      i2pState.push({ id: uid(), file, url: URL.createObjectURL(file) });
    });
    renderI2p();
  });

  function renderI2p() {
    i2pList.textContent = "";
    i2pState.forEach((item) => {
      const img = document.createElement("img");
      img.src = item.url;
      img.alt = "";

      const up = iconButton("↑", "Move up", () => {
        move(i2pState, item, -1);
        renderI2p();
      });
      const down = iconButton("↓", "Move down", () => {
        move(i2pState, item, 1);
        renderI2p();
      });
      const del = iconButton(
        "✕",
        "Remove",
        () => {
          URL.revokeObjectURL(item.url);
          i2pState.splice(i2pState.indexOf(item), 1);
          renderI2p();
        },
        "danger"
      );

      i2pList.appendChild(
        makeItem({
          thumbNode: img,
          title: item.file.name,
          subtitle: fmt(item.file.size),
          actions: [up, down, del],
        })
      );
    });
    i2pRun.disabled = i2pState.length === 0;
  }

  async function embedImage(doc, file) {
    if (file.type === "image/jpeg") {
      return doc.embedJpg(await file.arrayBuffer());
    }
    if (file.type === "image/png") {
      return doc.embedPng(await file.arrayBuffer());
    }
    const bitmap = await createImageBitmap(file);
    const canvas = document.createElement("canvas");
    canvas.width = bitmap.width;
    canvas.height = bitmap.height;
    canvas.getContext("2d").drawImage(bitmap, 0, 0);
    if (bitmap.close) bitmap.close();
    const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
    return doc.embedPng(await blob.arrayBuffer());
  }

  i2pRun.addEventListener("click", async () => {
    if (!i2pState.length) return;
    const label = i2pRun.textContent;
    i2pRun.disabled = true;
    i2pRun.textContent = "Building…";
    try {
      const doc = await PDFDocument.create();
      const size = $("#pageSize").value;
      const standard = { a4: [595.28, 841.89], letter: [612, 792] };

      for (const item of i2pState) {
        const image = await embedImage(doc, item.file);
        if (size === "fit") {
          const page = doc.addPage([image.width, image.height]);
          page.drawImage(image, {
            x: 0,
            y: 0,
            width: image.width,
            height: image.height,
          });
        } else {
          const [pw, ph] = standard[size];
          const page = doc.addPage([pw, ph]);
          const margin = 24;
          const fitted = image.scaleToFit(pw - margin * 2, ph - margin * 2);
          page.drawImage(image, {
            x: (pw - fitted.width) / 2,
            y: (ph - fitted.height) / 2,
            width: fitted.width,
            height: fitted.height,
          });
        }
      }

      const bytes = await doc.save();
      download(new Blob([bytes], { type: "application/pdf" }), "images.pdf");
      toast(`Created a ${doc.getPageCount()}-page PDF.`);
    } catch (err) {
      console.error(err);
      toast("Could not build the PDF.", true);
    } finally {
      i2pRun.textContent = label;
      i2pRun.disabled = i2pState.length === 0;
    }
  });
})();
