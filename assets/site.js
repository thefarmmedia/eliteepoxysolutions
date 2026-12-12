
(function(){
  'use strict';
  const menu = document.querySelector('#menu-button');
  const nav = document.querySelector('#site-nav');
  if (nav && menu) {
    const triggers = nav.querySelectorAll('.nav-item > button');
    const compact = matchMedia('(max-width:1050px)');
    function expand(active) {
      for (const button of triggers) button.setAttribute('aria-expanded', String(button === active));
    }
    function toggleMenu(open) {
      menu.setAttribute('aria-expanded', String(open));
      menu.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
      nav.classList.toggle('open', open);
      expand(null);
    }
    menu.addEventListener('click', () => toggleMenu(!nav.classList.contains('open')));
    for (const button of triggers) {
      const item = button.parentElement;
      let hovered = false;
      button.addEventListener('click', () => {
        expand(hovered || button.getAttribute('aria-expanded') !== 'true' ? button : null);
        hovered = false;
      });
      item.addEventListener('pointerenter', e => {
        if (!compact.matches && e.pointerType === 'mouse') {
          expand(button);
          hovered = true;
        }
      });
      item.addEventListener('pointerleave', () => {
        if (!compact.matches && !item.matches(':focus-within')) expand(null);
        hovered = false;
      });
      item.addEventListener('focusout', e => {
        if (!compact.matches && !item.contains(e.relatedTarget)) button.setAttribute('aria-expanded', 'false');
      });
    }
    function dismiss(e) {
      if (!nav.contains(e.target) && !menu.contains(e.target)) toggleMenu(false);
    }
    nav.addEventListener('click', e => { if (e.target.closest('a')) toggleMenu(false); });
    document.addEventListener('click', dismiss);
    document.addEventListener('focusin', dismiss);
    document.addEventListener('keydown', e => {
      if (e.key !== 'Escape') return;
      const active = nav.querySelector('button[aria-expanded=true]');
      if (active) { expand(null); active.focus(); }
      else if (nav.classList.contains('open')) { toggleMenu(false); menu.focus(); }
    });
    compact.addEventListener('change', () => toggleMenu(false));
  }

  // Leave the submit button and confirmation clear of the fixed mobile bar.
  const dock = document.querySelector('.sticky-mobile');
  if (dock && 'IntersectionObserver' in window) {
    const visible = new Set();
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.isIntersecting) visible.add(entry.target);
        else visible.delete(entry.target);
      }
      dock.hidden = visible.size > 0;
    }, {rootMargin: '-68px 0px 0px'});
    document.querySelectorAll('main form button[type=submit], #estimate-continue, [data-form-status]').forEach(el => observer.observe(el));
  }

  const comparison = document.querySelector('.floor-comparison');
  if (comparison) {
    const slider = comparison.querySelector('input');
    slider.addEventListener('input', () => {
      comparison.style.setProperty('--split', slider.value + '%');
      slider.setAttribute('aria-valuetext', slider.value + '% before, ' + (100-slider.value) + '% after');
    });
  }

  const lightbox = document.querySelector('.lightbox');
  if (lightbox) {
    const pictures = [...document.querySelectorAll('[data-gallery-image]')];
    const image = lightbox.querySelector('img');
    const count = lightbox.querySelector('output');
    let index;
    function show(i) {
      index = (i + pictures.length) % pictures.length;
      image.src = pictures[index].dataset.galleryImage;
      image.alt = pictures[index].querySelector('img').alt;
      count.value = (index + 1) + ' / ' + pictures.length;
    }
    pictures.forEach((picture, i) => picture.addEventListener('click', () => {
      show(i);
      lightbox.showModal();
    }));
    lightbox.querySelector('.lightbox-close').addEventListener('click', () => lightbox.close());
    lightbox.addEventListener('click', e => { if (e.target === lightbox) lightbox.close(); });
    lightbox.querySelector('.previous').addEventListener('click', () => show(index - 1));
    lightbox.querySelector('.next').addEventListener('click', () => show(index + 1));
    lightbox.addEventListener('keydown', e => {
      if (e.key === 'ArrowLeft') show(index - 1);
      if (e.key === 'ArrowRight') show(index + 1);
    });
    let start;
    image.addEventListener('touchstart', e => { start = e.touches.length === 1 ? e.touches[0] : null; });
    image.addEventListener('touchend', e => {
      if (!start) return;
      const dx = e.changedTouches[0].clientX - start.clientX;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(e.changedTouches[0].clientY - start.clientY)) show(dx < 0 ? index+1 : index-1);
      start = null;
    });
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
    const message = form.querySelector('#contact-lead-message');
    const sample = new URLSearchParams(location.search).get('sample');
    if (message && !message.value && sample && sample.length <= 80) {
      message.value = 'I’d like to see a sample of ' + sample + '. ';
    }
    form.addEventListener('submit',async function(e){
      e.preventDefault();var submit=form.querySelector('[type=submit]');var status=form.querySelector('[data-form-status]');
      if(!form.reportValidity())return;
      var originalLabel=Array.from(submit.childNodes);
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
        submit.replaceChildren(...originalLabel);
      }
    });
  });
})();
