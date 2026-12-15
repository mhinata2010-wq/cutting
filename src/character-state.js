import {CHARACTER_STATES} from './character-design.js';
export const CHARACTER_EVENTS = Object.freeze({
  welcome:'greeting',neutral:'idle',thanks:'happy',recordViewed:'happy',discovered:'discover',
  loading:'thinking',rest:'rest',syncStarted:'syncing',syncSucceeded:'happy',
  communicationFailed:'error',recovered:'idle'
});
/** Presentation-only state. No points, duration, streak, or activity thresholds enter this reducer. */
export function reduceCharacter(current,event) {
  if(!CHARACTER_STATES.includes(current))throw new RangeError('Unknown character state');
  return CHARACTER_EVENTS[event] || current;
}
export class CharacterState {
  constructor(initial='idle') {if(!CHARACTER_STATES.includes(initial))throw new RangeError('Unknown character state');this.value=initial;this.listeners=new Set()}
  send(event) {const next=reduceCharacter(this.value,event);if(next!==this.value){this.value=next;for(const listener of this.listeners)listener(next)}return this.value}
  subscribe(listener){this.listeners.add(listener);return ()=>this.listeners.delete(listener)}
}
