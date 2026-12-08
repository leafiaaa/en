/* Photo collages on article pages: click a photo to open a swipeable slideshow.
   Markup: .gallery[data-gallery] > .gallery__row > button.gallery__item[data-index] > img */
(function () {
  var galleries = document.querySelectorAll("[data-gallery]");
  if (!galleries.length) return;

  var L = {
    "zh": ["相片輪播", "關閉", "上一張", "下一張"],
    "th": ["สไลด์โชว์ภาพ", "ปิด", "ภาพก่อนหน้า", "ภาพถัดไป"],
    "id": ["Tayangan foto", "Tutup", "Foto sebelumnya", "Foto berikutnya"]
  }[(document.documentElement.lang || "en").slice(0, 2)] || ["Photo slideshow", "Close", "Previous photo", "Next photo"];

  var box = document.createElement("div");
  box.className = "lightbox";
  box.hidden = true;
  box.setAttribute("role", "dialog");
  box.setAttribute("aria-modal", "true");
  box.setAttribute("aria-label", L[0]);
  box.innerHTML =
    '<div class="lightbox__bar"><span class="lightbox__count" aria-live="polite"></span>' +
    '<button class="lightbox__btn lightbox__close" type="button" aria-label="' + L[1] + '">&times;</button></div>' +
    '<div class="lightbox__track" tabindex="-1"></div>' +
    '<button class="lightbox__btn lightbox__nav lightbox__nav--prev" type="button" aria-label="' + L[2] + '">&#8249;</button>' +
    '<button class="lightbox__btn lightbox__nav lightbox__nav--next" type="button" aria-label="' + L[3] + '">&#8250;</button>';
  document.body.appendChild(box);

  var track = box.querySelector(".lightbox__track");
  var count = box.querySelector(".lightbox__count");
  var prev = box.querySelector(".lightbox__nav--prev");
  var next = box.querySelector(".lightbox__nav--next");
  var closeBtn = box.querySelector(".lightbox__close");
  var total = 0, current = 0, opener = null;

  function update() {
    count.textContent = (current + 1) + " / " + total;
    prev.disabled = current === 0;
    next.disabled = current === total - 1;
  }
  function go(i, smooth) {
    current = Math.max(0, Math.min(total - 1, i));
    track.scrollTo({ left: current * track.clientWidth, behavior: smooth ? "smooth" : "auto" });
    update();
  }
  function open(gallery, index, btn) {
    var imgs = gallery.querySelectorAll(".gallery__item img");
    total = imgs.length;
    track.innerHTML = "";
    imgs.forEach(function (img) {
      var slide = document.createElement("div");
      slide.className = "lightbox__slide";
      var big = document.createElement("img");
      big.src = img.currentSrc || img.src;
      big.alt = img.alt;
      slide.appendChild(big);
      track.appendChild(slide);
    });
    opener = btn;
    box.hidden = false;
    document.body.classList.add("has-lightbox");
    go(index, false);
    closeBtn.focus();
  }
  function close() {
    box.hidden = true;
    document.body.classList.remove("has-lightbox");
    if (opener) opener.focus();
  }

  galleries.forEach(function (g) {
    g.addEventListener("click", function (e) {
      var btn = e.target.closest(".gallery__item");
      if (btn) open(g, parseInt(btn.getAttribute("data-index"), 10) || 0, btn);
    });
  });
  prev.addEventListener("click", function () { go(current - 1, true); });
  next.addEventListener("click", function () { go(current + 1, true); });
  closeBtn.addEventListener("click", close);
  box.addEventListener("click", function (e) { if (e.target.classList.contains("lightbox__slide")) close(); });

  var t;
  track.addEventListener("scroll", function () {   // keep the counter in sync while swiping
    clearTimeout(t);
    t = setTimeout(function () {
      var i = Math.round(track.scrollLeft / track.clientWidth);
      if (i !== current) { current = i; update(); }
    }, 80);
  });
  window.addEventListener("resize", function () { if (!box.hidden) go(current, false); });

  document.addEventListener("keydown", function (e) {
    if (box.hidden) return;
    if (e.key === "Escape") close();
    else if (e.key === "ArrowLeft") go(current - 1, true);
    else if (e.key === "ArrowRight") go(current + 1, true);
    else if (e.key === "Tab") {   // keep focus inside the dialog
      var f = [closeBtn, prev, next].filter(function (b) { return !b.disabled && b.offsetParent; });
      var i = f.indexOf(document.activeElement);
      e.preventDefault();
      f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus();
    }
  });
})();
