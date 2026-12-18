const font = ['7e66667e606060','3c66667e666666','3e60606060603e','0000003c000000','63777f6b636363','3c66667e666666','63737b6f676363']
function logo(){
 let d=''
 font.forEach((s,i)=>s.match(/../g).forEach((row,y)=>{
 for(let x=0;x<7;x++)if(parseInt(row,16)&(64>>x))d+='M'+(8*i+x)+' '+y+'h1v1h-1Z'
 }))
 return '<path fill="#ef4426" transform="translate(0 .75)" d="'+d+'"/><path fill="#ff9512" transform="translate(0 .4)" d="'+d+'"/><path fill="#ffe328" d="'+d+'"/>'
}
document.querySelector('h1').innerHTML='<svg viewBox="0 0 55 8" shape-rendering="crispEdges">'+logo()+'</svg>'
const colors=['#ff394e','#ff92da','#39ecff','#ffa034']
function ghost(c){
return `<path fill="${c}" d="M5 0h4v1h2v1h1v2h1v2h1v8h-2v-2h-2v1H9v1H5v-1H4v-1H2v2H0V6h1V4h1V2h1V1h2Z"/>`+[1,7].map(x=>`<rect x="${x}" y="4" width="4" height="5" rx="1" fill="white"/><path fill="#2224c7" d="M${x} 6h2v3h-2Z"/>`).join('')
}
document.querySelectorAll('#team article').forEach((el,i)=>{
 el.style.setProperty('--color',colors[i])
 el.insertAdjacentHTML('afterbegin','<svg viewBox="0 0 14 14">'+ghost(colors[i])+'</svg>')
})
document.querySelector('#machine').innerHTML=`
<defs>
<linearGradient id="side" x2="1" y2="1"><stop stop-color="#613df1"/><stop offset=".6" stop-color="#301784"/><stop offset="1" stop-color="#150e43"/></linearGradient>
<linearGradient id="front" x2="0" y2="1"><stop stop-color="#4624aa"/><stop offset=".38" stop-color="#1b1257"/><stop offset="1" stop-color="#0b082a"/></linearGradient>
<radialGradient id="ball" cx=".28" cy=".2" r=".75"><stop stop-color="#fff"/><stop offset=".25" stop-color="#ff5676"/><stop offset="1" stop-color="#b30042"/></radialGradient>
<clipPath id="screen-interior"><rect x="68" y="97" width="223" height="163"/></clipPath>
<g id="maze" fill="none" stroke="#384dff" stroke-width="3">
<path d="M0 50V6Q0 0 6 0H107V23H96V10H65V26H85V39H55V10H10V38H33V50H0M20 20H43V28H20ZM43 39V61H10M68 50H107M54 50V62H90"/></g>
</defs>
<ellipse cx="198" cy="484" rx="173" ry="17" fill="#06041f"/>
<g stroke-linejoin="round" stroke-width="4" stroke="#9971ff">
<path fill="url(#side)" d="M301 15L372 51V447L294 492H272V15Z"/>
<path fill="url(#front)" d="M54 15H314V83L297 94V266L327 309V340L305 356V491H53V354L31 340V309L62 266V94L46 83V15Z"/>
<path fill="#0c0830" stroke="#36deff" d="M47 16H313V82H47Z"/>
<path fill="#0d0832" stroke="#694cff" d="M65 94H294V263H65Z"/>
<path fill="#4a30ac" d="M62 266H297L327 310H31Z"/>
<path fill="#20135a" d="M32 310H326V339H32Z"/>
<path fill="#251365" d="M327 309L371 288V318L327 339Z"/>
</g>
<path d="M333 64V262L356 275V76Z" fill="#251155"/>
<path d="M341 83V249M349 87V253" stroke="#fd4dbb" stroke-width="3"/>
<g transform="translate(75 32) scale(3.8 4.5)">${logo()}</g>
<g clip-path="url(#screen-interior)">
<use href="#maze" x="70" y="101"/><use href="#maze" transform="translate(289 101) scale(-1 1)"/>
<use href="#maze" transform="translate(70 257) scale(1 -1)"/><use href="#maze" transform="translate(289 257) scale(-1 -1)"/>
<g id="screen-hero" transform="translate(101 179) scale(.58) translate(-100 -179)">
<path fill="#ffe021" d="M118 166A21 21 0 1 0 118 192L100 179Z"/>
</g>
${[130,145,160].map(x=>'<circle fill="#ffdfab" cx="'+x+'" cy="179" r="3"/>').join('')}
${colors.map((c,i)=>'<g transform="translate('+(174+i*29)+' 167) scale(1.7)">'+ghost(c)+'</g>').join('')}
</g>
<ellipse fill="#0c0731" cx="105" cy="292" rx="27" ry="8"/>
<path stroke="#d7ccff" stroke-width="8" d="M105 292V266"/>
<circle fill="url(#ball)" cx="105" cy="266" r="16"/>
${['#ff377f','#ffde28','#24e5ff'].map((c,i)=>`<g transform="translate(${205+i*31} ${293-i*4})"><ellipse cy="4" rx="14" ry="7" fill="#12072e"/><ellipse rx="13" ry="6" fill="${c}"/></g>`).join('')}
<path stroke="#fb49c5" d="M44 324H314" stroke-width="4"/>
<rect fill="#0a0824" stroke="#483499" stroke-width="4" x="121" y="360" width="118" height="105" rx="6"/>
${[141,191].map(x=>`<rect x="${x}" y="375" width="28" height="37" fill="#fc335d"/><rect x="${x+10}" y="381" width="8" height="22" fill="#240e40"/>`).join('')}
<path stroke="#37256f" stroke-width="10" d="M142 439H217"/>
`
for(let i=0;i<95;i++){
 const star=document.createElement('span')
 star.style.cssText='left:'+Math.random()*99+'%;top:'+Math.random()*95+'%;animation-delay:-'+Math.random()*4+'s'
 star.textContent=i%7?'▪':'+'
 document.querySelector('.stars').append(star)
}

