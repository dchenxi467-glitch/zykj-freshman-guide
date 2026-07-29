/* ============================================================
   中原科技学院·新生入学指南 —— 共享交互脚本
   所有功能均做元素存在性守卫：页面缺少某模块时自动跳过。
   建议以 <script src="assets/js/main.js" defer></script> 引入。
   ============================================================ */

/* 报到日期（ISO 格式，含东八区时区）。
   注意：报到日期以录取通知书为准，如有变动只需修改这一行。 */
const REPORT_DATE = "2026-09-05T00:08:00+08:00";

/* localStorage 键名统一收口，避免拼写不一致 */
const THEME_KEY = "zykj-theme";        // 主题记忆
const CHECKLIST_KEY = "zykj-checklist"; // 清单勾选记忆

(function () {
  "use strict";

  /* 入口：DOM 就绪后统一初始化（defer/末尾引入均兼容） */
  function ready(fn) {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", fn);
    } else {
      fn();
    }
  }

  /* 是否开启"减少动态效果"：视差 / 惯性滚动 / 交错延迟共用此判断 */
  function prefersReducedMotion() {
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }

  ready(function () {
    initTheme();        // 1. 主题切换
    initNavToggle();    // 2. 移动端菜单
    initActiveNav();    // 3. 当前页高亮
    initCountdown();    // 4. 报到倒计时
    initStatNums();     // 5. 数字滚动
    initFaq();          // 6. FAQ 手风琴
    initFilter();       // 7. 地标筛选
    initChecklist();    // 8. 报到清单（本地记忆 + 进度条）
    initMeshLayer();    // 9. Mesh 背景层 + 微视差（先建层，reveal 观察在其上进行）
    initReveal();       // 10. 进场淡入动画（含渐进式交错）
    initSmoothScroll(); // 11. 桌面端惯性平滑滚动（Lenis 风格，零依赖）
  });

  /* ----------------------------------------------------------
     1. 主题切换：html[data-theme]，localStorage 记忆，默认 dark
     ---------------------------------------------------------- */
  function initTheme() {
    var root = document.documentElement;
    var btn = document.getElementById("themeToggle");

    /* 应用主题并同步按钮图标（🌙=当前深色，☀️=当前浅色） */
    function applyTheme(theme) {
      root.setAttribute("data-theme", theme);
      if (btn) {
        btn.textContent = theme === "dark" ? "🌙" : "☀️";
        btn.setAttribute("aria-label", theme === "dark" ? "切换到浅色主题" : "切换到深色主题");
        btn.setAttribute("title", theme === "dark" ? "切换到浅色主题" : "切换到深色主题");
      }
    }

    /* 读取记忆值；localStorage 可能被禁用，做容错 */
    var saved = "dark";
    try {
      saved = localStorage.getItem(THEME_KEY) || "dark";
    } catch (e) { /* 隐私模式等场景下忽略 */ }
    applyTheme(saved === "light" ? "light" : "dark");

    if (!btn) return; // 页面没有主题按钮则到此为止
    btn.addEventListener("click", function () {
      var next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      applyTheme(next);
      try {
        localStorage.setItem(THEME_KEY, next);
      } catch (e) { /* 忽略写入失败 */ }
    });
  }

  /* ----------------------------------------------------------
     2. 移动端菜单：#navToggle 切换 #navMenu 的 .nav-open
     ---------------------------------------------------------- */
  function initNavToggle() {
    var toggle = document.getElementById("navToggle");
    var menu = document.getElementById("navMenu");
    if (!toggle || !menu) return;

    function setOpen(open) {
      menu.classList.toggle("nav-open", open);
      toggle.textContent = open ? "✕" : "☰";
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    }

    toggle.addEventListener("click", function (e) {
      e.stopPropagation();
      setOpen(!menu.classList.contains("nav-open"));
    });

    /* 点菜单内链接后自动收起，方便手机跳转 */
    menu.addEventListener("click", function (e) {
      if (e.target.closest("a")) setOpen(false);
    });

    /* 点击菜单外区域收起 */
    document.addEventListener("click", function (e) {
      if (
        menu.classList.contains("nav-open") &&
        !menu.contains(e.target) &&
        e.target !== toggle
      ) {
        setOpen(false);
      }
    });
  }

  /* ----------------------------------------------------------
     3. 当前页高亮：body[data-page] 与 nav a[data-page] 匹配加 .active
     ---------------------------------------------------------- */
  function initActiveNav() {
    var page = document.body ? document.body.getAttribute("data-page") : null;
    if (!page) return;
    document.querySelectorAll("nav a[data-page]").forEach(function (a) {
      if (a.getAttribute("data-page") === page) {
        a.classList.add("active");
        a.setAttribute("aria-current", "page");
      }
    });
  }

  /* ----------------------------------------------------------
     4. 报到倒计时：渲染到 [data-cd="d|h|m|s"]，每秒刷新
        过期后在 #cdNote 显示欢迎语
     ---------------------------------------------------------- */
  function initCountdown() {
    var slots = {
      d: document.querySelector('[data-cd="d"]'),
      h: document.querySelector('[data-cd="h"]'),
      m: document.querySelector('[data-cd="m"]'),
      s: document.querySelector('[data-cd="s"]')
    };
    /* 页面上一个倒计时槽位都没有就不启动 */
    if (!slots.d && !slots.h && !slots.m && !slots.s) return;

    var target = new Date(REPORT_DATE).getTime();
    if (isNaN(target)) return; // 日期写错时静默退出，避免报错刷屏

    var note = document.getElementById("cdNote");

    /* 两位补零 */
    function pad(n) {
      return n < 10 ? "0" + n : String(n);
    }

    function render() {
      var diff = target - Date.now();

      if (diff <= 0) {
        /* 已过报到时间：数字归零并显示欢迎语 */
        if (slots.d) slots.d.textContent = "0";
        if (slots.h) slots.h.textContent = "00";
        if (slots.m) slots.m.textContent = "00";
        if (slots.s) slots.s.textContent = "00";
        if (note) note.textContent = "🎉 报到日已到，欢迎来到中原科技学院，开启你的大学生活！";
        clearInterval(timer);
        return;
      }

      var sec = Math.floor(diff / 1000);
      var d = Math.floor(sec / 86400);
      var h = Math.floor((sec % 86400) / 3600);
      var m = Math.floor((sec % 3600) / 60);
      var s = sec % 60;

      if (slots.d) slots.d.textContent = String(d);
      if (slots.h) slots.h.textContent = pad(h);
      if (slots.m) slots.m.textContent = pad(m);
      if (slots.s) slots.s.textContent = pad(s);
    }

    render(); // 先渲染一次，避免出现 1 秒空白
    var timer = setInterval(render, 1000);
  }

  /* ----------------------------------------------------------
     5. 数字滚动：.stat-num[data-target] 进入视口后 1.2 秒滚到目标值
        支持 data-suffix 后缀（如 "+"、"个"）
     ---------------------------------------------------------- */
  function initStatNums() {
    var nums = document.querySelectorAll(".stat-num[data-target]");
    if (!nums.length) return;

    /* 单个数字的滚动动画（easeOutCubic 缓动） */
    function animate(el) {
      var target = parseFloat(el.getAttribute("data-target"));
      if (isNaN(target)) return;
      var suffix = el.getAttribute("data-suffix") || "";
      var duration = 1200; // 1.2 秒
      var start = null;

      function step(ts) {
        if (start === null) start = ts;
        var p = Math.min((ts - start) / duration, 1);
        var eased = 1 - Math.pow(1 - p, 3); // easeOutCubic
        el.textContent = Math.round(target * eased) + suffix;
        if (p < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    }

    /* 老浏览器无 IntersectionObserver 时直接显示最终值 */
    if (!("IntersectionObserver" in window)) {
      nums.forEach(function (el) {
        el.textContent =
          el.getAttribute("data-target") + (el.getAttribute("data-suffix") || "");
      });
      return;
    }

    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            animate(entry.target);
            io.unobserve(entry.target); // 只滚一次
          }
        });
      },
      { threshold: 0.3 }
    );
    nums.forEach(function (el) { io.observe(el); });
  }

  /* ----------------------------------------------------------
     6. FAQ 手风琴：点 .faq-q 切换所在 .faq-item 的 .open
     ---------------------------------------------------------- */
  function initFaq() {
    var questions = document.querySelectorAll(".faq-q");
    if (!questions.length) return;

    questions.forEach(function (q) {
      q.addEventListener("click", function () {
        var item = q.closest(".faq-item");
        if (!item) return;
        var willOpen = !item.classList.contains("open");
        item.classList.toggle("open", willOpen);
        q.setAttribute("aria-expanded", willOpen ? "true" : "false");
      });
    });
  }

  /* ----------------------------------------------------------
     7. 地标筛选：.filter-btn[data-filter] 控制 .lm-card[data-cat]
        data-cat 支持空格分隔多值；"all" 显示全部
     ---------------------------------------------------------- */
  function initFilter() {
    var btns = document.querySelectorAll(".filter-btn[data-filter]");
    var cards = document.querySelectorAll(".lm-card");
    if (!btns.length || !cards.length) return;

    btns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var filter = btn.getAttribute("data-filter");

        /* 切换按钮高亮 */
        btns.forEach(function (b) { b.classList.remove("active"); });
        btn.classList.add("active");

        /* 显示/隐藏卡片 */
        cards.forEach(function (card) {
          var cats = (card.getAttribute("data-cat") || "").trim().split(/\s+/);
          var show = filter === "all" || cats.indexOf(filter) !== -1;
          card.style.display = show ? "" : "none";
        });
      });
    });
  }

  /* ----------------------------------------------------------
     8. 报到清单：勾选状态存 localStorage（键 zykj-checklist），
        载入恢复，并同步 #checkProgress 进度条与 #checkText 文字
     ---------------------------------------------------------- */
  function initChecklist() {
    var inputs = document.querySelectorAll(".check-item input[data-key]");
    if (!inputs.length) return;

    var bar = document.getElementById("checkProgress"); // 进度条填充块
    var text = document.getElementById("checkText");    // "已完成 x/y" 文字（可选）

    /* 读取已存状态（容错：数据损坏或 localStorage 不可用时按空处理） */
    function load() {
      try {
        return JSON.parse(localStorage.getItem(CHECKLIST_KEY)) || {};
      } catch (e) {
        return {};
      }
    }

    function save(state) {
      try {
        localStorage.setItem(CHECKLIST_KEY, JSON.stringify(state));
      } catch (e) { /* 忽略写入失败 */ }
    }

    /* 刷新进度条与文字 */
    function updateProgress() {
      var total = inputs.length;
      var done = 0;
      inputs.forEach(function (i) { if (i.checked) done++; });
      var pct = total ? Math.round((done / total) * 100) : 0;

      if (bar) {
        bar.style.width = pct + "%";
        bar.setAttribute("aria-valuenow", String(pct));
      }
      if (text) {
        text.textContent = "已完成 " + done + "/" + total +
          (done === total && total > 0 ? " 🎉 全部搞定，安心报到！" : "");
      }
    }

    /* 载入时恢复勾选状态 */
    var state = load();
    inputs.forEach(function (input) {
      var key = input.getAttribute("data-key");
      input.checked = !!state[key];

      /* 勾选变化：写入存储 + 刷新进度 */
      input.addEventListener("change", function () {
        var s = load();
        if (input.checked) {
          s[key] = true;
        } else {
          delete s[key];
        }
        save(s);
        updateProgress();
      });
    });

    updateProgress(); // 初始渲染一次
  }

  /* ----------------------------------------------------------
     9. Mesh 背景层 + 微视差：
        创建 div.mesh-layer（fixed、z-index:-1），把原本画在
        body::before 上的 Mesh 渐变迁移到该层（样式全部写在
        style.css 的 .mesh-layer 里，随 html[data-theme] 变量
        切换主题；JS 只负责建层与滚动位移）。
        滚动时 rAF 设 translate3d(0, scrollY*0.06, 0)，
        背景慢于前景形成微视差；prefers-reduced-motion 时不动。
     ---------------------------------------------------------- */
  function initMeshLayer() {
    if (!document.body) return;

    /* 建层：插到 body 最前，纯装饰对读屏隐藏 */
    var layer = document.createElement("div");
    layer.className = "mesh-layer";
    layer.setAttribute("aria-hidden", "true");
    document.body.insertBefore(layer, document.body.firstChild);

    /* body 加标记类 → CSS 关闭 body::before 旧 Mesh，body 只留纯底色 */
    document.body.classList.add("mesh-in-layer");

    /* 减少动态效果：保留静态背景层，不做视差位移 */
    if (prefersReducedMotion()) return;

    var ticking = false; // rAF 节流：一帧最多写一次 transform

    function update() {
      ticking = false;
      /* 视差系数 0.06：背景慢于前景。
         位移 clamp 到图层 10% 出血范围内（见 CSS inset: -10% 0），
         防止长页面滚动过深时露出图层上边缘的渐变截断线 */
      var bleed = window.innerHeight * 0.1;
      var y = Math.min(window.scrollY * 0.06, bleed);
      layer.style.transform = "translate3d(0, " + y.toFixed(2) + "px, 0)";
    }

    function requestUpdate() {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(update);
    }

    window.addEventListener("scroll", requestUpdate, { passive: true });
    window.addEventListener("resize", requestUpdate); // 视口变化重算出血范围
    update(); // 初始定位（如带 hash 进入页面时 scrollY 不为 0）
  }

  /* ----------------------------------------------------------
     10. 进场动画：.reveal 进入视口后加 .visible（淡入上移）
         渐进式交错：同一批（同一帧内回调）进入视口的元素按顺序
         设置 transition-delay = i * 0.05s；下一批重新从 0 计数。
         首屏初始可见元素由 IO 首次回调作为"第一批"自然交错。
         动画结束后撤销 transition-delay 与 will-change，
         避免合成层常驻内存。
     ---------------------------------------------------------- */
  function initReveal() {
    var els = document.querySelectorAll(".reveal");
    if (!els.length) return;

    var reduced = prefersReducedMotion();

    /* 收尾清理：transitionend（或兜底超时）后撤销 delay 与 will-change */
    function settle(el, delayMs) {
      var done = false;
      function finish() {
        if (done) return;
        done = true;
        el.removeEventListener("transitionend", onEnd);
        el.style.transitionDelay = "";     // 撤销交错延迟，避免影响后续 hover 等过渡
        el.style.willChange = "auto";      // 动画期结束，释放 GPU 合成层
      }
      function onEnd(e) {
        /* 只认自身的 transform/opacity 结束，忽略子元素冒泡 */
        if (e.target !== el) return;
        if (e.propertyName === "transform" || e.propertyName === "opacity") finish();
      }
      el.addEventListener("transitionend", onEnd);
      /* 兜底：元素中途被隐藏等导致 transitionend 不触发时，超时强制收尾
         （0.7s 动画 + 交错延迟 + 200ms 余量） */
      setTimeout(finish, 700 + delayMs + 200);
    }

    /* 老浏览器直接全部显示，不做动画 */
    if (!("IntersectionObserver" in window)) {
      els.forEach(function (el) {
        el.classList.add("visible");
        el.style.willChange = "auto";
      });
      return;
    }

    /* 交错计数器：同一帧内（含同帧多次微任务回调）累计，下一帧归零 */
    var batchIndex = 0;
    var resetScheduled = false;
    function nextDelaySec() {
      var d = batchIndex * 0.05;
      batchIndex++;
      if (!resetScheduled) {
        resetScheduled = true;
        requestAnimationFrame(function () { // 下一帧：本批结束，计数重置
          batchIndex = 0;
          resetScheduled = false;
        });
      }
      return d;
    }

    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          var el = entry.target;
          /* 减少动态效果时不做交错延迟，只按 CSS 保留的透明度渐变直接进场 */
          var delaySec = reduced ? 0 : nextDelaySec();
          if (delaySec > 0) el.style.transitionDelay = delaySec + "s";
          el.classList.add("visible");
          settle(el, delaySec * 1000);
          io.unobserve(el); // 出现一次即可
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    els.forEach(function (el) { io.observe(el); });
  }

  /* ----------------------------------------------------------
     11. 惯性平滑滚动（Lenis 风格，零依赖）：
         仅桌面精确指针（pointer: fine）且未开启"减少动态效果"时启用。
         wheel（passive:false）preventDefault 后把 deltaY 累进 target
         （clamp 到文档可滚动范围），rAF 循环 current += (target-current)*0.12，
         差值 < 0.5 时吸附到位并停 rAF。
         触摸 / 键盘 / 拖滚动条 / 锚点跳转保持原生：监听 scroll，
         非本模块写入引起的位移用防抖标志位识别，把 target 同步为当前
         scrollY，避免与原生滚动互相触发死循环。
         不劫持 ctrl+wheel 缩放与水平（含 shift+wheel）滚动，
         也不劫持页面内嵌套纵向滚动容器（如 AI 助手聊天面板）。
         FAQ 展开 / 筛选切换导致文档高度变化时 target 重新 clamp。
     ---------------------------------------------------------- */
  function initSmoothScroll() {
    if (!window.matchMedia("(pointer: fine)").matches) return; // 触屏设备走原生 + CSS snap
    if (prefersReducedMotion()) return;                        // 减少动态效果：停用惯性

    var docEl = document.documentElement;
    var target = window.scrollY;   // 目标位置（wheel 累进）
    var current = window.scrollY;  // 当前插值位置
    var rafId = null;              // rAF 句柄：null 表示未在惯性动画中
    var selfScroll = false;        // 防抖标志位：标记最近一次 scroll 是否由本模块写入引起

    function maxScroll() {
      return Math.max(0, docEl.scrollHeight - window.innerHeight);
    }

    /* 把 target 收在文档可滚动范围内（FAQ/筛选改变高度后也调用） */
    function clampTarget() {
      target = Math.min(Math.max(target, 0), maxScroll());
    }

    /* 事件是否发生在页面内部的纵向可滚动容器里（如 AI 学长聊天面板的
       消息区 .ai-msgs、快捷问题区 .ai-chips）：这类容器的滚轮必须保持
       原生行为，若被页面惯性滚动劫持会导致面板内无法用滚轮滚动 */
    function inNestedScrollable(node) {
      while (node && node !== document.body && node !== docEl) {
        if (
          node.nodeType === 1 &&
          node.scrollHeight > node.clientHeight + 1 // 内容确实溢出才算
        ) {
          var oy = window.getComputedStyle(node).overflowY;
          if (oy === "auto" || oy === "scroll") return true;
        }
        node = node.parentNode;
      }
      return false;
    }

    /* 停止惯性动画，并把 CSS 的 scroll-behavior:smooth 归还给锚点跳转 */
    function stopAnim() {
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
      docEl.style.scrollBehavior = "";
    }

    function loop() {
      current += (target - current) * 0.12; // 惯性插值：每帧走剩余差值的 12%
      if (Math.abs(target - current) < 0.5) {
        current = target;                   // 差值足够小：直接吸附并停 rAF
        selfScroll = true;
        window.scrollTo(0, current);
        stopAnim();
        return;
      }
      selfScroll = true;
      window.scrollTo(0, current);
      rafId = requestAnimationFrame(loop);
    }

    function startAnim() {
      if (rafId !== null) return;
      /* 惯性期间临时关掉 html 的 scroll-behavior:smooth：
         逐帧 scrollTo 必须瞬时生效，否则浏览器自带平滑会二次插值打架 */
      docEl.style.scrollBehavior = "auto";
      current = window.scrollY; // 从当前实际位置起步，防跳变
      rafId = requestAnimationFrame(loop);
    }

    window.addEventListener(
      "wheel",
      function (e) {
        if (e.ctrlKey) return;                               // ctrl+wheel = 缩放，不劫持
        if (e.shiftKey) return;                              // shift+wheel = 水平滚动，不劫持
        if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return; // 水平手势不劫持
        if (e.defaultPrevented) return;                      // 其他模块已处理
        if (inNestedScrollable(e.target)) return;            // 嵌套可滚动容器（聊天面板等）保持原生

        /* deltaMode 换算成像素：1=行（约 16px），2=页 */
        var dy = e.deltaY;
        if (e.deltaMode === 1) dy *= 16;
        else if (e.deltaMode === 2) dy *= window.innerHeight;

        e.preventDefault();
        if (rafId === null) target = window.scrollY; // 静止时以当前位置为基准累进
        target += dy;
        clampTarget();
        startAnim();
      },
      { passive: false }
    );

    /* 原生滚动收编：触摸 / 键盘 / 拖滚动条 / 锚点跳转产生的 scroll，
       不是本模块写入的（标志位 + 位置容差双重判断，防误判死循环），
       就停掉惯性并把 target/current 同步为当前 scrollY */
    window.addEventListener(
      "scroll",
      function () {
        var y = window.scrollY;
        if (selfScroll && Math.abs(y - current) <= 2) {
          selfScroll = false; // 本模块写入引起（浏览器可能取整，容差 2px），忽略
          return;
        }
        selfScroll = false;
        stopAnim();           // 外部滚动优先：立即让出控制权
        target = current = y;
      },
      { passive: true }
    );

    /* 视口尺寸变化：可滚动范围变了，重新 clamp */
    window.addEventListener("resize", clampTarget);

    /* 文档高度变化（FAQ 展开 / 筛选隐藏卡片 / 图片加载等）：重新 clamp。
       ResizeObserver 监听 body 尺寸即可覆盖上述场景；老浏览器降级不监听 */
    if ("ResizeObserver" in window) {
      new ResizeObserver(function () { clampTarget(); }).observe(document.body);
    }
  }
})();
