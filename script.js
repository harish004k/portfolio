const menuButton = document.querySelector(".menu-btn");
const navLinks = document.querySelector(".nav-links");
const themeButton = document.querySelector("#theme-toggle");
const themeIcon = themeButton.querySelector(".theme-icon");
const themeLabel = themeButton.querySelector(".theme-label");

function setTheme(theme) {
  const isDark = theme === "dark";
  document.documentElement.dataset.theme = theme;
  themeButton.setAttribute("aria-pressed", String(isDark));
  themeButton.setAttribute("aria-label", isDark ? "Dark mode is on. Switch to light mode" : "Dark mode is off. Switch to dark mode");
  themeIcon.textContent = isDark ? "☼" : "☾";
  themeLabel.textContent = isDark ? "Light mode" : "Dark mode";
}

const savedTheme = localStorage.getItem("portfolio-theme");
setTheme(savedTheme === "light" ? "light" : "dark");
themeButton.addEventListener("click", () => {
  const nextTheme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  setTheme(nextTheme);
  localStorage.setItem("portfolio-theme", nextTheme);
});

menuButton.addEventListener("click", () => {
  const open = navLinks.classList.toggle("open");
  menuButton.setAttribute("aria-expanded", String(open));
});
navLinks.querySelectorAll("a").forEach((link) => link.addEventListener("click", () => {
  navLinks.classList.remove("open");
  menuButton.setAttribute("aria-expanded", "false");
}));

const observer = new IntersectionObserver((entries) => entries.forEach((entry) => {
  if (entry.isIntersecting) {
    entry.target.classList.add("visible");
    observer.unobserve(entry.target);
  }
}), { threshold: 0.12 });
document.querySelectorAll(".reveal").forEach((element) => observer.observe(element));

const pageSections = {
  home: [document.querySelector(".hero"), document.querySelector(".ticker")],
  about: [document.getElementById("about")],
  Projects: [document.getElementById("Projects")],
  experience: [document.getElementById("experience")],
  skills: [document.getElementById("skills")],
  education: [document.getElementById("education")],
  contact: [document.getElementById("contact")]
};

function showPortfolioPage() {
  const pageName = (location.hash || "#home").slice(1);
  const activePage = pageSections[pageName] ? pageName : "home";
  document.querySelectorAll(".ticker, main > .section").forEach((section) => section.classList.add("off"));

  pageSections[activePage].forEach((section) => {
    if (!section) return;
    section.classList.remove("off");
    section.classList.remove("page-enter");
    void section.offsetWidth;
    section.classList.add("portfolio-page", "page-enter");
  });

  document.querySelectorAll("nav a").forEach((link) => {
    if (link.getAttribute("href") === `#${activePage}`) {
      link.setAttribute("aria-current", "page");
    } else {
      link.removeAttribute("aria-current");
    }
  });
  document.title = activePage === "home"
    ? "Harish Kumar K | AI Engineer"
    : `${activePage[0].toUpperCase()}${activePage.slice(1)} · Harish Kumar K`;
  scrollTo(0, 0);
}

const allPageSections = document.querySelectorAll(".ticker, main > .section");
allPageSections.forEach((section) => section.classList.add("portfolio-page"));
addEventListener("hashchange", showPortfolioPage);
showPortfolioPage();

const bar = document.getElementById("bar");
const updateProgress = () => {
  const max = Math.max(1, document.documentElement.scrollHeight - innerHeight);
  bar.style.transform = `scaleX(${Math.min(1, scrollY / max)})`;
};
addEventListener("scroll", updateProgress, { passive: true });
updateProgress();

const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
const h1 = document.querySelector(".hero h1");
if (!reducedMotion && h1) {
  const text = h1.textContent.trim();
  h1.setAttribute("aria-label", text);
  h1.textContent = "";
  let index = 0;
  text.split(" ").forEach((word, wordIndex) => {
    if (wordIndex > 0) {
      h1.appendChild(document.createTextNode(" "));
      index++;
    }
    const wordSpan = document.createElement("span");
    wordSpan.className = "title-word";
    [...word].forEach((char) => {
      const span = document.createElement("span");
      span.className = "ch";
      span.style.transitionDelay = `${Math.min(index++ * 18, 900)}ms`;
      span.textContent = char;
      wordSpan.appendChild(span);
    });
    h1.appendChild(wordSpan);
  });
}

