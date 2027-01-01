// 鑫浩矿业官网交互逻辑

document.addEventListener("DOMContentLoaded", () => {
  // 1. Header scroll state & Mobile Drawer
  const header = document.getElementById("siteHeader");
  const handleScroll = () => {
    if (window.scrollY > 40) {
      header.classList.add("scrolled");
    } else {
      header.classList.remove("scrolled");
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
    document.body.style.overflow = open ? "hidden" : "";
  };

  if (mobileMenuBtn) {
    mobileMenuBtn.addEventListener("click", () => setDrawerState(true));
  }
  if (mobileDrawerClose) {
    mobileDrawerClose.addEventListener("click", () => setDrawerState(false));
  }
  if (mobileDrawerBackdrop) {
    mobileDrawerBackdrop.addEventListener("click", () => setDrawerState(false));
  }
  if (mobileDrawer) {
    mobileDrawer.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => setDrawerState(false));
    });
  }
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      setDrawerState(false);
    }
  });

  // 2. Craftsmanship process tabs
  const craftSteps = [
    {
      title: "01 · 昆仑相玉与科学开料",
      desc: "由从业二十年以上的资深相玉师亲赴新疆矿区验料，利用强光透射与显微结构观测评估玉肉细腻度、油润度与绺裂分布，制定精准切割方案，最大限度保留天然皮色与整料价值。"
    },
    {
      title: "02 · 因材施艺与东方画稿",
      desc: "秉持“玉必有工，工必有意”的传统美学，结合原石天然形态与俏色特点，由国家级及省级玉雕大师手绘设计稿，将昆仑山川、祥瑞瑞兽与现代极简审美融为一体。"
    },
    {
      title: "03 · 精雕细琢与层次塑造",
      desc: "综合运用圆雕、浮雕、镂空雕及阴刻线等传统非遗技法，历时数十乃至数百小时手工慢磨，使人物衣褶飘逸、器皿线条挺拔，赋予美玉沉稳传世的气韵。"
    },
    {
      title: "04 · 36道古法盘磨抛光",
      desc: "遵循古法逐级精研打磨，兼顾高光镜面与柔润哑光（亚光）质感，激发新疆和田玉独有的“凝脂感”与温润宝光，并送检国家权威机构出具一物一证溯源报告。"
    }
  ];

  const craftTabs = document.querySelectorAll(".craft-tab");
  const craftTitle = document.getElementById("craftTitle");
  const craftDesc = document.getElementById("craftDesc");

  craftTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      craftTabs.forEach((t) => t.classList.remove("active"));
      tab.classList.add("active");
      const idx = Number(tab.dataset.step);
      craftTitle.textContent = craftSteps[idx].title;
      craftDesc.textContent = craftSteps[idx].desc;
    });
  });

  // 3. Collection category filter
  const filterBtns = document.querySelectorAll(".filter-btn");
  const jadeCards = document.querySelectorAll(".jade-card");

  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      filterBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      const filter = btn.dataset.filter;

      jadeCards.forEach((card) => {
        if (filter === "all" || card.dataset.category === filter) {
          card.style.display = "block";
        } else {
          card.style.display = "none";
        }
      });
    });
  });

  // 4. Collection Detail Modal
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

  jadeCards.forEach((card) => {
    card.addEventListener("click", () => {
      modalImg.src = card.dataset.img;
      modalCategory.textContent = card.dataset.badge;
      modalTitle.textContent = card.dataset.title;
      modalDesc.textContent = card.dataset.desc;
      modalOrigin.textContent = card.dataset.origin;
      modalWeight.textContent = card.dataset.weight;
      modalCraft.textContent = card.dataset.craft;
      modalCert.textContent = card.dataset.cert;
      modal.classList.add("open");
    });
  });

  const closeModal = () => modal.classList.remove("open");
  modalClose.addEventListener("click", closeModal);
  modal.addEventListener("click", (e) => {
    if (e.target === modal) closeModal();
  });
  modalConsultBtn.addEventListener("click", () => {
    closeModal();
    const noteInput = document.getElementById("consultNote");
    if (noteInput) {
      noteInput.value = `希望咨询鉴赏：${modalTitle.textContent}（编号 ${modalCert.textContent}）`;
    }
    document.getElementById("contact").scrollIntoView({ behavior: "smooth" });
  });

  // 5. Certificate Verification Lookup
  const certDatabase = {
    "XH-2027-0108": {
      title: "《昆仑初雪》天然金皮籽料",
      category: "羊脂白玉 · 和田玉籽料",
      origin: "新疆和田玉龙喀什河矿带",
      weight: "68.5 g",
      refractive: "1.61（点测）",
      density: "2.95 g/cm³",
      craft: "天然原石 · 保留原始洒金皮色",
      ngtc: "NGTC-XJ-202701089",
      date: "2027-01-01",
      img: "assets/raw-jade.jpg"
    },
    "XH-2027-0214": {
      title: "《云龙护主》浮雕玉牌",
      category: "新疆白玉 · 软玉",
      origin: "新疆于田高海拔玉矿",
      weight: "46.2 g",
      refractive: "1.61（点测）",
      density: "2.96 g/cm³",
      craft: "浅浮雕 + 古法亚光打磨（大师落款）",
      ngtc: "NGTC-XJ-202702142",
      date: "2027-01-01",
      img: "assets/craft-carving.jpg"
    },
    "XH-2027-0309": {
      title: "《山河揽胜》昆仑山料摆件料",
      category: "新疆青白玉 · 矿源原石",
      origin: "新疆昆仑山脉自有矿区",
      weight: "1,850 g",
      refractive: "1.62（点测）",
      density: "2.97 g/cm³",
      craft: "原矿整料 · 支持大师定制",
      ngtc: "NGTC-XJ-202703095",
      date: "2027-01-01",
      img: "assets/hero-kunlun.jpg"
    },
    "XH-2027-0412": {
      title: "《凝脂无事》平安玉牌",
      category: "羊脂白玉 · 和田玉",
      origin: "新疆和田玉龙喀什河矿带",
      weight: "38.6 g",
      refractive: "1.61（点测）",
      density: "2.95 g/cm³",
      craft: "素面精磨 · 36道古法抛光",
      ngtc: "NGTC-XJ-202704128",
      date: "2027-01-01",
      img: "assets/raw-jade.jpg"
    },
    "XH-2027-0519": {
      title: "《昆仑问道》山水文房把件",
      category: "新疆白玉 · 俏色巧雕",
      origin: "新疆于田高海拔玉矿",
      weight: "92.4 g",
      refractive: "1.61（点测）",
      density: "2.96 g/cm³",
      craft: "随形俏色巧雕 · 大师签名",
      ngtc: "NGTC-XJ-202705193",
      date: "2027-01-01",
      img: "assets/craft-carving.jpg"
    },
    "XH-2027-0622": {
      title: "《雪脉鸿蒙》高海拔原生玉矿",
      category: "新疆和田玉 · 原生矿标",
      origin: "新疆昆仑山脉自有矿区",
      weight: "620.0 g",
      refractive: "1.61（点测）",
      density: "2.96 g/cm³",
      craft: "原生矿标 · 完整保留矿脉特征",
      ngtc: "NGTC-XJ-202706221",
      date: "2027-01-01",
      img: "assets/hero-kunlun.jpg"
    }
  };

  const verifyForm = document.getElementById("verifyForm");
  const certInput = document.getElementById("certInput");
  const verifyResult = document.getElementById("verifyResult");
  const sampleBtns = document.querySelectorAll(".sample-code");
  const modalVerifyBtn = document.getElementById("modalVerifyBtn");

  const renderCertResult = (rawCode) => {
    const code = rawCode.trim().toUpperCase();
    if (!code) return;

    const record =
      certDatabase[code] ||
      Object.values(certDatabase).find((item) => item.ngtc.toUpperCase() === code);

    if (record) {
      const matchedKey =
        certDatabase[code]
          ? code
          : Object.keys(certDatabase).find((k) => certDatabase[k] === record);

      verifyResult.innerHTML = `
        <div class="cert-card">
          <div class="cert-media">
            <img src="${record.img}" alt="${record.title}" />
            <span class="cert-seal-badge">鑫浩矿业 · 保真溯源</span>
          </div>
          <div class="cert-body">
            <div class="cert-status">✓ 核验通过 · 新疆昆仑正脉原矿出品</div>
            <h3>${record.title}</h3>
            <div class="cert-meta-grid">
              <div class="cert-meta-item"><span>鑫浩溯源编号</span><strong>${matchedKey}</strong></div>
              <div class="cert-meta-item"><span>国检证书编号</span><strong>${record.ngtc}</strong></div>
              <div class="cert-meta-item"><span>鉴定结论</span><strong>${record.category}</strong></div>
              <div class="cert-meta-item"><span>矿区产地</span><strong>${record.origin}</strong></div>
              <div class="cert-meta-item"><span>总质量</span><strong>${record.weight}</strong></div>
              <div class="cert-meta-item"><span>折射率 / 密度</span><strong>${record.refractive} / ${record.density}</strong></div>
              <div class="cert-meta-item"><span>工艺特征</span><strong>${record.craft}</strong></div>
              <div class="cert-meta-item"><span>签发日期</span><strong>${record.date}</strong></div>
            </div>
          </div>
        </div>
      `;
    } else {
      verifyResult.innerHTML = `
        <div class="cert-not-found">
          未查询到编号 <strong>${code}</strong> 对应的溯源记录。请核对编号是否输入有误，或联系鑫浩官方顾问进行人工复核。
        </div>
      `;
    }
  };

  verifyForm.addEventListener("submit", (e) => {
    e.preventDefault();
    renderCertResult(certInput.value);
  });

  sampleBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      certInput.value = btn.dataset.code;
      renderCertResult(btn.dataset.code);
    });
  });

  if (modalVerifyBtn) {
    modalVerifyBtn.addEventListener("click", () => {
      const code = modalCert.textContent;
      closeModal();
      certInput.value = code;
      renderCertResult(code);
      document.getElementById("verify").scrollIntoView({ behavior: "smooth" });
    });
  }

  // 6. Appointment Form Submission
  const form = document.getElementById("inquiryForm");
  const feedback = document.getElementById("formFeedback");
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    feedback.style.display = "block";
    form.reset();
  });
});
