
(function(){
  'use strict';
  var menu=document.getElementById('menu-button'), nav=document.getElementById('site-nav');
  if(menu&&nav){
    menu.addEventListener('click',function(){var open=nav.classList.toggle('open');menu.setAttribute('aria-expanded',String(open));menu.textContent=open?'✕':'☰';});
    nav.addEventListener('click',function(event){
      if(nav.classList.contains('open')&&event.target.closest('a[href^="#"]'))menu.click();
    });
  }
  var lightbox=document.querySelector('.lightbox');
  if(lightbox){
    var lbimg=lightbox.querySelector('img');
    document.querySelectorAll('[data-gallery-image]').forEach(function(button){
      button.addEventListener('click',function(){lbimg.src=button.getAttribute('data-gallery-image');lbimg.alt=button.querySelector('img')?.alt||'Project photograph';lightbox.classList.add('open');document.body.style.overflow='hidden';lightbox.querySelector('button').focus();});
    });
    function close(){lightbox.classList.remove('open');lbimg.removeAttribute('src');document.body.style.overflow='';}
    lightbox.querySelector('button').addEventListener('click',close);
    lightbox.addEventListener('click',function(e){if(e.target===lightbox)close();});
    document.addEventListener('keydown',function(e){if(e.key==='Escape'&&lightbox.classList.contains('open'))close();});
  }
  var load=document.getElementById('gallery-more');
  if(load){var imgs=[].slice.call(document.querySelectorAll('.gallery-item'));var visible=24;function paint(){imgs.forEach(function(item,index){item.hidden=index>=visible;});load.hidden=visible>=imgs.length;}paint();load.addEventListener('click',function(){visible+=24;paint();});}
  document.querySelectorAll('form[data-async-lead]').forEach(function(form){
    var serviceField=form.querySelector('select[name="service"]');
    if(serviceField){
      var requestedService=new URLSearchParams(window.location.search).get('service');
      if(Array.from(serviceField.options).some(function(option){return option.value===requestedService;})){
        serviceField.value=requestedService;
      }
    }
    form.addEventListener('submit',async function(e){
      e.preventDefault();var submit=form.querySelector('[type=submit]');var status=form.querySelector('[data-form-status]');
      if(!form.reportValidity())return;
      var originalLabel=submit.textContent;
      submit.disabled=true;
      submit.textContent='Sending...';
      status.textContent='';
      try{
        var body=new URLSearchParams(new FormData(form));
        body.set('form-name',form.getAttribute('name'));
        var result=await fetch('/',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:body.toString()});
        if(!result.ok)throw new Error('Submission unavailable');
        status.className='lead-success';
        status.textContent='Thanks — your request has been submitted. We will follow up soon.';
        form.reset();
      }catch(err){
        status.className='lead-error';
        status.textContent='Your message could not be sent. Please try again or call (804) 878-7723.';
      }finally{
        submit.disabled=false;
        submit.textContent=originalLabel;
      }
    });
  });
})();
