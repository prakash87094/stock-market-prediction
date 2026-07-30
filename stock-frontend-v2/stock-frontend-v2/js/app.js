/* ── Config ── */
const API_BASE = 'http://localhost:8000';

/* ── Auth ── */
const Auth = {
  getToken()  { return localStorage.getItem('access_token'); },
  setTokens(a,r){ localStorage.setItem('access_token',a); if(r)localStorage.setItem('refresh_token',r); },
  clear(){ ['access_token','refresh_token','user'].forEach(k=>localStorage.removeItem(k)); },
  getUser(){ try{return JSON.parse(localStorage.getItem('user')||'null');}catch{return null;} },
  setUser(u){ localStorage.setItem('user',JSON.stringify(u)); },
  isLoggedIn(){ return !!this.getToken(); },
  requireAuth(){ if(!this.isLoggedIn()){window.location.href='login.html';return false;}return true; },
  logout(){ this.clear(); window.location.href='login.html'; },
  async loadUserFromToken(){
    try {
      const user = await api('/me');
      this.setUser(user);
      return user;
    } catch(e) {
      console.error('Failed to load user:', e);
      return this.getUser();
    }
  }
};

/* ── API ── */
async function api(path, opts={}) {
  const token = Auth.getToken();
  const headers = {'Content-Type':'application/json',...(token?{Authorization:`Bearer ${token}`}:{}),...opts.headers};
  const res  = await fetch(`${API_BASE}${path}`,{...opts,headers});
  if(res.status===401){Auth.logout();return;}
  const data = await res.json().catch(()=>({}));
  if(!res.ok) throw new Error(data.detail||`Error ${res.status}`);
  return data;
}

/* ── Theme ── */
const Theme = {
  get(){ return localStorage.getItem('theme')||'dark'; },
  set(t){ localStorage.setItem('theme',t); document.documentElement.setAttribute('data-theme',t); this.updateIcon(); },
  toggle(){ this.set(this.get()==='dark'?'light':'dark'); },
  init(){ document.documentElement.setAttribute('data-theme',this.get()); this.updateIcon(); },
  updateIcon(){ const b=document.getElementById('theme-toggle'); if(b) b.textContent=this.get()==='dark'?'☀':'☾'; }
};

/* ── Notifications ── */
const Notifs = {
  data:[
    {id:1,type:'buy', title:'ITC.NS — BUY signal',   desc:'Confidence 91% after earnings beat',      time:'2 min ago', unread:true},
    {id:2,type:'sell',title:'ICICIBANK.NS — SELL signal',  desc:'RSI overbought, model confidence 72%',    time:'18 min ago',unread:true},
    {id:3,type:'info',title:'Model retrained',     desc:'v1.2 deployed — accuracy +4.2%',          time:'1 hr ago',  unread:true},
    {id:4,type:'warn',title:'INFY.NS price alert',   desc:'Crossed below 20-day moving average',     time:'3 hrs ago', unread:false},
    {id:5,type:'buy', title:'RELIANCE.NS — BUY signal',   desc:'Confidence 84%, sustained uptrend',       time:'5 hrs ago', unread:false},
    {id:6,type:'info',title:'Daily P&L update',    desc:'Portfolio: +₹842.30 (+2.14%) today',      time:'8 hrs ago', unread:false},
  ],
  unreadCount(){ return this.data.filter(n=>n.unread).length; },
  markAllRead(){ this.data.forEach(n=>n.unread=false); this.refresh(); },
  clearAll(){ this.data=[]; this.refresh(); },
  markRead(id){ const n=this.data.find(n=>n.id===id); if(n)n.unread=false; this.refresh(); },
  refresh(){
    const badge=document.getElementById('notif-badge');
    const count=this.unreadCount();
    if(badge){badge.textContent=count;badge.style.display=count?'flex':'none';}
    const list=document.getElementById('notif-list');
    if(!list) return;
    const icons={buy:'↑',sell:'↓',info:'i',warn:'!'};
    list.innerHTML=this.data.length
      ? this.data.map(n=>`
        <div class="notif-item ${n.unread?'unread':''}" onclick="Notifs.markRead(${n.id})">
          <div class="notif-icon ${n.type}">${icons[n.type]||'·'}</div>
          <div class="notif-body">
            <div class="nb-title">${n.title}${n.unread?' <span class="unread-dot"></span>':''}</div>
            <div class="nb-desc">${n.desc}</div>
            <div class="nb-time">${n.time}</div>
          </div>
        </div>`).join('')
      : `<div class="notif-empty">No notifications</div>`;
  }
};

