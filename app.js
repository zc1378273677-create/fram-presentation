// ============================
// 1. Deck State & Navigation
// ============================
const slides = Array.from(document.querySelectorAll('.slide'));
let currentSlide = 0;
let demoNumber = localStorage.getItem('fram_demo_num') || '';

function updateStageScale() {
  const stage = document.getElementById('deckStage');
  if (!stage) return;
  if (window.innerWidth <= 900) {
    document.documentElement.style.setProperty('--stage-scale', '1');
    return;
  }
  const rect = stage.getBoundingClientRect();
  const scale = Math.min(rect.width / 1360, rect.height / 750) * 0.97;
  document.documentElement.style.setProperty('--stage-scale', scale.toFixed(4));
}

window.addEventListener('resize', updateStageScale);
document.addEventListener('fullscreenchange', () => setTimeout(updateStageScale, 80));
updateStageScale();

const presenterNotes = [
  '【开场约 25s】大家好，我是张冲。今天由我汇报我们小组的半导体存储器作业（感谢唐石超制作课件与互动网页，刘家诚、黄佳俊提供 API 奖品）。举起复刻好的实物 U 盘——它的实焊物理容量只有 8 KB（电脑显示 30 KB），今天将带大家从 1921 年一路讲到芯片和抽奖。',
  '【开场实验 50s】先展示 8 KB（Windows 卷显示 30.0 KB）有多小，再请一位同学报一个两位数，录入右侧网页黑板并同步写入实体 U 盘 DEMO.TXT，安全弹出拔下放讲台。同时抛出核心悬念：“这只有 8 KB 的 U 盘，到底能干嘛？”',
  '【前世时间轴 50s】依次点击 1921→1989→1999→2011→2023 五个里程碑：Valasek 从罗谢尔盐发现电滞；Scott 提出薄膜存储；富士通量产；Böscke 2011 发现掺硅 HfO2 拯救 CMOS 兼容性；2023 年做到 BEOL 1T1C 高耐久阵列。',
  '【电滞回线实验室 55s】直接拖动电场滑块或点击“+E 写入”→“撤去电场”，让全班直观看到 E=0 时极化不回零，而是锁定在 +Pr / -Pr 形成非易失 1 和 0。顺带澄清：“铁电”只是类比铁磁，器件里并不含铁。',
  '【1T1C 破坏性读出 60s】切换“初始存 1 / 存 0”，逐步演示读脉冲施加时的电荷差异（翻转态产生大电荷脉冲，未翻转态响应小）。重点解释：因为读出过程会把电畴统一推向同一个方向，芯片必须在感测后自动把原值写回。',
  '【底层粒度对比 45s】点击右上角“模拟：仅修改 1 个字节”，演示为什么 Flash 改 1 字节需要异地写新页+整块擦除，而 FRAM 可直接原位覆盖单个字节、零擦除等待且寿命高达 10¹²+。',
  '【前沿研究 60s】结合研究方向展开：传统 PZT/SBT 难兼容先进 CMOS；2011 氧化铪/HZO 打开局面。重点解读 Xiao 等 (2023) 130nm BEOL 16-kbit 阵列（30ns翻转、10⁹ 阵列耐久、位线窗口 0.5-0.8V vs 2.5-2.95V）与 Sony IEDM 2023 1Mb 3D 阵列，并对比 1T1C / 1T FeFET / FTJ。',
  '【电表算账 55s】用时间滑块从 1 小时→1 天→2 天→15 天→10 年逐步演示：1秒1次时，第 2 天 NOR Flash 写穿，第 15 天 EEPROM 写穿，到 10 年（3.15亿次）FRAM 仅消耗 0.03%！再对比外接芯片与 TI MSP430 片上集成。',
  '【实物解剖与验证 45s】解释真相：我们板子实焊的是 RC64V（物理 8 KB），Windows 显示 30 KB 是 CH331A 主控固件上报的虚拟 FAT 卷容量。顺便抖个冷知识：U 盘上的 USB 接口和 CH331A 主控会比 FRAM 先挂，把右边 8 脚芯片吹下来数据依然还在！然后插回 U 盘核对 DEMO.TXT。',
  '【灵魂一问揭晓 40s】依次翻开两张揭晓卡：先抖包袱“写写遗书——8 KB 够写两三千字，比主控活得还久”，再引出重头戏“放一个 5 块钱 API 密钥——AI 时代的红包！”直接引向抽奖。',
  '【文献备查页】汇集 7 篇从 1921 到 2023 的经典与前沿论文，支持按主题筛选与一键复制 DOI，方便课后老师与同学延伸查阅。',
  '【压轴抽奖】点击“排除本组 4 人”把张冲、唐石超、刘家诚、黄佳俊置灰，随后点击“开始滚动抽奖”送出 8 KB FRAM 铁电 U 盘本体 + 5 元 API 红包！'
];

function goToSlide(idx) {
  if (idx < 0 || idx >= slides.length) return;
  slides.forEach((s, i) => {
    s.classList.remove('active', 'prev');
    if (i === idx) s.classList.add('active');
    else if (i < idx) s.classList.add('prev');
  });
  currentSlide = idx;

  document.getElementById('slideCounter').textContent =
    `${String(idx + 1).padStart(2, '0')} / ${String(slides.length).padStart(2, '0')}`;
  document.getElementById('progressFill').style.width = `${((idx + 1) / slides.length) * 100}%`;
  document.getElementById('slideTitleFoot').textContent = slides[idx].dataset.title || '';
  document.getElementById('notesBody').textContent = presenterNotes[idx] || '';

  // Highlight nearest chapter pill
  const pills = Array.from(document.querySelectorAll('.chapter-pill'));
  let activePill = pills[0];
  pills.forEach(p => {
    p.classList.remove('active');
    if (Number(p.dataset.goto) <= idx) activePill = p;
  });
  if (activePill) activePill.classList.add('active');
}

document.getElementById('btnPrev').addEventListener('click', () => goToSlide(currentSlide - 1));
document.getElementById('btnNext').addEventListener('click', () => goToSlide(currentSlide + 1));
document.querySelectorAll('.chapter-pill').forEach(btn => {
  btn.addEventListener('click', () => goToSlide(Number(btn.dataset.goto)));
});

// Notes, Overview, Fullscreen
const notesDrawer = document.getElementById('notesDrawer');
document.getElementById('btnNotes').addEventListener('click', () => {
  notesDrawer.classList.toggle('open');
  document.getElementById('btnNotes').classList.toggle('active');
});
document.getElementById('btnCloseNotes').addEventListener('click', () => {
  notesDrawer.classList.remove('open');
  document.getElementById('btnNotes').classList.remove('active');
});

const overviewModal = document.getElementById('overviewModal');
function renderOverview() {
  const grid = document.getElementById('overviewGrid');
  grid.innerHTML = slides.map((s, i) => `
    <button class="overview-card ${i === currentSlide ? 'current' : ''}" onclick="goToSlide(${i}); overviewModal.classList.remove('open');">
      <div style="font-family:var(--font-mono); font-size:11px; color:var(--accent-mint);">SLIDE ${String(i + 1).padStart(2, '0')}</div>
      <div style="font-size:13.5px; font-weight:700; margin-top:4px;">${s.dataset.title}</div>
    </button>
  `).join('');
}
document.getElementById('btnOverview').addEventListener('click', () => {
  renderOverview();
  overviewModal.classList.add('open');
});
document.getElementById('btnCloseOverview').addEventListener('click', () => overviewModal.classList.remove('open'));
overviewModal.addEventListener('click', e => { if (e.target === overviewModal) overviewModal.classList.remove('open'); });

document.getElementById('btnFullscreen').addEventListener('click', () => {
  if (!document.fullscreenElement) document.documentElement.requestFullscreen().catch(() => {});
  else document.exitFullscreen().catch(() => {});
});

