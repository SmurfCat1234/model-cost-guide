'use strict';
// Keep native selects as the source of truth and as the fallback for no JS.
(() => {
  if (matchMedia('(forced-colors: active)').matches) return;
  const buttons = new Map();
  const list = document.createElement('div');
  list.id = 'choices';
  list.role = 'listbox';
  list.hidden = true;
  document.body.append(list);
  let openY, current, active, prefix = '', lastKey = 0;

  function refresh() {
    for (const [select, button] of buttons) {
      const text = select.selectedOptions[0]?.text || 'Select';
      if (button.textContent !== text) {
        button.textContent = text;
        if (['a','b','point','effExcluded'].includes(select.id)) mark(button,text);
      }
    }
  }
  function close() {
    if (!current) return;
    const button = buttons.get(current);
    button.setAttribute('aria-expanded', 'false');
    button.removeAttribute('aria-activedescendant');
    list.hidden = true;
    prefix = '';
    current = null;
  }
  function highlight(index) {
    active = Math.max(0, Math.min(list.children.length - 1, index));
    const choice = list.children[active];
    list.querySelector('.target')?.classList.remove('target');
    choice.classList.add('target');
    buttons.get(current).setAttribute('aria-activedescendant', choice.id);
    const top = choice.offsetTop, end = top + choice.offsetHeight;
    if (list.scrollTop > top) list.scrollTop = top;
    if (end > list.clientHeight + list.scrollTop) list.scrollTop = end - list.clientHeight;
  }
  function choose(index) {
    const select = current;
    close();
    buttons.get(select).focus({preventScroll:true});
    if (index === select.selectedIndex) return;
    select.selectedIndex = index;
    for (const event of ['input','change']) select.dispatchEvent(new Event(event, {bubbles:true}));
    refresh();
  }
  function open(select) {
    close();
    if (!select.options.length) return;
    current = select;
    openY = scrollY;
    const button = buttons.get(select);
    const box = button.getBoundingClientRect();
    button.setAttribute('aria-expanded', 'true');
    list.setAttribute('aria-label', button.getAttribute('aria-label'));
    const above = box.top, below = innerHeight - box.bottom;
    const up = below < Math.min(265, 45 * select.length + 20) && above > below;
    const width = Math.min(innerWidth - 24, Math.max(box.width, 222));
    Object.assign(list.style, {
      width:width+'px', maxHeight:Math.min(325,Math.max(96,(up ? above : below) - 18))+'px',
      top:up ? 'auto' : (box.bottom + 6)+'px', bottom:up ? (innerHeight - box.top + 6)+'px' : 'auto',
      left:Math.max(12,Math.min(box.left,innerWidth - width - 12))+'px',
      transformOrigin:up ? 'bottom' : 'top'
    });
    list.replaceChildren(...Array.from(select.options, (option,index) => {
      const item = document.createElement('div');
      item.id = 'choice-'+index;
      item.role = 'option';
      item.textContent = option.text;
      if (['a','b','point','effExcluded'].includes(select.id)) mark(item,option.text);
      item.setAttribute('aria-selected', option.selected);
      item.onmousedown = e => e.preventDefault();
      item.onpointermove = e => {if(e.pointerType==='mouse' && active!==index)highlight(index)};
      item.onclick = () => choose(index);
      return item;
    }));
    list.hidden = false;
    highlight(select.selectedIndex);
  }
  function keydown(event,select) {
    const key = event.key;
    if (event.ctrlKey || event.metaKey) return;
    if (key === 'Tab') return close();
    if (key === 'Escape') {if(current)event.preventDefault();close();return}
    if (['Enter',' '].includes(key) && !(key===' ' && prefix && Date.now()-lastKey<650)) {
      event.preventDefault();
      return current ? choose(active) : open(select);
    }
    if (!['ArrowUp','ArrowDown','Home','End','PageDown','PageUp'].includes(key) && key.length!==1) return;
    event.preventDefault();
    if (!current) open(select);
    if (!current) return;
    if (key.length===1) {
      prefix = (Date.now()-lastKey<650 ? prefix : '') + key.toLowerCase();
      lastKey = Date.now();
      const index = Array.from(select.options).findIndex(o=>o.text.toLowerCase().startsWith(prefix));
      if (index>=0) highlight(index);
      return;
    }
    highlight(({ArrowUp:active-1,ArrowDown:active+1,Home:0,End:select.length-1,PageDown:active+6,PageUp:active-6})[key]);
  }
  const observer = new MutationObserver(refresh);
  for (const select of document.querySelectorAll('select')) {
    const label = select.getAttribute('aria-label') || select.closest('label')?.firstChild.textContent.trim() || select.id;
    const wrapper = document.createElement('span'), button = document.createElement('button');
    wrapper.className = 'picker';
    button.type = 'button';
    button.id = select.id+'-picker';
    button.role = 'combobox';
    button.setAttribute('aria-label', label);
    button.setAttribute('aria-haspopup', 'listbox');
    button.setAttribute('aria-controls', list.id);
    button.setAttribute('aria-expanded', 'false');
    button.onclick = () => current===select ? close() : open(select);
    button.onkeydown = event => keydown(event,select);
    button.onblur = () => {if(current===select) close()};
    select.before(wrapper);
    wrapper.append(select,button);
    const parent = wrapper.closest('label');
    if (parent) parent.htmlFor = button.id;
    select.tabIndex = -1;
    select.setAttribute('aria-hidden','true');
    buttons.set(select,button);
    observer.observe(select,{subtree:true,childList:true,characterData:true});
  }
  for (const event of ['input','change','click','focusin']) {
    document.addEventListener(event,refresh);
  }
  document.addEventListener('pointerdown',e=>{
    if (current && !list.contains(e.target) && !buttons.get(current).contains(e.target)) close();
  });
  document.addEventListener('scroll',e=>{if(e.target!==list && scrollY!==openY)close()},true);
  window.addEventListener('resize',close);
  window.addEventListener('hashchange',close);
  refresh();
})();
