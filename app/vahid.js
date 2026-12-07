// Vahid bəyannamə (muzdlu işlə əlaqədar ödəmə mənbəyində tutulmalar, kod _0901, rüblük). Yalnız oxuma.
// Sətir nömrələri ekrandakı rəqəmlərlə yoxlanıb (Bölmə 4 və Bölmə 3); Bölmə 2 sətirləri bəyannamədəki sıraya görə uyğunlaşdırılıb.
const _vSum = (ti, kod) => { const r = ((ti.mainTaxes || []).find((x) => x.indicator === kod)) || {}; return (Number(r.amountM1) || 0) + (Number(r.amountM2) || 0) + (Number(r.amountM3) || 0); };
const _vTap = (ti, bolme, kod) => ((ti[bolme] || []).find((x) => x.indicator === kod)) || {};
function vahidSehife(data) {
  const bas = (a) => a.map((v) => ({ v, s: S.BASLIQ }));
  const r2 = (x) => Math.round(x * 100) / 100;
  const AY = ["1-ci ay", "2-ci ay", "3-cü ay", "Rüb cəmi"];
  // qrup: [ad, (ti) => [ay1, ay2, ay3, rüb]]  (hər sətir 4 sütun: aylar üzrə və rüb)
  const dort = (bolme, kod, on, sad) => (ti) => { const r = _vTap(ti, bolme, kod); return ["M1", "M2", "M3", "Quarterly"].map((k) => _r2(r[on + k])); };
  const mt = (kod) => (ti) => { const r = (ti.mainTaxes || []).find((x) => x.indicator === kod) || {}; const a = [r.amountM1, r.amountM2, r.amountM3].map((x) => Number(x) || 0); return [...a.map(r2), r2(a[0] + a[1] + a[2])]; };
  const cem = (f, g) => (ti) => { const a = f(ti), b = g(ti); return a.map((x, i) => r2((x || 0) + (b[i] || 0))); };
  const G = [
    ["901 İşçilərin ümumi sayı", dort("employeeCount", "_2901", "count"), 1], ["901.1 Faktiki işə cəlb olunan işçilərin sayı", dort("employeeCount", "_2902", "count"), 1],
    ["902 Gəlirlər, cəmi", dort("salary", "_1300", "salary")], ["902.1 Hesablanmış əmək haqqı və digər gəlirlər", dort("salary", "_1301", "salary")], ["902.1.1 Əmək haqqının tərkibinə daxil olmayan gəlirlər", dort("salary", "_1303", "salary")],
    ["902.2 İstifadə edilməmiş məzuniyyət kompensasiyası", dort("salary", "_1351", "salary")], ["902.3 Həyatın yığım sığortasına cəlb olunmuş məbləğ", dort("salary", "_1352", "salary")],
    ["903 Vergi güzəşt və azadolmaları", dort("discount", "_2100", "discount")], ["904 MDSS-yə cəlb olunmayan gəlirlər", dort("discount", "_1309", "discount")], ["905 İşsizlikdən sığortaya cəlb olunmayan gəlirlər", dort("discount", "_1409", "discount")], ["905-1 İcbari tibbi sığortaya cəlb olunmayan gəlirlər", dort("discount", "_1509", "discount")],
    ["906 Vergiyə cəlb edilən gəlir", dort("calculations", "_2001", "involvedAmount")], ["906 Vergi məbləği", dort("calculations", "_2001", "taxAmount")],
    ["910.1.1 Sığortaedənin MDSS haqqı", mt("MDSS_INSURER_TAX_AMOUNT")], ["910.1.2 Sığortaolunanın MDSS haqqı", mt("MDSS_INSURANT_TAX_AMOUNT")], ["910.1 MDSS haqqı, cəmi", cem(mt("MDSS_INSURER_TAX_AMOUNT"), mt("MDSS_INSURANT_TAX_AMOUNT"))],
    ["912.1 Sığortaedənin işsizlik haqqı", mt("UNEMPLOYMENT_INSURER_TAX_AMOUNT")], ["912.2 Sığortaolunanın işsizlik haqqı", mt("UNEMPLOYMENT_INSURANT_TAX_AMOUNT")], ["912 İşsizlikdən sığorta haqqı, cəmi", cem(mt("UNEMPLOYMENT_INSURER_TAX_AMOUNT"), mt("UNEMPLOYMENT_INSURANT_TAX_AMOUNT"))],
    ["913 İcbari tibbi sığorta haqqına cəlb edilən gəlirlər", dort("medicineCalculations", "_1670", "calculatedAmount")], ["914.1 Sığortalının icbari tibbi sığorta haqqı", mt("ITS_INSURER_TAX_AMOUNT")], ["914.2 Sığortaolunanın icbari tibbi sığorta haqqı", mt("ITS_INSURANT_TAX_AMOUNT")], ["914 İcbari tibbi sığorta haqqı, cəmi", cem(mt("ITS_INSURER_TAX_AMOUNT"), mt("ITS_INSURANT_TAX_AMOUNT"))]];
  const sut = ["Dövr", "Növ", "Status", "Qeydiyyat №", "Qeydiyyat tarixi", "Dövrün sonuncusu", ...G.flatMap((g) => AY.map((a) => `${g[0]} - ${a}`))];
  const rows = data.map((d) => {
    const ti = d.base.taxInformation || {};
    return [_t(_omvDovr(d)), _t(BEY_NOV_AZ[d.nov] || d.nov || ""), _t(BEY_STATUS_AZ[d.status] || d.status || ""), _t(d.no),
      _t((d.reg || "").split("-").reverse().join(".")), _t(d.son ? "Bəli" : ""), ...G.flatMap((g) => g[1](ti).map((x) => _p(x)))];
  });
  return { ad: "Vahid yığcam", rows: [bas(sut), ...rows], eni: [14, 18, 20, 18, 14, 12, ...sut.slice(6).map(() => 16)], dondur: true, suzgec: sut.length };
}