document.addEventListener('keydown', e => {
  const tag = (e.target.tagName || '').toLowerCase();
  if (tag === 'input' || tag === 'textarea') return;
  if (e.key === 'ArrowRight' || e.key === 'PageDown' || e.key === ' ') {
    e.preventDefault();
    goToSlide(currentSlide + 1);
  } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
    e.preventDefault();
    goToSlide(currentSlide - 1);
  } else if (e.key.toLowerCase() === 'n') {
    notesDrawer.classList.toggle('open');
  } else if (e.key.toLowerCase() === 'g') {
    renderOverview();
    overviewModal.classList.toggle('open');
  } else if (e.key.toLowerCase() === 'f') {
    document.getElementById('btnFullscreen').click();
  } else if (e.key === 'Escape') {
    overviewModal.classList.remove('open');
    document.getElementById('rosterModal').classList.remove('open');
    notesDrawer.classList.remove('open');
  }
});

// ============================
// 2. Slide 1 PCB Switcher
// ============================
const heroImg = document.getElementById('heroPcbImg');
const heroCap = document.getElementById('heroPcbCaption');
document.getElementById('btnShowCoverPcb').addEventListener('click', () => {
  heroImg.src = 'assets/cover_pcb.png';
  heroCap.textContent = '开源作者大尾巴《FRAM 铁电 U 盘》(CH331A + RC256V)';
  document.getElementById('btnShowCoverPcb').className = 'btn btn-primary';
  document.getElementById('btnShowOurPcb').className = 'btn btn-ghost';
});
document.getElementById('btnShowOurPcb').addEventListener('click', () => {
  heroImg.src = 'assets/replicated_full.png';
  heroCap.textContent = '小组手焊复刻实物板 (CH331A 主控 + RC64V + 写保护开关)';
  document.getElementById('btnShowOurPcb').className = 'btn btn-primary';
  document.getElementById('btnShowCoverPcb').className = 'btn btn-ghost';
});

// ============================
// 3. Slide 2 & Slide 9 Demo Number Blackboard
// ============================
function syncDemoUI() {
  const badge = document.getElementById('globalDemoBadge');
  const badgeVal = document.getElementById('globalDemoVal');
  const term = document.getElementById('demoTerminal');
  const inp = document.getElementById('demoNumberInput');
  if (demoNumber) {
    badge.classList.add('visible');
    badgeVal.textContent = demoNumber;
    inp.value = demoNumber;
    term.innerHTML = `
      <div>I:\\&gt; echo ${demoNumber} &gt; DEMO.TXT</div>
      <div style="color:#6ee7b7;">[已写入黑板记录] 原值 = <strong style="color:#fcd34d;">${demoNumber}</strong>（请同步保存进实体 U 盘并安全弹出）</div>
    `;
  }
}

document.getElementById('btnSaveDemo').addEventListener('click', () => {
  const val = document.getElementById('demoNumberInput').value.trim();
  if (!val) {
    alert('请先输入课堂同学报出的数字（如 42）');
    return;
  }
  demoNumber = val;
  localStorage.setItem('fram_demo_num', demoNumber);
  syncDemoUI();
  document.getElementById('revealDemoNumber').textContent = '••';
});

document.getElementById('btnRandomDemo').addEventListener('click', () => {
  const rand = String(Math.floor(10 + Math.random() * 90));
  document.getElementById('demoNumberInput').value = rand;
  demoNumber = rand;
  localStorage.setItem('fram_demo_num', demoNumber);
  syncDemoUI();
});

document.getElementById('btnRevealDemo').addEventListener('click', () => {
  const box = document.getElementById('revealDemoNumber');
  box.textContent = demoNumber || '未设置 (请在 Slide 2 录入)';
});

syncDemoUI();

// ============================
// 4. Slide 3 History Timeline
// ============================
const timelineData = [
  {
    year: '1921',
    badge: '物理现象发现',
    title: 'Valasek 发现罗谢尔盐的铁电电滞现象',
    paper: 'J. Valasek, Physical Review 17, 475 (1921)',
    doi: '10.1103/PhysRev.17.475',
    summary: '首次在酒石酸钾钠（罗谢尔盐）晶体中测得电极化强度 P 随外加电场 E 呈现与铁磁体相似的滞回环：撤去电场后，晶体依然保留方向相反的剩余极化。这是铁电存储器的物理原点。'
  },
  {
    year: '1989',
    badge: '存储器概念化',
    title: 'Scott & Paz de Araujo 提出铁电薄膜存储器',
    paper: 'J. F. Scott & C. A. Paz de Araujo, Science 246, 1400–1405 (1989)',
    doi: '10.1126/science.246.4936.1400',
    summary: '将体相铁电晶体推进到纳米级铁电薄膜，系统阐述了如何利用非易失剩余极化构造随机存取存储器（FeRAM），解决了低电压翻转与微缩化集成的核心思路。'
  },
  {
    year: '1999',
    badge: '商用量产落地',
    title: '富士通 (Fujitsu / RAMXEED) 量产商用 FRAM',
    paper: 'RAMXEED Corporate History (1995 / 1999 量产节点)',
    doi: '',
    summary: '将钙钛矿体系（如 PZT）铁电电容真正量产化，推出非易失、高速写入、高耐写的独立存储芯片与嵌入式产品，开启智能电表、工业控制与射频标签应用。'
  },
  {
    year: '2011',
    badge: '材料范式革命',
    title: 'Böscke 等在掺硅 HfO₂ 薄膜中发现铁电性',
    paper: 'T. S. Böscke et al., Applied Physics Letters 99, 102903 (2011)',
    doi: '10.1063/1.3634052',
    summary: '钙钛矿 PZT/SBT 长期受困于 CMOS 工艺污染与微缩极限。Böscke 团队证明晶圆厂常规 High-κ 材料 HfO₂ 在掺杂与应力下可稳定出非中心对称正交相 (Pca2₁)，彻底打通先进 CMOS 集成之路。'
  },
  {
    year: '2023',
    badge: 'BEOL 先进阵列',
    title: 'HZO 1T-1C 嵌入式阵列突破 10⁹~10¹¹ 次循环',
    paper: 'Xiao 等 (Sci. China Inf. Sci. 2023) & Okuno 等 / Sony (IEDM 2023)',
    doi: '10.1007/s11432-022-3469-5',
    summary: '2023 年西安电子科技大学等在 130 nm BEOL 集成 16-kbit HZO 1T1C 阵列，达成 >10⁹ 阵列循环耐久与 ~30 ns 翻转；同年 Sony 在 IEDM 报道 1 Mb 3D 圆柱 HZO FeRAM，实现 10¹¹ 耐久与 85 °C 十年保持。'
  }
];

