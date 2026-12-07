export function createInput(canvas, onCommand) {
  const input = { keys: new Set(), aim: { x: 1072, y: 459 }, mouseAim: false, charge: 0, charging: false, shoot: false, pass: false };
  const point = e => { const r = canvas.getBoundingClientRect(); return { x: (e.clientX-r.left)*1200/r.width, y: (e.clientY-r.top)*800/r.height }; };
  window.addEventListener('keydown', e => {
    const key = e.key.toLowerCase();
    if ([' ', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(key)) e.preventDefault();
    input.keys.add(key);
    if (e.repeat) return;
    if (key === 'x') input.pass = true;
    if (key === ' ') { input.shoot = true; input.mouseAim = false; }
    if (['enter','escape','p','r','m','h'].includes(key)) onCommand(key);
  });
  window.addEventListener('keyup', e => input.keys.delete(e.key.toLowerCase()));
  canvas.addEventListener('mousemove', e => { input.aim = point(e); input.mouseAim = true; });
  canvas.addEventListener('mousedown', e => {
    input.aim = point(e); input.mouseAim=true;
    if (e.button === 2) input.pass = true;
    else if (e.button === 0) { input.charging = true; input.charge = 0; onCommand('click', input.aim); }
  });
  window.addEventListener('mouseup', e => { if (e.button === 0 && input.charging) { input.shoot = true; input.charging = false; } });
  canvas.addEventListener('contextmenu', e => e.preventDefault());
  window.addEventListener('blur', () => { input.keys.clear(); input.charging = input.shoot = input.pass = false; input.charge=0; onCommand('blur'); });
  return input;
}
