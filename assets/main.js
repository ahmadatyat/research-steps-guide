// researchsteps. — small helpers, no dependencies
(function () {
  // Mobile menu
  var btn = document.querySelector('.menu-btn');
  var nav = document.querySelector('.nav');
  if (btn && nav) {
    btn.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  }
  // Keep the current step visible in the step meter
  var current = document.querySelector('.meter li.current');
  var meter = document.querySelector('.meter');
  if (current && meter) {
    var left = current.offsetLeft - meter.clientWidth / 2 + current.clientWidth / 2;
    meter.scrollLeft = Math.max(0, left);
  }
})();
