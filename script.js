/* ================================================
   Portfolio — Script
   p5.js Algorithmic Art + Scroll Animations + Modal
   ================================================ */

// ============================================
// 1. SCROLL PROGRESS BAR
// ============================================
const scrollProgress = document.getElementById('scroll-progress');
window.addEventListener('scroll', () => {
  const scrollTop = window.scrollY;
  const docHeight = document.documentElement.scrollHeight - window.innerHeight;
  const scrollPercent = (scrollTop / docHeight) * 100;
  scrollProgress.style.width = scrollPercent + '%';
}, { passive: true });

// ============================================
// 2. NAVIGATION SCROLL EFFECT
// ============================================
const nav = document.getElementById('nav');
window.addEventListener('scroll', () => {
  if (window.scrollY > 80) {
    nav.classList.add('scrolled');
  } else {
    nav.classList.remove('scrolled');
  }
}, { passive: true });

// Mobile menu toggle
const mobileMenuBtn = document.getElementById('mobile-menu-btn');
const mobileMenu = document.getElementById('mobile-menu');
if (mobileMenuBtn && mobileMenu) {
  mobileMenuBtn.addEventListener('click', () => {
    mobileMenu.classList.toggle('hidden');
  });
  // Close on link click
  mobileMenu.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      mobileMenu.classList.add('hidden');
    });
  });
}

// ============================================
// 3. INTERSECTION OBSERVER — REVEAL ANIMATIONS
// ============================================
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry, index) => {
    if (entry.isIntersecting) {
      // Stagger siblings
      const parent = entry.target.parentElement;
      const siblings = parent ? Array.from(parent.querySelectorAll('.reveal')) : [];
      const siblingIndex = siblings.indexOf(entry.target);
      const delay = Math.min(siblingIndex * 80, 400);

      setTimeout(() => {
        entry.target.classList.add('visible');
      }, delay);

      revealObserver.unobserve(entry.target);
    }
  });
}, {
  threshold: 0.1,
  rootMargin: '0px 0px -60px 0px'
});

document.querySelectorAll('.reveal').forEach(el => {
  revealObserver.observe(el);
});

// ============================================
// 4. P5.JS ALGORITHMIC ART — NEURAL FLOW (Hero)
// ============================================
const heroSketch = (p) => {
  const SEED = 42;
  let particles = [];
  const PARTICLE_COUNT_DESKTOP = 80;
  const PARTICLE_COUNT_MOBILE = 35;
  let particleCount;
  let connectionDist;

  p.setup = () => {
    const container = document.getElementById('hero-canvas');
    const canvas = p.createCanvas(container.offsetWidth, container.offsetHeight);
    canvas.parent('hero-canvas');
    p.randomSeed(SEED);
    p.noiseSeed(SEED);

    particleCount = p.windowWidth < 768 ? PARTICLE_COUNT_MOBILE : PARTICLE_COUNT_DESKTOP;
    connectionDist = p.windowWidth < 768 ? 100 : 150;

    for (let i = 0; i < particleCount; i++) {
      particles.push({
        x: p.random(p.width),
        y: p.random(p.height),
        vx: 0,
        vy: 0,
        size: p.random(1.5, 3),
        noiseOffX: p.random(1000),
        noiseOffY: p.random(1000),
        speed: p.random(0.3, 0.8),
        hue: p.random() > 0.5 ? [59, 130, 246] : [6, 182, 212]
      });
    }
  };

  p.draw = () => {
    p.clear();

    const mx = p.mouseX || p.width / 2;
    const my = p.mouseY || p.height / 2;
    const t = p.frameCount * 0.003;

    // Draw connections first
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < connectionDist) {
          const alpha = p.map(dist, 0, connectionDist, 0.12, 0);
          p.stroke(59, 130, 246, alpha * 255);
          p.strokeWeight(0.5);
          p.line(particles[i].x, particles[i].y, particles[j].x, particles[j].y);
        }
      }
    }

    // Update and draw particles
    for (let pt of particles) {
      const noiseVal = p.noise(pt.noiseOffX + t, pt.noiseOffY + t);
      const angle = noiseVal * p.TWO_PI * 2;

      pt.vx = Math.cos(angle) * pt.speed;
      pt.vy = Math.sin(angle) * pt.speed;

      // Subtle mouse influence
      const dmx = mx - pt.x;
      const dmy = my - pt.y;
      const mouseDist = Math.sqrt(dmx * dmx + dmy * dmy);
      if (mouseDist < 200) {
        const force = p.map(mouseDist, 0, 200, 0.3, 0);
        pt.vx += (dmx / mouseDist) * force;
        pt.vy += (dmy / mouseDist) * force;
      }

      pt.x += pt.vx;
      pt.y += pt.vy;

      // Wrap around edges
      if (pt.x < -10) pt.x = p.width + 10;
      if (pt.x > p.width + 10) pt.x = -10;
      if (pt.y < -10) pt.y = p.height + 10;
      if (pt.y > p.height + 10) pt.y = -10;

      // Draw particle
      p.noStroke();
      const [r, g, b] = pt.hue;
      p.fill(r, g, b, 100);
      p.ellipse(pt.x, pt.y, pt.size, pt.size);

      // Glow
      p.fill(r, g, b, 20);
      p.ellipse(pt.x, pt.y, pt.size * 4, pt.size * 4);
    }
  };

  p.windowResized = () => {
    const container = document.getElementById('hero-canvas');
    if (container) {
      p.resizeCanvas(container.offsetWidth, container.offsetHeight);
    }
  };
};

