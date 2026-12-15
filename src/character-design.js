/** Original expressions, authored for CUTTING. Body pixels are shared, never recolored. */
export const CHARACTER_INK = '#3b326f';
export const CHARACTER_STATES = ['idle','greeting','happy','discover','thinking','rest','syncing','error'];
export const CHARACTER_DESIGNS = {
  idle: {label:'そっと寄り添う',brows:['M408 414 C425 403 445 403 459 411','M577 411 C593 403 612 404 627 414'],eyes:['M433 457 C422 455 420 503 432 504 C445 505 447 458 433 457Z','M601 457 C589 456 587 503 600 504 C613 504 615 458 601 457Z'],mouth:'M479 552 C494 571 522 575 543 552 C546 548 552 552 549 558 C531 587 491 588 473 560 C469 554 474 548 479 552Z'},
  greeting: {label:'おかえりなさい',brows:['M401 397 C420 383 443 385 458 396','M577 397 C596 383 618 385 632 399'],eyes:['M411 484 C417 451 444 450 455 478','M577 479 C587 449 615 451 623 485'],mouth:'M477 543 C493 555 529 557 546 542 C550 568 537 591 513 590 C490 591 477 571 477 543Z'},
  happy: {label:'ありがとう、うれしいね',brows:['M405 409 C421 401 445 401 459 407','M576 407 C593 400 615 401 630 410'],eyes:['M408 482 C422 450 447 449 462 478','M573 478 C587 448 612 450 628 483'],mouth:'M472 542 C496 562 532 560 555 542 C551 572 537 596 512 596 C488 595 476 573 472 542Z'},
  discover: {label:'地域の活動を見つけたよ',brows:['M404 392 C420 377 444 377 461 390','M577 410 C594 398 616 399 632 411'],eyes:['M430 451 C411 447 409 508 430 510 C452 513 453 452 430 451Z','M602 456 C583 452 581 509 602 511 C623 513 624 458 602 456Z'],mouth:'M506 550 C485 549 481 581 502 587 C524 594 541 564 522 553 C518 551 513 550 506 550Z'},
  thinking: {label:'ゆっくり確認中',brows:['M404 408 C423 395 443 396 460 408','M577 392 C595 381 616 383 633 397'],eyes:['M420 466 C405 462 402 504 417 506 C433 508 436 469 420 466Z','M588 466 C574 462 570 504 586 506 C602 508 604 469 588 466Z'],mouth:'M486 565 C502 559 519 559 534 564'},
  rest: {label:'ひと休みしよう',brows:['M405 425 C424 417 443 418 460 424','M576 424 C595 418 615 417 633 425'],eyes:['M407 478 C424 496 444 497 462 479','M574 479 C590 497 612 496 630 478'],mouth:'M488 554 C504 566 523 566 539 553'},
  syncing: {label:'活動記録をつないでいるよ',brows:['M405 409 C425 400 444 400 460 409','M576 409 C594 399 615 401 632 410'],eyes:['M431 455 C418 454 418 501 430 503 C443 505 445 457 431 455Z','M600 455 C588 454 587 501 600 503 C613 505 614 457 600 455Z'],mouth:'M486 554 C501 565 522 566 538 554'},
  error: {label:'通信を確認しよう。ゆっくりで大丈夫',brows:['M403 416 C423 415 443 405 459 397','M577 397 C594 405 614 415 634 416'],eyes:['M433 460 C421 458 418 504 431 506 C444 508 447 462 433 460Z','M602 460 C589 458 586 504 599 506 C613 508 616 462 602 460Z'],mouth:'M489 566 C504 561 521 561 536 566'}
};
export function faceMarkup(state='idle') {
  const d=CHARACTER_DESIGNS[state];
  if(!d)throw new RangeError('Unknown character state');
  const path=(p,extra='')=>`<path d="${p}" ${extra}/>`;
  return `<svg viewBox="0 0 1024 1024" xmlns="http://www.w3.org/2000/svg" class="character-face" aria-hidden="true"><g transform="translate(512 505) scale(1.45) translate(-512 -505)" fill="none" stroke="${CHARACTER_INK}" stroke-width="17" stroke-linecap="round" stroke-linejoin="round"><g class="character-brows">${d.brows.map(p=>path(p)).join('')}</g><g class="character-eyes" ${state==='rest'?'data-closed="true"':''}>${d.eyes.map(p=>path(p,p.endsWith('Z')?`fill="${CHARACTER_INK}" stroke="none"`:'stroke-width="25"')).join('')}</g><g class="character-mouth">${path(d.mouth,d.mouth.endsWith('Z')?`fill="${CHARACTER_INK}" stroke="none"`:'stroke-width="15"')}</g></g></svg>`;
}
export function characterSVG(bodyDataUrl,state) {
  const face=faceMarkup(state).replace(/^<svg[^>]*>/,'').replace(/<\/svg>$/,'');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1254" height="1254" viewBox="0 0 1024 1024"><image width="1024" height="1024" href="${bodyDataUrl}"/>${face}</svg>`;
}
