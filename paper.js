/* Paper to Pipeline: draw pencil sketches, then gold ink, as each drawing comes into view; rotate the hero industry word. */
(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var dws = document.querySelectorAll('.dw');
  if (reduce || !('IntersectionObserver' in window)) {
    dws.forEach(function (d) { d.classList.add('on'); });
  } else {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('on'); io.unobserve(e.target); } });
    }, { threshold: 0.35 });
    dws.forEach(function (d) { io.observe(d); });
  }
  var words = document.querySelectorAll('.pp-rot .words b'), w = 0;
  if (words.length > 1 && !reduce) setInterval(function () {
    words[w].classList.remove('on'); w = (w + 1) % words.length; words[w].classList.add('on');
  }, 2600);
})();