// ============================================
// 5. P5.JS — CONVERGENCE (Tech Stack Background)
// ============================================
const techSketch = (p) => {
  const SEED = 137;
  let dots = [];
  const DOT_COUNT = 50;

  p.setup = () => {
    const container = document.getElementById('tech-canvas');
    const canvas = p.createCanvas(container.offsetWidth, container.offsetHeight);
    canvas.parent('tech-canvas');
    p.randomSeed(SEED);

    for (let i = 0; i < DOT_COUNT; i++) {
      dots.push({
        x: p.random(p.width),
        y: p.random(p.height),
        originX: p.random(p.width),
        originY: p.random(p.height),
        size: p.random(1, 2.5),
        phase: p.random(p.TWO_PI),
        speed: p.random(0.002, 0.006)
      });
    }
  };

  p.draw = () => {
    p.clear();
    const cx = p.width / 2;
    const cy = p.height / 2;
    const t = p.frameCount;

    for (let dot of dots) {
      const progress = (Math.sin(t * dot.speed + dot.phase) + 1) / 2;
      dot.x = p.lerp(dot.originX, cx + p.random(-50, 50), progress * 0.3);
      dot.y = p.lerp(dot.originY, cy + p.random(-50, 50), progress * 0.3);

      p.noStroke();
      p.fill(6, 182, 212, 50);
      p.ellipse(dot.x, dot.y, dot.size);
      p.fill(6, 182, 212, 12);
      p.ellipse(dot.x, dot.y, dot.size * 5);
    }
  };

  p.windowResized = () => {
    const container = document.getElementById('tech-canvas');
    if (container) {
      p.resizeCanvas(container.offsetWidth, container.offsetHeight);
    }
  };
};

// ============================================
// 6. INITIALIZE SKETCHES
// ============================================
function initSketches() {
  // Hero — always init
  if (document.getElementById('hero-canvas')) {
    new p5(heroSketch);
  }

  // Tech — init when scrolled near
  const techObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        new p5(techSketch);
        techObserver.unobserve(entry.target);
      }
    });
  }, { rootMargin: '200px' });

  const techCanvas = document.getElementById('tech-canvas');
  if (techCanvas) techObserver.observe(techCanvas);
}

// ============================================
// 7. SMOOTH SCROLL FOR NAV LINKS
// ============================================
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function (e) {
    e.preventDefault();
    const target = document.querySelector(this.getAttribute('href'));
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
});

