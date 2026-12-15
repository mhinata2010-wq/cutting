import {CHARACTER_DESIGNS,faceMarkup} from './character-design.js';
import {CharacterState} from './character-state.js';
/** Preserved DOM node: app rerenders do not restart floats, blinks, or expressions. */
export class CharacterPresenter {
  constructor() {
    this.state=new CharacterState();this.timer=null;this.serial=0;
    this.element=document.createElement('div');this.element.className='character-stage';this.element.dataset.characterState='idle';this.element.setAttribute('role','img');
    this.element.innerHTML='<div class="character-float"><div class="character-art"><img class="character-body" src="./assets/characters/body.webp" width="1254" height="1254" alt="" decoding="async" draggable="false"><div class="character-expressions"></div></div></div>';
    this.element.querySelector('img').onerror=()=>{this.element.dataset.assetError='true';this.element.setAttribute('aria-label','キャラクター素材を読み込めませんでした');this.element.insertAdjacentHTML('beforeend','<span class="character-asset-error">キャラクターを読み込めませんでした</span>')};
    this.unsubscribe=this.state.subscribe(value=>this.paint(value));this.paint('idle');
  }
  mount(slot){if(slot)slot.append(this.element)}
  send(event,{duration=0}={}){clearTimeout(this.timer);this.state.send(event);if(duration>0)this.timer=setTimeout(()=>this.state.send('neutral'),duration)}
  paint(value){
    const design=CHARACTER_DESIGNS[value];this.element.dataset.characterState=value;this.element.setAttribute('aria-label',`地域のキャラクター「こより」：${design.label}`);
    const host=this.element.querySelector('.character-expressions');
    const old=host.querySelector('.is-visible');const layer=document.createElement('div');layer.className='character-face-layer';layer.innerHTML=faceMarkup(value);host.append(layer);
    const serial=++this.serial;requestAnimationFrame(()=>{if(serial!==this.serial)return;old?.classList.remove('is-visible');layer.classList.add('is-visible')});
    setTimeout(()=>{if(!layer.isConnected)return;[...host.children].filter(child=>child!==layer&&!child.classList.contains('is-visible')).forEach(child=>child.remove())},650);
  }
  destroy(){clearTimeout(this.timer);this.unsubscribe();this.element.remove()}
}