const timelineVisuals = [
  // 0: 1921 Rochelle salt full photo (uncropped via object-fit: contain)
  `<img src="assets/rochelle_salt.png" alt="罗谢尔盐晶体" />
   <div class="photo-caption">
     <span>酒石酸钾钠（罗谢尔盐）晶体样本 · 完整展示</span>
     <span class="tag">ERS ROHU · CC BY 4.0</span>
   </div>`,

  // 1: 1989 Bulk crystal vs thin film SVG
  `<div style="flex:1; display:flex; align-items:center; justify-content:center; padding:14px;">
     <svg viewBox="0 0 460 270" style="width:100%; height:100%;">
       <rect x="8" y="8" width="444" height="254" rx="12" fill="#030b08" stroke="rgba(52,211,153,0.2)"/>
       <text x="230" y="36" text-anchor="middle" fill="#6ee7b7" font-size="14" font-weight="bold">从“体相晶体”迈向“薄膜存储”的电压跨越</text>
       <!-- Bulk -->
       <rect x="34" y="62" width="168" height="140" rx="10" fill="rgba(251,113,133,0.08)" stroke="rgba(251,113,133,0.35)"/>
       <text x="118" y="86" text-anchor="middle" fill="#fda4af" font-size="13" font-weight="bold">体相晶体 (毫米级)</text>
       <rect x="68" y="102" width="100" height="58" rx="4" fill="rgba(251,113,133,0.22)" stroke="#fb7185"/>
       <text x="118" y="135" text-anchor="middle" fill="#fecdd3" font-size="12" font-family="monospace">d ≈ 1 mm</text>
       <text x="118" y="185" text-anchor="middle" fill="#cbd5e1" font-size="12">翻转需数百~上千伏</text>
       <!-- Arrow -->
       <text x="230" y="138" text-anchor="middle" fill="#fbbf24" font-size="24" font-weight="bold">→</text>
       <!-- Thin film -->
       <rect x="258" y="62" width="168" height="140" rx="10" fill="rgba(52,211,153,0.1)" stroke="rgba(52,211,153,0.45)"/>
       <text x="342" y="86" text-anchor="middle" fill="#6ee7b7" font-size="13" font-weight="bold">铁电薄膜 (亚微米)</text>
       <rect x="292" y="114" width="100" height="6" rx="2" fill="#94a3b8"/>
       <rect x="292" y="120" width="100" height="14" rx="2" fill="#34d399"/>
       <rect x="292" y="134" width="100" height="6" rx="2" fill="#94a3b8"/>
       <text x="342" y="158" text-anchor="middle" fill="#a7f3d0" font-size="12" font-family="monospace">d ≈ 100 nm</text>
       <text x="342" y="185" text-anchor="middle" fill="#cbd5e1" font-size="12">&lt; 5 V 即可翻转写入！</text>
       <text x="230" y="236" text-anchor="middle" fill="#94a3b8" font-size="12">核心公式：V_c = E_c × d（厚度降 4 个量级 → 电压兼容 CMOS 芯片）</text>
     </svg>
   </div>
   <div class="photo-caption"><span>示意图：Scott &amp; Paz de Araujo (1989) 薄膜化思路</span><span class="tag">Science 1989</span></div>`,

  // 2: 1999 Perovskite PZT cell & commercialization
  `<div style="flex:1; display:flex; align-items:center; justify-content:center; padding:14px;">
     <svg viewBox="0 0 460 270" style="width:100%; height:100%;">
       <rect x="8" y="8" width="444" height="254" rx="12" fill="#030b08" stroke="rgba(52,211,153,0.2)"/>
       <text x="230" y="36" text-anchor="middle" fill="#fcd34d" font-size="14" font-weight="bold">第一代商用：钙钛矿 ABO₃ (PZT / SBT) 双稳态晶胞</text>
       <!-- State 1 -->
       <rect x="44" y="60" width="160" height="148" rx="10" fill="rgba(52,211,153,0.08)" stroke="rgba(52,211,153,0.38)"/>
       <rect x="84" y="88" width="80" height="80" fill="none" stroke="#94a3b8" stroke-width="2"/>
       <circle cx="84" cy="88" r="5" fill="#cbd5e1"/><circle cx="164" cy="88" r="5" fill="#cbd5e1"/>
       <circle cx="84" cy="168" r="5" fill="#cbd5e1"/><circle cx="164" cy="168" r="5" fill="#cbd5e1"/>
       <circle cx="124" cy="112" r="10" fill="#34d399"/>
       <text x="124" y="116" text-anchor="middle" fill="#032116" font-size="9" font-weight="bold">Ti/Zr</text>
       <text x="124" y="150" text-anchor="middle" fill="#6ee7b7" font-size="18" font-weight="bold">↑ +Pr</text>
       <text x="124" y="194" text-anchor="middle" fill="#cbd5e1" font-size="12">中心离子偏上 → 逻辑 1</text>
       <!-- Double Arrow -->
       <text x="230" y="135" text-anchor="middle" fill="#fbbf24" font-size="22" font-weight="bold">⇄</text>
       <!-- State 0 -->
       <rect x="256" y="60" width="160" height="148" rx="10" fill="rgba(56,189,248,0.08)" stroke="rgba(56,189,248,0.38)"/>
       <rect x="296" y="88" width="80" height="80" fill="none" stroke="#94a3b8" stroke-width="2"/>
       <circle cx="296" cy="88" r="5" fill="#cbd5e1"/><circle cx="376" cy="88" r="5" fill="#cbd5e1"/>
       <circle cx="296" cy="168" r="5" fill="#cbd5e1"/><circle cx="376" cy="168" r="5" fill="#cbd5e1"/>
       <circle cx="336" cy="144" r="10" fill="#38bdf8"/>
       <text x="336" y="148" text-anchor="middle" fill="#032116" font-size="9" font-weight="bold">Ti/Zr</text>
       <text x="336" y="115" text-anchor="middle" fill="#7dd3fc" font-size="18" font-weight="bold">↓ -Pr</text>
       <text x="336" y="194" text-anchor="middle" fill="#cbd5e1" font-size="12">中心离子偏下 → 逻辑 0</text>
       <text x="230" y="236" text-anchor="middle" fill="#94a3b8" font-size="11.5">1999 富士通量产商用 FRAM；但钙钛矿含铅/需高温退火，微缩受阻于 ~130nm</text>
     </svg>
   </div>
   <div class="photo-caption"><span>示意图：PZT 钙钛矿晶胞离子偏心与商用局限</span><span class="tag gold">Fujitsu 1999</span></div>`,

  // 3: 2011 HfO2 Pca21 orthorhombic phase breakthrough
  `<div style="flex:1; display:flex; align-items:center; justify-content:center; padding:14px;">
     <svg viewBox="0 0 460 270" style="width:100%; height:100%;">
       <rect x="8" y="8" width="444" height="254" rx="12" fill="#030b08" stroke="rgba(56,189,248,0.28)"/>
       <text x="230" y="36" text-anchor="middle" fill="#7dd3fc" font-size="14" font-weight="bold">2011 救世主：标准 CMOS 栅介质 HfO₂ 变身铁电体</text>
       <!-- Paraelectric -->
       <rect x="34" y="60" width="168" height="145" rx="10" fill="rgba(148,163,184,0.08)" stroke="rgba(148,163,184,0.3)"/>
       <text x="118" y="85" text-anchor="middle" fill="#cbd5e1" font-size="13" font-weight="bold">传统单斜相 (m-phase)</text>
       <rect x="78" y="104" width="80" height="58" rx="6" fill="rgba(148,163,184,0.16)" stroke="#94a3b8"/>
       <circle cx="118" cy="133" r="8" fill="#cbd5e1"/>
       <text x="118" y="186" text-anchor="middle" fill="#94a3b8" font-size="12">中心对称 · 无铁电性</text>
       <!-- Arrow -->
       <text x="230" y="128" text-anchor="middle" fill="#38bdf8" font-size="12" font-weight="bold">Si / Zr 掺杂</text>
       <text x="230" y="148" text-anchor="middle" fill="#38bdf8" font-size="22" font-weight="bold">→</text>
       <!-- Ferroelectric Pca21 -->
       <rect x="258" y="60" width="168" height="145" rx="10" fill="rgba(56,189,248,0.12)" stroke="rgba(56,189,248,0.5)"/>
       <text x="342" y="85" text-anchor="middle" fill="#7dd3fc" font-size="13" font-weight="bold">正交相 o-phase (Pca2₁)</text>
       <rect x="302" y="104" width="80" height="58" rx="6" fill="rgba(56,189,248,0.18)" stroke="#38bdf8"/>
       <circle cx="342" cy="119" r="8" fill="#fbbf24"/>
       <text x="342" y="148" text-anchor="middle" fill="#fde68a" font-size="13" font-weight="bold">极化产生!</text>
       <text x="342" y="186" text-anchor="middle" fill="#6ee7b7" font-size="12">非中心对称 · 10 nm 超薄铁电</text>
       <text x="230" y="236" text-anchor="middle" fill="#cbd5e1" font-size="11.5">HfO₂ 本就是 45nm 以下晶圆厂标配 High-κ 材料 → 零污染兼容先进 CMOS</text>
     </svg>
   </div>
   <div class="photo-caption"><span>示意图：Böscke et al. (2011) 正交相 Pca2₁ 铁电机制</span><span class="tag cyan">APL 2011</span></div>`,

  // 4: 2023 BEOL HZO 1T1C stack
  `<div style="flex:1; display:flex; align-items:center; justify-content:center; padding:14px;">
     <svg viewBox="0 0 460 270" style="width:100%; height:100%;">
       <rect x="8" y="8" width="444" height="254" rx="12" fill="#030b08" stroke="rgba(52,211,153,0.3)"/>
       <text x="230" y="34" text-anchor="middle" fill="#6ee7b7" font-size="14" font-weight="bold">2023 BEOL 集成：把 HZO 电容“搭”在金属互连层上</text>
       <!-- M7 -->
       <rect x="90" y="54" width="280" height="20" rx="4" fill="rgba(245,158,11,0.28)" stroke="#fbbf24"/>
       <text x="230" y="68" text-anchor="middle" fill="#fde68a" font-size="11.5" font-weight="bold">Metal 7 (Plate Line)</text>
       <!-- HZO FeCap Stack -->
       <rect x="135" y="78" width="190" height="12" fill="#64748b"/>
       <rect x="135" y="90" width="190" height="24" fill="rgba(52,211,153,0.35)" stroke="#34d399"/>
       <rect x="135" y="114" width="190" height="12" fill="#64748b"/>
       <text x="230" y="106" text-anchor="middle" fill="#ecfdf5" font-size="11.5" font-weight="bold">TaN / 20nm HZO / TaN 铁电电容</text>
       <!-- M6 & Via -->
       <rect x="220" y="126" width="20" height="20" fill="#f59e0b"/>
       <rect x="90" y="146" width="280" height="20" rx="4" fill="rgba(245,158,11,0.28)" stroke="#fbbf24"/>
       <text x="230" y="160" text-anchor="middle" fill="#fde68a" font-size="11.5" font-weight="bold">Metal 6 (连接下方 M1~M5 互连)</text>
       <!-- FEOL Transistor -->
       <rect x="90" y="182" width="280" height="44" rx="6" fill="rgba(56,189,248,0.12)" stroke="#38bdf8"/>
       <text x="230" y="208" text-anchor="middle" fill="#7dd3fc" font-size="12.5" font-weight="bold">FEOL 底层：130 nm CMOS 选通晶体管 (1T)</text>
       <text x="230" y="248" text-anchor="middle" fill="#cbd5e1" font-size="11">16-kbit 阵列 &gt;10⁹ 次 (Xiao 2023) · 1Mb 3D 阵列 10¹¹ 次 (Sony IEDM)</text>
     </svg>
   </div>
   <div class="photo-caption"><span>示意图：BEOL 兼容 HZO 1T-1C 存储单元立体集成</span><span class="tag">2023 Frontier</span></div>`
];

