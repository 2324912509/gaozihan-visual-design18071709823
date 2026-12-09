(function () {
  const reader = document.querySelector("#reader");
  const currentPage = document.querySelector("#current-page");
  const bottomPage = document.querySelector("#bottom-page");
  const progressBar = document.querySelector("#progress-bar");
  const jump = document.querySelector("#page-jump");
  const pages = [];
  const pad = n => String(n).padStart(2, "0");

  for (let n = 1; n <= 104; n += 1) {
    const figure = document.createElement("figure");
    figure.className = "page";
    figure.id = `page-${n}`;
    figure.dataset.page = String(n);
    const imageNames = n === 5
      ? ["page-005-1.webp", "page-005-2.webp"]
      : [`page-${String(n).padStart(3, "0")}.webp`];
    imageNames.forEach((name, index) => {
      const image = document.createElement("img");
      image.src = `assets/pages/${name}`;
      image.alt = `作品集第 ${n} 页${imageNames.length > 1 ? `（${index + 1}/${imageNames.length}）` : ""}`;
      image.decoding = "async";
      image.loading = n < 3 ? "eager" : "lazy";
      if (n === 1) image.fetchPriority = "high";
      figure.append(image);
    });
    const caption = document.createElement("figcaption");
    caption.className = "page-caption";
    caption.textContent = `${pad(n)} / 104`;
    figure.append(caption);
    reader.append(figure);
    pages.push(figure);
  }

  let active = 1;
  let zoomWidth = null;
  const setActive = n => {
    active = n;
    currentPage.textContent = pad(n);
    bottomPage.textContent = `${pad(n)} / 104`;
    for (const page of pages) page.classList.toggle("is-current", Number(page.dataset.page) === n);
    if (jump !== document.activeElement) jump.value = String(n);
  };
  const observer = new IntersectionObserver(entries => {
    const visible = entries.filter(entry => entry.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
    if (visible) setActive(Number(visible.target.dataset.page));
  }, { rootMargin: "-22% 0px -55% 0px", threshold: [0, .15, .35, .6, .85] });
  pages.forEach(page => observer.observe(page));

  jump.addEventListener("change", () => {
    const n = Math.max(1, Math.min(104, Math.round(Number(jump.value) || active)));
    pages[n - 1].scrollIntoView({ behavior: "smooth", block: "start" });
    setActive(n);
  });
  document.querySelector("#zoom-in").addEventListener("click", () => {
    zoomWidth = Math.min(3000, Math.round((zoomWidth || reader.clientWidth) + 180));
    reader.style.setProperty("--zoom-width", `${zoomWidth}px`);
    reader.classList.add("is-zoomed");
    document.querySelector("#zoom-label").textContent = `${Math.round(zoomWidth / 1120 * 100)}%`;
  });
  document.querySelector("#zoom-out").addEventListener("click", () => {
    zoomWidth = Math.max(640, Math.round((zoomWidth || reader.clientWidth) - 180));
    reader.style.setProperty("--zoom-width", `${zoomWidth}px`);
    reader.classList.add("is-zoomed");
    document.querySelector("#zoom-label").textContent = `${Math.round(zoomWidth / 1120 * 100)}%`;
  });
  document.querySelector("#zoom-label").addEventListener("click", () => {
    zoomWidth = null;
    reader.classList.remove("is-zoomed");
    reader.style.removeProperty("--zoom-width");
    document.querySelector("#zoom-label").textContent = "适合宽度";
  });
  const updateProgress = () => {
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    progressBar.style.width = `${scrollable > 0 ? (window.scrollY / scrollable) * 100 : 0}%`;
  };
  window.addEventListener("scroll", updateProgress, { passive: true });
  window.addEventListener("resize", updateProgress, { passive: true });
  updateProgress();

  // Hide casual browser save/print affordances. Browser-level capture and source access cannot be fully blocked.
  document.addEventListener("contextmenu", event => event.preventDefault());
  document.addEventListener("keydown", event => {
    const key = event.key.toLowerCase();
    if ((event.metaKey || event.ctrlKey) && ["s", "p", "u"].includes(key)) event.preventDefault();
  });
  setActive(1);
})();
