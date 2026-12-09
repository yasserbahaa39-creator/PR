(function () {
  "use strict";
  const KEY = "pr_app_v1", THEME_KEY = "pr_theme_v1", PAGE_ROWS = 15;
  const $ = (s, r = document) => r.querySelector(s);

  /* ---------- الحالة ---------- */
  const today = () => { const d = new Date(), p = n => String(n).padStart(2, "0"); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`; };
  let uid = 1;
  const newRow = () => ({ id: uid++, name: "", unit: "", qty: "", price: "", lead: "", stock: "", supplier: "", boq: "", notes: "" });
  const fresh = () => ({ header: { project: "", projectCode: "", workType: "", workCode: "", date: today(), prNumber: "" }, rows: [newRow(), newRow(), newRow()] });
  let state;
  try { state = JSON.parse(localStorage.getItem(KEY)); } catch (e) { state = null; }
  if (!state || !state.rows || !state.header) state = fresh();
  state.rows.forEach(r => { r.id = uid++; });
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {} };

  /* ---------- أدوات ---------- */
  const normNum = s => String(s)
    .replace(/[٠-٩]/g, d => d.charCodeAt(0) - 1632)
    .replace(/[۰-۹]/g, d => d.charCodeAt(0) - 1776)
    .replace(/[٫]/g, ".").replace(/[,٬،\s]/g, "");
  const toNum = v => { const n = parseFloat(normNum(v)); return isNaN(n) ? 0 : n; };
  const fmt = n => n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const rowTotal = r => toNum(r.qty) * toNum(r.price);          // الإجمالي = الكمية × الفئة
  const grandTotal = () => state.rows.reduce((s, r) => s + rowTotal(r), 0);
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  let toastT;
  function toast(msg) { const t = $("#toast"); t.textContent = msg; t.classList.add("show"); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove("show"), 2600); }

  /* ---------- الثيم: تلقائي / فاتح / داكن ---------- */
  const ICONS = {
    auto: '<svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/></svg>',
    light: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
    dark: '<svg viewBox="0 0 24 24"><path d="M21 13A9 9 0 1 1 11 3a7 7 0 0 0 10 10z"/></svg>'
  };
  const NAMES = { auto: "تلقائي (حسب الجهاز)", light: "الوضع الفاتح", dark: "الوضع الداكن" };
  let theme = "auto";
  try { theme = localStorage.getItem(THEME_KEY) || "auto"; } catch (e) {}
  function applyTheme() {
    if (theme === "auto") document.documentElement.removeAttribute("data-theme");
    else document.documentElement.setAttribute("data-theme", theme);
    $("#btnTheme").innerHTML = ICONS[theme];
    try { localStorage.setItem(THEME_KEY, theme); } catch (e) {}
  }
  $("#btnTheme").onclick = () => { theme = theme === "auto" ? "light" : theme === "light" ? "dark" : "auto"; applyTheme(); toast(NAMES[theme]); };
  applyTheme();

  /* ---------- الواجهة ---------- */
  $("#logo").src = window.LOGO_B64;
  document.querySelectorAll("[data-h]").forEach(inp => {
    inp.value = state.header[inp.dataset.h] || "";
    inp.addEventListener("input", () => { state.header[inp.dataset.h] = inp.value; save(); });
  });

  function itemHTML(r, i) {
    const f = (k, label, extra = "") => `<label>${label}<input data-f="${k}" value="${esc(r[k])}" ${extra}></label>`;
    const n = (k, label) => f(k, label, 'inputmode="decimal" autocomplete="off"');
    return `<div class="item" data-id="${r.id}">
      <div class="top"><span class="badge">${i + 1}</span>
        <input data-f="name" placeholder="اسم الصنف" value="${esc(r.name)}">
        <button class="del" data-del="${r.id}" aria-label="حذف">✕</button></div>
      <div class="row3">${f("unit", "الوحدة")}${n("qty", "الكمية المطلوبة")}${n("price", "الفئة المتوقعة")}</div>
      <div class="sum"><small>الإجمالي = الكمية × الفئة</small><b class="rt">${fmt(rowTotal(r))}</b></div>
      <details ${r.lead || r.stock || r.supplier || r.boq || r.notes ? "open" : ""}><summary>بيانات إضافية</summary>
        <div class="grid2">${f("lead", "مهلة الشراء")}${f("stock", "رصيد المخزن")}${f("supplier", "مورد مقترح")}${f("boq", "رقم البند في المقايسة")}
        <label class="full">ملاحظات<input data-f="notes" value="${esc(r.notes)}"></label></div></details>
    </div>`;
  }
  function render() {
    $("#items").innerHTML = state.rows.map(itemHTML).join("");
    updateGrand();
  }
  function updateGrand() { $("#grand").textContent = fmt(grandTotal()); }

  $("#items").addEventListener("input", e => {
    const inp = e.target, f = inp.dataset.f; if (!f) return;
    const card = inp.closest(".item"), row = state.rows.find(r => r.id == card.dataset.id);
    let v = inp.value;
    if (f === "qty" || f === "price") { const nv = normNum(v); if (nv !== v) { inp.value = nv; v = nv; } }
    row[f] = v;
    card.querySelector(".rt").textContent = fmt(rowTotal(row));   // احتساب تلقائي فوري
    updateGrand(); save();
  });
  $("#items").addEventListener("click", e => {
    const b = e.target.closest("[data-del]"); if (!b) return;
    state.rows = state.rows.filter(r => r.id != b.dataset.del);
    if (!state.rows.length) state.rows.push(newRow());
    save(); render();
  });
  $("#btnAdd").onclick = () => {
    state.rows.push(newRow()); save(); render();
    const last = $("#items").lastElementChild; last.scrollIntoView({ behavior: "smooth", block: "center" });
    last.querySelector("[data-f=name]").focus();
  };
  $("#btnNew").onclick = () => {
    if (!confirm("مسح كل البيانات وبدء طلب جديد؟")) return;
    state = fresh(); save();
    document.querySelectorAll("[data-h]").forEach(i => i.value = state.header[i.dataset.h] || "");
    render(); window.scrollTo(0, 0);
  };

  /* ---------- حفظ / مشاركة الملف ---------- */
  function bufToB64(buf) {
    const b = new Uint8Array(buf); let s = ""; const C = 0x8000;
    for (let i = 0; i < b.length; i += C) s += String.fromCharCode.apply(null, b.subarray(i, i + C));
    return btoa(s);
  }
  const b64ToBytes = b64 => Uint8Array.from(atob(b64), c => c.charCodeAt(0));
  const fileName = ext => {
    const base = (state.header.prNumber || state.header.project || "طلب_شراء").trim().replace(/[\\/:*?"<>|\s]+/g, "_");
    return `طلب_شراء_${base === "طلب_شراء" ? state.header.date || today() : base}.${ext}`;
  };
  async function deliver(name, b64, mime) {
    const cap = window.Capacitor;
    if (cap && cap.isNativePlatform && cap.isNativePlatform() && cap.Plugins && cap.Plugins.Filesystem && cap.Plugins.Share) {
      const r = await cap.Plugins.Filesystem.writeFile({ path: name, data: b64, directory: "CACHE" });
      try { await cap.Plugins.Share.share({ title: name, url: r.uri, dialogTitle: "حفظ أو مشاركة الملف" }); }
      catch (e) { if (!/cancel/i.test(String(e && (e.message || e)))) throw e; }
    } else {
      const blob = new Blob([b64ToBytes(b64)], { type: mime });
      const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name;
      document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    }
  }

  /* ---------- تصدير Excel (من الشيت الأصلية بنفس التنسيق والمعادلات) ---------- */
  $("#btnXlsx").onclick = async () => {
    try {
      toast("جاري تجهيز ملف Excel…");
      const buf = await window.buildXlsx(window.ExcelJS, b64ToBytes(window.TEMPLATE_B64), state);
      await deliver(fileName("xlsx"), bufToB64(buf), "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
      toast("تم تجهيز ملف Excel ✔");
    } catch (e) { console.error(e); toast("حصل خطأ في التصدير: " + (e.message || e)); }
  };

  /* ---------- تصدير PDF (ورقة A4 أفقي زي الشيت) ---------- */
  const HEAD = ["م", "اسم الصنف", "الوحدة", "الكمية<br>المطلوبة", "الفئة<br>المتوقعة", "الإجمالي", "مهلة<br>الشراء", "رصيد<br>المخزن", "مورد<br>مقترح", "رقم البند في<br>المقايسة", "ملاحظات"];
  const WIDTHS = [4, 21, 8, 8, 8, 10, 8, 8, 9, 8, 8];
  function paperHTML(chunk, startIdx, isLast, pageNo, pages) {
    const h = state.header, rows = [];
    for (let i = 0; i < PAGE_ROWS; i++) {
      const r = chunk[i], n = startIdx + i + 1;
      if (!r) { rows.push(`<tr><td>${n}</td>${"<td></td>".repeat(10)}</tr>`); continue; }
      const q = toNum(r.qty), p = toNum(r.price), has = r.qty !== "" || r.price !== "";
      rows.push(`<tr><td>${n}</td><td>${esc(r.name)}</td><td>${esc(r.unit)}</td><td class="n">${r.qty === "" ? "" : esc(r.qty)}</td><td class="n">${r.price === "" ? "" : esc(r.price)}</td><td class="n">${has ? fmt(q * p) : ""}</td><td>${esc(r.lead)}</td><td>${esc(r.stock)}</td><td>${esc(r.supplier)}</td><td>${esc(r.boq)}</td><td>${esc(r.notes)}</td></tr>`);
    }
    const totalRow = isLast ? `<tr class="tot"><td class="n" colspan="1" style="display:none"></td><td colspan="5">الإجمالي</td><td class="n">${fmt(grandTotal())}</td><td colspan="5" style="background:#fff;border:none"></td></tr>` : "";
    return `<div class="paper">
      <table class="hd"><colgroup><col style="width:24%"><col style="width:9%"><col style="width:17%"><col style="width:14%"><col style="width:12%"><col style="width:24%"></colgroup>
        <tr><td>شركة يور سوليوشن للانشاءات</td><td>مشروع :</td><td class="v">${esc(h.project)}</td><td>كود المشروع :</td><td class="v">${esc(h.projectCode)}</td><td rowspan="3" style="text-align:left"><img src="${window.LOGO_B64}" style="height:80px"></td></tr>
        <tr><td>شركة توصية بسيطة</td><td>نوع الأعمال :</td><td class="v">${esc(h.workType)}</td><td>كود الأعمال :</td><td class="v">${esc(h.workCode)}</td></tr>
        <tr><td></td><td>التاريخ :</td><td class="v">${esc(h.date)}</td><td>رقم طلب الشراء :</td><td class="v">${esc(h.prNumber)}</td></tr></table>
      <div class="ttl">طلب شراء Purchase Request ( PR )</div>
      <table class="t"><colgroup>${WIDTHS.map(w => `<col style="width:${w}%">`).join("")}</colgroup>
        <thead><tr>${HEAD.map(x => `<th>${x}</th>`).join("")}</tr></thead><tbody>${rows.join("")}${isLast ? `<tr class="tot"><td colspan="5">الإجمالي</td><td class="n">${fmt(grandTotal())}</td><td colspan="5" style="border:none;background:#fff"></td></tr>` : ""}</tbody></table>
      ${isLast ? `<div class="sig"><span>امين المخزن</span><span>الحسابات</span><span>مدير المكتب الفني</span><span>مدير المشتريات</span><span>مدير المشروع</span></div>` : ""}
      ${pages > 1 ? `<div style="position:absolute;bottom:8px;left:0;right:0;text-align:center;font-size:12px;color:#555">صفحة ${pageNo} من ${pages}</div>` : ""}
    </div>`;
  }
  $("#btnPdf").onclick = async () => {
    try {
      toast("جاري تجهيز ملف PDF…");
      const { jsPDF } = window.jspdf, pdf = new jsPDF({ orientation: "landscape", unit: "mm", format: "a4" });
      const pages = Math.max(1, Math.ceil(state.rows.length / PAGE_ROWS)), host = $("#paperHost");
      for (let p = 0; p < pages; p++) {
        host.innerHTML = paperHTML(state.rows.slice(p * PAGE_ROWS, (p + 1) * PAGE_ROWS), p * PAGE_ROWS, p === pages - 1, p + 1, pages);
        const el = host.firstElementChild, imgs = [...el.querySelectorAll("img")];
        await Promise.all(imgs.map(i => i.decode ? i.decode().catch(() => {}) : 0));
        const canvas = await window.html2canvas(el, { scale: 2, backgroundColor: "#ffffff", useCORS: true });
        if (p > 0) pdf.addPage("a4", "landscape");
        pdf.addImage(canvas.toDataURL("image/jpeg", 0.93), "JPEG", 0, 0, 297, 210);
      }
      host.innerHTML = "";
      await deliver(fileName("pdf"), bufToB64(pdf.output("arraybuffer")), "application/pdf");
      toast("تم تجهيز ملف PDF ✔");
    } catch (e) { console.error(e); toast("حصل خطأ في التصدير: " + (e.message || e)); }
  };

  render();
})();
