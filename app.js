(function(){
  var cfg=document.getElementById('app');
  var base=cfg.getAttribute('data-base');
  var title=cfg.getAttribute('data-title');
  var cols=['#4a90d9','#2e9e5b','#e0679a','#7b61c9','#1fa6a6'];

  function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]});}

  // Tuyết rơi nhẹ: 60 bông, 30 khung hình/giây, dừng khi tab ẩn
  (function(){
    var c=document.getElementById('snowfall');if(!c)return;
    c.style.cssText='position:fixed;left:0;top:0;width:100%;height:100%;pointer-events:none;z-index:0';
    var x=c.getContext('2d'),W,H,F=[],N=60,last=0;
    function rs(){W=c.width=innerWidth;H=c.height=innerHeight}
    rs();addEventListener('resize',rs);
    for(var i=0;i<N;i++)F.push({x:Math.random()*W,y:Math.random()*H,r:1.5+Math.random()*3,s:.4+Math.random()*.9,d:Math.random()*6});
    function f(t){requestAnimationFrame(f);if(document.hidden||t-last<33)return;last=t;
      x.clearRect(0,0,W,H);x.fillStyle='rgba(255,255,255,.9)';x.beginPath();
      for(var i=0;i<N;i++){var p=F[i];p.y+=p.s;p.d+=.02;p.x+=Math.sin(p.d)*.4;
        if(p.y>H+5){p.y=-5;p.x=Math.random()*W}
        x.moveTo(p.x+p.r,p.y);x.arc(p.x,p.y,p.r,0,6.283)}
      x.fill()}
    requestAnimationFrame(f);
  })();

  var root=document.getElementById('days');
  var B=document.body;

  function get(url){return fetch(url,{cache:'no-cache'}).then(function(r){if(!r.ok)throw new Error(url);return r;});}

  get(base+'manifest.json').then(function(r){return r.json();}).then(function(list){
    if(!list.length){root.innerHTML='<p style="text-align:center">Chưa có bản tin nào.</p>';return;}
    return Promise.all(list.map(function(d){
      return get(base+d.id+'.html').then(function(r){return r.text();}).catch(function(){return '';});
    })).then(function(parts){
      root.innerHTML=parts.join('');
      build(list);
    });
  }).catch(function(){
    root.innerHTML='<p style="text-align:center">Chưa tải được nội dung. Tải lại trang sau ít phút.</p>';
  });

  function build(list){
    var days=[].slice.call(root.querySelectorAll('details.day'));
    var head=document.createElement('div');
    head.innerHTML='<h1 class="pg-title">'+esc(title)+'</h1><p class="pg-sub">Bấm vào một ô để xem tin của ngày đó.</p>';
    var nav=document.createElement('div');nav.id='daynav';
    nav.innerHTML='<button id="dayback" type="button">← Tất cả các ngày</button>';
    var grid=document.createElement('div');grid.id='daygrid';
    list.forEach(function(d,i){
      var el=document.getElementById('d-'+d.id);if(!el)return;
      var b=document.createElement('button');b.type='button';b.className='tile';
      b.style.setProperty('--tc',cols[i%cols.length]);
      b.innerHTML='<span class="td">'+esc(d.date)+'</span><span class="th">'+esc(d.head)+'</span>'+(i===0?'<span class="tn">Mới nhất</span>':'');
      b.addEventListener('click',function(){
        days.forEach(function(x){x.classList.remove('sel');});
        el.classList.add('sel');el.open=true;
        B.classList.remove('gridmode');B.classList.add('dayview');
        window.scrollTo(0,0);
      });
      grid.appendChild(b);
    });
    root.parentNode.insertBefore(head,root);
    root.parentNode.insertBefore(nav,root);
    root.parentNode.insertBefore(grid,root);
    B.classList.add('gridmode');
    nav.querySelector('button').addEventListener('click',function(){
      B.classList.remove('dayview');B.classList.add('gridmode');
      days.forEach(function(x){x.classList.remove('sel');});
      window.scrollTo(0,0);
    });
  }
})();
