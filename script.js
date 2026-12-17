// ---------- Swiper slider ----------
var swiper = new Swiper(".swiper", {
  spaceBetween: 24,
  slidesPerView: 1,          // mobile: 1 big video
  loop: true,
  grabCursor: true,
  speed: 700,
  autoplay: {
    delay: 3000,             // change slide every 3 seconds
    disableOnInteraction: false,
    pauseOnMouseEnter: true
  },
  navigation: { nextEl: ".swiper-button-next", prevEl: ".swiper-button-prev" },
  pagination: { el: ".swiper-pagination", clickable: true },
  breakpoints: {
    700: { slidesPerView: 2 },  // tablet: 2 videos
    1000: { slidesPerView: 3 }  // desktop: 3 videos
  }
});

// ---------- Popup ----------
var modal = document.getElementById("modal");
var body = document.getElementById("modalBody");
var titleEl = document.getElementById("modalTitle");
var lastFocus = null;

function youtubeEmbed(url) {
  var m = url.match(/(?:youtu\.be\/|v=|embed\/)([\w-]{11})/);
  return m ? "https://www.youtube.com/embed/" + m[1] + "?autoplay=1&rel=0" : null;
}

function openModal(trigger) {
  lastFocus = trigger;
  body.innerHTML = "";
  titleEl.textContent = trigger.dataset.title || "";

  if (trigger.dataset.popup === "video") {
    var url = trigger.dataset.video;
    var yt = youtubeEmbed(url);
    if (yt) {
      var f = document.createElement("iframe");
      f.src = yt;
      f.allow = "autoplay; encrypted-media; picture-in-picture";
      f.allowFullscreen = true;
      body.appendChild(f);
    } else {
      var v = document.createElement("video");
      v.src = url;
      v.controls = true;
      v.autoplay = true;
      v.playsInline = true;
      body.appendChild(v);
    }
  } else {
    // image: show the real <img> if present, otherwise the placeholder colour block
    var art = trigger.querySelector(".art");
    if (art.tagName === "IMG") {
      var img = document.createElement("img");
      img.src = trigger.dataset.full || art.src;
      img.alt = trigger.dataset.title || "";
      body.appendChild(img);
    } else {
      body.appendChild(art.cloneNode(true));
    }
  }
  swiper.autoplay.stop();
  modal.classList.add("open");
  document.body.style.overflow = "hidden";
  document.getElementById("modalClose").focus();
}

function closeModal() {
  modal.classList.remove("open");
  body.innerHTML = "";            // stops the video / audio
  document.body.style.overflow = "";
  swiper.autoplay.start();
  if (lastFocus) lastFocus.focus();
}

document.addEventListener("click", function (e) {
  var t = e.target.closest("[data-popup]");
  if (t) openModal(t);
});
modal.addEventListener("click", function (e) {
  if (e.target === modal) closeModal();   // click on dark background
});
document.getElementById("modalClose").addEventListener("click", closeModal);
document.addEventListener("keydown", function (e) {
  if (e.key === "Escape" && modal.classList.contains("open")) closeModal();
});

// ---------- Scroll animation ----------
var items = document.querySelectorAll(".reveal");
if ("IntersectionObserver" in window) {
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (en.isIntersecting) {
        en.target.classList.add("in-view");
        io.unobserve(en.target);
      }
    });
  }, { threshold: 0.15 });
  items.forEach(function (el, i) {
    el.style.transitionDelay = ((i % 3) * 0.1) + "s";   // small stagger in each row
    io.observe(el);
  });
} else {
  items.forEach(function (el) { el.classList.add("in-view"); });
}

// ---------- Header: hidden on the banner, appears after it ----------
var header = document.querySelector("header");
var banner = document.getElementById("top");
function updateHeader() {
  header.classList.toggle("show", window.scrollY > banner.offsetHeight * 0.6);
}
window.addEventListener("scroll", updateHeader, { passive: true });
updateHeader();

// ---------- Gallery: show 8, "Load more" shows the rest ----------
var loadMore = document.getElementById("loadMore");
loadMore.addEventListener("click", function () {
  var hiddenItems = document.querySelectorAll("#galleryGrid .item[hidden]");
  hiddenItems.forEach(function (el, i) {
    el.hidden = false;
    el.style.transitionDelay = ((i % 4) * 0.08) + "s";
    requestAnimationFrame(function () {
      requestAnimationFrame(function () { el.classList.add("in-view"); });
    });
  });
  loadMore.parentNode.hidden = true;
});

// ---------- Banner first, then auto-scroll to the gallery ----------
if ("scrollRestoration" in history) history.scrollRestoration = "manual";
if (!location.hash) window.scrollTo(0, 0);      // always start on the banner

var autoScrollTimer = null;
function cancelAutoScroll() { clearTimeout(autoScrollTimer); }
["wheel", "touchstart", "mousedown", "keydown"].forEach(function (ev) {
  window.addEventListener(ev, cancelAutoScroll, { passive: true, once: true });
});
function startAutoScroll() {
  if (window.scrollY > 10 || location.hash) return;   // visitor already moved / used a #link
  autoScrollTimer = setTimeout(function () {
    document.getElementById("gallery").scrollIntoView({ behavior: "smooth" });
  }, 2500);   // banner stays 2.5 seconds
}
// start the timer once the banner image is visible (not after every gallery image loads)
var bannerImg = banner.querySelector("img");
if (bannerImg.complete) startAutoScroll();
else {
  bannerImg.addEventListener("load", startAutoScroll, { once: true });
  bannerImg.addEventListener("error", startAutoScroll, { once: true });
}
