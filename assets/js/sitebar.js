(function(){
  var bar=document.getElementById('dvsb');if(!bar)return;
  var ham=bar.querySelector('.dvsb-ham'),dd=bar.querySelector('.dvsb-dd'),tg=bar.querySelector('.dvsb-dd-t');
  if(ham)ham.addEventListener('click',function(){var o=bar.classList.toggle('open');ham.setAttribute('aria-expanded',String(o));});
  if(tg&&dd)tg.addEventListener('click',function(e){
    if(window.matchMedia('(max-width:860px)').matches)return; // mobile: Training link goes straight to the page
    if(!dd.classList.contains('open')&&'ontouchstart' in window){e.preventDefault();dd.classList.add('open');tg.setAttribute('aria-expanded','true');}
  });
  document.addEventListener('click',function(e){if(dd&&!dd.contains(e.target)){dd.classList.remove('open');if(tg)tg.setAttribute('aria-expanded','false');}});
  document.addEventListener('keydown',function(e){if(e.key==='Escape'){bar.classList.remove('open');if(dd)dd.classList.remove('open');}});
})();
