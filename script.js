// 鑫浩矿业官网交互逻辑（数据驱动版）

document.addEventListener("DOMContentLoaded", () => {
  const data = window.XINHAO_DATA || {
    craftSteps: [],
    collections: [],
    articles: []
  };

  // HTML escape helper to prevent XSS when echoing user-entered codes
  const escapeHtml = (str) =>
    String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");

  // Lock/unlock body scroll safely across drawer and modals
  const syncBodyScrollLock = () => {
    const drawerOpen = document.getElementById("mobileDrawer")?.classList.contains("open");
    const jadeModalOpen = document.getElementById("jadeModal")?.classList.contains("open");
    const articleModalOpen = document.getElementById("articleModal")?.classList.contains("open");
    document.body.style.overflow = drawerOpen || jadeModalOpen || articleModalOpen ? "hidden" : "";
  };

  // 1. Header scroll state & Mobile Drawer
  const header = document.getElementById("siteHeader");
  const handleScroll = () => {
    if (header) {
      header.classList.toggle("scrolled", window.scrollY > 40);
    }
  };
  window.addEventListener("scroll", handleScroll, { passive: true });
  handleScroll();

  const mobileMenuBtn = document.getElementById("mobileMenuBtn");
  const mobileDrawer = document.getElementById("mobileDrawer");
  const mobileDrawerBackdrop = document.getElementById("mobileDrawerBackdrop");
  const mobileDrawerClose = document.getElementById("mobileDrawerClose");

  const setDrawerState = (open) => {
    if (!mobileDrawer || !mobileDrawerBackdrop) return;
    mobileDrawer.classList.toggle("open", open);
    mobileDrawerBackdrop.classList.toggle("open", open);
    mobileDrawer.setAttribute("aria-hidden", String(!open));
    if (mobileMenuBtn) {
      mobileMenuBtn.setAttribute("aria-expanded", String(open));
    }
    syncBodyScrollLock();
  };

  if (mobileMenuBtn) mobileMenuBtn.addEventListener("click", () => setDrawerState(true));
  if (mobileDrawerClose) mobileDrawerClose.addEventListener("click", () => setDrawerState(false));
  if (mobileDrawerBackdrop) mobileDrawerBackdrop.addEventListener("click", () => setDrawerState(false));
  if (mobileDrawer) {
    mobileDrawer.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => setDrawerState(false));
    });
  }

  // 2. Craftsmanship process tabs
  const craftSteps = data.craftSteps;
  const craftTabs = document.querySelectorAll(".craft-tab");
  const craftTitle = document.getElementById("craftTitle");
  const craftDesc = document.getElementById("craftDesc");

  craftTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      craftTabs.forEach((t) => t.classList.remove("active"));
      tab.classList.add("active");
      const idx = Number(tab.dataset.step);
      if (craftSteps[idx] && craftTitle && craftDesc) {
        craftTitle.textContent = craftSteps[idx].title;
        craftDesc.textContent = craftSteps[idx].desc;
      }
    });
  });

  // 3. Dynamically render Collections Gallery from XINHAO_DATA
  const galleryGrid = document.getElementById("galleryGrid");
  const modal = document.getElementById("jadeModal");
  const modalImg = document.getElementById("modalImg");
  const modalCategory = document.getElementById("modalCategory");
  const modalTitle = document.getElementById("modalTitle");
  const modalDesc = document.getElementById("modalDesc");
  const modalOrigin = document.getElementById("modalOrigin");
  const modalWeight = document.getElementById("modalWeight");
  const modalCraft = document.getElementById("modalCraft");
  const modalCert = document.getElementById("modalCert");
  const modalClose = document.getElementById("modalClose");
  const modalConsultBtn = document.getElementById("modalConsultBtn");
  const modalVerifyBtn = document.getElementById("modalVerifyBtn");

  const openJadeModal = (item) => {
    if (!modal) return;
    modalImg.src = item.img;
    modalImg.alt = item.title;
    modalCategory.textContent = item.badge;
    modalTitle.textContent = item.title;
    modalDesc.textContent = item.desc;
    modalOrigin.textContent = item.origin;
    modalWeight.textContent = item.weight;
    modalCraft.textContent = item.craft;
    modalCert.textContent = item.cert;
    modal.classList.add("open");
    syncBodyScrollLock();
  };

  const closeJadeModal = () => {
    if (!modal) return;
    modal.classList.remove("open");
    syncBodyScrollLock();
  };

  const renderGallery = (filter = "all") => {
    if (!galleryGrid) return;
    const filtered =
      filter === "all"
        ? data.collections
        : data.collections.filter((item) => item.category === filter);

    galleryGrid.innerHTML = filtered
      .map(
        (item) => `
        <article class="jade-card" data-id="${escapeHtml(item.id)}" tabindex="0" role="button" aria-label="查看 ${escapeHtml(item.title)} 溯源详情">
          <div class="jade-card-img">
            <img src="${escapeHtml(item.img)}" alt="${escapeHtml(item.title)}" style="object-position: ${escapeHtml(item.imgPosition || "center center")};" />
            <span class="jade-badge">${escapeHtml(item.badge)}</span>
          </div>
          <div class="jade-card-body">
            <h3>${escapeHtml(item.title)}</h3>
            <p class="jade-specs">${escapeHtml(item.shortSpecs)}</p>
            <div class="jade-card-footer">
              <span>查看溯源详情</span>
              <span>→</span>
            </div>
          </div>
        </article>
      `
      )
      .join("");

    galleryGrid.querySelectorAll(".jade-card").forEach((card) => {
      const targetItem = data.collections.find((c) => c.id === card.dataset.id);
      if (!targetItem) return;
      card.addEventListener("click", () => openJadeModal(targetItem));
      card.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openJadeModal(targetItem);
        }
      });
    });
  };

  renderGallery("all");

  const filterBtns = document.querySelectorAll(".filter-btn");
  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      filterBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      renderGallery(btn.dataset.filter);
    });
  });

  if (modalClose) modalClose.addEventListener("click", closeJadeModal);
  if (modal) {
    modal.addEventListener("click", (e) => {
      if (e.target === modal) closeJadeModal();
    });
  }
  if (modalConsultBtn) {
    modalConsultBtn.addEventListener("click", () => {
      closeJadeModal();
      const noteInput = document.getElementById("consultNote");
      if (noteInput) {
        noteInput.value = `希望咨询鉴赏：${modalTitle.textContent}（编号 ${modalCert.textContent}）`;
      }
      document.getElementById("contact")?.scrollIntoView({ behavior: "smooth" });
    });
  }

  // 4. Certificate Verification Lookup (single source of truth + URL ?cert= + Copy & Print)
  const verifyForm = document.getElementById("verifyForm");
  const certInput = document.getElementById("certInput");
  const verifyResult = document.getElementById("verifyResult");
  const sampleBtns = document.querySelectorAll(".sample-code");

  const copyTextWithFallback = async (text) => {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
    const temp = document.createElement("textarea");
    temp.value = text;
    temp.style.position = "fixed";
    temp.style.opacity = "0";
    document.body.appendChild(temp);
    temp.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(temp);
    return ok;
  };

  const renderCertResult = (rawCode) => {
    if (!verifyResult) return;
    const code = rawCode.trim().toUpperCase();
    if (!code) return;

    const record = data.collections.find(
      (item) => item.cert.toUpperCase() === code || item.ngtc.toUpperCase() === code
    );

    if (record) {
      const shareUrl = `${window.location.origin}${window.location.pathname}?cert=${encodeURIComponent(record.cert)}`;
      verifyResult.innerHTML = `
        <div class="cert-card">
          <div class="cert-media">
            <img src="${escapeHtml(record.img)}" alt="${escapeHtml(record.title)}" style="object-position: ${escapeHtml(record.imgPosition || "center center")};" />
            <span class="cert-seal-badge">鑫浩矿业 · 保真溯源</span>
          </div>
          <div class="cert-body">
            <div class="cert-status">✓ 核验通过 · 新疆昆仑正脉原矿出品</div>
            <h3>${escapeHtml(record.title)}</h3>
            <div class="cert-meta-grid">
              <div class="cert-meta-item"><span>鑫浩溯源编号</span><strong>${escapeHtml(record.cert)}</strong></div>
              <div class="cert-meta-item"><span>国检证书编号</span><strong>${escapeHtml(record.ngtc)}</strong></div>
              <div class="cert-meta-item"><span>鉴定结论</span><strong>${escapeHtml(record.badge)} · 和田玉</strong></div>
              <div class="cert-meta-item"><span>矿区产地</span><strong>${escapeHtml(record.origin)}</strong></div>
              <div class="cert-meta-item"><span>总质量</span><strong>${escapeHtml(record.weight)}</strong></div>
              <div class="cert-meta-item"><span>折射率 / 密度</span><strong>${escapeHtml(record.refractive)} / ${escapeHtml(record.density)}</strong></div>
              <div class="cert-meta-item"><span>工艺特征</span><strong>${escapeHtml(record.craft)}</strong></div>
              <div class="cert-meta-item"><span>签发日期</span><strong>${escapeHtml(record.date)}</strong></div>
            </div>
            <div class="cert-actions">
              <button type="button" class="btn-outline cert-action-btn" id="copyCertLinkBtn">复制溯源链接</button>
              <button type="button" class="btn-primary cert-action-btn" id="printCertBtn">打印 / 保存电子证书</button>
            </div>
          </div>
        </div>
      `;

      const copyBtn = document.getElementById("copyCertLinkBtn");
      if (copyBtn) {
        copyBtn.addEventListener("click", async () => {
          try {
            await copyTextWithFallback(shareUrl);
            copyBtn.textContent = "✓ 已复制链接";
            setTimeout(() => {
              copyBtn.textContent = "复制溯源链接";
            }, 2200);
          } catch {
            copyBtn.textContent = "请手动复制地址栏链接";
          }
        });
      }

      const printBtn = document.getElementById("printCertBtn");
      if (printBtn) {
        printBtn.addEventListener("click", () => window.print());
      }
    } else {
      verifyResult.innerHTML = `
        <div class="cert-not-found">
          未查询到编号 <strong>${escapeHtml(code)}</strong> 对应的溯源记录。请核对编号是否输入有误，或联系鑫浩官方顾问进行人工复核。
        </div>
      `;
    }
  };

  if (verifyForm) {
    verifyForm.addEventListener("submit", (e) => {
      e.preventDefault();
      renderCertResult(certInput.value);
    });
  }

  sampleBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      certInput.value = btn.dataset.code;
      renderCertResult(btn.dataset.code);
    });
  });

  if (modalVerifyBtn) {
    modalVerifyBtn.addEventListener("click", () => {
      const code = modalCert.textContent;
      closeJadeModal();
      certInput.value = code;
      renderCertResult(code);
      document.getElementById("verify")?.scrollIntoView({ behavior: "smooth" });
    });
  }

  // Auto-query when scanned / opened with ?cert=CODE
  const urlCertParam = new URLSearchParams(window.location.search).get("cert");
  if (urlCertParam && certInput) {
    certInput.value = urlCertParam;
    renderCertResult(urlCertParam);
    setTimeout(() => {
      document.getElementById("verify")?.scrollIntoView({ behavior: "smooth" });
    }, 180);
  }

  // 5. Dynamically render Journal Articles & Reading Modal
  const journalGrid = document.getElementById("journalGrid");
  const articleModal = document.getElementById("articleModal");
  const articleModalClose = document.getElementById("articleModalClose");
  const articleModalTag = document.getElementById("articleModalTag");
  const articleModalDate = document.getElementById("articleModalDate");
  const articleModalTitle = document.getElementById("articleModalTitle");
  const articleModalBody = document.getElementById("articleModalBody");
  const articleModalCta = document.getElementById("articleModalCta");

  const openArticleModal = (article) => {
    if (!articleModal) return;
    articleModalTag.textContent = article.tag;
    articleModalDate.textContent = article.date;
    articleModalTitle.textContent = article.title;
    articleModalBody.innerHTML = article.content
      .map((para) => `<p>${escapeHtml(para)}</p>`)
      .join("");
    articleModal.classList.add("open");
    syncBodyScrollLock();
  };

  const closeArticleModal = () => {
    if (!articleModal) return;
    articleModal.classList.remove("open");
    syncBodyScrollLock();
  };

  if (journalGrid) {
    journalGrid.innerHTML = data.articles
      .map(
        (article) => `
        <article class="journal-card reveal" data-article-id="${escapeHtml(article.id)}" tabindex="0" role="button" aria-label="阅读文章：${escapeHtml(article.title)}">
          <div class="journal-card-meta">
            <span class="journal-tag">${escapeHtml(article.tag)}</span>
            <span class="journal-date">${escapeHtml(article.date)}</span>
          </div>
          <h3>${escapeHtml(article.title)}</h3>
          <p>${escapeHtml(article.summary)}</p>
          <div class="journal-card-footer">
            <span>阅读全文</span>
            <span>→</span>
          </div>
        </article>
      `
      )
      .join("");

    journalGrid.querySelectorAll(".journal-card").forEach((card) => {
      const targetArticle = data.articles.find((a) => a.id === card.dataset.articleId);
      if (!targetArticle) return;
      card.addEventListener("click", () => openArticleModal(targetArticle));
      card.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openArticleModal(targetArticle);
        }
      });
    });
  }

  if (articleModalClose) articleModalClose.addEventListener("click", closeArticleModal);
  if (articleModal) {
    articleModal.addEventListener("click", (e) => {
      if (e.target === articleModal) closeArticleModal();
    });
  }
  if (articleModalCta) {
    articleModalCta.addEventListener("click", () => closeArticleModal());
  }

  // Global Escape key handler for drawer & both modals
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      setDrawerState(false);
      closeJadeModal();
      closeArticleModal();
    }
  });

  // 6. Appointment Form Submission
  const form = document.getElementById("inquiryForm");
  const feedback = document.getElementById("formFeedback");
  if (form && feedback) {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      feedback.style.display = "block";
      form.reset();
    });
  }

  // 7. Subtle Scroll Reveal & Mobile Bottom Bar Active Sync
  const revealTargets = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    revealTargets.forEach((el) => revealObserver.observe(el));

    const bottomItems = document.querySelectorAll(".mobile-bottom-bar .mobile-bar-item");
    const observedSections = ["hero", "collections", "verify", "contact"]
      .map((id) => document.getElementById(id))
      .filter(Boolean);

    const sectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const activeId = entry.target.id;
            bottomItems.forEach((item) => {
              item.classList.toggle("active", item.dataset.section === activeId);
            });
          }
        });
      },
      { rootMargin: "-35% 0px -55% 0px" }
    );
    observedSections.forEach((sec) => sectionObserver.observe(sec));
  } else {
    revealTargets.forEach((el) => el.classList.add("visible"));
  }
});
