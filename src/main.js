import "./styles.css";

document.documentElement.classList.add("js");

const header = document.querySelector("[data-header]");
const nav = document.querySelector("[data-nav]");
const navToggle = document.querySelector("[data-nav-toggle]");
const canvas = document.querySelector("#networkCanvas");
const ctx = canvas.getContext("2d");
const pointer = { x: null, y: null };
let nodes = [];
let width = 0;
let height = 0;

function syncHeader() {
  header.classList.toggle("is-scrolled", window.scrollY > 18);
}

function toggleNav() {
  const nextState = !nav.classList.contains("is-open");
  nav.classList.toggle("is-open", nextState);
  document.body.classList.toggle("nav-open", nextState);
  navToggle.setAttribute("aria-expanded", String(nextState));
}

function closeNav() {
  nav.classList.remove("is-open");
  document.body.classList.remove("nav-open");
  navToggle.setAttribute("aria-expanded", "false");
}

function resizeCanvas() {
  width = window.innerWidth;
  height = window.innerHeight;
  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.floor(width * ratio);
  canvas.height = Math.floor(height * ratio);
  canvas.style.width = `${width}px`;
  canvas.style.height = `${height}px`;
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);

  const targetCount = Math.max(38, Math.min(82, Math.floor(width / 18)));
  nodes = Array.from({ length: targetCount }, () => ({
    x: Math.random() * width,
    y: Math.random() * height,
    vx: (Math.random() - 0.5) * 0.28,
    vy: (Math.random() - 0.5) * 0.28,
    radius: Math.random() > 0.72 ? 1.8 : 1.15,
  }));
}

function drawNetwork() {
  ctx.clearRect(0, 0, width, height);

  for (let i = 0; i < nodes.length; i += 1) {
    const node = nodes[i];
    node.x += node.vx;
    node.y += node.vy;

    if (node.x < -20 || node.x > width + 20) node.vx *= -1;
    if (node.y < -20 || node.y > height + 20) node.vy *= -1;

    if (pointer.x !== null) {
      const dx = pointer.x - node.x;
      const dy = pointer.y - node.y;
      const distance = Math.hypot(dx, dy);
      if (distance < 180) {
        node.x += dx * 0.002;
        node.y += dy * 0.002;
      }
    }

    ctx.beginPath();
    ctx.arc(node.x, node.y, node.radius, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(76, 215, 246, 0.38)";
    ctx.fill();

    for (let j = i + 1; j < nodes.length; j += 1) {
      const peer = nodes[j];
      const dx = node.x - peer.x;
      const dy = node.y - peer.y;
      const distance = Math.hypot(dx, dy);
      const maxDistance = width < 640 ? 96 : 138;

      if (distance < maxDistance) {
        ctx.beginPath();
        ctx.moveTo(node.x, node.y);
        ctx.lineTo(peer.x, peer.y);
        ctx.strokeStyle = `rgba(37, 99, 235, ${(1 - distance / maxDistance) * 0.2})`;
        ctx.lineWidth = 1;
        ctx.stroke();
      }
    }
  }

  requestAnimationFrame(drawNetwork);
}

const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.18 }
);

document.querySelectorAll(".reveal").forEach((element) => {
  if (element.getBoundingClientRect().top < window.innerHeight * 0.95) {
    element.classList.add("is-visible");
    return;
  }

  revealObserver.observe(element);
});

document.querySelectorAll(".glow-target").forEach((element) => {
  element.addEventListener("pointermove", (event) => {
    const rect = element.getBoundingClientRect();
    element.style.setProperty("--x", `${event.clientX - rect.left}px`);
    element.style.setProperty("--y", `${event.clientY - rect.top}px`);
  });
});

document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
  anchor.addEventListener("click", closeNav);
});

document.querySelector(".contact-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const note = document.querySelector("[data-form-note]");
  const submitButton = form.querySelector('button[type="submit"]');
  const formData = new FormData(form);

  note.textContent = "Enviando solicitud...";
  submitButton.disabled = true;

  try {
    const response = await fetch(form.action, {
      method: "POST",
      body: formData,
      headers: {
        Accept: "application/json",
      },
    });
    const result = await response.json().catch(() => ({}));

    if (!response.ok || !result.ok) {
      throw new Error(result.message || "No pudimos enviar la solicitud. Inténtalo de nuevo.");
    }

    form.reset();
    note.textContent = "Solicitud enviada. Te responderemos pronto desde info@kloudra.io.";
  } catch (error) {
    note.textContent = error.message || "No pudimos enviar la solicitud. Inténtalo de nuevo.";
  } finally {
    submitButton.disabled = false;
  }
});

navToggle.addEventListener("click", toggleNav);
window.addEventListener("scroll", syncHeader, { passive: true });
window.addEventListener("resize", resizeCanvas);
window.addEventListener("pointermove", (event) => {
  pointer.x = event.clientX;
  pointer.y = event.clientY;
});
window.addEventListener("pointerleave", () => {
  pointer.x = null;
  pointer.y = null;
});

syncHeader();
resizeCanvas();
drawNetwork();
