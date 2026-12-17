document.addEventListener('DOMContentLoaded', function () {

  // ===== 3D-НАКЛОН КАРТОЧЕК =====
  var cards = document.querySelectorAll('.glass-card');
  cards.forEach(function (card) {
    var maxTilt = 6;
    card.addEventListener('mousemove', function (e) {
      var rect = card.getBoundingClientRect();
      var x = e.clientX - rect.left;
      var y = e.clientY - rect.top;
      var px = x / rect.width;
      var py = y / rect.height;

      var rx = (0.5 - py) * maxTilt * 2;
      var ry = (px - 0.5) * maxTilt * 2;

      card.style.transform =
        'perspective(900px) rotateX(' + rx + 'deg) rotateY(' + ry + 'deg) translateY(-6px)';

      card.style.setProperty('--mx', (px * 100) + '%');
      card.style.setProperty('--my', (py * 100) + '%');
    });

    card.addEventListener('mouseleave', function () {
      card.style.transform = '';
      card.style.setProperty('--mx', '50%');
      card.style.setProperty('--my', '50%');
    });
  });

  // ===== ЛАЙТБОКС =====
  var lightbox = document.createElement('div');
  lightbox.className = 'lightbox';
  lightbox.innerHTML =
    '<button class="lightbox-close" aria-label="Закрыть">&times;</button>' +
    '<img src="" alt="">';
  document.body.appendChild(lightbox);

  var lbImg = lightbox.querySelector('img');
  var lbClose = lightbox.querySelector('.lightbox-close');

  var VERTICAL_SHIFT = 42;

  function openLightbox(imgEl) {
    var src = imgEl.currentSrc || imgEl.src;
    var alt = imgEl.alt || '';

    var naturalW = imgEl.naturalWidth || 800;
    var naturalH = imgEl.naturalHeight || 600;

    var vw = window.innerWidth;
    var vh = window.innerHeight;

    var maxW = vw * 0.9;
    var maxH = vh * 0.85;

    var scale = Math.min(1, maxW / naturalW, maxH / naturalH);
    var w = naturalW * scale;
    var h = naturalH * scale;

    var left = (vw - w) / 2;
    var top  = (vh - h) / 2 - VERTICAL_SHIFT;

    if (left < 10) left = 10;
    if (left + w > vw - 10) left = vw - w - 10;
    if (top < 10) top = 10;
    if (top + h > vh - 10) top = vh - h - 10;

    lbImg.src = src;
    lbImg.alt = alt;
    lbImg.style.width = w + 'px';
    lbImg.style.height = h + 'px';
    lbImg.style.left = left + 'px';
    lbImg.style.top = top + 'px';

    lbClose.style.left = (left + w - 34) + 'px';
    lbClose.style.top = (top - 12) + 'px';

    lightbox.classList.add('open');
  }

  function closeLightbox() {
    lightbox.classList.remove('open');
    lbImg.src = '';
  }

  document.querySelectorAll('.profile-photo, .hobby-img').forEach(function (img) {
    img.addEventListener('click', function (e) {
      e.preventDefault();
      e.stopPropagation();
      openLightbox(img);
    });
  });

  lbClose.addEventListener('click', function (e) {
    e.stopPropagation();
    closeLightbox();
  });

  lightbox.addEventListener('click', function (e) {
    if (e.target === lightbox) closeLightbox();
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeLightbox();
  });

  // ===== ПОДСВЕТКА ПРИ ПРОКРУТКЕ =====
  var scrollTimer = null;

  function startScrolling() {
    document.documentElement.classList.add('is-scrolling');
    document.body.classList.add('is-scrolling');
    clearTimeout(scrollTimer);
    scrollTimer = setTimeout(function () {
      document.documentElement.classList.remove('is-scrolling');
      document.body.classList.remove('is-scrolling');
    }, 400);
  }

  window.addEventListener('scroll', startScrolling, { passive: true });
  window.addEventListener('wheel', startScrolling, { passive: true });

  // ===== АВТОПРОКРУТКА КАРУСЕЛИ В ПЛАНАХ =====
  if (window.jQuery && jQuery.fn.carousel) {
    var $plansCarousel = jQuery('#plansCarousel');
    if ($plansCarousel.length) {
      $plansCarousel.carousel({
        interval: 4000,
        ride: 'carousel',
        pause: false
      });
    }
  }
  // ===== ФОНОВАЯ МУЗЫКА (НЕПРЕРЫВНО МЕЖДУ СТРАНИЦАМИ) =====
  var musicToggle = document.getElementById('musicToggle');
  var bgMusic = document.getElementById('bgMusic');

  if (musicToggle && bgMusic) {
    var STORAGE_KEY = 'bgMusicState';
    bgMusic.loop = true;
    bgMusic.volume = 0.35;

    var saved = {};
    try { saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}'); } catch (e) { saved = {}; }

    var savedTime = typeof saved.time === 'number' ? saved.time : 0;
    var userStopped = saved.userStopped === true;

    function isActuallyPlaying() {
      return !bgMusic.paused && !bgMusic.muted;
    }

    function saveState() {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify({
          playing: isActuallyPlaying(),
          time: bgMusic.currentTime || 0,
          userStopped: userStopped
        }));
      } catch (e) {}
    }

    function updateMusicButton() {
      if (isActuallyPlaying()) {
        musicToggle.classList.remove('muted');
        musicToggle.setAttribute('aria-label', 'Выключить музыку');
        musicToggle.setAttribute('title', 'Выключить музыку');
      } else {
        musicToggle.classList.add('muted');
        musicToggle.setAttribute('aria-label', 'Включить музыку');
        musicToggle.setAttribute('title', 'Включить музыку');
      }
    }

    function restoreTime() {
      if (savedTime > 0 && isFinite(savedTime)) {
        try {
          if (!bgMusic.duration || savedTime < bgMusic.duration) {
            bgMusic.currentTime = savedTime;
          }
        } catch (e) {}
      }
    }

    function removeUnlockListeners() {
      document.removeEventListener('pointerdown', firstInteraction, true);
      document.removeEventListener('touchstart', firstInteraction, true);
      document.removeEventListener('keydown', firstInteraction, true);
    }

    function tryPlay() {
      if (userStopped) {
        updateMusicButton();
        return;
      }
      bgMusic.muted = false;
      bgMusic.volume = 0.35;
      var p = bgMusic.play();
      if (p && p.then) {
        p.then(function () {
          removeUnlockListeners();
          updateMusicButton();
          saveState();
        }).catch(function () {
          updateMusicButton();
        });
      }
    }

    bgMusic.addEventListener('loadedmetadata', function () {
      restoreTime();
      if (!userStopped) tryPlay();
    }, { once: true });

    if (bgMusic.readyState >= 1) {
      restoreTime();
      if (!userStopped) tryPlay();
    } else if (!userStopped) {
      tryPlay();
    }

    // Первый тап/клик в любом месте (кроме самой кнопки ноты) запускает музыку
    function firstInteraction(e) {
      if (e && e.target && e.target.closest('#musicToggle')) return;
      if (!isActuallyPlaying() && !userStopped) {
        tryPlay();
      }
    }
    document.addEventListener('pointerdown', firstInteraction, true);
    document.addEventListener('touchstart', firstInteraction, true);
    document.addEventListener('keydown', firstInteraction, true);

    bgMusic.addEventListener('play', function () {
      updateMusicButton();
      saveState();
    });

    bgMusic.addEventListener('pause', function () {
      updateMusicButton();
      saveState();
    });

    setInterval(function () {
      if (isActuallyPlaying()) {
        saveState();
      }
    }, 400);

    window.addEventListener('beforeunload', saveState);
    window.addEventListener('pagehide', saveState);
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) saveState();
    });

    // Нажатие на саму кнопку ноты
    musicToggle.addEventListener('click', function (e) {
      e.preventDefault();
      e.stopPropagation();
      if (isActuallyPlaying()) {
        bgMusic.pause();
        userStopped = true;
        saveState();
        updateMusicButton();
      } else {
        userStopped = false;
        removeUnlockListeners();
        tryPlay();
      }
    });

    updateMusicButton();
  }

});
