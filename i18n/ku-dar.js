/* Wuxuu tarjumaadda (TARJUMAAD) dul saaraa KULAMADA iyo SUAALAHA. Taariikhaha, foomamka iyo Carabiga aayadaha lama taabto. */
(function(){
 const T=window.TARJUMAAD||{};
 const dul=(x,t)=>{if(!t)return;for(const k in t)x[k]=(k==='aayad'||k==='xigasho')?(x[k]?{...x[k],...t[k]}:x[k]):t[k]};
 (window.KULAMADA||[]).forEach(k=>dul(k,(T.kulamada||{})[k.h+'-'+k.k]));
 (window.SUAALAHA||[]).forEach(q=>dul(q,(T.suaalaha||{})[q.n]));
})();
