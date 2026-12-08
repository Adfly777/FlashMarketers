'use strict';
const colors = ['#f2c45c','#7da7b0','#e68a50','#8aa27c','#d5cdb8'];
const picture = [
[2,2,2,2,2,2,2],
[2,2,1,1,2,2,2],
[2,1,1,1,1,2,2],
[2,2,1,1,2,2,2],
[4,4,4,4,4,4,4],
[4,4,3,3,3,4,4],
[5,3,3,3,3,3,5]
].flat();
const board = document.querySelector('.board');
const palette = document.querySelector('.palette');
const hint = document.querySelector('#hint');
let selected = 1;
let revealed = new Set();
const paintButtons = colors.map((color,index) => {
 const button = document.createElement('button');
 button.type = 'button'; button.className = 'paint';
 button.style.setProperty('--color',color);
 button.textContent = index + 1;
 button.setAttribute('aria-label','Select color ' + (index+1));
 button.setAttribute('aria-pressed',String(index === 0));
 button.addEventListener('click',() => {
  selected = index + 1;
  paintButtons.forEach((item,i) => item.setAttribute('aria-pressed',String(i === index)));
  hint.textContent = 'Tap the blocks marked ' + selected + '.';
 });
 palette.append(button);
 return button;
});
const tiles = picture.map((number,index) => {
 const tile = document.createElement('button');
 tile.type = 'button'; tile.className = 'tile'; tile.textContent = number;
 tile.style.setProperty('--color',colors[number-1]);
 tile.setAttribute('aria-label','Block ' + (index+1) + ', color ' + number);
 tile.addEventListener('click',() => {
  if(revealed.has(index)) return;
  if(selected !== number){ hint.textContent = 'This block needs color ' + number + '. Choose it below.'; return; }
  revealed.add(index); tile.classList.add('painted');
  tile.setAttribute('aria-label','Block ' + (index+1) + ', revealed');
  document.querySelector('#meter').value = revealed.size;
  document.querySelector('#progress').textContent = Math.round(revealed.size / 49 * 100) + '% revealed';
  hint.textContent = revealed.size === 49 ? 'Your little masterpiece is complete! ✦' : 'A little more color. Keep going!';
 });
 board.append(tile);return tile;
});
document.querySelector('.reset').addEventListener('click',() => {
 revealed = new Set(); selected = 1;
 tiles.forEach((tile,index) => {tile.classList.remove('painted');tile.setAttribute('aria-label','Block ' + (index+1) + ', color ' + picture[index]);});
 paintButtons.forEach((button,index)=>button.setAttribute('aria-pressed',String(index===0)));
 document.querySelector('#meter').value = 0;
 document.querySelector('#progress').textContent = '0% revealed';
 hint.textContent = 'Choose a color. Tap its numbered blocks.';
});