function renderTimeline(idx) {
  document.querySelectorAll('.tl-node').forEach((n, i) => n.classList.toggle('active', i === idx));
  document.getElementById('timelineVisualWrap').innerHTML = timelineVisuals[idx];
  const d = timelineData[idx];
  document.getElementById('timelineDetailCard').innerHTML = `
    <div style="display:flex; flex-direction:column; gap:10px;">
      <div style="display:flex; justify-content:space-between; align-items:center;">
        <span class="tag">${d.badge}</span>
        <span style="font-family:var(--font-mono); font-size:22px; font-weight:800; color:var(--accent-mint-bright);">${d.year}</span>
      </div>
      <h3 style="font-size:21px; line-height:1.3;">${d.title}</h3>
      <p style="font-size:14.5px; color:#cbd5e1; line-height:1.65;">${d.summary}</p>
    </div>
    <div style="padding-top:12px; border-top:1px solid var(--border-subtle); display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
      <span style="font-size:12px; color:var(--text-muted);">${d.paper}</span>
      ${d.doi ? `<a class="doi-link" href="https://doi.org/${d.doi}" target="_blank" rel="noopener">DOI: ${d.doi} ↗</a>` : ''}
    </div>
  `;
}

document.querySelectorAll('.tl-node').forEach(btn => {
  btn.addEventListener('click', () => renderTimeline(Number(btn.dataset.idx)));
});
renderTimeline(0);

// ============================
// 5. Slide 4 Interactive P-E Hysteresis Loop
// ============================
const peCanvas = document.getElementById('peCanvas');
const peCtx = peCanvas.getContext('2d');
const eSlider = document.getElementById('eFieldSlider');
const dipoleGrid = document.getElementById('dipoleGrid');

// Build 18 dipole cells
for (let i = 0; i < 18; i++) {
  const cell = document.createElement('div');
  cell.className = 'dipole-cell';
  cell.textContent = '↑';
  dipoleGrid.appendChild(cell);
}

let branch = 'upper'; // 'upper' (from +E, +Pr at E=0) or 'lower' (from -E, -Pr at E=0)
let currentE = 0;     // -1 .. 1

function evalUpper(e) {
  // e in [-1, 1], coercive field around -0.38
  return 0.88 * Math.tanh(3.6 * (e + 0.36)) + 0.1 * e;
}
function evalLower(e) {
  // e in [-1, 1], coercive field around +0.38
  return 0.88 * Math.tanh(3.6 * (e - 0.36)) + 0.1 * e;
}

function drawHysteresis() {
  const w = peCanvas.width, h = peCanvas.height;
  const cx = w / 2, cy = h / 2;
  const sx = 185, sy = 125;

  peCtx.clearRect(0, 0, w, h);

  // Subtle grid
  peCtx.strokeStyle = 'rgba(52, 211, 153, 0.08)';
  peCtx.lineWidth = 1;
  for (let gx = 40; gx < w; gx += 40) {
    peCtx.beginPath(); peCtx.moveTo(gx, 15); peCtx.lineTo(gx, h - 15); peCtx.stroke();
  }
  for (let gy = 25; gy < h; gy += 40) {
    peCtx.beginPath(); peCtx.moveTo(20, gy); peCtx.lineTo(w - 20, gy); peCtx.stroke();
  }

  // Axes
  peCtx.strokeStyle = '#64748b';
  peCtx.lineWidth = 1.6;
  peCtx.beginPath(); peCtx.moveTo(28, cy); peCtx.lineTo(w - 28, cy); peCtx.stroke();
  peCtx.beginPath(); peCtx.moveTo(cx, 20); peCtx.lineTo(cx, h - 20); peCtx.stroke();

  peCtx.fillStyle = '#94a3b8';
  peCtx.font = '12px Consolas, monospace';
  peCtx.fillText('E (+)', w - 58, cy + 16);
  peCtx.fillText('E (-)', 28, cy + 16);
  peCtx.fillText('Polarization P', cx + 8, 28);

  // Upper branch
  peCtx.strokeStyle = branch === 'upper' ? '#34d399' : 'rgba(52, 211, 153, 0.35)';
  peCtx.lineWidth = branch === 'upper' ? 3.2 : 2;
  peCtx.beginPath();
  for (let i = 0; i <= 100; i++) {
    const e = -1 + (2 * i) / 100;
    const p = evalUpper(e);
    const x = cx + e * sx;
    const y = cy - p * sy;
    if (i === 0) peCtx.moveTo(x, y); else peCtx.lineTo(x, y);
  }
  peCtx.stroke();

  // Lower branch
  peCtx.strokeStyle = branch === 'lower' ? '#38bdf8' : 'rgba(56, 189, 248, 0.35)';
  peCtx.lineWidth = branch === 'lower' ? 3.2 : 2;
  peCtx.beginPath();
  for (let i = 0; i <= 100; i++) {
    const e = -1 + (2 * i) / 100;
    const p = evalLower(e);
    const x = cx + e * sx;
    const y = cy - p * sy;
    if (i === 0) peCtx.moveTo(x, y); else peCtx.lineTo(x, y);
  }
  peCtx.stroke();

  // Remanent polarization markers (+Pr, -Pr)
  const pPlus = evalUpper(0), pMinus = evalLower(0);
  [[pPlus, '+Pr (态 1)', '#34d399', -10], [pMinus, '-Pr (态 0)', '#38bdf8', 18]].forEach(([pv, lbl, col, dy]) => {
    const py = cy - pv * sy;
    peCtx.fillStyle = col;
    peCtx.beginPath(); peCtx.arc(cx, py, 5, 0, Math.PI * 2); peCtx.fill();
    peCtx.font = 'bold 12px "Microsoft YaHei", sans-serif';
    peCtx.fillText(lbl, cx + 10, py + (dy < 0 ? 4 : 4));
  });

  // Operating point
  const curP = branch === 'upper' ? evalUpper(currentE) : evalLower(currentE);
  const px = cx + currentE * sx;
  const py = cy - curP * sy;

  peCtx.fillStyle = 'rgba(245, 158, 11, 0.25)';
  peCtx.beginPath(); peCtx.arc(px, py, 14, 0, Math.PI * 2); peCtx.fill();
  peCtx.fillStyle = '#fbbf24';
  peCtx.beginPath(); peCtx.arc(px, py, 6.5, 0, Math.PI * 2); peCtx.fill();

  // Update readout & dipoles
  const mv = (currentE * 2.5).toFixed(2);
  document.getElementById('eFieldReadout').textContent =
    Math.abs(currentE) < 0.03 ? '0.00 MV/cm (撤去电场)' : `${mv} MV/cm`;

  const stateLbl = document.getElementById('bitStateLabel');
  if (curP >= 0) {
    stateLbl.textContent = Math.abs(currentE) < 0.03 ? '剩余极化 +Pr → 存“1”' : '正向极化 (+P)';
    stateLbl.style.color = '#6ee7b7';
  } else {
    stateLbl.textContent = Math.abs(currentE) < 0.03 ? '剩余极化 -Pr → 存“0”' : '反向极化 (-P)';
    stateLbl.style.color = '#7dd3fc';
  }

  const cells = Array.from(dipoleGrid.children);
  const ratio = (curP + 1) / 2; // 0 to 1
  const upCount = Math.round(ratio * cells.length);
  cells.forEach((cell, idx) => {
    const isUp = idx < upCount;
    cell.textContent = isUp ? '↑' : '↓';
    cell.style.color = isUp ? '#6ee7b7' : '#7dd3fc';
    cell.style.background = isUp ? 'rgba(52,211,153,0.14)' : 'rgba(56,189,248,0.14)';
    cell.style.borderColor = isUp ? 'rgba(52,211,153,0.38)' : 'rgba(56,189,248,0.38)';
  });
}