const demo = document.getElementById("demo");
const D = [
  {
    q: "What does the policy say about pre-existing conditions?",
    c: [
      ["Section 4.2 · policy.pdf", .91, "Pre-existing conditions are covered after a <mark>waiting period of 24 months</mark> from the policy start date."],
      ["Section 4.5 · policy.pdf", .78, "Claims in the waiting period are reviewed only for <mark>emergency treatment</mark>."],
      ["Section 9.1 · faq.pdf", .52, "Policy documents must be kept for claim submission."]
    ],
    a: "Pre-existing conditions are covered after a 24-month waiting period. During that period only emergency treatment is reviewed.",
    s: "Sources: policy.pdf §4.2, §4.5"
  },
  {
    q: "How do I submit a claim?",
    c: [
      ["Section 7.1 · policy.pdf", .89, "Submit the claim form with <mark>hospital bills and discharge summary</mark> within the stated number of days."],
      ["Section 7.3 · faq.pdf", .74, "Claims can be filed through the <mark>insurer portal</mark> or at a partner hospital desk."],
      ["Section 2.1 · policy.pdf", .4, "Premiums are due on the policy anniversary."]
    ],
    a: "File the claim form with hospital bills and the discharge summary, either on the insurer portal or at a partner hospital desk.",
    s: "Sources: policy.pdf §7.1, faq.pdf §7.3"
  },
  {
    q: "Is dental treatment covered?",
    c: [
      ["Section 5.4 · policy.pdf", .83, "Dental treatment is <mark>covered only when needed after an accident</mark>."],
      ["Section 5.9 · policy.pdf", .61, "Cosmetic procedures are <mark>excluded</mark>."],
      ["Section 1.3 · faq.pdf", .35, "Definitions of covered hospitals."]
    ],
    a: "Dental treatment is covered only after an accident. Cosmetic procedures are excluded.",
    s: "Sources: policy.pdf §5.4, §5.9"
  }
];

const qs = document.getElementById("qs");
const chunks = document.getElementById("chunks");
const ans = document.getElementById("ans");
const src = document.getElementById("src");
let typingTimer;

function show(i) {
  [...qs.children].forEach((button, j) => button.setAttribute("aria-pressed", j === i));
  const item = D[i];
  chunks.innerHTML = item.c.map((chunk, j) => `
    <div class="chunk" style="--c:${j}">
      <div class="meta"><span>${chunk[0]}</span><span>match ${chunk[1].toFixed(2)}</span></div>
      ${chunk[2]}
      <div class="bar"><i style="width:${chunk[1] * 100}%"></i></div>
    </div>`).join("");
  clearInterval(typingTimer);
  ans.textContent = "";
  src.textContent = item.s;
  if (reducedMotion) {
    ans.textContent = item.a;
  } else {
    let n = 0;
    typingTimer = setInterval(() => {
      ans.textContent = item.a.slice(0, ++n);
      if (n >= item.a.length) clearInterval(typingTimer);
    }, 18);
  }
}

D.forEach((item, i) => {
  const button = document.createElement("button");
  button.type = "button";
  button.textContent = item.q;
  button.onclick = () => { autoDemo = false; show(i); };
  qs.appendChild(button);
});
show(0);

let autoDemo = true;
if (!reducedMotion) {
  setInterval(() => {
    if (!autoDemo || document.hidden) return;
    const current = [...qs.children].findIndex((button) => button.getAttribute("aria-pressed") === "true");
    show((current + 1) % qs.children.length);
  }, 7000);
}