function toggleNotifPanel(){
  const p=document.getElementById('notif-panel');
  p.classList.toggle('open');
  if(p.classList.contains('open')) Notifs.refresh();
}

/* ── Toast ── */
function showToast(msg,type='info'){
  const colors={success:'var(--buy)',error:'var(--sell)',info:'var(--accent)',warning:'var(--hold)'};
  const icons ={success:'✓',error:'✕',info:'·',warning:'!'};
  const t=document.createElement('div');
  t.className=`toast ${type}`;
  t.innerHTML=`<span style="font-family:var(--mono);font-size:12px;color:${colors[type]}">${icons[type]}</span> ${msg}`;
  document.body.appendChild(t);
  setTimeout(()=>{t.style.animation='slideIn 0.28s ease reverse';setTimeout(()=>t.remove(),280);},2800);
}

/* ── Format ── */
const fmt={
  price: n=>n!=null?`₹${Number(n).toLocaleString('en-IN',{minimumFractionDigits:2,maximumFractionDigits:2})}`:'—',
  pct:   n=>n!=null?`${n>=0?'+':''}${Number(n).toFixed(2)}%`:'—',
  compact:n=>{n=Math.round(n*100)/100; if(n>=1e7)return`₹${(n/1e7).toFixed(2)}Cr`;if(n>=1e5)return`₹${(n/1e5).toFixed(2)}L`;if(n>=1e3)return`₹${(n/1e3).toFixed(1)}K`;return`₹${n.toFixed(2)}`;},
  date:  d=>new Date(d).toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'}),
};

/* ── Signal badge ── */
function signalBadge(signal){
  if(!signal) return '<span class="signal hold">—</span>';
  const s=signal.toUpperCase();
  const c=s==='BUY'?'buy':s==='SELL'?'sell':'hold';
  return `<span class="signal ${c}"><span class="signal-dot"></span>${s}</span>`;
}

/* ── Chart.js helpers ── */
function chartDefaults(){
  const isDark = document.documentElement.getAttribute('data-theme')!=='light';
  return {
    gridColor:   isDark?'rgba(30,45,69,1)':'rgba(212,221,240,1)',
    textColor:   isDark?'#4d6080':'#8090b0',
    tooltipBg:   isDark?'#0f1624':'#ffffff',
    tooltipText: isDark?'#e2e8f4':'#18243e',
  };
}

function buildLineChart(canvasId, labels, datasets, opts={}){
  const ctx=document.getElementById(canvasId)?.getContext('2d');
  if(!ctx) return;
  const d=chartDefaults();
  return new Chart(ctx,{
    type:'line',
    data:{labels, datasets: datasets.map(ds=>({
      tension:0.4, fill:true, pointRadius:0, pointHoverRadius:4,
      borderWidth:2, ...ds
    }))},
    options:{
      responsive:true, maintainAspectRatio:false,
      interaction:{mode:'index',intersect:false},
      plugins:{
        legend:{display:opts.legend||false},
        tooltip:{
          backgroundColor:d.tooltipBg, titleColor:d.tooltipText, bodyColor:d.textColor,
          borderColor:'rgba(91,141,238,0.2)', borderWidth:1,
          padding:10, titleFont:{family:'JetBrains Mono',size:11}, bodyFont:{family:'JetBrains Mono',size:11},
        }
      },
      scales:{
        x:{ grid:{color:d.gridColor}, ticks:{color:d.textColor,font:{family:'JetBrains Mono',size:10},maxTicksLimit:8} },
        y:{ grid:{color:d.gridColor}, ticks:{color:d.textColor,font:{family:'JetBrains Mono',size:10},
            callback:v=>opts.yFmt?opts.yFmt(v):`₹${v}`} }
      },
      ...opts.extra
    }
  });
}

function buildBarChart(canvasId, labels, data, color='rgba(91,141,238,0.7)', opts={}){
  const ctx=document.getElementById(canvasId)?.getContext('2d');
  if(!ctx) return;
  const d=chartDefaults();
  return new Chart(ctx,{
    type:'bar',
    data:{ labels, datasets:[{ data, backgroundColor:color, borderRadius:3, borderSkipped:false }] },
    options:{
      responsive:true, maintainAspectRatio:false,
      plugins:{legend:{display:false},tooltip:{
        backgroundColor:d.tooltipBg,titleColor:d.tooltipText,bodyColor:d.textColor,
        borderColor:'rgba(91,141,238,0.2)',borderWidth:1,padding:10,
        titleFont:{family:'JetBrains Mono',size:11},bodyFont:{family:'JetBrains Mono',size:11},
      }},
      scales:{
        x:{grid:{display:false},ticks:{color:d.textColor,font:{family:'JetBrains Mono',size:10},maxTicksLimit:10}},
        y:{grid:{color:d.gridColor},ticks:{color:d.textColor,font:{family:'JetBrains Mono',size:10},
           callback:v=>opts.yFmt?opts.yFmt(v):fmt.compact(v)}}
      }
    }
  });
}