eSlider.addEventListener('input', () => {
  currentE = Number(eSlider.value) / 100;
  if (currentE > 0.58) branch = 'upper';
  else if (currentE < -0.58) branch = 'lower';
  drawHysteresis();
});

function animateESweep(targetE, newBranch) {
  if (newBranch) branch = newBranch;
  const start = currentE;
  const steps = 18;
  let k = 0;
  const timer = setInterval(() => {
    k++;
    currentE = start + ((targetE - start) * k) / steps;
    eSlider.value = Math.round(currentE * 100);
    if (currentE > 0.58) branch = 'upper';
    if (currentE < -0.58) branch = 'lower';
    drawHysteresis();
    if (k >= steps) clearInterval(timer);
  }, 18);
}

document.getElementById('btnPulsePos').addEventListener('click', () => animateESweep(0.85, 'upper'));
document.getElementById('btnPulseNeg').addEventListener('click', () => animateESweep(-0.85, 'lower'));
document.getElementById('btnZeroField').addEventListener('click', () => animateESweep(0));
drawHysteresis();

// ============================
// 6. Slide 5 Interactive 1T1C Circuit Simulator
// ============================
let initBit = 1; // 1 = unswitched, 0 = switched on read
let readStep = 0;
let autoReadTimer = null;

function render1T1C() {
  const wlActive = readStep >= 1;
  const pulseActive = readStep === 1 || readStep === 2;
  const writebackActive = readStep === 3;

  // Polarization arrow direction inside FeCap
  let capArrow = initBit === 1 ? '↑' : '↓';
  let capColor = initBit === 1 ? '#34d399' : '#38bdf8';
  if (readStep === 1 || readStep === 2) {
    // Read pulse pushes polarization UP
    capArrow = '↑';
    capColor = '#fbbf24';
  } else if (readStep === 3) {
    capArrow = initBit === 1 ? '↑' : '↓';
    capColor = initBit === 1 ? '#34d399' : '#38bdf8';
  }

  const isSwitching = initBit === 0 && (readStep === 1 || readStep === 2);
  const blLabel = readStep === 0 ? 'Bit Line (预充 0V)' :
    (readStep === 1 || readStep === 2)
      ? (initBit === 0 ? 'Bit Line: 大电荷脉冲 → 2.6V (原为 0!)' : 'Bit Line: 小电荷响应 → 0.6V (原为 1!)')
      : (initBit === 0 ? 'Bit Line: 反向写回脉冲恢复“0”' : 'Bit Line: 保持/确认“1”');

  document.getElementById('circuitSvgWrap').innerHTML = `
    <svg viewBox="0 0 480 300" style="width:100%; height:auto; display:block;">
      <!-- Background labels -->
      <rect x="10" y="10" width="460" height="280" rx="12" fill="#030b08" stroke="rgba(52,211,153,0.18)"/>

      <!-- Word Line (vertical red/glow) -->
      <line x1="115" y1="35" x2="115" y2="250" stroke="${wlActive ? '#fb7185' : '#64748b'}" stroke-width="${wlActive ? 4 : 2.5}"/>
      <text x="58" y="30" fill="${wlActive ? '#fda4af' : '#94a3b8'}" font-size="13" font-weight="bold">Word Line (字线)</text>
      <text x="46" y="50" fill="${wlActive ? '#fb7185' : '#64748b'}" font-size="11" font-family="monospace">${wlActive ? 'HIGH (导通)' : '0V (关闭)'}</text>

      <!-- Gate connection -->
      <line x1="115" y1="145" x2="165" y2="145" stroke="${wlActive ? '#fb7185' : '#64748b'}" stroke-width="3"/>
      <line x1="165" y1="115" x2="165" y2="175" stroke="#e2e8f0" stroke-width="3"/>
      <!-- Transistor Channel -->
      <line x1="180" y1="115" x2="180" y2="175" stroke="${wlActive ? '#34d399' : '#94a3b8'}" stroke-width="3"/>
      <line x1="180" y1="120" x2="215" y2="120" stroke="#e2e8f0" stroke-width="2.5"/>
      <line x1="180" y1="170" x2="180" y2="230" stroke="#e2e8f0" stroke-width="2.5"/>
      <text x="150" y="198" fill="#94a3b8" font-size="11">选通晶体管 (1T)</text>

      <!-- Bit Line (horizontal blue) -->
      <line x1="45" y1="230" x2="380" y2="230" stroke="${pulseActive ? '#38bdf8' : '#3b82f6'}" stroke-width="${pulseActive ? 4 : 2.5}"/>
      <circle cx="180" cy="230" r="4.5" fill="#38bdf8"/>
      <text x="50" y="254" fill="#7dd3fc" font-size="12.5" font-weight="bold">${blLabel}</text>

      <!-- Sense Amplifier -->
      <polygon points="380,210 380,250 426,230" fill="${readStep >= 2 ? 'rgba(245,158,11,0.28)' : 'rgba(255,255,255,0.06)'}" stroke="${readStep >= 2 ? '#fbbf24' : '#64748b'}" stroke-width="2"/>
      <text x="372" y="270" fill="${readStep >= 2 ? '#fcd34d' : '#94a3b8'}" font-size="11.5" font-weight="bold">感测放大器 SA</text>

      <!-- Connection to FeCap -->
      <line x1="215" y1="120" x2="215" y2="85" stroke="#e2e8f0" stroke-width="2.5"/>
      <line x1="215" y1="85" x2="275" y2="85" stroke="#e2e8f0" stroke-width="2.5"/>

      <!-- Ferroelectric Capacitor (1C) -->
      <rect x="275" y="55" width="76" height="60" rx="8" fill="rgba(52,211,153,0.08)" stroke="${capColor}" stroke-width="2.5"/>
      <line x1="292" y1="68" x2="292" y2="102" stroke="#e2e8f0" stroke-width="3"/>
      <line x1="334" y1="68" x2="334" y2="102" stroke="#e2e8f0" stroke-width="3"/>
      <!-- Ferroelectric oblique slash symbol -->
      <line x1="286" y1="64" x2="340" y2="106" stroke="${capColor}" stroke-width="2" stroke-dasharray="4 3"/>
      <text x="313" y="93" text-anchor="middle" fill="${capColor}" font-size="24" font-weight="bold">${capArrow}</text>
      <text x="313" y="43" text-anchor="middle" fill="#cbd5e1" font-size="12" font-weight="bold">铁电电容 (1C)</text>

      <!-- Plate Line -->
      <line x1="351" y1="85" x2="415" y2="85" stroke="${pulseActive || writebackActive ? '#fbbf24' : '#94a3b8'}" stroke-width="3"/>
      <line x1="415" y1="45" x2="415" y2="165" stroke="${pulseActive || writebackActive ? '#fbbf24' : '#94a3b8'}" stroke-width="3"/>
      <text x="366" y="182" fill="#fcd34d" font-size="11.5" font-weight="bold">Plate Line (板线)</text>

      ${isSwitching ? `<text x="230" y="155" fill="#fbbf24" font-size="13" font-weight="bold">⚡ 极化翻转！释放大电荷</text>` : ''}
      ${readStep === 3 && initBit === 0 ? `<text x="230" y="155" fill="#38bdf8" font-size="13" font-weight="bold">↩ 破坏后正在恢复“0”</text>` : ''}
    </svg>
  `;

  const stepDescriptions = [
    `<strong>① 待机保持 (Word Line = 0V)：</strong>选通晶体管关闭，铁电电容与位线隔离。无论断电多久，电容内部电畴保持初始状态（当前设定为 <strong>“${initBit}”</strong>）。`,
    `<strong>② 读脉冲施加 (WL 开启，PL 加正脉冲)：</strong>读脉冲试图把电容极化推向同一个方向（↑）。${
      initBit === 0
        ? '因为原来存“0”（↓），<strong>电畴发生剧烈翻转</strong>，向位线释放出很大的电荷脉冲！'
        : '因为原来存“1”（已经是 ↑），电畴不发生翻转，只产生很小的线性电容电荷响应。'
    }`,
    `<strong>③ 感测放大器判决：</strong>感测放大器将位线电压与参考电压（Vref）比较，准确认出原值是 <strong>“${initBit}”</strong>。但注意：此时电容里的电畴已经全朝上（↑）了——<strong>原数据“0”已被读破坏！</strong>`,
    `<strong>④ 自动写回恢复 (Write-back)：</strong>为了不丢失数据，芯片内部电路在同一个周期末尾自动施加写回脉冲，${
      initBit === 0 ? '将电容重新翻转回“↓”恢复存“0”。' : '确认维持“↑”存“1”。'
    } 对用户来说完全无感！`
  ];
  document.getElementById('readStepDesc').innerHTML = stepDescriptions[readStep];

  document.querySelectorAll('#readStepPills .step-pill').forEach(p => {
    p.classList.toggle('active', Number(p.dataset.step) === readStep);
  });
}

