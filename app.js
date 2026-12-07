// ============================================
// GELO QUANTUM WALLET - app.js
// Good Earth Enterprise | Ellinar / Gelo
// Angelo Llanera Ranille - Est. 2010
// ============================================

let myCoins = [
  { name: "G-Crypto008", symbol: "GC008", amount: 8000, price: 0.08 },
  { name: "Bitcoin", symbol: "BTC", amount: 0.002, price: 97000 },
  { name: "Gelo Coin", symbol: "GELO", amount: 1000, price: 0.10 }
];
let livePrices = { BTC: 97000 };
let USD_PHP = 58.25;

function renderCoins(){
  let list = document.getElementById('coinsList'); if(!list) return;
  list.innerHTML = "";
  let total = 0, totalAmount = 0;
  myCoins.forEach((c,i)=>{
    let price = c.symbol === 'BTC' ? livePrices.BTC : c.price;
    let value = c.amount * price; total += value; totalAmount += c.amount;
    list.innerHTML += `<div class="coin"><div><b>${c.name} (${c.symbol})</b><small>${c.amount.toLocaleString(undefined,{maximumFractionDigits:8})} × $${price.toLocaleString()}</small></div><div class="price">$${value.toLocaleString(undefined,{minimumFractionDigits:2,maximumFractionDigits:2})}<br><button onclick="removeCoin(${i})" style="background:#ff4444;color:#fff;padding:5px 12px;margin-top:5px;font-size:11px">Remove</button></div></div>`;
  });
  document.getElementById('totalValue').innerText = "$" + total.toLocaleString(undefined,{minimumFractionDigits:2,maximumFractionDigits:2});
  document.getElementById('totalCoins').innerText = totalAmount.toLocaleString();
  document.getElementById('coinCount').innerText = myCoins.length;
  document.getElementById('phpValue').innerText = "≈ ₱" + (total*USD_PHP).toLocaleString(undefined,{maximumFractionDigits:2}) + " PHP";
  localStorage.setItem('gelo_wallet_coins_v4', JSON.stringify(myCoins));
}
function addCoin(){
  let n = document.getElementById('coinName').value;
  let s = document.getElementById('coinSymbol').value;
  let a = parseFloat(document.getElementById('coinAmount').value);
  let p = parseFloat(document.getElementById('coinPrice').value);
  if(!n||!s||!a||!p){ alert("Please complete all fields."); return; }
  myCoins.push({name:n, symbol:s, amount:a, price:p});
  renderCoins();
  document.getElementById('coinName').value=""; document.getElementById('coinSymbol').value=""; document.getElementById('coinAmount').value=""; document.getElementById('coinPrice').value="";
  alert("Added "+n);
}
function removeCoin(i){ if(confirm("Remove "+myCoins[i].name+"?")){ myCoins.splice(i,1); renderCoins(); } }
function copyAddress(){ navigator.clipboard.writeText(document.getElementById('walletAddress').innerText); alert("Copied"); }