if (matchMedia("(pointer:fine)").matches && demo) {
  demo.addEventListener("pointermove", (event) => {
    const rect = demo.getBoundingClientRect();
    const px = (event.clientX - rect.left) / rect.width;
    const py = (event.clientY - rect.top) / rect.height;
    const card = document.querySelector(".demo-card");
    card.style.transform = `perspective(1100px) rotateY(${(px - .5) * 5}deg) rotateX(${(.5 - py) * 4}deg)`;
    card.style.setProperty("--gx", `${px * 100}%`);
    card.style.setProperty("--gy", `${py * 100}%`);
  });
  demo.addEventListener("pointerleave", () => {
    document.querySelector(".demo-card").style.transform = "";
  });
  demo.addEventListener("pointerenter", () => { autoDemo = false; });
  document.querySelectorAll(".button").forEach((button) => {
    button.addEventListener("pointermove", (event) => {
      const rect = button.getBoundingClientRect();
      button.style.transform = `translate(${(event.clientX - rect.left - rect.width / 2) * .14}px, ${(event.clientY - rect.top - rect.height / 2) * .22}px)`;
    });
    button.addEventListener("pointerleave", () => { button.style.transform = ""; });
  });
}

const webCanvas = document.getElementById("web");
const web = webCanvas.getContext("2d");
const spiderCanvas = document.getElementById("crawler");
const spider = spiderCanvas.getContext("2d");
const showCanvasEffects = matchMedia("(min-width: 681px) and (pointer: fine)").matches;
const showMobileSpider = matchMedia("(max-width: 680px), (pointer: coarse)").matches;
let width = 0;
let height = 0;
let nodes = [];
let time = 0;
const mouse = { x: -999, y: -999 };

function sizeCanvases() {
  const ratio = devicePixelRatio || 1;
  width = innerWidth;
  height = innerHeight;
  spiderCanvas.width = width * ratio;
  spiderCanvas.height = height * ratio;
  spider.setTransform(ratio, 0, 0, ratio, 0, 0);
  if (showCanvasEffects) {
    webCanvas.width = width * ratio;
    webCanvas.height = height * ratio;
    web.setTransform(ratio, 0, 0, ratio, 0, 0);
    nodes = Array.from({ length: Math.min(70, Math.round(width * height / 18000)) }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - .5) * .28,
      vy: (Math.random() - .5) * .28
    }));
  }
}
if (showCanvasEffects || showMobileSpider) {
  sizeCanvases();
  addEventListener("resize", sizeCanvases);
}
if (showCanvasEffects) {
  addEventListener("pointermove", (event) => { mouse.x = event.clientX; mouse.y = event.clientY; });
}

const widow = { x: width - 80, y: 80, vx: 0, vy: 0, angle: Math.PI / 2, legs: [] };