/* ── Shared Nav builder ── */
function buildNav(activePage){
  const pages=[['index.html','Dashboard'],['stocks.html','Stocks'],['watchlist.html','Watchlist'],['portfolio.html','Portfolio'],['predictions.html','Predictions']];
  const links=pages.map(([h,l])=>`<a href="${h}" ${activePage===h?'class="active"':''}>${l}</a>`).join('');
  const u=Auth.getUser();
  const init=(u?.email?.[0]||'U').toUpperCase();
  const name=u?.email?.split('@')[0]||'User';
  document.body.insertAdjacentHTML('afterbegin',`
  <nav class="navbar">
    <div class="container">
      <a href="index.html" class="nav-brand"><svg xmlns="http://www.w3.org/2000/svg" width="1.25em" height="1.25em" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"></polyline><polyline points="17 6 23 6 23 12"></polyline></svg>StockIQ</a>
      <div class="nav-links">${links}</div>
      <div class="nav-right">
        <button class="theme-toggle" id="theme-toggle" onclick="Theme.toggle()" title="Toggle theme">☀</button>
        <button class="notif-btn" onclick="toggleNotifPanel()" title="Notifications">
          🔔<span class="notif-badge" id="notif-badge" style="display:none">0</span>
        </button>
        <div class="nav-user">
          <div class="avatar">${init}</div>
          <span>${name}</span>
        </div>
        <button class="btn btn-ghost btn-sm" onclick="Auth.logout()">Sign out</button>
      </div>
    </div>
  </nav>
  <div class="notif-panel" id="notif-panel">
    <div class="notif-header">
      <span class="notif-title">Notifications</span>
      <div class="notif-actions">
        <span class="notif-mark-all" onclick="Notifs.markAllRead()">Mark all read</span>
        <span class="notif-clear" onclick="Notifs.clearAll()">Clear all</span>
      </div>
    </div>
    <div class="notif-list" id="notif-list"></div>
  </div>`);

  document.addEventListener('click',e=>{
    const p=document.getElementById('notif-panel');
    const b=document.querySelector('.notif-btn');
    if(p?.classList.contains('open')&&!p.contains(e.target)&&!b?.contains(e.target)) p.classList.remove('open');
  });
  Theme.init();
  const c=Notifs.unreadCount();
  const badge=document.getElementById('notif-badge');
  if(badge){badge.textContent=c;badge.style.display=c?'flex':'none';}
}

