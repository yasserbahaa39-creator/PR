/* يبني ملف Excel من الشيت الأصلية (نفس التنسيق والشعار) ويحشي البيانات + المعادلات */
(function (root) {
  const ROWS0 = 15, FIRST = 8; // الشيت الأصلية: 15 صف بيانات من الصف 8 لـ 22

  function num(v) { const n = Number(v); return v === "" || v == null || isNaN(n) ? null : n; }

  async function buildXlsx(ExcelJS, templateBytes, data) {
    const wb = new ExcelJS.Workbook();
    await wb.xlsx.load(templateBytes);
    const ws = wb.worksheets[0];
    const rows = data.rows.length ? data.rows : [{}];
    const n = Math.max(rows.length, ROWS0);
    const extra = n - ROWS0;

    // خانات الرأس
    const h = data.header || {};
    ws.getCell("D1").value = h.project || null;
    ws.getCell("D2").value = h.workType || null;
    ws.getCell("D3").value = h.date || null;
    ws.getCell("I1").value = h.projectCode || null;
    ws.getCell("I2").value = h.workCode || null;
    ws.getCell("I3").value = h.prNumber || null;

    // لو الأصناف أكتر من 15: نزوّد صفوف قبل صف الإجمالي ونرجّع الدمج مكانه
    if (extra > 0) {
      ["A23:E23", "E25:F25", "H25:I25"].forEach(r => ws.unMergeCells(r));
      ws.duplicateRow(22, extra, true);
      ws.mergeCells(`A${23 + extra}:E${23 + extra}`);
      ws.mergeCells(`E${25 + extra}:F${25 + extra}`);
      ws.mergeCells(`H${25 + extra}:I${25 + extra}`);
      for (let i = 0; i < extra; i++) ws.getRow(23 + i).height = 18.75;
    }

    const last = FIRST + n - 1;
    let total = 0;
    for (let i = 0; i < n; i++) {
      const r = FIRST + i, it = rows[i] || {};
      const q = num(it.qty), p = num(it.price);
      const t = (q || 0) * (p || 0);
      total += t;
      ws.getCell(`A${r}`).value = i + 1;
      ws.getCell(`B${r}`).value = it.name || null;
      ws.getCell(`C${r}`).value = it.unit || null;
      ws.getCell(`D${r}`).value = q;
      ws.getCell(`E${r}`).value = p;
      // الصيغة الأصلية: الإجمالي = الكمية المطلوبة × الفئة المتوقعة
      ws.getCell(`F${r}`).value = { formula: `D${r}*E${r}`, result: t };
      ws.getCell(`G${r}`).value = it.lead || null;
      ws.getCell(`H${r}`).value = it.stock || null;
      ws.getCell(`I${r}`).value = it.supplier || null;
      ws.getCell(`J${r}`).value = it.boq || null;
      ws.getCell(`K${r}`).value = it.notes || null;
    }
    // الإجمالي الكلي = SUM
    ws.getCell(`F${last + 1}`).value = { formula: `SUM(F${FIRST}:F${last})`, result: total };

    return wb.xlsx.writeBuffer();
  }

  if (typeof module !== "undefined" && module.exports) module.exports = { buildXlsx };
  else root.buildXlsx = buildXlsx;
})(typeof window !== "undefined" ? window : globalThis);
