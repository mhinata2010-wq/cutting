export const MAP_STYLE='https://tiles.openfreemap.org/styles/liberty';
export const MAP_CENTER=[134.3445,33.9757];
export class CommunityMap {
  constructor({container,status,onSelect,onLocation,style=MAP_STYLE}) {
    this.style=style;this.container=container;this.status=status;this.onSelect=onSelect;this.onLocation=onLocation;
    this.markers=[];this.destroyed=false;this.timer=null;this.attempt=0;
  }
  start() {
    const gl=window.maplibregl;
    if(!gl){this.show('error','地図ライブラリを読み込めませんでした。再試行してください。');return}
    this.show('loading','神山町の地図を読み込み中…');
    try {
      this.map=new gl.Map({container:this.container,style:this.style,center:MAP_CENTER,zoom:12.2,attributionControl:false});
      this.map.addControl(new gl.AttributionControl({compact:false}),'bottom-right');
      this.map.addControl(new gl.NavigationControl({showCompass:false}),'bottom-left');
      this.map.on('load',()=>{this.ready=true;this.show('ready','');clearTimeout(this.timer)});
      this.map.on('idle',()=>{if(this.map?.isStyleLoaded()){this.ready=true;this.show('ready','');clearTimeout(this.timer)}});
      this.map.on('error',()=>{this.show('error','地図データを読み込めません。募集一覧は引き続き利用できます。')});
      this.timer=setTimeout(()=>{if(!this.ready)this.show('error','地図の読み込みに時間がかかっています。通信状況を確認して再試行してください。')},20000);
    }catch {this.show('error','この環境では地図を開始できませんでした。再試行、または募集一覧をご利用ください。')}
  }
  show(kind,message){if(this.destroyed)return;this.status.dataset.state=kind;this.status.hidden=kind==='ready';this.status.querySelector('[data-map-message]').textContent=message;this.status.querySelector('button').hidden=kind!=='error';this.container.dataset.state=kind}
  retry(){this.stop();this.destroyed=false;this.ready=false;this.start();if(this.rows)this.update(this.rows,this.selected)}
  update(rows,selected){this.rows=rows;this.selected=selected;this.markers.forEach(m=>m.remove());this.markers=[];if(!this.map)return;for(const row of rows){const el=document.createElement('button');el.className='map-marker'+(row.id===selected?' selected':'')+(row.status==='closed'?' closed':'');el.type='button';el.setAttribute('aria-label',row.name+'の募集ピン');el.setAttribute('aria-pressed',String(row.id===selected));el.innerHTML='<span class="pin"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 3C8 1 2 8 5 15s14 7 15-12ZM4 21 16 8"/></svg></span>';el.onclick=()=>this.onSelect(row.id);this.markers.push(new window.maplibregl.Marker({element:el,anchor:'bottom'}).setLngLat(row.position).addTo(this.map))}}
  focus(id){const row=this.rows?.find(r=>r.id===id);if(row&&this.map)this.map.flyTo({center:row.position,zoom:14,duration:window.matchMedia('(prefers-reduced-motion: reduce)').matches?0:500})}
  locate(){if(!navigator.geolocation){this.onLocation('位置情報に対応していません。神山町の地図を利用できます。');return}this.onLocation('位置情報の許可をブラウザで確認してください。');const attempt=++this.attempt;navigator.geolocation.getCurrentPosition(pos=>{if(this.destroyed||attempt!==this.attempt)return;const coords=[pos.coords.longitude,pos.coords.latitude];if(!this.map)return;this.locationMarker?.remove();const point=document.createElement('span');point.className='my-location';point.setAttribute('aria-label','現在地');this.locationMarker=new window.maplibregl.Marker({element:point}).setLngLat(coords).addTo(this.map);this.map.flyTo({center:coords,zoom:14,duration:0});this.onLocation('現在地を表示しました。位置情報はアプリに保存せず、他の利用者には公開しません。')},err=>{if(this.destroyed||attempt!==this.attempt)return;this.onLocation(err.code===1?'位置情報は許可されませんでした。神山町の地図はそのまま使えます。':'現在地を取得できませんでした。神山町の地図はそのまま使えます。')},{enableHighAccuracy:false,timeout:10000,maximumAge:60000})}
  resize(){this.map?.resize()}
  stop(){clearTimeout(this.timer);this.markers.forEach(m=>m.remove());this.markers=[];this.locationMarker?.remove();this.locationMarker=null;this.map?.remove();this.map=null;this.attempt++}
  destroy(){this.destroyed=true;this.stop()}
}