// ============================================
// 8. PROJECT DATA
// ============================================
const PROJECT_DATA = {
  '2dto3d': {
    number: '03',
    name: '2DTO3D',
    tagline: '2D 건축 평면도를 3D BIM 파일로 변환하는 서비스',
    accentColor: 'accent',
    statusHtml: '<span class="inline-flex items-center gap-2 text-xs text-emerald-400/80 bg-emerald-400/5 px-3 py-1 rounded-full border border-emerald-400/10"><span class="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>라이브 서비스 운영 중</span>',
    overview: '건축 평면도를 업로드하면 AI가 6단계로 분석하여 3D BIM 모델을 생성하는 라이브 웹 서비스. 경희대학교 건축공학과 연계 프로젝트.',
    coreTech: [
      { icon: 'accent', text: '6-Phase AI 파이프라인: 정규화 → 구조 → 개구부 → 공간 → 치수 → 3D 조립' },
      { icon: 'accent', text: 'Gemini API 기반 도면 분석' },
      { icon: 'accent', text: 'Zero-DB 아키텍처 — Vercel 파일시스템만으로 서비스 운영' }
    ],
    stats: [
      { value: 'LIVE', label: '서비스 상태' },
      { value: '6', label: 'AI 분석 단계' },
      { value: '9', label: '내보내기 포맷' }
    ],
    sections: [
      {
        title: '추가 정보',
        type: 'list',
        items: [
          '경희대학교 건축공학과 연계 서비스',
          'IFC, gLTF, GLB, OBJ, STL 등 9개 포맷 내보내기 지원',
          'Zero-DB 아키텍처로 서버 비용 0원 운영'
        ]
      }
    ],
    techBadges: ['Next.js', 'Vercel', 'Three.js', 'Gemini API', 'Python', 'OpenCV'],
    images: [
      { src: 'images/2dto3d/landing_pc.png', caption: 'PC 웹 랜딩페이지' },
      { src: 'images/2dto3d/landing_mobile.png', caption: '모바일 반응형' },
      { src: 'images/2dto3d/main_page.png', caption: '6-Phase AI 파이프라인' },
      { src: 'images/2dto3d/result_wireframe.png', caption: '3D BIM — 와이어프레임 뷰어' },
      { src: 'images/2dto3d/result_export.png', caption: '9가지 내보내기 포맷' },
      { src: 'images/2dto3d/bim_3d_viewer.jpg', caption: 'BIM 3D Viewer' },
      { src: 'images/2dto3d/qr_code.png', caption: '서비스 QR 코드' }
    ]
  },

  talksensei: {
    number: '02',
    name: 'TALKSENSEI',
    tagline: '썸남, 썸녀를 연인으로 만들어 주는 AI 답변추천 서비스',
    accentColor: 'cyan',
    statusHtml: '<span class="inline-flex items-center gap-2 text-xs text-emerald-400/80 bg-emerald-400/5 px-3 py-1 rounded-full border border-emerald-400/10"><span class="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>라이브 서비스 운영 중</span>',
    overview: '메신저 캡처 → OCR 텍스트 추출 → 상대방 프로필 기반 동적 프롬프트 → AI 맞춤 답변 생성. 2030대 메신저 소통에 어려움을 겪는 사용자를 위한 AI 코칭 서비스.',
    coreTech: [
      { icon: 'cyan', text: '동적 프롬프트 시스템: 성별·관계·언어·해시태그에 따라 프롬프트 동적 구성' },
      { icon: 'cyan', text: 'OpenAI GPT-4o 파인튜닝' },
      { icon: 'cyan', text: '빌드업 대화 UX — 단계별로 대화를 이끄는 AI 코칭 흐름' }
    ],
    stats: [
      { value: '1,822', label: '누적 사용자' },
      { value: '3,100만+', label: 'AI 토큰' },
      { value: '2.9%', label: 'AI 채택률' }
    ],
    sections: [
      {
        title: '마케팅',
        type: 'stats',
        stats: [
          { value: '505,080', label: '릴스 조회' },
          { value: '99.6%', label: '비팔로워 도달' }
        ]
      },
      {
        title: '유저 인사이트',
        type: 'mixed',
        stats: [
          { value: '47.3%', label: '가입→AI 전환' },
          { value: '3.2회', label: '세션당 AI 호출' }
        ],
        quote: '"답변 퀄리티가 실제 연애 코치급" — 사용자 피드백'
      }
    ],
    techBadges: ['React', 'Node.js', 'Supabase', 'OpenAI API', 'Claude API', 'Gemini API', 'OCR', 'GPT-4o Fine-tuning'],
    images: [
      { src: 'images/talksensei/landing_page.png', caption: '랜딩페이지' },
      { src: 'images/talksensei/ai_recommend.jpg', caption: 'AI 답변 추천' },
      { src: 'images/talksensei/profile_setting.jpg', caption: '프로필 설정' },
      { src: 'images/talksensei/buildup_coaching.png', caption: '빌드업 코칭' },
      { src: 'images/talksensei/admin_dashboard.png', caption: '관리자 대시보드' },
      { src: 'images/talksensei/marketing_result1.jpg', caption: '릴스 마케팅 — 42만 조회' },
      { src: 'images/talksensei/marketing_result2.jpg', caption: '릴스 마케팅 — 비팔로워 99.6%' }
    ]
  },

  magno: {
    number: '01',
    name: 'MAGNO',
    tagline: 'AI가 도면을 읽고, 건물을 짓는다',
    accentColor: 'accent',
    statusHtml: '',
    overview: '건축 평면도(2D)를 AI가 분석하여 벽체·구조체를 인식하고, 3D BIM 모델로 자동 변환하는 기술',
    coreTech: [
      { icon: 'accent', text: 'DeepLabV3+ (ResNet-101) 벽체·기둥·슬래브 세그멘테이션' },
      { icon: 'accent', text: 'OpenCV 벡터화: Zhang-Suen Skeletonization → Distance Transform' },
      { icon: 'accent', text: '다중 LLM 에이전트 (Claude, Gemini, GPT) 도면 해석' },
      { icon: 'accent', text: 'MasterJSON → Three.js 3D 자동 생성' }
    ],
    stats: [
      { value: '85%+', label: 'mIoU' },
      { value: '48,000', label: '학습 도면' },
      { value: '56', label: '자동 생성 벽체' }
    ],
    sections: [
      {
        title: '추가 성과',
        type: 'list',
        items: [
          'AI-Hub 48,000장 건축도면 데이터셋 기반 학습 완료',
          '3층 규모 건물(벽체 56개) 3D 자동 생성 달성',
          '경희대학교 건축공학과 졸업 프로젝트 연계'
        ]
      }
    ],
    techBadges: ['Python', 'PyTorch', 'DeepLabV3+', 'OpenCV', 'Three.js', 'Claude API', 'Gemini API', 'GPT API'],
    images: [
      { src: 'images/magno/floor_plan_original.png', caption: '원본 평면도' },
      { src: 'images/magno/segmentation_result.png', caption: 'AI 세그멘테이션' },
      { src: 'images/magno/namsan_floor_plan.png', caption: '근린생활시설 도면' },
      { src: 'images/magno/namsan_vectorized.png', caption: '벽체 벡터화' },
      { src: 'images/magno/distance_transform.png', caption: 'Distance Transform — 벽체 중심선 추출 히트맵' },
      { src: 'images/magno/3d_viewer_main.jpg', caption: 'Magno 3D BIM Viewer' },
      { src: 'images/magno/3d_viewer_alt.jpg', caption: 'MasterJSON 기반 3D 자동 생성' },
      { src: 'images/magno/view_engine4.jpg', caption: '3D BIM 엔진 뷰 (1)' },
      { src: 'images/magno/view_engine5.jpg', caption: '3D BIM 엔진 뷰 (2)' }
    ]
  },

  bud: {
    number: '04',
    name: 'BUD',
    nameExtra: '(벗)',
    tagline: '사랑하는 사람의 목소리를 AI로 복원 — 13개 요양원 현장 검증',
    accentColor: 'cyan',
    statusHtml: '',
    overview: '요양원 어르신들에게 가족의 음성 메시지를 전달하기 위해, 소량의 음성 샘플만으로 가족의 목소리를 AI로 복원하는 TTS 시스템.',
    coreTech: [
      { icon: 'cyan', text: 'SCE-TTS 프레임워크 학습 스크립트 직접 수정·최적화' },
      { icon: 'cyan', text: 'Glow-TTS (음향 모델) — 200 epoch / 9시간 학습' },
      { icon: 'cyan', text: 'HiFi-GAN (보코더) — 100 epoch / 10시간 학습' },
      { icon: 'cyan', text: 'VITS End-to-End TTS: Conditional VAE + Adversarial Learning' }
    ],
    stats: [
      { value: '13', label: '요양원 검증' },
      { value: '200', label: 'Glow-TTS epoch' },
      { value: '100', label: 'HiFi-GAN epoch' }
    ],
    sections: [
      {
        title: '현장 인사이트',
        type: 'quote',
        quote: '"음성 샘플의 양보다 질이 결정적이다" — 고품질 3시간 분량의 다양한 문장 녹음이 최소 기준임을 13개 요양원 현장에서 검증'
      },
      {
        title: '현장 반응',
        type: 'mixed',
        items: [
          '총 3분의 어르신 음성 복원 샘플 제작',
          '13개 요양원 현장 검증 후 핵심 인사이트 도출'
        ],
        quote: '"아들 목소리랑 똑같아" — 요양원 현장 반응'
      }
    ],
    techBadges: ['PyTorch', 'VITS', 'Glow-TTS', 'HiFi-GAN', 'SCE-TTS', 'Colab', 'CUDA 11.8'],
    images: [
      { src: 'images/bud/pipeline_1.png', caption: '파이프라인 1단계' },
      { src: 'images/bud/pipeline_2.png', caption: '파이프라인 2단계' },
      { src: 'images/bud/pipeline_3.png', caption: '파이프라인 3단계' },
      { src: 'images/bud/pipeline_4.png', caption: '파이프라인 4단계' },
      { src: 'images/bud/spectrogram_1.png', caption: '스펙트로그램 분석 1' },
      { src: 'images/bud/spectrogram_2.png', caption: '스펙트로그램 분석 2' },
      { src: 'images/bud/spectrogram_3.png', caption: '스펙트로그램 분석 3' },
      { src: 'images/bud/training_loss1.png', caption: 'Training Loss (1)' },
      { src: 'images/bud/training_loss2.png', caption: 'Training Loss (2)' }
    ]
  },

  digora: {
    number: '05',
    name: 'DIGORA',
    tagline: '응답률 4.9%의 한계를 깨는 — 검증된 익명 기반 실시간 투표 플랫폼',
    accentColor: 'accent',
    statusHtml: '<span class="inline-flex items-center gap-2 text-xs text-amber-400/80 bg-amber-400/5 px-3 py-1 rounded-full border border-amber-400/10">진행 예정</span>',
    overview: '전화조사 응답률 4.9%라는 구조적 한계를 "베리뱃지(검증된 익명)" 컨셉으로 해결. 실명 인증 후 투표 시 익명 보장으로 솔직한 응답을 유도하는 실시간 투표 플랫폼.',
    coreTech: [
      { icon: 'accent', text: '베리뱃지 — 실명 인증 + 투표 익명 보장' },
      { icon: 'accent', text: '인구통계 기반 실시간 분석 (연령·성별·지역)' },
      { icon: 'accent', text: 'JWT 인증 + Kakao OAuth + REST API 명세 완성' }
    ],
    stats: [],
    sections: [
      {
        title: '상태',
        type: 'text',
        text: '기획 → 설계 → API 명세 완료 · Magno 집중을 위해 개발 일시 중단'
      },
      {
        title: '재개 계획',
        type: 'list',
        items: [
          'Magno 개발 완료 후 재개 예정',
          'REST API 명세 100% 완성 상태, 즉시 개발 가능'
        ]
      }
    ],
    techBadges: ['React', 'Node.js', 'PostgreSQL', 'JWT', 'Kakao OAuth', 'REST API'],
    images: [
      { src: 'images/digora/icon.png', caption: '디고라 아이콘' },
      { src: 'images/digora/logo_text.png', caption: '디고라 로고' },
      { src: 'images/digora/landing_page.png', caption: '실시간 투표 플랫폼' },
      { src: 'images/digora/result_top.png', caption: '투표 결과 — 실시간 집계' },
      { src: 'images/digora/result_bottom.png', caption: '투표 결과 — 인구통계 분석' }
    ]
  }
};

