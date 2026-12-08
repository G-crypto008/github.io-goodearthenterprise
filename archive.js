const GEE = { asn: "GEE-ARCHIVE", owner: "Good Earth Enterprise — Archive Curator" };
const META = [["AS32934","Meta Platforms, Inc."],["AS63293","Meta (CDN Network)"]];
const DATA = [
["AS13335","Cloudflare, Inc."],["AS395403","IBM"],["AS16276","OVH SAS"],["AS19551","Incapsula Inc"],
["AS22822","Edgio (Limelight)"],["AS12989","Black HOST Ltd"],["AS33438","Datum"],["AS54113","Fastly, Inc."],
["AS36408","CDNetworks Inc."],["AS30081","CacheFly"],["AS200325","Bunny.net"],["AS32934","Meta Platforms, Inc."],
["AS60068","Datacamp Limited (CDN77 / DataPacket)"],["AS15169","Google LLC"],["AS46489","Amazon IVS (Twitch)"],
["AS57976","Blizzard Entertainment, Inc"],["AS714","Apple Inc."],["AS40676","Psychz Networks"],
["AS27647","Weebly, Inc."],["AS31424","Netrics AG"],["AS49071","Schweizerische Radio- und Fernsehgesellschaft"],
["AS16265","LeaseWeb Network B.V."],["AS50069","Misaka Network, Inc."],["AS22773","Cox Communications, LLC"],
["AS29789","Reflected Networks, Inc."],["AS16509","Amazon.com, Inc."],["AS6185","Apple Inc."],
["AS7195","EdgeUno"],["AS47787","EDGOO NETWORKS UNIPESSOAL LDA"],["AS2906","Netflix Streaming Services Inc."],
["AS328316","Point d'Atterissement Virtuel - Burkina Faso"],["AS199524","Gcore S.A."],["AS34655","JWE S.a r.l."],
["AS396998","Path Network, Inc."],["AS211757","Panascais ehf."],["AS399531","Hop, Inc"],
["AS210004","Stichting Internet Domeinregistratie Nederland"],["AS4134","China Telecom Backbone"],
["AS7671","NTT SmartConnect Corporation"],["AS4766","Korea Telecom"],["AS32590","Valve Corporation"],
["AS58453","China Mobile International"],["AS32787","Akamai (Prolexic)"],["AS7922","Comcast Cable Communications, LLC"],
["AS59077","Shanghai UCloud Information Technology Company Limited"],["AS3462","HiNet (Chunghwa Telecom)"],
["AS59238","Innovative Extremist Co., Ltd."],["AS14618","Amazon.com, Inc."],["AS23693","PT. Telekomunikasi Selular"],
["AS52580","Azion Technologies Ltda."],["AS715","WoodyNet, Inc."],["AS42","WoodyNet, Inc."],
["AS19281","Quad9"],["AS11019","HAProxy Technologies, Inc."],["AS14840","BR.DIGITAL"],["AS24429","Alibaba Cloud"],
["AS208722","Global DC Oy (Yandex Finland)"],["AS37963","Hangzhou Alibaba Advertising Co.,Ltd."],
["AS57811","Redge Technologies sp. z o.o."],["AS15133","Edgecast Inc."],["AS20940","Akamai International B.V."],
["AS21859","Zenlayer Inc"],["AS45090","Tencent Cloud"],["AS20546","SOPRADO GmbH"],["AS63293","Meta (CDN Network)"],
["AS270014","GRUPO CG LIMITADA"],["AS3214","xTom GmbH"],["AS13414","Twitter Inc."],["AS20253","Qwilt Inc."],
["AS197216","Delta HighTech Ltd."],["AS51185","MainStreaming SpA"],["AS396986","Bytedance, Inc. (TikTok)"],
["AS139341","WeChat/QQ CDN"],["AS2818","BBC"],["AS54994","Meteverse Limited"],
["AS39928","Broadcasting TV Company Studio 1+1"],["AS13238","YANDEX LLC"],["AS49477","E-TF1 SAS"],
["AS138915","Kaopu Cloud HK Limited"],["AS38634","DWANGO Co.,Ltd."],["AS25182","Nederlandse Publieke Omroep"],
["AS49544","i3D.net B.V"],["AS1764","Next Layer Telecommunications"],["AS139057","Legend Dynasty Pte. Ltd."],
["AS57277","BAIKAL-IX (LLC Zero Kilometer)"],["AS21395","Orange Polska CDN"],
["AS55967","Beijing Baidu Netcom Science and Technology Co., Ltd."],["AS6424","EDGOO NETWORKS"],
["AS33353","Sony Interactive Entertainment LLC"],["AS51324","Exaring AG"],["AS399647","Rumble USA Inc."],
["AS44907","Telegram Messenger - CDN India"],["AS62014","Telegram Messenger - Singapore"],
["AS59930","Telegram Messenger - Americas"],["AS62041","Telegram Messenger - Europe"],["AS22697","Roblox"],
["AS23344","Disney Worldwide Services, Inc."],["AS208414","WEDOS Internet, a.s."],
["AS21245","MEDIANOVA INTERNET HIZMETLERI VE TICARET ANONIM SIRKETI"],["AS29264","Canal+ Tech SAS"],
["AS10310","Yahoo Holdings Inc."],["AS23576","NAVER Cloud Corp."],["AS14907","Wikimedia Foundation Inc."],
["AS263807","MEDIASTREAM SPA"],["AS141013","GetaFIX Content Network"],["AS43500","Warner Bros. Discovery"],
["AS23393","NuCDN LLC"],["AS136907","Huawei Cloud"],["AS36040","Google (Global Cache)"],
["AS57363","CDNvideo LLC"],["AS21030","Cluster LLC"]
];
const FILTERS = ["All","Good Earth","Meta","Cloudflare","Google","Amazon","Apple","Telegram","Netflix"];
let active = "All";
const filtersEl = document.getElementById("filters");
function buildFilters(){ filtersEl.innerHTML = FILTERS.map(f=>`<button class="${f===active?'active':''}" onclick="setFilter('${f}')">${f}</button>`).join(""); }
function setFilter(f){ active = f; buildFilters(); render(); }
function isMeta(owner){ return owner.toLowerCase().includes("meta"); }
function render(){
  const q = document.getElementById("q").value.toLowerCase();
  let rows = [];
  if(active==="Good Earth" || "good earth enterprise".includes(q) || q==="gee"){ rows.push([GEE.asn, GEE.owner, "gee-row"]); }
  const filtered = DATA.filter(([asn,owner])=>{
    const mf = active==="All" || active==="Good Earth" ? true : owner.toLowerCase().includes(active.toLowerCase());
    const qMatch = q==="" || asn.toLowerCase().includes(q) || owner.toLowerCase().includes(q) || (q.includes("good earth") && active==="Good Earth");
    return qMatch && mf;
  });
  filtered.forEach(([asn,owner])=> rows.push([asn,owner, isMeta(owner)?"meta-row":""]));
  if(active==="Good Earth" && q==="") rows = [[GEE.asn,GEE.owner,"gee-row"]];
  if(active==="Meta") rows = META.map(([a,o])=>[a,o,"meta-row"]);
  document.getElementById("count").textContent = `${rows.length} results · Good Earth Enterprise Archive`;
  document.getElementById("list").innerHTML = rows.map(([asn,owner,cls],i)=>`
    <div class="card ${cls}">
      <div class="asn">${asn}</div>
      <div class="owner">${owner}</div>
      <div class="meta">#${i+1} · CDN · bgp.tools · Good Earth Enterprise Archive</div>
      ${asn.startsWith("AS") ? `<a href="https://bgp.tools/as/${asn.replace("AS","")}" target="_blank" rel="noopener">View on bgp.tools →</a>` : ""}
    </div>`).join("");
}
buildFilters(); render();
