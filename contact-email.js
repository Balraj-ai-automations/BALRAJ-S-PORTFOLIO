/* ════════════════════════════════════════════
   CONTACT — copy email address

   The email card shows the address as a mailto
   link plus a one-tap copy button.
════════════════════════════════════════════ */
(function () {
  'use strict';

  var btn = document.querySelector('.copy-email');
  if (!btn) return;

  var label = btn.textContent;
  var timer = null;

  function flash(ok) {
    btn.textContent = ok ? 'Copied' : label;
    btn.classList.toggle('is-copied', ok);
    if (timer) clearTimeout(timer);
    timer = setTimeout(function () {
      btn.textContent = label;
      btn.classList.remove('is-copied');
    }, 1800);
  }

  btn.addEventListener('click', function () {
    var text = btn.getAttribute('data-copy');
    if (!navigator.clipboard || !navigator.clipboard.writeText) return;
    navigator.clipboard.writeText(text).then(function () {
      flash(true);
    }, function () {
      /* Clipboard blocked (permissions or unfocused tab): select the address
         so it can still be copied with Ctrl/Cmd + C. */
      var link = document.querySelector('.contact-card-email a');
      if (link && window.getSelection && document.createRange) {
        var range = document.createRange();
        range.selectNodeContents(link);
        var selection = window.getSelection();
        selection.removeAllRanges();
        selection.addRange(range);
      }
      flash(false);
    });
  });
})();
