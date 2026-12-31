/* The lock of the mouse in a test is a false one: the game gets its element and its event, and the true mouse of the computer stays free.
   A true lock limits the mouse of Windows to the size of the test page, also in a browser without a window.
   Each test that opens the game must call this before the first page: await require('./mouse.js')(ctx) */
module.exports = (ctx) => ctx.addInitScript(() => {
  let on = null; const set = (e) => { on = e; setTimeout(() => document.dispatchEvent(new Event('pointerlockchange')), 0); };
  Element.prototype.requestPointerLock = function () { set(this); return Promise.resolve(); }; Document.prototype.exitPointerLock = () => { if (on) set(null); };
  Object.defineProperty(Document.prototype, 'pointerLockElement', { get: () => on, configurable: true }); window.__falseLock = true;
});
