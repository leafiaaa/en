/* Articles page: Events | Products tabs. #events / #products in the URL open that tab. */
(function () {
  var tabs = Array.prototype.slice.call(document.querySelectorAll(".blog-tabs__tab"));
  if (!tabs.length) return;
  function select(tab, focus) {
    tabs.forEach(function (t) {
      var on = t === tab;
      t.setAttribute("aria-selected", on ? "true" : "false");
      t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute("aria-controls")).hidden = !on;
    });
    if (focus) tab.focus();
  }
  tabs.forEach(function (tab, i) {
    tab.addEventListener("click", function () {
      select(tab);
      history.replaceState(null, "", "#" + tab.getAttribute("aria-controls"));
    });
    tab.addEventListener("keydown", function (e) {
      var j = e.key === "ArrowRight" ? i + 1 : e.key === "ArrowLeft" ? i - 1 : e.key === "Home" ? 0 : e.key === "End" ? tabs.length - 1 : null;
      if (j === null) return;
      e.preventDefault();
      select(tabs[(j + tabs.length) % tabs.length], true);
    });
  });
  function fromHash() {
    var id = location.hash.slice(1);
    var t = tabs.filter(function (x) { return x.getAttribute("aria-controls") === id; })[0];
    if (t) select(t);
  }
  window.addEventListener("hashchange", fromHash);
  fromHash();
})();