// ---------- TXID LIST IN ORDER + REAL TIME + QUICK POST ----------
let txidHistory = JSON.parse(localStorage.getItem('gelo_txid_history')||'[]');
let autoCheckTimer = null;
function saveTxidHistory(){ localStorage.setItem('gelo_txid_history', JSON.stringify(txidHistory)); }
function renderTxidList(){
  let listBox = document.getElementById('txidList'); if(!listBox) return;
  let totalBtc=0, totalUsd=0;
  txidHistory.forEach(t=>{ totalBtc+=t.amountBtc||0; totalUsd+=t.amountUsd||0; });
  document.getElementById('txidCount').innerText = txidHistory.length;
  document.getElementById('txidTotalBtc').innerText = totalBtc.toFixed(8)+" BTC";
  document.getElementById('txidTotalUsd').innerText = "$"+totalUsd.toLocaleString(undefined,{minimumFractionDigits:2,maximumFractionDigits:2});
  let totalEl = document.getElementById('txidTotalValue');
  if(totalEl) totalEl.innerText = txidHistory.length>0 ? `TXID List Total: $${totalUsd.toLocaleString(undefined,{maximumFractionDigits:2})} • ${txidHistory.length} TXIDs` : "";
  if(txidHistory.length===0){
    listBox.innerHTML = `<p style="color:#888;font-size:13px;text-align:center;padding:20px;border:1px dashed #333;border-radius:12px">Wala pang TXID. Paste ka ng TXID sa taas, lalabas dito in order.<br>Hal: TXID #1 — $1,000 • TXID #2 — $5,000 • TXID #3 — $10,000</p>`;
    return;
  }
  let html="";
  txidHistory.forEach((t,idx)=>{
    let color = t.status==='CONFIRMED' ? '#00ff88' : t.status==='PENDING' ? '#d4af37' : '#ff6b6b';
    let txt = t.status==='CONFIRMED' ? '✅ CONFIRMED' : t.status==='PENDING' ? '⏳ PENDING' : '❌ NOT FOUND / VAULT';
    html+=`<div class="txid-item"><span class="txid-num">#${idx+1}</span><div class="txid-amount">$${(t.amountUsd||0).toLocaleString(undefined,{minimumFractionDigits:2,maximumFractionDigits:2})}</div><div style="font-size:13px;color:#fff">${(t.amountBtc||0).toFixed(8)} BTC • <span style="color:${color};font-weight:800">${txt}</span></div><div class="txid-hash">${t.txid}</div><div style="font-size:12px;color:#888;margin-top:4px">To: ${t.toAddr||'—'}<br>Posted: ${t.date} • ${t.time} • Block: ${t.block||'—'}</div><div class="flex" style="margin-top:8px"><button onclick="window.open('https://mempool.space/tx/${t.txid}','_blank')" class="btn-gray" style="font-size:12px;padding:8px">View Explorer</button><button onclick="removeTxid(${idx})" style="background:#3a1111;color:#ff6b6b;border:1px solid #ff4444;font-size:12px;padding:8px">Delete</button></div></div>`;
  });
  listBox.innerHTML=html;
}
function removeTxid(idx){ if(confirm("Delete TXID #"+(idx+1)+"?")){ txidHistory.splice(idx,1); saveTxidHistory(); renderTxidList(); } }
function clearAllTxids(){ if(confirm("Clear lahat?")){ txidHistory=[]; saveTxidHistory(); renderTxidList(); } }
async function fetchTxidData(txid){
  try{
    let res = await fetch(`https://mempool.space/api/tx/${txid}`);
    if(res.status===404) return {status:'NOT_FOUND', amountBtc:0, amountUsd:0, toAddr:'Vault / Not Broadcasted', block:'—'};
    let d = await res.json();
    let totalBtc=0, toAddr='';
    if(d.vout){ d.vout.forEach(o=>{ totalBtc+=o.value/100000000; if(!toAddr) toAddr=o.scriptpubkey_address; }); }
    let confirmed = d.status && d.status.confirmed;
    return {status: confirmed?'CONFIRMED':'PENDING', amountBtc:totalBtc, amountUsd: totalBtc*livePrices.BTC, toAddr:toAddr, block: confirmed? d.status.block_height : 'Mempool'};
  }catch(e){ return {status:'OFFLINE', amountBtc:0, amountUsd:0, toAddr:'Offline', block:'—'}; }
}
async function quickPostTxid(){
  let tx = document.getElementById('txidInput').value.trim();
  if(!tx){ alert("Lagay mo muna TXID!"); return; }
  if(tx.length<20){ alert("Hindi TXID yan. Dapat 64 chars."); return; }
  if(txidHistory.some(t=>t.txid===tx)){ alert("Nasa list na yan! #"+(txidHistory.findIndex(t=>t.txid===tx)+1)); return; }
  document.getElementById('txidResult').innerHTML = `Posting... <b style="color:#d4af37">${tx.substring(0,16)}...</b>`;
  let now = new Date();
  let newItem = {txid:tx, amountBtc:0, amountUsd:0, status:'PENDING', toAddr:'Fetching...', block:'—', date: now.toLocaleDateString(), time: now.toLocaleTimeString()};
  txidHistory.push(newItem); saveTxidHistory(); renderTxidList();
  document.getElementById('txidInput').value="";
  let data = await fetchTxidData(tx);
  let idx = txidHistory.findIndex(t=>t.txid===tx);
  if(idx>=0){ txidHistory[idx].amountBtc=data.amountBtc; txidHistory[idx].amountUsd=data.amountUsd; txidHistory[idx].status=data.status; txidHistory[idx].toAddr=data.toAddr; txidHistory[idx].block=data.block; saveTxidHistory(); renderTxidList(); }
  document.getElementById('txidResult').innerHTML = `✅ Posted! TXID #${txidHistory.length} — <b style="color:#00ff88">$${data.amountUsd.toLocaleString(undefined,{maximumFractionDigits:2})}</b> • ${data.amountBtc.toFixed(8)} BTC • ${data.status}`;
  startAutoCheck();
}
async function refreshAllTxids(){
  if(txidHistory.length===0) return;
  for(let i=0;i<txidHistory.length;i++){
    let data = await fetchTxidData(txidHistory[i].txid);
    txidHistory[i].amountBtc=data.amountBtc; txidHistory[i].amountUsd=data.amountUsd; txidHistory[i].status=data.status; txidHistory[i].toAddr=data.toAddr; txidHistory[i].block=data.block;
  }
  saveTxidHistory(); renderTxidList();
}
async function autoPasteTxid(){
  try{ let t = await navigator.clipboard.readText(); if(!t){alert("Walang laman clipboard.");return;} t=t.trim(); document.getElementById('txidInput').value=t; quickPostTxid(); }
  catch(e){ document.getElementById('txidInput').focus(); }
}
function startAutoCheck(){ if(autoCheckTimer) clearInterval(autoCheckTimer); if(txidHistory.length===0) return; autoCheckTimer=setInterval(()=>{ refreshAllTxids(); },10000); }
function stopAutoCheck(){ if(autoCheckTimer) clearInterval(autoCheckTimer); autoCheckTimer=null; }

