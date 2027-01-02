// 鑫浩矿业官网交互逻辑（数据驱动版）

document.addEventListener("DOMContentLoaded", () => {
  const data = window.XINHAO_DATA || {
    craftSteps: [],
    collections: [],
    articles: [],
    news: []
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
    const newsModalOpen = document.getElementById("newsModal")?.classList.contains("open");
    document.body.style.overflow = drawerOpen || jadeModalOpen || articleModalOpen || newsModalOpen ? "hidden" : "";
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

  // 1.5 Hero Carousel (auto-play, arrows, dots, hover pause, mobile swipe)
  const heroSection = document.getElementById("hero");
  const heroSlideEls = document.querySelectorAll(".hero-slide");
  const heroDotEls = document.querySelectorAll(".hero-dot");
  const heroPrev = document.getElementById("heroPrev");
  const heroNext = document.getElementById("heroNext");
  const heroContent = document.getElementById("heroContent");
  const heroTag = document.getElementById("heroTag");
  const heroTitle = document.getElementById("heroTitle");
  const heroSubtitle = document.getElementById("heroSubtitle");
  const heroPrimaryBtn = document.getElementById("heroPrimaryBtn");
  const heroSecondaryBtn = document.getElementById("heroSecondaryBtn");
  const heroCounter = document.getElementById("heroCounter");
  const slidesData = data.heroSlides || [];

  if (heroSlideEls.length > 1 && slidesData.length === heroSlideEls.length) {
    let activeSlideIdx = 0;
    let heroTimer = null;
    let touchStartX = 0;

    const formatSlideNum = (n) => String(n + 1).padStart(2, "0");

    const goToSlide = (nextIdx, instant = false) => {
      const total = slidesData.length;
      activeSlideIdx = (nextIdx + total) % total;

      heroSlideEls.forEach((el, i) => {
        el.classList.toggle("active", i === activeSlideIdx);
      });
      heroDotEls.forEach((dot, i) => {
        const isActive = i === activeSlideIdx;
        dot.classList.toggle("active", isActive);
        dot.setAttribute("aria-selected", String(isActive));
      });
      if (heroCounter) {
        heroCounter.textContent = `${formatSlideNum(activeSlideIdx)} / ${formatSlideNum(total - 1)}`;
      }

      const slide = slidesData[activeSlideIdx];
      const applyText = () => {
        if (heroTag) heroTag.textContent = slide.tag;
        if (heroTitle) heroTitle.textContent = slide.title;
        if (heroSubtitle) heroSubtitle.textContent = slide.subtitle;
        if (heroPrimaryBtn) {
          heroPrimaryBtn.textContent = slide.primaryText;
          heroPrimaryBtn.setAttribute("href", slide.primaryHref);
        }
        if (heroSecondaryBtn) {
          heroSecondaryBtn.textContent = slide.secondaryText;
          heroSecondaryBtn.setAttribute("href", slide.secondaryHref);
        }
      };

      if (instant || !heroContent) {
        applyText();
      } else {
        heroContent.classList.add("switching");
        setTimeout(() => {
          applyText();
          heroContent.classList.remove("switching");
        }, 200);
      }
    };

    const startHeroAuto = () => {
      stopHeroAuto();
      heroTimer = setInterval(() => goToSlide(activeSlideIdx + 1), 5500);
    };

    const stopHeroAuto = () => {
      if (heroTimer) {
        clearInterval(heroTimer);
        heroTimer = null;
      }
    };

    if (heroPrev) {
      heroPrev.addEventListener("click", () => {
        goToSlide(activeSlideIdx - 1);
        startHeroAuto();
      });
    }
    if (heroNext) {
      heroNext.addEventListener("click", () => {
        goToSlide(activeSlideIdx + 1);
        startHeroAuto();
      });
    }
    heroDotEls.forEach((dot) => {
      dot.addEventListener("click", () => {
        goToSlide(Number(dot.dataset.slide));
        startHeroAuto();
      });
    });

    if (heroSection) {
      heroSection.addEventListener("mouseenter", stopHeroAuto);
      heroSection.addEventListener("mouseleave", startHeroAuto);
      heroSection.addEventListener(
        "touchstart",
        (e) => {
          touchStartX = e.changedTouches[0].screenX;
        },
        { passive: true }
      );
      heroSection.addEventListener(
        "touchend",
        (e) => {
          const diff = e.changedTouches[0].screenX - touchStartX;
          if (Math.abs(diff) > 48) {
            goToSlide(diff < 0 ? activeSlideIdx + 1 : activeSlideIdx - 1);
            startHeroAuto();
          }
        },
        { passive: true }
      );
    }

    startHeroAuto();
  }

  // 1.6 Desktop Floating QR Widget toggle
  const floatingQrWidget = document.getElementById("floatingQrWidget");
  const floatingQrToggle = document.getElementById("floatingQrToggle");
  const setQrWidgetOpen = (open) => {
    if (!floatingQrWidget || !floatingQrToggle) return;
    floatingQrWidget.classList.toggle("open", open);
    floatingQrToggle.setAttribute("aria-expanded", String(open));
  };

  if (floatingQrToggle) {
    floatingQrToggle.addEventListener("click", (e) => {
      e.stopPropagation();
      const willOpen = !floatingQrWidget.classList.contains("open");
      setQrWidgetOpen(willOpen);
    });
  }
  document.addEventListener("click", (e) => {
    if (floatingQrWidget && !floatingQrWidget.contains(e.target)) {
      setQrWidgetOpen(false);
    }
  });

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

  const buildImgStyle = (item) => {
    const pos = `object-position: ${escapeHtml(item.imgPosition || "center center")};`;
    const filter = item.imgFilter ? ` filter: ${escapeHtml(item.imgFilter)};` : "";
    return `${pos}${filter}`;
  };

  const openJadeModal = (item) => {
    if (!modal) return;
    modalImg.src = item.img;
    modalImg.alt = item.title;
    modalImg.style.objectPosition = item.imgPosition || "center center";
    modalImg.style.filter = item.imgFilter || "none";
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
        : filter === "new"
          ? data.collections.filter((item) => Boolean(item.isNew))
          : data.collections.filter((item) => item.category === filter);

    galleryGrid.innerHTML = filtered
      .map(
        (item) => `
        <article class="jade-card" data-id="${escapeHtml(item.id)}" tabindex="0" role="button" aria-label="查看 ${escapeHtml(item.title)} 溯源详情">
          <div class="jade-card-img">
            <img src="${escapeHtml(item.img)}" alt="${escapeHtml(item.title)}" style="${buildImgStyle(item)}" />
            <span class="jade-badge">${escapeHtml(item.badge)}</span>
            ${item.isNew ? '<span class="jade-new-tag">新品</span>' : ""}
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

  const filterBtns = document.querySelectorAll("#collections .filter-btn");
  filterBtns.forEach((btn) => {
    const key = btn.dataset.filter;
    const baseLabel = btn.dataset.label || btn.textContent.trim();
    const count =
      key === "all"
        ? data.collections.length
        : key === "new"
          ? data.collections.filter((item) => Boolean(item.isNew)).length
          : data.collections.filter((item) => item.category === key).length;
    btn.innerHTML = `${escapeHtml(baseLabel)}<span class="filter-count">${count}</span>`;

    btn.addEventListener("click", () => {
      filterBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      renderGallery(key);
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
            <img src="${escapeHtml(record.img)}" alt="${escapeHtml(record.title)}" style="${buildImgStyle(record)}" />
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

  // 5.5 News Center & Detail Modal (filter, featured+list, prev/next, share & ?news= deep link)
  const newsLayout = document.getElementById("newsLayout");
  const newsFilterBtns = document.querySelectorAll(".news-filter-btn");
  const newsModal = document.getElementById("newsModal");
  const newsModalClose = document.getElementById("newsModalClose");
  const newsModalImg = document.getElementById("newsModalImg");
  const newsModalCategory = document.getElementById("newsModalCategory");
  const newsModalDate = document.getElementById("newsModalDate");
  const newsModalSource = document.getElementById("newsModalSource");
  const newsModalTitle = document.getElementById("newsModalTitle");
  const newsModalHighlights = document.getElementById("newsModalHighlights");
  const newsModalBody = document.getElementById("newsModalBody");
  const newsPrevBtn = document.getElementById("newsPrevBtn");
  const newsNextBtn = document.getElementById("newsNextBtn");
  const copyNewsLinkBtn = document.getElementById("copyNewsLinkBtn");
  const newsModalCta = document.getElementById("newsModalCta");

  let activeNewsList = data.news.slice();
  let currentNewsIndex = -1;
  let copyNewsTimer = null;

  const formatNewsDateParts = (dateStr) => {
    const parts = String(dateStr || "").split("-");
    if (parts.length === 3) {
      return { ym: `${parts[0]}.${parts[1]}`, day: parts[2] };
    }
    return { ym: "", day: dateStr || "" };
  };

  const renderNewsModalContent = (item) => {
    if (!newsModal || !item) return;
    newsModalImg.src = item.img;
    newsModalImg.alt = item.title;
    newsModalImg.style.objectPosition = item.imgPosition || "center center";
    newsModalCategory.textContent = item.categoryLabel;
    newsModalDate.textContent = item.date;
    newsModalSource.textContent = item.source;
    newsModalTitle.textContent = item.title;

    if (Array.isArray(item.highlights) && item.highlights.length > 0) {
      newsModalHighlights.style.display = "block";
      newsModalHighlights.innerHTML = `
        <div class="news-highlights-title">核心要点</div>
        <ul>${item.highlights.map((h) => `<li>${escapeHtml(h)}</li>`).join("")}</ul>
      `;
    } else {
      newsModalHighlights.style.display = "none";
      newsModalHighlights.innerHTML = "";
    }

    newsModalBody.innerHTML = (item.content || [])
      .map((para) => `<p>${escapeHtml(para)}</p>`)
      .join("");

    if (newsPrevBtn) newsPrevBtn.disabled = currentNewsIndex <= 0;
    if (newsNextBtn) newsNextBtn.disabled = currentNewsIndex >= activeNewsList.length - 1;
    if (copyNewsLinkBtn) copyNewsLinkBtn.textContent = "复制新闻链接";
  };

  const openNewsModal = (item, listContext) => {
    if (!newsModal || !item) return;
    if (Array.isArray(listContext) && listContext.length > 0) {
      activeNewsList = listContext;
    }
    currentNewsIndex = activeNewsList.findIndex((n) => n.id === item.id);
    if (currentNewsIndex === -1) {
      activeNewsList = data.news.slice();
      currentNewsIndex = activeNewsList.findIndex((n) => n.id === item.id);
    }
    renderNewsModalContent(item);
    newsModal.classList.add("open");
    newsModal.scrollTop = 0;
    const modalCard = newsModal.querySelector(".news-modal-card");
    if (modalCard) modalCard.scrollTop = 0;
    syncBodyScrollLock();
  };

  const closeNewsModal = () => {
    if (!newsModal) return;
    newsModal.classList.remove("open");
    syncBodyScrollLock();
  };

  const renderNews = (filter = "all") => {
    if (!newsLayout) return;
    const filtered =
      filter === "all"
        ? data.news.slice()
        : data.news.filter((item) => item.category === filter);

    activeNewsList = filtered;

    if (filtered.length === 0) {
      newsLayout.classList.remove("news-layout--single");
      newsLayout.innerHTML = `<div class="news-empty">当前分类暂无新闻动态，敬请期待。</div>`;
      return;
    }

    const featuredItem = filtered.find((item) => item.featured) || filtered[0];
    const restItems = filtered.filter((item) => item.id !== featuredItem.id);
    const orderedForModal = [featuredItem, ...restItems];

    newsLayout.classList.toggle("news-layout--single", restItems.length === 0);

    const featuredHtml = `
      <article class="news-featured" data-news-id="${escapeHtml(featuredItem.id)}" tabindex="0" role="button" aria-label="阅读新闻：${escapeHtml(featuredItem.title)}">
        <div class="news-featured-media">
          <img src="${escapeHtml(featuredItem.img)}" alt="${escapeHtml(featuredItem.title)}" style="object-position: ${escapeHtml(featuredItem.imgPosition || "center center")};" />
          <div class="news-featured-badges">
            <span class="jade-badge">${escapeHtml(featuredItem.categoryLabel)}</span>
            ${featuredItem.featured ? `<span class="news-top-badge">头条聚焦</span>` : ""}
          </div>
        </div>
        <div class="news-featured-body">
          <div class="news-meta-line">
            <span>${escapeHtml(featuredItem.date)}</span>
            <span>·</span>
            <span>${escapeHtml(featuredItem.source)}</span>
          </div>
          <h3>${escapeHtml(featuredItem.title)}</h3>
          <p>${escapeHtml(featuredItem.summary)}</p>
          <div class="news-read-more">
            <span>阅读详情</span>
            <span>→</span>
          </div>
        </div>
      </article>
    `;

    const listHtml =
      restItems.length > 0
        ? `
      <div class="news-list">
        ${restItems
          .map((item) => {
            const { ym, day } = formatNewsDateParts(item.date);
            return `
            <article class="news-item" data-news-id="${escapeHtml(item.id)}" tabindex="0" role="button" aria-label="阅读新闻：${escapeHtml(item.title)}">
              <div class="news-item-date">
                <span class="news-item-day">${escapeHtml(day)}</span>
                <span class="news-item-ym">${escapeHtml(ym)}</span>
              </div>
              <div class="news-item-content">
                <div class="news-item-meta">
                  <span class="news-category-pill">${escapeHtml(item.categoryLabel)}</span>
                  <span>${escapeHtml(item.source)}</span>
                </div>
                <h3>${escapeHtml(item.title)}</h3>
                <p>${escapeHtml(item.summary)}</p>
              </div>
              <span class="news-item-arrow" aria-hidden="true">→</span>
            </article>
          `;
          })
          .join("")}
      </div>
    `
        : "";

    newsLayout.innerHTML = featuredHtml + listHtml;

    newsLayout.querySelectorAll("[data-news-id]").forEach((card) => {
      const targetNews = orderedForModal.find((n) => n.id === card.dataset.newsId);
      if (!targetNews) return;
      card.addEventListener("click", () => openNewsModal(targetNews, orderedForModal));
      card.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openNewsModal(targetNews, orderedForModal);
        }
      });
    });
  };

  renderNews("all");

  newsFilterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      newsFilterBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      renderNews(btn.dataset.newsFilter);
    });
  });

  if (newsModalClose) newsModalClose.addEventListener("click", closeNewsModal);
  if (newsModal) {
    newsModal.addEventListener("click", (e) => {
      if (e.target === newsModal) closeNewsModal();
    });
  }
  if (newsPrevBtn) {
    newsPrevBtn.addEventListener("click", () => {
      if (currentNewsIndex > 0) {
        currentNewsIndex -= 1;
        renderNewsModalContent(activeNewsList[currentNewsIndex]);
        const modalCard = newsModal?.querySelector(".news-modal-card");
        if (modalCard) modalCard.scrollTop = 0;
      }
    });
  }
  if (newsNextBtn) {
    newsNextBtn.addEventListener("click", () => {
      if (currentNewsIndex >= 0 && currentNewsIndex < activeNewsList.length - 1) {
        currentNewsIndex += 1;
        renderNewsModalContent(activeNewsList[currentNewsIndex]);
        const modalCard = newsModal?.querySelector(".news-modal-card");
        if (modalCard) modalCard.scrollTop = 0;
      }
    });
  }
  if (copyNewsLinkBtn) {
    copyNewsLinkBtn.addEventListener("click", async () => {
      const currentItem = activeNewsList[currentNewsIndex];
      if (!currentItem) return;
      const shareUrl = `${window.location.origin}${window.location.pathname}?news=${encodeURIComponent(currentItem.id)}`;
      if (copyNewsTimer) clearTimeout(copyNewsTimer);
      try {
        await copyTextWithFallback(shareUrl);
        copyNewsLinkBtn.textContent = "✓ 已复制链接";
      } catch {
        copyNewsLinkBtn.textContent = "请手动复制链接";
      }
      copyNewsTimer = setTimeout(() => {
        copyNewsLinkBtn.textContent = "复制新闻链接";
      }, 2200);
    });
  }
  if (newsModalCta) {
    newsModalCta.addEventListener("click", () => {
      const currentItem = activeNewsList[currentNewsIndex];
      closeNewsModal();
      const noteInput = document.getElementById("consultNote");
      if (noteInput && currentItem) {
        noteInput.value = `关于新闻《${currentItem.title}》的咨询：`;
      }
      document.getElementById("contact")?.scrollIntoView({ behavior: "smooth" });
    });
  }

  // Auto-open news modal when visited with ?news=ID
  const urlNewsParam = new URLSearchParams(window.location.search).get("news");
  if (urlNewsParam) {
    const matchedNews = data.news.find((item) => item.id === urlNewsParam);
    if (matchedNews) {
      openNewsModal(matchedNews, data.news.slice());
      setTimeout(() => {
        document.getElementById("news")?.scrollIntoView({ behavior: "smooth" });
      }, 180);
    }
  }

  // Global Escape key handler for drawer & all modals
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      setDrawerState(false);
      setQrWidgetOpen(false);
      closeJadeModal();
      closeArticleModal();
      closeNewsModal();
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