document.getElementById('btnInit1').addEventListener('click', () => {
  initBit = 1; readStep = 0;
  document.getElementById('btnInit1').className = 'btn btn-primary';
  document.getElementById('btnInit0').className = 'btn btn-ghost';
  render1T1C();
});
document.getElementById('btnInit0').addEventListener('click', () => {
  initBit = 0; readStep = 0;
  document.getElementById('btnInit0').className = 'btn btn-primary';
  document.getElementById('btnInit1').className = 'btn btn-ghost';
  render1T1C();
});
document.querySelectorAll('#readStepPills .step-pill').forEach(p => {
  p.addEventListener('click', () => {
    readStep = Number(p.dataset.step);
    render1T1C();
  });
});
document.getElementById('btnAutoRead').addEventListener('click', () => {
  if (autoReadTimer) clearInterval(autoReadTimer);
  readStep = 0; render1T1C();
  autoReadTimer = setInterval(() => {
    readStep++;
    render1T1C();
    if (readStep >= 3) { clearInterval(autoReadTimer); autoReadTimer = null; }
  }, 1450);
});
render1T1C();

// ============================
// 7. Slide 6 Memory Granularity Simulator
// ============================
let simPhase = 'idle'; // 'idle' | 'updating' | 'done'

function renderGranularity() {
  const makeCells = (type) => {
    let html = '';
    for (let i = 0; i < 16; i++) {
      let cls = 'mem-cell';
      if (simPhase === 'updating') {
        if (type === 'dram' && i === 3) cls += ' active-write';
        if (type === 'nand') cls += ' active-erase';
        if (type === 'fram' && i === 3) cls += ' active-write';
      } else if (simPhase === 'done') {
        if (type === 'dram') cls += ' active-lost';
        if (type === 'nand' && i === 11) cls += ' active-write';
        if (type === 'fram' && i === 3) cls += ' active-write';
      }
      html += `<div class="${cls}"></div>`;
    }
    return html;
  };

  document.getElementById('granularityGrid').innerHTML = `
    <div class="card" style="padding:14px 16px;">
      <div style="display:flex; justify-content:space-between; font-size:13.5px; font-weight:700;">
        <span>DRAM (易失性)</span>
        <span style="color:var(--accent-rose); font-size:12px;">${simPhase === 'done' ? '断电即清零' : '需每 ms 刷新'}</span>
      </div>
      <div class="block-cells">${makeCells('dram')}</div>
      <div style="font-size:12px; color:var(--text-muted); margin-top:4px;">改写极快，但一拔 USB 电容漏电，数据立刻消失。</div>
    </div>
    <div class="card" style="padding:14px 16px;">
      <div style="display:flex; justify-content:space-between; font-size:13.5px; font-weight:700;">
        <span>NAND 闪存</span>
        <span style="color:#fbbf24; font-size:12px;">${simPhase === 'updating' ? '触发整块擦除!' : simPhase === 'done' ? '异地写新页+磨损' : '按块擦除'}</span>
      </div>
      <div class="block-cells">${makeCells('nand')}</div>
      <div style="font-size:12px; color:var(--text-muted); margin-top:4px;">改 1 个字节也要写新页并回收擦除整块 (Block)，写放大严重。</div>
    </div>
    <div class="card card-highlight" style="padding:14px 16px;">
      <div style="display:flex; justify-content:space-between; font-size:13.5px; font-weight:700;">
        <span style="color:var(--accent-mint-bright);">串行 FRAM</span>
        <span style="color:var(--accent-mint-bright); font-size:12px;">${simPhase === 'done' ? '原位覆盖完成 ✓' : '字节级直接覆盖'}</span>
      </div>
      <div class="block-cells">${makeCells('fram')}</div>
      <div style="font-size:12px; color:#cbd5e1; margin-top:4px;">直接改写第 4 格单个字节，无擦除延迟，断电永久保留！</div>
    </div>
  `;
}

document.getElementById('btnSimulateByteUpdate').addEventListener('click', () => {
  simPhase = 'updating';
  renderGranularity();
  setTimeout(() => {
    simPhase = 'done';
    renderGranularity();
  }, 900);
});
renderGranularity();

// ============================
// 8. Slide 8 Smart Meter Endurance Calculator
// ============================
const DURATION_STEPS = [
  { label: '1 小时', seconds: 3600 },
  { label: '12 小时', seconds: 43200 },
  { label: '1 天', seconds: 86400 },
  { label: '2 天', seconds: 172800 },
  { label: '7 天 (1 周)', seconds: 604800 },
  { label: '15 天', seconds: 1296000 },
  { label: '1 个月', seconds: 2592000 },
  { label: '3 个月', seconds: 7776000 },
  { label: '6 个月', seconds: 15552000 },
  { label: '1 年', seconds: 31536000 },
  { label: '5 年', seconds: 157680000 },
  { label: '10 年', seconds: 315360000 }
];

function formatWriteCount(n) {
  if (n >= 1e8) return `${n.toLocaleString('en-US')} 次 (约 ${(n / 1e8).toFixed(2)} 亿)`;
  if (n >= 1e4) return `${n.toLocaleString('en-US')} 次 (约 ${(n / 1e4).toFixed(1)} 万)`;
  return `${n.toLocaleString('en-US')} 次`;
}