// ---------- REAL BTC AUTO-BALANCE ----------
async function autoPasteBtcAddr(){
  try{ let t = await navigator.clipboard.readText(); if(!t){alert("Walang laman clipboard.");return;} document.getElementById('realBtcInput').value=t.trim(); fetchBtcBalance(t.trim()); }
  catch(e){ document.getElementById('realBtcInput').focus(); }
}
async function fetchBtcBalance(addr){
  let box = document.getElementById('btcBalanceResult'); if(!box) return;
  if(!addr||addr.length<26){ box.innerHTML=`Balance: <b style="color:#ff6b6b">Invalid address</b>`; return; }
  box.innerHTML = `Balance: <b style="color:#d4af37">Checking ${addr.substring(0,14)}...</b>`;
  try{
    let res = await fetch(`https://mempool.space/api/address/${addr}`);
    if(!res.ok){ box.innerHTML=`Balance: <b style="color:#ff6b6b">0 BTC — No history yet</b>`; return; }
    let data = await res.json();
    let balanceSats = (data.chain_stats.funded_txo_sum||0)-(data.chain_stats.spent_txo_sum||0);
    let balanceBtc = balanceSats/100000000;
    let valueUsd = balanceBtc*livePrices.BTC;
    localStorage.setItem('gelo_real_btc', addr);
    document.getElementById('realBtcAddr').innerText = addr;
    document.getElementById('autoBtcBalance').innerText = balanceBtc.toFixed(8)+" BTC (≈ $"+valueUsd.toLocaleString(undefined,{maximumFractionDigits:2})+")";
    let idx = myCoins.findIndex(c=>c.symbol==='BTC');
    if(idx>=0){ myCoins[idx].amount=balanceBtc; myCoins[idx].name="Bitcoin (Auto)"; }
    else { myCoins.push({name:"Bitcoin (Auto)",symbol:"BTC",amount:balanceBtc,price:livePrices.BTC}); }
    renderCoins();
    box.innerHTML = `Balance: <b style="color:#00ff88">✅ ${balanceBtc.toFixed(8)} BTC</b> • $${valueUsd.toLocaleString(undefined,{maximumFractionDigits:2})}<br><span style="color:#00ff88">✔ Auto-updated!</span>`;
  }catch(e){ box.innerHTML=`Balance: <b style="color:#888">Offline</b>`; }
}
function saveRealBtc(){ let v=document.getElementById('realBtcInput').value.trim(); if(!v){alert("Lagay mo muna bc1q...!");return;} fetchBtcBalance(v); }
function refreshBtcBalance(){ let v=document.getElementById('realBtcInput').value.trim()||localStorage.getItem('gelo_real_btc')||""; if(!v){alert("Wala pang address.");return;} fetchBtcBalance(v); }

