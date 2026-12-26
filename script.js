const TURTLES=[
{name:'Emerald',emoji:'🐢',color:'#22c55e',speed:1.00,odds:3.2},
{name:'Ruby',emoji:'🐢',color:'#ef4444',speed:.96,odds:3.8},
{name:'Sapphire',emoji:'🐢',color:'#38bdf8',speed:1.04,odds:2.9},
{name:'Goldie',emoji:'🐢',color:'#facc15',speed:.92,odds:4.4},
{name:'Violet',emoji:'🐢',color:'#a78bfa',speed:.99,odds:3.4},
{name:'Coral',emoji:'🐢',color:'#fb7185',speed:.94,odds:4.0}];
const $=id=>document.getElementById(id);
let coins=+localStorage.getItem('fbg_coins')||1000, racing=false, sound=false, audioCtx=null;
let history=JSON.parse(localStorage.getItem('fbg_history')||'[]');
let board=JSON.parse(localStorage.getItem('fbg_board')||'{}');
function save(){localStorage.setItem('fbg_coins',coins);localStorage.setItem('fbg_history',JSON.stringify(history.slice(0,20)));localStorage.setItem('fbg_board',JSON.stringify(board));$('coins').textContent=coins}
function beep(f=660,d=.12){if(!sound)return;audioCtx??=new (window.AudioContext||window.webkitAudioContext)();const o=audioCtx.createOscillator(),g=audioCtx.createGain();o.frequency.value=f;o.connect(g);g.connect(audioCtx.destination);g.gain.setValueAtTime(.12,audioCtx.currentTime);g.gain.exponentialRampToValueAtTime(.001,audioCtx.currentTime+d);o.start();o.stop(audioCtx.currentTime+d)}
$('soundBtn').onclick=()=>{sound=!sound;$('soundBtn').textContent=sound?'🔊 Sound on':'🔇 Sound off';$('soundBtn').setAttribute('aria-pressed',sound);beep(880)};
function renderTrack(pos=TURTLES.map(()=>0),winner=-1){
 $('track').innerHTML=TURTLES.map((t,i)=>`<div class="lane ${i===winner?'winner':''}"><span class="lane-label" style="color:${t.color}">${t.name} · ${t.odds}x</span><span class="turtle" style="left:calc(${pos[i]}% - ${pos[i]*0.55}px)">${t.emoji}</span></div>`).join('');
}
function renderMeta(){
 $('pick').innerHTML=TURTLES.map((t,i)=>`<option value="${i}">${t.name} — ${t.odds}x odds</option>`).join('');
 updateOdds();renderTrack();save();
 $('history').innerHTML=history.length?history.map(h=>`<li>${h.date}: ${h.winner} won · pick ${h.pick} · ${h.delta>=0?'+':''}${h.delta} coins</li>`).join(''):'<li>No races yet.</li>';
 const rows=Object.entries(board).sort((a,b)=>b[1]-a[1]);
 $('board').innerHTML=rows.length?rows.map(([n,w])=>`<li>${n}: ${w} win${w>1?'s':''}</li>`).join(''):'<li>No wins recorded yet.</li>';
}
function updateOdds(){const t=TURTLES[+$('pick').value||0],s=+$('stake').value||0;
 $('oddsBox').innerHTML=`<strong>${t.name}</strong> at <strong>${t.odds}x</strong><br>Win payout: <strong>${Math.round(s*t.odds)} demo coins</strong><br><small>Implied chance ≈ ${Math.round(100/t.odds)}%. Demo coins have no cash value.</small>`}
$('pick').onchange=updateOdds;$('stake').oninput=updateOdds;
$('resetCoins').onclick=()=>{coins=1000;save()};
$('clearHistory').onclick=()=>{history=[];board={};renderMeta()};
async function sha(text){const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(text));return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('')}
$('raceBtn').onclick=async()=>{
 if(racing)return;const stake=Math.min(1000,Math.max(10,+$('stake').value||100));
 if(stake>coins){$('result').textContent='Not enough demo coins. Reset coins or lower the stake.';return}
 racing=true;$('raceBtn').disabled=true;coins-=stake;save();
 const seed=crypto.randomUUID(),hash=await sha(seed);
 $('fairBox').textContent='Pre-race seed hash: '+hash;
 for(const n of [3,2,1,'GO!']){$('countdown').textContent=n;$('countdown').classList.remove('hidden');beep(n==='GO!'?990:520,.16);await new Promise(r=>setTimeout(r,650))}
 $('countdown').classList.add('hidden');
 const pos=TURTLES.map(()=>0);let winner=-1;const start=performance.now();
 await new Promise(done=>{function frame(now){
   TURTLES.forEach((t,i)=>{pos[i]+= (Math.random()*1.45+.35)*t.speed; if(pos[i]>=96&&winner<0)winner=i});
   renderTrack(pos.map(p=>Math.min(p,96)));
   if(winner>=0||now-start>14000)return done();requestAnimationFrame(frame)}requestAnimationFrame(frame)});
 // photo finish pause
 $('result').textContent='📸 Photo finish… checking the line…';beep(740,.2);await new Promise(r=>setTimeout(r,900));
 renderTrack(pos.map(p=>Math.min(p,96)),winner);
 const pick=+$('pick').value,won=pick===winner,payout=won?Math.round(stake*TURTLES[pick].odds):0;
 coins+=payout;board[TURTLES[winner].name]=(board[TURTLES[winner].name]||0)+1;
 history.unshift({date:new Date().toLocaleString(),winner:TURTLES[winner].name,pick:TURTLES[pick].name,delta:payout-stake});
 $('result').innerHTML=won?`🏆 <strong>${TURTLES[winner].name}</strong> wins. You picked right and received <strong>${payout} demo coins</strong>.`:`🏁 <strong>${TURTLES[winner].name}</strong> wins. Your pick was ${TURTLES[pick].name}, so no payout this race.`;
 $('fairBox').textContent=`Revealed seed: ${seed} · Hash: ${hash}`;
 beep(won?1180:330,.3);racing=false;$('raceBtn').disabled=false;renderMeta();
};
renderMeta();