function updateEnduranceCalc() {
  const freq = Number(document.getElementById('freqSlider').value);
  const stepIdx = Number(document.getElementById('yearsSlider').value);
  const dur = DURATION_STEPS[stepIdx] || DURATION_STEPS[2];
  document.getElementById('freqVal').textContent = `${freq} 次/秒`;
  document.getElementById('yearsVal').textContent = dur.label;

  const total = freq * dur.seconds;
  document.getElementById('totalWritesText').textContent = formatWriteCount(total);

  const techs = [
    { name: 'NOR Flash (典型 10⁵ 次)', limit: 1e5 },
    { name: 'EEPROM (典型 10⁶ 次)', limit: 1e6 },
    { name: 'FRAM MB85RC64V (≥ 10¹² 次)', limit: 1e12 }
  ];

  document.getElementById('enduranceBars').innerHTML = techs.map(t => {
    const pct = Math.min(100, (total / t.limit) * 100);
    const dead = total > t.limit;
    const warn = !dead && pct >= 70;
    const displayPct = pct < 0.01 ? pct.toFixed(6) : pct < 1 ? pct.toFixed(2) : pct.toFixed(1);
    const color = dead ? 'var(--accent-rose)' : warn ? 'var(--accent-gold)' : 'var(--accent-mint)';
    const textCol = dead ? '#fda4af' : warn ? '#fcd34d' : '#6ee7b7';
    const ratioStr = (total / t.limit) >= 10 ? (total / t.limit).toFixed(0) : (total / t.limit).toFixed(1);
    const status = dead ? `已写穿报废 (${ratioStr}× 超限!)` : `已消耗 ${displayPct}% ${warn ? '(逼近上限!)' : '✓'}`;
    return `
      <div class="endurance-row">
        <div class="endurance-head">
          <span>${t.name}</span>
          <strong style="color:${textCol}; font-family:var(--font-mono);">${status}</strong>
        </div>
        <div class="endurance-bar-bg">
          <div class="endurance-bar-fill" style="width:${Math.max(dead ? 100 : 2.5, pct)}%; background:${color};"></div>
        </div>
      </div>
    `;
  }).join('');
}

window.setDurationPreset = (idx) => {
  document.getElementById('yearsSlider').value = String(idx);
  updateEnduranceCalc();
};

document.getElementById('freqSlider').addEventListener('input', updateEnduranceCalc);
document.getElementById('yearsSlider').addEventListener('input', updateEnduranceCalc);
updateEnduranceCalc();

// ============================
// 9. Slide 9 Capacity Detective
// ============================
function showCapView(mode) {
  const box = document.getElementById('capDetectiveBox');
  if (mode === '64') {
    document.getElementById('btnCap64').className = 'btn btn-primary';
    document.getElementById('btnCap256').className = 'btn btn-ghost';
    box.innerHTML = `
      <strong style="color:var(--accent-mint-bright);">实焊物理芯片：RC64V (MB85RC64V · 实际 8 KB)</strong><br />
      我们复刻板上焊接的正是 64 Kbit I²C FRAM，换算后实际可用物理容量为 <strong>8,192 字节 (8 KiB)</strong>。虽然比开源参考图的 RC256V (32 KiB) 更小，但存放文本与 API 密钥完全足够！
    `;
  } else {
    document.getElementById('btnCap256').className = 'btn btn-primary';
    document.getElementById('btnCap64').className = 'btn btn-ghost';
    box.innerHTML = `
      <strong style="color:#fcd34d;">为什么 Windows 卷容量却显示 30.0 KB？</strong><br />
      主控 <code>CH331A</code> 在枚举为 USB 大容量存储设备时，向系统上报了固定的虚拟 FAT 分区表几何参数（约 30 KB），<strong>不代表真实物理颗粒大小</strong>；若写入超过 8 KB 将触发越界/覆盖，演示只放小文件即可。
    `;
  }
}
document.getElementById('btnCap256').addEventListener('click', () => showCapView('256'));
document.getElementById('btnCap64').addEventListener('click', () => showCapView('64'));
showCapView('64');

// ============================
// 10. Slide 10 Reveal Cards
// ============================
function toggleRevealCard(id) {
  document.getElementById(id).classList.toggle('revealed');
}
window.toggleRevealCard = toggleRevealCard;
document.getElementById('btnRevealAllAnswers').addEventListener('click', () => {
  document.getElementById('revealCard1').classList.add('revealed');
  document.getElementById('revealCard2').classList.add('revealed');
});

// ============================
// 11. Slide 11 Verified Papers Library
// ============================
const papers = [
  {
    cat: 'origin',
    tag: '物理起源 · 1921',
    title: 'Piezo-Electric and Allied Phenomena in Rochelle Salt',
    authors: 'J. Valasek · Physical Review 17, 475 (1921)',
    doi: '10.1103/PhysRev.17.475',
    note: '历史首篇报道晶体电极化滞回线（铁电性）的奠基论文。'
  },
  {
    cat: 'origin',
    tag: '薄膜存储 · 1989',
    title: 'Ferroelectric Memories',
    authors: 'J. F. Scott & C. A. Paz de Araujo · Science 246, 1400 (1989)',
    doi: '10.1126/science.246.4936.1400',
    note: '奠定铁电薄膜走向集成电路非易失存储器的技术蓝图。'
  },
  {
    cat: 'circuit',
    tag: '读写电路 · 2000',
    title: 'A Survey of Circuit Innovations in Ferroelectric Random-Access Memories',
    authors: 'A. Sheikholeslami & P. G. Gulak · Proc. IEEE 88(3), 667 (2000)',
    doi: '10.1109/5.849164',
    note: '系统梳理 1T1C/2T2C 单元、破坏性读出感测放大器与参考电压架构。'
  },
  {
    cat: 'hzo',
    tag: '材料突破 · 2011',
    title: 'Ferroelectricity in hafnium oxide thin films',
    authors: 'T. S. Böscke et al. · Appl. Phys. Lett. 99, 102903 (2011)',
    doi: '10.1063/1.3634052',
    note: '首次在 CMOS 兼容的 Si:HfO₂ 薄膜中发现正交相 Pca2₁ 铁电性。'
  },
  {
    cat: 'circuit',
    tag: '原理与计算 · 2020',
    title: 'In-Memory Logic Operations and Neuromorphic Computing in Non-Volatile RAM',
    authors: 'Q.-F. Ou et al. · Materials 13, 3532 (2020)',
    doi: '10.3390/ma13163532',
    note: '直观给出 1T1C 电路与 P-E 回线图解，并探讨存内计算前景。'
  },
  {
    cat: 'hzo',
    tag: 'BEOL 阵列 · 2023',
    title: 'Hf₀.₅Zr₀.₅O₂ 1T–1C FeRAM arrays with excellent endurance performance for embedded memory',
    authors: 'W. W. Xiao, Y. Peng, Y. Liu et al. · Sci. China Inf. Sci. 66, 149401 (2023)',
    doi: '10.1007/s11432-022-3469-5',
    note: '130 nm BEOL 集成 16-kbit HZO 1T1C 阵列，实现 >10⁹ 阵列循环与 ~30 ns 翻转。'
  },
  {
    cat: 'hzo',
    tag: '产业 3D 阵列 · IEDM 2023',
    title: 'A highly reliable 1.8 V 1 Mb Hf₀.₅Zr₀.₅O₂-based 1T1C FeRAM Array with 3-D Capacitors',
    authors: 'J. Okuno et al. (Sony) · IEEE IEDM (2023)',
    doi: '10.1109/IEDM45741.2023.10413661',
    note: '1 Mb 3D 圆柱形 HZO 电容 1T1C FeRAM，1.8–2.4V 下实现 10¹¹ 次耐久与 85°C 十年保持。'
  }
];

function renderPapers(filter = 'all') {
  const grid = document.getElementById('papersGrid');
  grid.innerHTML = papers.map((p, idx) => `
    <div class="paper-card ${filter !== 'all' && p.cat !== filter ? 'hidden' : ''}">
      <div style="display:flex; justify-content:space-between; align-items:center;">
        <span class="tag ${p.cat === 'hzo' ? 'cyan' : p.cat === 'circuit' ? 'gold' : ''}">${p.tag}</span>
        <button class="btn btn-ghost" onclick="copyDoi('${p.doi}', this)" style="padding:3px 9px; font-size:11px;">复制 DOI</button>
      </div>
      <div class="paper-title">${idx + 1}. ${p.title}</div>
      <div class="paper-meta">${p.authors}</div>
      <div style="font-size:12px; color:#cbd5e1;">${p.note}</div>
      <div class="paper-actions">
        <a class="doi-link" href="https://doi.org/${p.doi}" target="_blank" rel="noopener">https://doi.org/${p.doi} ↗</a>
      </div>
    </div>
  `).join('');
}