(() => {
  const form = document.querySelector('.feedback-form');
  const submit = form.querySelector('button[type="submit"]');
  const label = submit.querySelector('span');
  const status = form.querySelector('.feedback-status');
  const fields = form.elements;
  const endpoint = new URL(form.action);
  endpoint.pathname = '/ajax' + endpoint.pathname;
  const localFile = location.protocol === 'file:';
  if (localFile) {
    form.querySelector('#feedback-note').textContent =
      'Для отправки с сайта запусти start.cmd или открой сайт по HTTP/HTTPS.';
  } else if (/^https?:$/.test(location.protocol)) {
    fields._url.value = location.origin + location.pathname;
  }

  const postbox = document.querySelector('.postbox');
  const ink = postbox.querySelectorAll('.ink path');
  function updateLetter() {
    const values = [fields.namedItem('name'), fields.email, fields.message];
    values.forEach((field, i) => ink[i].classList.toggle('written',
      field.validity.valid && Boolean(field.value.trim())));
  }
  window.addEventListener('pageshow', updateLetter);
  function report(kind, text) {
    postbox.classList.toggle('sent', kind === 'ok');
    status.dataset.kind = kind;
    status.textContent = text;
    status.hidden = !text;
  }

  function prepareMessage() {
    const data = new FormData(form);
    const subject = 'PAC-MAN — ' + (data.get('topic') || 'Обратная связь');
    data.set('_subject',subject);
    return data;
  }

  form.addEventListener('input', event => {
    event.target.setCustomValidity('');
    updateLetter();
    if (!submit.disabled) report('', '');
  });

  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (submit.disabled || fields._honey.value) return;
    for (const key of ['name','message']) {
      const field = fields.namedItem(key);
      if (!field.value.trim()) {
        field.setCustomValidity('Заполни поле текстом.');
        field.reportValidity();
        return;
      }
    }
    const data = prepareMessage();
    if (localFile) {
      report('error','Страница открыта с диска. Запусти start.cmd и отправь сообщение из открывшейся вкладки.');
      return;
    }
    submit.disabled = true;
    label.textContent = 'Отправляем…';
    report('', '');
    const controller = new AbortController();
    const slow = setTimeout(()=>report('waiting','Ждём ответ FormSubmit. Не отправляй сообщение повторно.'), 8000);
    const timeout = setTimeout(()=>controller.abort(), 115000);
    try {
      const response = await fetch(endpoint, {
        method:'POST', headers:{Accept:'application/json'},
        body:new URLSearchParams(data),
        signal:controller.signal, referrerPolicy:'strict-origin'
      });
      if (!response.ok) {
        report('error','Ошибка FormSubmit ('+response.status+'). Отправка не подтверждена. Текст остался в форме.');
        return;
      }
      const result = await response.json();
      if (/activat|confirm your email/i.test(result.message || '')) {
        report('error','Сервис запрашивает подтверждение владельца. ');
      } else if (result.success === true || result.success === 'true') {
        report('ok','FormSubmit принял сообщение.');
      } else {
        report('error','FormSubmit не принял сообщение. Проверь поля.');
      }
    } catch {
      report('error','Нет подтверждения от сервиса. Текст остался в форме.');
    } finally {
      clearTimeout(slow);
      clearTimeout(timeout);
      submit.disabled = false;
      label.textContent = 'Отправить сообщение';
    }
  });
})();

const strip='✦　 TOKYO 　/　 1980　　 ◆　　 NAMCO　　 ✦　　 INSERT COIN　　 ◆　　 PLAYER ONE　　 '
document.querySelectorAll('.tape').forEach(t=>t.innerHTML='<div>'+strip.repeat(8)+'</div>')
const observer=new IntersectionObserver(entries=>entries.forEach(e=>{
 if(e.isIntersecting){e.target.classList.add('visible');observer.unobserve(e.target)}
}),{rootMargin:'0px 0px -3% 0px'})
document.querySelectorAll('#about article,#makers article,#history article,details,section:not(#home) h2,form').forEach((el,i)=>{
 el.classList.add('reveal')
 el.style.transitionDelay=(i%3)*70+'ms'
 observer.observe(el)
})
const bar=document.createElement('div')
bar.id='progress'
document.body.append(bar)
function progress(){
 bar.style.transform='scaleX('+scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight)+')'
}
window.addEventListener('scroll',progress,{passive:true})
progress()
const icons=[
'M4 23L6 16L20 2L26 8L12 22Z M7 16L12 21 M17 5L23 11',
'M9 7L1 15L9 23 M21 7L29 15L21 23 M18 3L12 27',
'M9 22V7L25 3V18 M9 12L25 8 M9 22a4 4 0 1 1-8 0a4 4 0 1 1 8 0 M25 18a4 4 0 1 1-8 0a4 4 0 1 1 8 0',
'M6 6H24V24H6Z M12 12H18V18H12Z M11 1V6 M19 1V6 M11 24V29 M19 24V29 M1 11H6 M1 19H6 M24 11H29 M24 19H29']
document.querySelectorAll('.crew article').forEach((a,i)=>{
 a.style.setProperty('--color',[goldColor(),colors[2],colors[1],'#a694ff'][i])
 a.insertAdjacentHTML('afterbegin','<svg viewBox="-2 -2 34 34"><path stroke="currentColor" fill="none" stroke-width="2.4" d="'+icons[i]+'"/></svg>')
})
function goldColor(){return '#ffdf27'}