// ============================================
// 9. PROJECT MODAL
// ============================================
function openProjectModal(projectId) {
  const data = PROJECT_DATA[projectId];
  if (!data) return;

  const modal = document.getElementById('project-modal');
  const content = document.getElementById('modal-content');

  const accentClass = data.accentColor === 'cyan' ? 'text-cyan' : 'text-accent';
  const borderClass = data.accentColor === 'cyan' ? 'border-cyan/30' : 'border-accent/30';

  let html = `
    <div class="mb-12">
      <p class="${accentClass} text-xs tracking-[0.3em] uppercase mb-3">Project ${data.number}</p>
      <h2 class="text-4xl md:text-5xl font-bold tracking-[0.08em] uppercase mb-3">
        ${data.name}${data.nameExtra ? ` <span class="text-xl text-gray-500 font-light">${data.nameExtra}</span>` : ''}
      </h2>
      <p class="text-lg text-gray-400 font-light mb-3">${data.tagline}</p>
      ${data.statusHtml || ''}
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-5 gap-12 lg:gap-16">
      <!-- Text -->
      <div class="lg:col-span-2 space-y-8">
        <div>
          <h3 class="text-xs tracking-[0.2em] uppercase text-gray-500 mb-3">개요</h3>
          <p class="text-sm text-gray-300 leading-relaxed">${data.overview}</p>
        </div>

        <div>
          <h3 class="text-xs tracking-[0.2em] uppercase text-gray-500 mb-3">핵심 기술</h3>
          <ul class="space-y-2 text-sm text-gray-300 leading-relaxed">
            ${data.coreTech.map(t => `<li class="flex gap-2"><span class="${t.icon === 'cyan' ? 'text-cyan' : 'text-accent'} mt-1 shrink-0">—</span>${t.text}</li>`).join('')}
          </ul>
        </div>

        ${data.stats.length > 0 ? `
        <div>
          <h3 class="text-xs tracking-[0.2em] uppercase text-gray-500 mb-3">성과</h3>
          <div class="flex flex-wrap gap-3">
            ${data.stats.map(s => `<div class="stat-card"><span class="text-lg font-bold text-white">${s.value}</span><span class="text-xs text-gray-500">${s.label}</span></div>`).join('')}
          </div>
        </div>
        ` : ''}

        ${data.sections.map(sec => {
          let secHtml = `<div><h3 class="text-xs tracking-[0.2em] uppercase text-gray-500 mb-3">${sec.title}</h3>`;

          if (sec.type === 'list') {
            secHtml += `<ul class="space-y-2 text-sm text-gray-400 leading-relaxed">${sec.items.map(item => `<li class="flex gap-2"><span class="${accentClass} mt-1 shrink-0">—</span>${item}</li>`).join('')}</ul>`;
          } else if (sec.type === 'quote') {
            secHtml += `<blockquote class="text-sm text-gray-400 italic border-l-2 ${borderClass} pl-4">${sec.quote}</blockquote>`;
          } else if (sec.type === 'stats') {
            secHtml += `<div class="flex flex-wrap gap-3">${sec.stats.map(s => `<div class="stat-card"><span class="text-lg font-bold text-white">${s.value}</span><span class="text-xs text-gray-500">${s.label}</span></div>`).join('')}</div>`;
          } else if (sec.type === 'text') {
            secHtml += `<p class="text-sm text-gray-400">${sec.text}</p>`;
          } else if (sec.type === 'mixed') {
            if (sec.stats) {
              secHtml += `<div class="flex flex-wrap gap-3 mb-3">${sec.stats.map(s => `<div class="stat-card"><span class="text-lg font-bold text-white">${s.value}</span><span class="text-xs text-gray-500">${s.label}</span></div>`).join('')}</div>`;
            }
            if (sec.items) {
              secHtml += `<ul class="space-y-2 text-sm text-gray-400 leading-relaxed">${sec.items.map(item => `<li class="flex gap-2"><span class="${accentClass} mt-1 shrink-0">—</span>${item}</li>`).join('')}</ul>`;
            }
            if (sec.quote) {
              secHtml += `<blockquote class="text-sm text-gray-400 italic border-l-2 ${borderClass} pl-4 mt-3">${sec.quote}</blockquote>`;
            }
          }

          secHtml += '</div>';
          return secHtml;
        }).join('')}

        <div class="flex flex-wrap gap-1.5">
          ${data.techBadges.map(b => `<span class="tech-badge">${b}</span>`).join('')}
        </div>
      </div>

      <!-- Images -->
      <div class="lg:col-span-3">
        <div class="modal-gallery">
          ${data.images.map(img => `
            <div>
              <img src="${img.src}" alt="${img.caption}" class="img-card w-full" loading="lazy">
              <p class="text-xs text-gray-600 mt-2">${img.caption}</p>
            </div>
          `).join('')}
        </div>
      </div>
    </div>
  `;

  content.innerHTML = html;
  content.scrollTop = 0;
  modal.classList.add('active');
  document.body.style.overflow = 'hidden';
}

function closeProjectModal() {
  const modal = document.getElementById('project-modal');
  modal.classList.remove('active');
  document.body.style.overflow = '';
}

// Escape key to close modal
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeProjectModal();
});

// Enter key on project cards
document.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && e.target.classList.contains('project-card')) {
    e.target.click();
  }
});

// ============================================
// INIT ON DOM READY
// ============================================
document.addEventListener('DOMContentLoaded', initSketches);
