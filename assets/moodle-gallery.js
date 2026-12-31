(() => {
  const baseDialog = document.querySelector('[data-gallery-dialog]');
  if (!baseDialog) return;
  document.querySelectorAll('[data-gallery]').forEach((gallery, galleryIndex) => {
  const thumbs = [...gallery.querySelectorAll('[data-gallery-index]')];
  const main = gallery.querySelector('[data-gallery-image]');
  const open = gallery.querySelector('[data-gallery-open]');
  const dialog = galleryIndex === 0 ? baseDialog : baseDialog.cloneNode(true);
    if (galleryIndex > 0) baseDialog.parentNode.appendChild(dialog);
    if (gallery.dataset.galleryLightbox) {
      dialog.setAttribute('aria-label', gallery.dataset.galleryLightbox);
    } else if (galleryIndex > 0) {
      dialog.setAttribute('aria-label', gallery.classList.contains('moodle-gallery') && gallery.closest('.project-moodle')
        ? 'Capture agrandie du module Moodle'
        : 'Capture agrandie : ' + (gallery.getAttribute('aria-label') || 'projet'));
    }
  const dialogImage = dialog.querySelector('[data-dialog-image]');
  let current = 0;

  function select(index) {
    current = (index + thumbs.length) % thumbs.length;
    const t = thumbs[current].dataset;
    main.src = t.src;
    main.alt = t.alt;
    main.width = Number(t.width);
    main.height = Number(t.height);
    open.href = t.src;
    gallery.querySelector('[data-gallery-caption]').textContent = t.caption;
    const count = (current + 1) + ' / ' + thumbs.length;
    gallery.querySelector('[data-gallery-count]').textContent = count;
    thumbs.forEach((thumb, i) => thumb.setAttribute('aria-pressed', String(i === current)));
    if (dialog.open) {
      dialogImage.src = t.src;
      dialogImage.alt = t.alt;
      dialog.querySelector('[data-dialog-caption]').textContent = t.caption + ' · ' + count;
    }
  }

  gallery.querySelectorAll('[data-gallery-controls]').forEach(el => { el.hidden = false; });
  thumbs.forEach((thumb, i) => thumb.addEventListener('click', () => select(i)));
  gallery.querySelector('[data-gallery-prev]').addEventListener('click', () => select(current - 1));
  gallery.querySelector('[data-gallery-next]').addEventListener('click', () => select(current + 1));

  open.addEventListener('click', event => {
    if (typeof dialog.showModal !== 'function' || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    dialog.showModal();
    document.body.classList.add('gallery-lock');
    select(current);
    dialog.querySelector('[data-dialog-close]').focus();
  });
  dialog.querySelector('[data-dialog-close]').addEventListener('click', () => dialog.close());
  dialog.querySelector('[data-dialog-prev]').addEventListener('click', () => select(current - 1));
  dialog.querySelector('[data-dialog-next]').addEventListener('click', () => select(current + 1));
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const r = dialog.getBoundingClientRect();
    if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) dialog.close();
  });
  dialog.addEventListener('close', () => {
    document.body.classList.remove('gallery-lock');
    open.focus({preventScroll:true});
  });

  [gallery, dialog].forEach(el => {
    el.addEventListener('keydown', event => {
      if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
        event.preventDefault();
        select(current + (event.key === 'ArrowRight' ? 1 : -1));
      }
    });
  });

  [open, dialogImage].forEach(el => {
    let start = null;
    el.addEventListener('touchstart', event => {
      start = event.touches.length === 1 ? {x:event.touches[0].clientX,y:event.touches[0].clientY} : null;
    }, {passive:true});
    el.addEventListener('touchend', event => {
      if (!start) return;
      const end = event.changedTouches[0];
      const dx = end.clientX - start.x;
      const dy = end.clientY - start.y;
      start = null;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) {
        select(current + (dx < 0 ? 1 : -1));
      }
    }, {passive:true});
  });
  });
})();
