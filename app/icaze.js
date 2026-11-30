// İstifadəçi icazəsi. İcazə siyahısı GitHub-dakı icazeler.json faylındadır; orada kodların özü yox, SHA-256 hash-ları saxlanır.
// Kod = e-taxes istifadəçisinin FİN-indən hash (12 simvol). Istifadəçi kodunu göndərir, siyahıya onun hash-ı əlavə olunur.
(async function icaze() {
  const ABC = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789", GUN = 86400000;
  const hex = async (s) => [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)))].map((x) => x.toString(16).padStart(2, "0")).join("");
  const bugun = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
  const ui = $("ui");
  const sade = (t) => { const d = document.createElement("div"); d.textContent = t; return d.innerHTML; };
  const qutu = document.createElement("div"); qutu.id = "icazeQutu"; qutu.className = "kart"; qutu.hidden = true;
  ui.insertBefore(qutu, $("xeberdarliq").nextSibling);
  const gizle = (be) => { for (const e of ui.children) if (e !== qutu && e.tagName !== "H1" && e.id !== "xeberdarliq" && e.id !== "icazeAdmin") e.hidden = be ? true : e.dataset.gizli === "1"; };
  for (const e of ui.children) if (e.hidden) e.dataset.gizli = "1";  // əvvəldən gizli olanlar açılanda gizli qalsın
  const kilid = (mesaj) => { gizle(true); qutu.hidden = false; qutu.innerHTML = mesaj; };
  const ac = (qeyd) => { gizle(false); qutu.hidden = !qeyd; qutu.innerHTML = qeyd || ""; };
  kilid("İcazə yoxlanılır …");
  // 1) istifadəçinin kodu
  let kod = null;
  for (let c = 0; c < 6 && !kod; c++) {
    try {
      const pr = await getJson("/api/po/profile/public/v2/profile");
      const tap = (o, a) => { if (!o || typeof o !== "object") return null; for (const k of a) if (o[k] && typeof o[k] !== "object") return o[k]; for (const v of Object.values(o)) { const t = tap(v, a); if (t) return t; } return null; };
      const pin = tap(pr, ["pin"]) || tap(pr, ["tin", "voen", "taxpayerTin"]);
      if (pin) { const h = new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode("BEY|" + String(pin).trim().toUpperCase()))); kod = [...h.slice(0, 12)].map((x) => ABC[x % 32]).join(""); }
    } catch (e) { /* e-taxes-ə daxil olunmayıb */ }
    if (!kod) await gozle(2500);
  }
  if (!kod) { kilid("e-taxes-ə daxil olun (səhifə açıq qalsın), sonra proqramı yenidən açın. İcazə yoxlanıla bilmir."); return; }
  const hash = await hex(kod);
  $("ver").textContent += ` · kod ${kod}`;
  // 2) icazə siyahısı
  const menbe = window.APP_MENBE;
  let j = null, status = 0;
  for (let c = 0; c < 3 && !j; c++) {
    try { const r = await fetch(menbe + "/icazeler.json?t=" + Date.now(), { cache: "no-store" }); status = r.status; if (r.ok) j = await r.json(); else if (r.status === 404) break; } catch (e) { status = -1; }
    if (!j && status !== 404) await gozle(2000);
  }
  if (!j) {
    if (status === 404) { ac(""); return; }  // icazə faylı yoxdur: məhdudiyyət yoxdur
    ac(`İcazə siyahısı yoxlanıla bilmədi (internet). Proqram müvəqqəti açıqdır. Kodunuz: ${kod}`); return;
  }
  const e = (j.istifadeciler || {})[hash], bu = bugun(), admin = (j.admin || []).includes(hash);
  let ok, sebeb;
  if (e && e.blok) { ok = false; sebeb = "blok"; }
  else if (e) { ok = !(e.bitir && bu > e.bitir); sebeb = ok ? "" : "bitib"; }
  else if (j.hamisina_ac) ok = true;
  else { ok = false; sebeb = "yox"; }
  if (admin) ok = true;
  if (!ok) {
    kilid(sebeb === "bitib" ? `İcazənin müddəti bitib (${sade(e.bitir)}). Yeniləmək üçün bu kodu göndərin: <b>${kod}</b>`
      : sebeb === "blok" ? `İcazə ləğv edilib. Kodunuz: <b>${kod}</b>`
      : `İcazə gözlənilir. İstifadə üçün bu kodu proqramı verən şəxsə göndərin: <b>${kod}</b>`);
    return;
  }
  const qalan = e && e.bitir ? Math.ceil((new Date(e.bitir + "T23:59:59") - Date.now()) / GUN) : null;
  ac(qalan != null && qalan <= 7 ? `İcazənin bitməsinə ${qalan} gün qalıb (${sade(e.bitir)}).` : "");
  if (qutu.innerHTML) qutu.className = "xeb";
  // 3) admin: siyahı
  if (admin) {
    const d = document.createElement("section"); d.className = "kart"; d.id = "icazeAdmin";
    const sat = Object.entries(j.istifadeciler || {}).map(([h, x]) => `<tr><td>${sade(h.slice(0, 10))}…</td><td>${sade(x.ad || "")}</td><td>${sade(x.bitir || "limitsiz")}</td><td>${x.blok ? "bloklanıb" : x.bitir && bu > x.bitir ? "müddət bitib" : "aktiv"}</td></tr>`).join("");
    d.innerHTML = `<h2>İcazələr (yalnız admin görür)</h2><div class="kicik">Sizin kodunuz: <b>${kod}</b>. Hamıya açıq: <b>${j.hamisina_ac ? "bəli" : "xeyr"}</b>. Yeni istifadəçi əlavə etmək üçün onun kodunu göndərin.</div><table style="width:100%;font-size:12px"><tr><th>Kod (hash)</th><th>Ad</th><th>Bitmə</th><th>Vəziyyət</th></tr>${sat || '<tr><td colspan="4">Hələ icazə verilən yoxdur.</td></tr>'}</table>`;
    ui.appendChild(d);
  }
})();