window.copyDoi = (doi, btn) => {
  navigator.clipboard?.writeText(`https://doi.org/${doi}`).catch(() => {});
  const old = btn.textContent;
  btn.textContent = '已复制 ✓';
  setTimeout(() => { btn.textContent = old; }, 1200);
};

document.querySelectorAll('#paperFilters button').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('#paperFilters button').forEach(b => b.className = 'btn btn-ghost');
    btn.className = 'btn btn-primary';
    renderPapers(btn.dataset.filter);
  });
});
renderPapers('all');

// ============================
// 12. Slide 12 Classroom Lucky Draw (24 Classmates)
// ============================
const DEFAULT_ROSTER = [
  '莫非', '陈鹏', '陈泽彬', '戴杨林', '董沐霖', '樊豪毅',
  '郭珂言', '黄佳俊', '冀鸣', '廖雨珊', '刘家诚', '刘娱均',
  '刘泽远', '潘颖', '秦洪杰', '唐石超', '陶迪', '王听言',
  '伍奕霏', '徐子逸', '张冲', '周梦雅', '朱帅萌', '朱稳定'
];

let roster = JSON.parse(localStorage.getItem('fram_roster') || 'null') || [...DEFAULT_ROSTER];
let excludedSet = new Set(JSON.parse(localStorage.getItem('fram_excluded') || '[]'));
let lastWinner = null;
let drawTimer = null;
let isDrawing = false;

function saveRosterState() {
  localStorage.setItem('fram_roster', JSON.stringify(roster));
  localStorage.setItem('fram_excluded', JSON.stringify(Array.from(excludedSet)));
}

function getEligiblePool() {
  return roster.filter(name => !excludedSet.has(name));
}

function renderRosterGrid() {
  const grid = document.getElementById('rosterGrid');
  grid.innerHTML = roster.map(name => {
    const isExcluded = excludedSet.has(name);
    const isWinner = lastWinner === name;
    return `
      <div class="roster-chip ${isExcluded ? 'excluded' : ''} ${isWinner ? 'winner-highlight' : ''}" data-name="${name}">
        <span>${name}</span>
      </div>
    `;
  }).join('');

  grid.querySelectorAll('.roster-chip').forEach(chip => {
    chip.addEventListener('click', () => {
      if (isDrawing) return;
      const name = chip.dataset.name;
      if (excludedSet.has(name)) excludedSet.delete(name);
      else excludedSet.add(name);
      saveRosterState();
      renderRosterGrid();
    });
  });

  const pool = getEligiblePool();
  document.getElementById('poolCountTag').textContent = `候选池：${pool.length} / ${roster.length} 人`;
}

// Confetti particle celebration
const confettiCanvas = document.getElementById('confettiCanvas');
const cCtx = confettiCanvas.getContext('2d');
let particles = [];
function launchConfetti() {
  confettiCanvas.width = window.innerWidth;
  confettiCanvas.height = window.innerHeight;
  const colors = ['#34d399', '#fbbf24', '#38bdf8', '#fb7185', '#fef08a'];
  particles = Array.from({ length: 120 }, () => ({
    x: confettiCanvas.width / 2 + (Math.random() - 0.5) * 260,
    y: confettiCanvas.height * 0.45,
    vx: (Math.random() - 0.5) * 14,
    vy: -Math.random() * 13 - 3,
    size: 5 + Math.random() * 6,
    color: colors[Math.floor(Math.random() * colors.length)],
    rot: Math.random() * Math.PI,
    vr: (Math.random() - 0.5) * 0.25,
    life: 1
  }));
  function tick() {
    cCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
    particles.forEach(p => {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.32;
      p.rot += p.vr;
      p.life -= 0.008;
      if (p.life > 0) {
        cCtx.save();
        cCtx.globalAlpha = p.life;
        cCtx.translate(p.x, p.y);
        cCtx.rotate(p.rot);
        cCtx.fillStyle = p.color;
        cCtx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.65);
        cCtx.restore();
      }
    });
    particles = particles.filter(p => p.life > 0);
    if (particles.length > 0) requestAnimationFrame(tick);
    else cCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
  }
  requestAnimationFrame(tick);
}

document.getElementById('btnStartDraw').addEventListener('click', () => {
  if (isDrawing) return;
  const pool = getEligiblePool();
  if (pool.length === 0) {
    alert('当前候选池为空，请至少保留 1 位参与抽奖的同学！');
    return;
  }
  isDrawing = true;
  lastWinner = null;
  renderRosterGrid();
  const btn = document.getElementById('btnStartDraw');
  const slotName = document.getElementById('slotName');
  const slotSub = document.getElementById('slotSub');
  btn.textContent = '⏳ 正在随机抽取中…';
  slotSub.textContent = 'FRAM 铁电 U 盘 + ¥5 API 密钥归属谁呢？';

  let step = 0;
  const totalSteps = 34;
  function roll() {
    const pick = pool[Math.floor(Math.random() * pool.length)];
    slotName.textContent = pick;
    step++;
    if (step < totalSteps) {
      const delay = step < 20 ? 55 : 55 + (step - 20) * 24;
      drawTimer = setTimeout(roll, delay);
    } else {
      // Final unbiased crypto-safe pick if available
      let finalIdx = Math.floor(Math.random() * pool.length);
      if (window.crypto?.getRandomValues) {
        const arr = new Uint32Array(1);
        window.crypto.getRandomValues(arr);
        finalIdx = arr[0] % pool.length;
      }
      lastWinner = pool[finalIdx];
      slotName.textContent = `🎉 ${lastWinner} 🎉`;
      slotSub.textContent = '恭喜中奖！请带走「FRAM 铁电 U 盘本体 + 5 元 API 红包」🧧';
      btn.textContent = '🎲 再抽一次';
      isDrawing = false;
      renderRosterGrid();
      launchConfetti();
    }
  }
  roll();
});

document.getElementById('btnExcludeTeam').addEventListener('click', () => {
  if (isDrawing) return;
  ['张冲', '唐石超', '刘家诚', '黄佳俊'].forEach(name => {
    if (roster.includes(name)) excludedSet.add(name);
  });
  saveRosterState();
  renderRosterGrid();
});

document.getElementById('btnRestoreAll').addEventListener('click', () => {
  if (isDrawing) return;
  excludedSet.clear();
  saveRosterState();
  renderRosterGrid();
});

document.getElementById('btnResetLottery').addEventListener('click', () => {
  if (isDrawing) return;
  lastWinner = null;
  document.getElementById('slotName').textContent = '准备抽奖';
  document.getElementById('slotSub').textContent = '点击下方按钮抽取今日幸运同学';
  document.getElementById('btnStartDraw').textContent = '🎲 开始滚动抽奖';
  renderRosterGrid();
});

// Edit Roster Modal
const rosterModal = document.getElementById('rosterModal');
document.getElementById('btnEditRoster').addEventListener('click', () => {
  document.getElementById('rosterTextarea').value = roster.join('\n');
  rosterModal.classList.add('open');
});
document.getElementById('btnCloseRoster').addEventListener('click', () => rosterModal.classList.remove('open'));
rosterModal.addEventListener('click', e => { if (e.target === rosterModal) rosterModal.classList.remove('open'); });

document.getElementById('btnSaveRoster').addEventListener('click', () => {
  const lines = document.getElementById('rosterTextarea').value
    .split(/\r?\n/)
    .map(s => s.trim())
    .filter(Boolean);
  if (lines.length === 0) {
    alert('名单不能为空');
    return;
  }
  roster = lines;
  excludedSet = new Set(Array.from(excludedSet).filter(n => roster.includes(n)));
  lastWinner = null;
  saveRosterState();
  renderRosterGrid();
  rosterModal.classList.remove('open');
});

document.getElementById('btnResetRosterDefault').addEventListener('click', () => {
  document.getElementById('rosterTextarea').value = DEFAULT_ROSTER.join('\n');
});

renderRosterGrid();
goToSlide(0);
