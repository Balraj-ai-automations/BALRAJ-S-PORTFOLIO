/* ════════════════════════════════════════════
   INTERNSHIP — certificate viewer

   Any button carrying data-cert opens the
   certificate image in a lightbox.
════════════════════════════════════════════ */
(function () {
  'use strict';

  var modal = document.getElementById('cert-modal');
  if (!modal) return;

  var img = document.getElementById('cert-modal-img');
  var title = document.getElementById('cert-modal-title');
  var closeBtn = modal.querySelector('.cert-modal-close');
  var lastFocus = null;

  function open(src, label) {
    lastFocus = document.activeElement;
    img.src = src;
    img.alt = label;
    title.textContent = label;
    modal.hidden = false;
    document.body.classList.add('cert-open');
    closeBtn.focus();
  }

  function close() {
    modal.hidden = true;
    document.body.classList.remove('cert-open');
    img.removeAttribute('src');
    if (lastFocus) lastFocus.focus();
  }

  Array.prototype.forEach.call(document.querySelectorAll('[data-cert]'), function (btn) {
    btn.addEventListener('click', function () {
      open(btn.getAttribute('data-cert'), btn.getAttribute('data-cert-title') || 'Certificate');
    });
  });

  modal.addEventListener('click', function (e) {
    if (e.target === modal || e.target.closest('.cert-modal-close')) close();
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !modal.hidden) close();
  });
})();