function drawWidow() {
  const scale = width < 700 ? .58 : .82;
  const targetX = mouse.x > 0 ? mouse.x : width / 2 + Math.cos(time * .006) * width * .28;
  const targetY = mouse.y > 0 ? mouse.y : height * .48 + Math.sin(time * .009) * height * .2;
  const dx = targetX - widow.x;
  const dy = targetY - widow.y;
  const distance = Math.hypot(dx, dy) || 1;
  const speed = distance > 90 * scale ? 2.4 : 0;
  widow.vx += (dx / distance * speed - widow.vx) * .08;
  widow.vy += (dy / distance * speed - widow.vy) * .08;
  widow.x += widow.vx;
  widow.y += widow.vy;

  spider.clearRect(0, 0, width, height);
  spider.save();
  spider.translate(widow.x, widow.y);
  spider.rotate(Math.atan2(widow.vy, widow.vx));
  spider.scale(scale, scale);
  spider.lineCap = "round";
  spider.lineJoin = "round";

  [-1, 1].forEach((side) => {
    for (let i = 0; i < 4; i++) {
      const phase = Math.sin(time * .09 + i * 1.1 + side) * 8;
      const hipX = -18 + i * 9;
      const hipY = side * (18 + i * 4);
      const kneeX = hipX - 28 - i * 4;
      const kneeY = side * (42 + i * 5 + phase);
      const footX = kneeX - 24;
      const footY = side * (58 + i * 7 - phase);
      spider.strokeStyle = "#050506";
      spider.lineWidth = 8;
      spider.beginPath();
      spider.moveTo(hipX, hipY);
      spider.lineTo(kneeX, kneeY);
      spider.lineTo(footX, footY);
      spider.stroke();
      spider.strokeStyle = "#77777f";
      spider.lineWidth = 1.2;
      spider.stroke();
    }
  });

  const abdomen = spider.createRadialGradient(-28, -8, 2, -28, 0, 30);
  abdomen.addColorStop(0, "#777780");
  abdomen.addColorStop(.18, "#242429");
  abdomen.addColorStop(1, "#050506");
  spider.fillStyle = abdomen;
  spider.shadowColor = "#ff455d";
  spider.shadowBlur = 10;
  spider.beginPath();
  spider.ellipse(-25, 0, 28, 22, 0, 0, Math.PI * 2);
  spider.fill();

  spider.fillStyle = "#ff455d";
  spider.beginPath();
  spider.moveTo(-27, -7);
  spider.lineTo(-18, -1);
  spider.lineTo(-27, 6);
  spider.closePath();
  spider.fill();
  spider.beginPath();
  spider.moveTo(-11, 0);
  spider.lineTo(-21, -8);
  spider.lineTo(-21, 8);
  spider.closePath();
  spider.fill();

  spider.shadowBlur = 14;
  spider.fillStyle = "#09090a";
  spider.beginPath();
  spider.ellipse(5, 0, 19, 14, 0, 0, Math.PI * 2);
  spider.fill();
  spider.fillStyle = "#ff455d";
  [[10,-7],[14,-3],[14,3],[10,7],[7,-5],[7,5],[4,-2],[4,2]].forEach(([x,y]) => {
    spider.beginPath();
    spider.arc(x, y, 1.8, 0, Math.PI * 2);
    spider.fill();
  });
  spider.restore();
}

function drawWeb() {
  web.clearRect(0, 0, width, height);
  const accent = getComputedStyle(document.documentElement).getPropertyValue("--accent").trim();
  nodes.forEach((node) => {
    node.x += node.vx;
    node.y += node.vy;
    if (node.x < 0 || node.x > width) node.vx *= -1;
    if (node.y < 0 || node.y > height) node.vy *= -1;
  });
  web.lineWidth = 1;
  for (let i = 0; i < nodes.length; i++) {
    for (let j = i + 1; j < nodes.length; j++) {
      const a = nodes[i];
      const b = nodes[j];
      const distance = Math.hypot(a.x - b.x, a.y - b.y);
      if (distance < 130) {
        web.globalAlpha = (1 - distance / 130) * .22;
        web.strokeStyle = accent;
        web.beginPath();
        web.moveTo(a.x, a.y);
        web.lineTo(b.x, b.y);
        web.stroke();
      }
    }
    const node = nodes[i];
    const distance = Math.hypot(node.x - mouse.x, node.y - mouse.y);
    if (distance < 180) {
      web.globalAlpha = (1 - distance / 180) * .7;
      web.strokeStyle = accent;
      web.beginPath();
      web.moveTo(node.x, node.y);
      web.lineTo(mouse.x, mouse.y);
      web.stroke();
    }
  }
  web.globalAlpha = .7;
  web.fillStyle = accent;
  nodes.forEach((node) => {
    web.beginPath();
    web.arc(node.x, node.y, 1.5, 0, Math.PI * 2);
    web.fill();
  });
  web.globalAlpha = 1;
  drawWidow();
  time++;
  if (!reducedMotion) requestAnimationFrame(drawWeb);
}

function drawSpider() {
  drawWidow();
  time++;
  if (!reducedMotion) requestAnimationFrame(drawSpider);
}

if (showCanvasEffects) {
  drawWeb();
} else if (showMobileSpider) {
  drawSpider();
}