/* ── Mock Data ── */
const DEFAULT_MOCK = {
  stocks: [
    { id: '1', ticker: 'RELIANCE.NS', company_name: 'Reliance Industries', sector: 'Energy', last_price: 2978.32, change_pct: 1.24, volume: 5430000 },
    { id: '2', ticker: 'TCS.NS', company_name: 'Tata Consultancy', sector: 'Technology', last_price: 3912.10, change_pct: 0.87, volume: 2210000 },
    { id: '3', ticker: 'INFY.NS', company_name: 'Infosys Ltd.', sector: 'Technology', last_price: 1674.50, change_pct: -0.34, volume: 1890000 },
    { id: '4', ticker: 'TATAMOTORS.NS', company_name: 'Tata Motors', sector: 'Auto', last_price: 1048.70, change_pct: -2.18, volume: 8760000 },
    { id: '5', ticker: 'ITC.NS', company_name: 'ITC Limited', sector: 'Consumer Goods', last_price: 435.40, change_pct: 3.92, volume: 4120000 },
    { id: '6', ticker: 'ICICIBANK.NS', company_name: 'ICICI Bank', sector: 'Finance', last_price: 1088.45, change_pct: 1.05, volume: 3150000 },
    { id: '7', ticker: 'HDFCBANK.NS', company_name: 'HDFC Bank', sector: 'Finance', last_price: 1521.30, change_pct: 0.62, volume: 16800000 },
    { id: '8', ticker: 'SBIN.NS', company_name: 'State Bank of India', sector: 'Finance', last_price: 798.45, change_pct: -0.91, volume: 11200000 },
  ],
  predictions: {
    'RELIANCE.NS': { signal: 'BUY', confidence: 0.84, model_version: 'v1.2' },
    'TCS.NS': { signal: 'BUY', confidence: 0.77, model_version: 'v1.2' },
    'INFY.NS': { signal: 'HOLD', confidence: 0.61, model_version: 'v1.2' },
    'TATAMOTORS.NS': { signal: 'SELL', confidence: 0.72, model_version: 'v1.2' },
    'ITC.NS': { signal: 'BUY', confidence: 0.91, model_version: 'v1.2' },
    'ICICIBANK.NS': { signal: 'BUY', confidence: 0.68, model_version: 'v1.2' },
    'HDFCBANK.NS': { signal: 'HOLD', confidence: 0.55, model_version: 'v1.2' },
    'SBIN.NS': { signal: 'HOLD', confidence: 0.59, model_version: 'v1.2' },
  },
  watchlist: ['1', '2', '5'],
  portfolio: [
    { id: '1', stock_id: '1', ticker: 'RELIANCE.NS', company_name: 'Reliance Industries', quantity: 10, avg_buy_price: 2855.00, last_price: 2978.32 },
    { id: '2', stock_id: '5', ticker: 'ITC.NS', company_name: 'ITC Limited', quantity: 50, avg_buy_price: 420.00, last_price: 435.40 },
    { id: '3', stock_id: '4', ticker: 'TATAMOTORS.NS', company_name: 'Tata Motors', quantity: 8, avg_buy_price: 1080.00, last_price: 1048.70 },
  ],
  history(ticker) {
    const base = { 'RELIANCE.NS': 2900, 'TCS.NS': 3900, 'INFY.NS': 1600, 'TATAMOTORS.NS': 1000, 'ITC.NS': 430, 'ICICIBANK.NS': 1080, 'HDFCBANK.NS': 1500, 'SBIN.NS': 790 }[ticker] || 150;
    return Array.from({ length: 30 }, (_, i) => ({
      date: new Date(Date.now() - (29 - i) * 86400000).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      close: +(base * (0.92 + Math.random() * 0.16)).toFixed(2),
      volume: Math.floor(10e5 + Math.random() * 60e5),
    }));
  }
};

const MOCK = {
  ...DEFAULT_MOCK,
  load() {
    try {
      const saved = localStorage.getItem('stockiq_mock_state');
      if (!saved) return;
      const parsed = JSON.parse(saved);
      // Only override defaults if the loaded data is non-empty
      if (parsed.stocks && parsed.stocks.length > 0) this.stocks = parsed.stocks;
      if (parsed.predictions && Object.keys(parsed.predictions).length > 0) this.predictions = parsed.predictions;
      if (parsed.watchlist && Array.isArray(parsed.watchlist)) this.watchlist = parsed.watchlist;
      if (parsed.portfolio && Array.isArray(parsed.portfolio)) this.portfolio = parsed.portfolio;
    } catch(e) {
      // Corrupted localStorage — clear it and use defaults
      console.warn('StockIQ: localStorage parse error, resetting to defaults:', e);
      localStorage.removeItem('stockiq_mock_state');
    }
  },
  save() {
    localStorage.setItem('stockiq_mock_state', JSON.stringify({
      stocks: this.stocks,
      predictions: this.predictions,
      watchlist: this.watchlist,
      portfolio: this.portfolio
    }));
  },
  reset() {
    localStorage.removeItem('stockiq_mock_state');
    Object.assign(this, { ...DEFAULT_MOCK });
  }
};

/* ── Mock state version guardian ── */
const MOCK_VERSION = '3.0.0';
(function() {
  const storedVersion = localStorage.getItem('stockiq_v');
  if (storedVersion !== MOCK_VERSION) {
    // Clear ALL stale state from previous app versions
    localStorage.removeItem('stockiq_mock_state');
    localStorage.setItem('stockiq_v', MOCK_VERSION);
    console.log('StockIQ: cleared stale data, using fresh defaults (v' + MOCK_VERSION + ')');
  }
})();

// Auto-load state on every page
MOCK.load();

/* ── Modal helpers ── */
function openModal(id){ document.getElementById(id)?.classList.remove('hidden'); }
function closeModal(id){ document.getElementById(id)?.classList.add('hidden'); }
document.addEventListener('click',e=>{ if(e.target.classList.contains('modal-overlay')) e.target.classList.add('hidden'); });
