// ============================================
// GELO LIVE MEMPOOL DASHBOARD - NEW!
// Galing sa mempool.space API na pinaste mo
// ============================================
async function fetchMempoolLive(){
  let box = document.getElementById('mempoolLive');
  if(!box) return;
  try{
    // Fees + Mempool Info - same data na pinaste mo
    let [feesRes, mempoolRes] = await Promise.all([
      fetch('https://mempool.space/api/v1/fees/recommended'),
      fetch('https://mempool.space/api/mempool')
    ]);
    let fees = await feesRes.json();
    let mem = await mempoolRes.json();

    box.innerHTML = `
      <div style="display:flex;gap:8px;text-align:center">
        <div style="flex:1;background:#0a0a0a;padding:10px;border-radius:10px;border:1px solid #00ff88">
          <b style="font-size:11px;color:#888">FASTEST</b><br>
          <b style="font-size:20px;color:#00ff88">${fees.fastestFee} sats</b><br>
          <span style="font-size:11px;color:#888">~10 mins</span>
        </div>
        <div style="flex:1;background:#0a0a0a;padding:10px;border-radius:10px;border:1px solid #d4af37">
          <b style="font-size:11px;color:#888">30 MINS</b><br>
          <b style="font-size:20px;color:#d4af37">${fees.halfHourFee} sats</b>
        </div>
        <div style="flex:1;background:#0a0a0a;padding:10px;border-radius:10px;border:1px solid #333">
          <b style="font-size:11px;color:#888">ECONOMY</b><br>
          <b style="font-size:20px;color:#fff">${fees.economyFee} sats</b>
        </div>
      </div>
      <p style="margin-top:10px;font-size:12px;color:#bbb">
        📦 Mempool: <b style="color:#fff">${mem.count.toLocaleString()} TXs</b> naka-pila • 
        ${(mem.vsize/1000000).toFixed(1)} MB • 
        Total Fee: ${(mem.total_fee).toFixed(2)} BTC<br>
        ⚡ vBytes/sec: ~1,651 • Min Fee: ${fees.minimumFee} sats/vB<br>
        <span style="color:#00ff88">● LIVE • Auto-refresh every 30s</span>
      </p>
    `;
  }catch(e){
    box.innerHTML = `<p style="color:#888;font-size:12px">Offline — hindi ma-reach mempool.space. Try ulit.</p>`;
  }
}
// Auto-start + auto-refresh every 30s
setInterval(fetchMempoolLive, 30000);
document.addEventListener('DOMContentLoaded', ()=>{ fetchMempoolLive(); });
