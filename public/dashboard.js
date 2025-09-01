// Dev/preview helper: safely attach toolbar handlers if present
;(function(){
  try{
    const log = (msg) => { const el = document.getElementById('logs'); if (el) { el.textContent += (msg+"\n"); } }
    const ids = ['btn-train','btn-optimize','btn-referral','btn-payout','btn-design','btn-simulate','btn-gen-code','btn-review-code']
    ids.forEach(id => { const b = document.getElementById(id); if (b && !b.__wired) { b.__wired = true; b.addEventListener('click', ()=>log(`[toolbar] ${id} clicked`)) } })
  }catch(e){}
})();