/* ---------- Multi-wallet connect: EIP-6963 + injected fallback ---------- */
const CORE={chainId:'0x45c',chainName:'Core Blockchain Mainnet',nativeCurrency:{name:'CORE',symbol:'CORE',decimals:18},rpcUrls:['https://rpc.coredao.org'],blockExplorerUrls:['https://scan.coredao.org']};
const wallets=new Map();let active=null; // {provider, info, account}
function addWallet(info,provider){if(!provider)return;const key=info.uuid||info.rdns||info.name;if(!wallets.has(key))wallets.set(key,{info,provider});renderWalletList()}
window.addEventListener('eip6963:announceProvider',e=>addWallet(e.detail.info,e.detail.provider));
window.dispatchEvent(new Event('eip6963:requestProvider'));
function injectedWallets(){
 const eth=window.ethereum;if(!eth)return;
 const list=eth.providers?.length?eth.providers:[eth];
 list.forEach(p=>{
  const name=p.isMetaMask?'MetaMask':p.isCoinbaseWallet?'Coinbase Wallet':p.isTrust?'Trust Wallet':p.isRabby?'Rabby':p.isOkxWallet||window.okxwallet?'OKX Wallet':'Browser wallet';
  addWallet({name,rdns:name.toLowerCase().replace(/\s+/g,'.'),icon:''},p)});
 if(window.okxwallet)addWallet({name:'OKX Wallet',rdns:'okx',icon:''},window.okxwallet);
}
setTimeout(injectedWallets,300);
function renderWalletList(){
 const list=[...wallets.values()];
 $('noWallet').classList.toggle('hidden',list.length>0);
 $('walletList').innerHTML=list.map((w,i)=>`<button class="wallet-option" data-i="${i}">${w.info.icon?`<img src="${w.info.icon}" alt="">`:'👛'}<span><strong>${w.info.name}</strong><small>Connect with ${w.info.name}</small></span></button>`).join('');
 document.querySelectorAll('.wallet-option').forEach(btn=>btn.onclick=()=>connectWallet(list[+btn.dataset.i]));
}
$('connectBtn').onclick=()=>{injectedWallets();renderWalletList();$('walletModal').classList.remove('hidden')};
$('closeModal').onclick=()=>$('walletModal').classList.add('hidden');
$('walletModal').addEventListener('click',e=>{if(e.target.id==='walletModal')$('walletModal').classList.add('hidden')});
const short=a=>a.slice(0,6)+'…'+a.slice(-4);
async function connectWallet(w){
 try{
  const accounts=await w.provider.request({method:'eth_requestAccounts'});
  active={...w,account:accounts[0]};
  w.provider.on?.('accountsChanged',a=>{if(!a.length)disconnect();else{active.account=a[0];showWallet()}});
  w.provider.on?.('chainChanged',showWallet);
  $('walletModal').classList.add('hidden');await showWallet();
 }catch(e){alert(e?.message||'Wallet connection was cancelled. You can still play free practice.')}
}
async function showWallet(){
 if(!active)return;
 const [chainId,balHex]=await Promise.all([
  active.provider.request({method:'eth_chainId'}),
  active.provider.request({method:'eth_getBalance',params:[active.account,'latest']}).catch(()=>'0x0')]);
 const bal=(Number(BigInt(balHex))/1e18).toFixed(4);
 const net=chainId===CORE.chainId?'Core Blockchain Mainnet':'Chain '+parseInt(chainId,16);
 $('connectBtn').textContent='👛 '+short(active.account);
 $('walletBar').classList.remove('hidden');
 $('walletBar').innerHTML=`<span>Connected with <strong>${active.info.name}</strong>: ${short(active.account)}</span><span>Network: <strong>${net}</strong></span><span>Balance: <strong>${bal}</strong> native</span>
 ${chainId!==CORE.chainId?'<button id="switchCore" class="primary small">Switch to Core</button>':''}
 <button id="disconnectBtn" class="ghost small">Disconnect</button>`;
 $('disconnectBtn').onclick=disconnect;
 const sw=$('switchCore');if(sw)sw.onclick=switchToCore;
}
async function switchToCore(){
 try{await active.provider.request({method:'wallet_switchEthereumChain',params:[{chainId:CORE.chainId}]})}
 catch(e){if(e.code===4902)await active.provider.request({method:'wallet_addEthereumChain',params:[CORE]});else alert(e.message||'Network switch cancelled')}
 showWallet();
}
function disconnect(){active=null;$('connectBtn').textContent='Connect wallet';$('walletBar').classList.add('hidden');$('walletBar').innerHTML=''}