// ---------- BRAND ----------
function setBrand(mode){
  localStorage.setItem('gelo_brand',mode);
  let title=document.getElementById('brandTitle'), tag=document.getElementById('brandTagline'), bI=document.getElementById('btnIntl'), bL=document.getElementById('btnLocal'), foot=document.getElementById('footerBrand');
  if(mode==='international'){
    document.title="Ellinar Quantum Wallet"; title.innerHTML="<span>ELLINAR</span><br>Quantum Wallet"; tag.innerText="International: Ellinar • Learn Crypto From Zero To Pro"; foot.innerText="Ellinar International";
    bI.classList.add('active'); bL.classList.remove('active');
  } else {
    document.title="Gelo Quantum Wallet"; title.innerHTML="<span>GELO</span><br>Quantum Wallet"; tag.innerText="Local: Gelo • Walang Boss, Walang Tinatago • Para sa Pinas"; foot.innerText="Gelo Local — Para sa Pinas";
    bL.classList.add('active'); bI.classList.remove('active');
  }
}

// ============================================
// GELO LIVE MEMPOOL DASHBOARD - NEW!
// Galing sa mempool.space API na pinaste mo
// ============================================
async function fetchMempoolLive(){
  let box = document.getElementById('mempoolLive');
  if(!box) return;
  try{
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

// ---------- INIT ----------
document.addEventListener('DOMContentLoaded', ()=>{
  let txInput = document.getElementById('txidInput');
  if(txInput){
    txInput.addEventListener('paste', ()=>{ setTimeout(()=>{ let tx=txInput.value.trim(); if(tx) quickPostTxid(); },100); });
    txInput.addEventListener('input', function(){ let tx=this.value.trim(); if(tx.length>=64) quickPostTxid(); });
  }
  let btcInput = document.getElementById('realBtcInput');
  if(btcInput){
    btcInput.addEventListener('paste', ()=>{ setTimeout(()=>{ let v=btcInput.value.trim(); if(v) fetchBtcBalance(v); },100); });
    btcInput.addEventListener('input', function(){ let v=this.value.trim(); if(v.length>=30 && (v.startsWith('bc1')||v.startsWith('1')||v.startsWith('3'))){ fetchBtcBalance(v); } });
  }
  let saved = localStorage.getItem('gelo_wallet_coins_v4'); if(saved){ myCoins=JSON.parse(saved); }
  let savedBtc = localStorage.getItem('gelo_real_btc');
  if(savedBtc){ document.getElementById('realBtcAddr').innerText=savedBtc; document.getElementById('realBtcInput').value=savedBtc; fetchBtcBalance(savedBtc); }
  let savedBrand = localStorage.getItem('gelo_brand')||'international'; setBrand(savedBrand);
  renderCoins(); renderTxidList();
  fetchLive(); setInterval(fetchLive, 60000);
  fetchMempoolLive(); setInterval(fetchMempoolLive, 30000);
});
async function fetchLive(){
  try{
    let r = await fetch('https://api.coingecko.com/api/v3/simple/price?ids=bitcoin&vs_currencies=usd');
    let d = await r.json(); livePrices.BTC=d.bitcoin.usd;
    document.getElementById('liveBtc').innerText = "$"+livePrices.BTC.toLocaleString();
    renderCoins(); renderTxidList();
  }catch(e){ document.getElementById('liveBtc').innerText = "$"+livePrices.BTC.toLocaleString()+" (Offline)"; }
                             }
