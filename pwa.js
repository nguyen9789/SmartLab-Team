'use strict';
(() => {
  let installEvent=null;
  window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installEvent=e;});
  window.addEventListener('appinstalled',()=>{installEvent=null;});
  const standalone=()=>window.matchMedia('(display-mode: standalone)').matches || navigator.standalone===true;
  function guide(title,content){
    const existing=document.getElementById('smartlab-pwa-dialog');
    if(existing)existing.remove();
    const d=document.createElement('dialog');
    d.id='smartlab-pwa-dialog';d.className='pwa-dialog';
    d.setAttribute('aria-labelledby','smartlab-pwa-title');
    d.innerHTML='<h2 id="smartlab-pwa-title">'+title+'</h2>'+content+'<button type="button" class="secondary">Đóng</button>';
    d.querySelector('button').addEventListener('click',()=>d.close());
    d.addEventListener('close',()=>d.remove(),{once:true});
    document.body.append(d);d.showModal();
  }
  const steps='<p><strong>Android – Chrome:</strong> mở menu ⋮, chọn “Cài đặt ứng dụng” hoặc “Thêm vào màn hình chính”.</p><p><strong>iPhone/iPad – Safari:</strong> nhấn Chia sẻ, chọn “Thêm vào MH chính”, rồi xác nhận Thêm. Nếu có tùy chọn “Mở dưới dạng ứng dụng web”, hãy bật lên.</p><p><strong>Máy tính – Chrome/Edge:</strong> dùng biểu tượng cài đặt trên thanh địa chỉ hoặc tìm mục Cài đặt ứng dụng trong menu.</p><p class="muted">SmartLab cần Internet để đăng nhập, báo sự cố và đồng bộ dữ liệu.</p>';
  window.smartLabInstall=async()=>{
    if(standalone()){guide('SmartLab đã được cài đặt','<p>Cô đang mở ứng dụng ở chế độ độc lập.</p>');return;}
    if(installEvent){
      const prompt=installEvent;installEvent=null;
      try{await prompt.prompt();const result=await prompt.userChoice;if(result.outcome==='accepted')return;}catch(e){console.warn('SmartLab install:',e);}
    }
    guide('Cài SmartLab lên thiết bị',steps);
  };
  if('serviceWorker' in navigator && window.isSecureContext){
    window.addEventListener('load',()=>{
      navigator.serviceWorker.register('./sw.js',{scope:'./'}).catch(e=>console.warn('SmartLab PWA:',e));
    });
  }
})();
