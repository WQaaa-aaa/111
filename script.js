/* ============================================================
   王晴 · 个人主页（进阶版）· 交互
   一、进度 / 导航 / 回到顶部 二、区块淡入 三、数字滚动
   四、光斑跟随 五、课程卡片倾斜 六、复制联系方式
   ============================================================ */
(function () {
  const root = document.documentElement;
  const nav = document.getElementById('nav');
  const progress = document.getElementById('progress');
  const toTop = document.getElementById('toTop');
  const links = Array.prototype.slice.call(document.querySelectorAll('.links a'));

  /* ---------- 一、进度 / 导航 / 回到顶部 ---------- */
  function onScroll() {
    const top = window.pageYOffset || root.scrollTop;
    const max = root.scrollHeight - window.innerHeight;

    progress.style.width = (max > 0 ? Math.min(top / max, 1) * 100 : 0) + '%';
    nav.classList.toggle('scrolled', top > 40);
    toTop.classList.toggle('show', top > 560);
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  onScroll();

  /* ---------- 二、区块滚动到视口时淡入（同组内顺序错开） ---------- */
  const reveals = Array.prototype.slice.call(document.querySelectorAll('.reveal'));

  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;

        const el = entry.target;
        const siblings = el.parentElement
          ? Array.prototype.slice.call(el.parentElement.querySelectorAll('.reveal'))
          : [];
        const index = Math.max(siblings.indexOf(el), 0);

        el.style.transitionDelay = (Math.min(index, 6) * 90) + 'ms';
        el.classList.add('show');
        io.unobserve(el);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });

    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('show'); });
  }

  /* 导航高亮：滚到哪一节，哪一项亮起来 */
  if ('IntersectionObserver' in window) {
    const secs = ['about', 'courses', 'stats'].map(function (id) {
      return document.getElementById(id);
    }).filter(Boolean);

    const ioNav = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        links.forEach(function (a) {
          a.classList.toggle('active', a.getAttribute('href') === '#' + entry.target.id);
        });
      });
    }, { rootMargin: '-45% 0px -45% 0px' });

    secs.forEach(function (s) { ioNav.observe(s); });
  }

  /* ---------- 三、滚到「数据」时数字从零滚上去 ---------- */
  const nums = Array.prototype.slice.call(document.querySelectorAll('.num'));
  let counted = false;

  function countUp(el) {
    const target = Number(el.getAttribute('data-target')) || 0;
    const start = performance.now();

    function tick(now) {
      const p = Math.min((now - start) / 1300, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = String(Math.round(target * eased));
      if (p < 1) requestAnimationFrame(tick);
    }

    requestAnimationFrame(tick);
  }

  const statsSection = document.getElementById('stats');

  if (statsSection && 'IntersectionObserver' in window) {
    const io2 = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting || counted) return;
        counted = true;
        nums.forEach(countUp);
        io2.disconnect();
      });
    }, { threshold: 0.35 });

    io2.observe(statsSection);
  } else {
    nums.forEach(function (el) {
      el.textContent = el.getAttribute('data-target');
    });
  }

  /* ---------- 四、光斑跟随鼠标（触屏设备不启用） ---------- */
  const spot = document.getElementById('spotlight');
  const fine = window.matchMedia('(pointer: fine)').matches;

  if (spot && fine) {
    let tx = 0, ty = 0, cx = 0, cy = 0, ready = false;

    window.addEventListener('pointermove', function (e) {
      tx = e.clientX;
      ty = e.clientY;

      if (!ready) { cx = tx; cy = ty; ready = true; }
      spot.classList.add('on');
    }, { passive: true });

    (function loop() {
      cx += (tx - cx) * 0.12;
      cy += (ty - cy) * 0.12;
      spot.style.transform = 'translate3d(' + cx + 'px, ' + cy + 'px, 0)';
      requestAnimationFrame(loop);
    })();
  }

  /* ---------- 五、课程卡片：指针位置驱动倾斜与高光 ---------- */
  Array.prototype.slice.call(document.querySelectorAll('.course')).forEach(function (card) {
    card.addEventListener('pointermove', function (e) {
      if (e.pointerType === 'touch') return;

      const r = card.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width;
      const py = (e.clientY - r.top) / r.height;

      card.style.setProperty('--mx', (px * 100).toFixed(1) + '%');
      card.style.setProperty('--my', (py * 100).toFixed(1) + '%');
      card.style.setProperty('--ry', ((px - 0.5) * 9).toFixed(2) + 'deg');
      card.style.setProperty('--rx', ((0.5 - py) * 9).toFixed(2) + 'deg');
    });

    card.addEventListener('pointerleave', function () {
      card.style.setProperty('--rx', '0deg');
      card.style.setProperty('--ry', '0deg');
    });
  });

  /* ---------- 六、复制联系方式 ---------- */
  const toast = document.getElementById('toast');
  let toastTimer;

  function showToast(text) {
    if (!toast) return;
    toast.textContent = text;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.classList.remove('show'); }, 1800);
  }

  function legacyCopy(text) {
    const box = document.createElement('textarea');
    box.value = text;
    box.style.position = 'fixed';
    box.style.opacity = '0';
    document.body.appendChild(box);
    box.select();

    let ok = false;
    try { ok = document.execCommand('copy'); } catch (err) { ok = false; }
    box.remove();

    return ok;
  }

  Array.prototype.slice.call(document.querySelectorAll('.copy')).forEach(function (btn) {
    btn.addEventListener('click', function () {
      const text = btn.getAttribute('data-copy') || '';

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () {
          showToast('已复制：' + text);
        }).catch(function () {
          showToast(legacyCopy(text) ? '已复制：' + text : '请手动复制：' + text);
        });
      } else {
        showToast(legacyCopy(text) ? '已复制：' + text : '请手动复制：' + text);
      }
    });
  });

  /* ---------- 七、锚点跳转：避开导航条，平滑滑过去 ---------- */
  Array.prototype.slice.call(document.querySelectorAll('a[href^="#"]')).forEach(function (link) {
    link.addEventListener('click', function (e) {
      const href = this.getAttribute('href');
      if (href === '#') return;

      const target = document.querySelector(href);
      if (!target) return;

      e.preventDefault();
      const y = target.getBoundingClientRect().top + window.pageYOffset - 64;
      window.scrollTo({ top: Math.max(y, 0), behavior: 'smooth' });
    });
  });

  /* 回到顶部 */
  if (toTop) {
    toTop.addEventListener('click', function (e) {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }
})();
