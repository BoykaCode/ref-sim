// You Are the Ref — MVP v0.3
// Broadcast-style pitch, richer players, ball with height/shadow, particles,
// cinematic zoom, EN + AR (RTL) i18n.

const W = 960;
const H = 620;

const COLORS = {
  grassDark:   0x1e5f26,
  grassLight:  0x267a2f,
  grassHilite: 0x2f8b39,
  line:        0xffffff,
  boardBase:   0x0f1a20,
  boardStripe: 0x1e5f8f,
  crowdA:      0x1f3a55,
  crowdB:      0x2a4b6c,
  crowdC:      0x3a5a80,
  boot:        0x1c1c1c,
  shorts:      0xf1f1f1,
  kitBlue:     0x1e88e5,
  kitBlueDark: 0x1565c0,
  kitRed:      0xd32f2f,
  kitRedDark:  0x9a2323,
  kitRef:      0x111111,
  kitRefTrim:  0xf6cd3f,
  skin:        0xd7a074,
  skinDark:    0xa77955,
  ball:        0xffffff,
  ballDark:    0x0a0a0a,
  shadow:      0x000000,
  goalPost:    0xffffff,
  net:         0xdddddd,
};

const CALL = {
  FOUL: "FOUL",
  YELLOW: "YELLOW",
  NO_FOUL: "NO_FOUL",
  PLAY_ON: "PLAY_ON",
};
const CORRECT_CALL = CALL.YELLOW;

// --- i18n ---
const I18N = {
  en: {
    title: "YOU ARE THE REF",
    subtitle: "Watch the play. Make the call.",
    hint: "Blue attacks · Red defends · You (yellow) enforce the laws",
    start: "▶  START MATCH",
    question: "YOUR CALL, REF?",
    situation: "Studs-up · from behind · near penalty area",
    play_on: "PLAY ON",
    no_foul: "NO FOUL",
    foul: "FOUL",
    yellow: "YELLOW CARD",
    perfect: "PERFECT CALL",
    partial: "PARTIAL",
    missed: "MISSED IT",
    your_call: "Your call:",
    correct_call: "Correct call:",
    score_label: "SCORE",
    reaction: "reaction",
    share: "📣  SHARE SCORE",
    replay: "↻  PLAY AGAIN",
    copied: "Copied to clipboard!",
    couldnt_share: "Couldn't share — copy the URL manually",
    var_button: "🎥  GO TO VAR",
    var_reviewing: "🔴  VAR REVIEW",
    var_complete: "REVIEW COMPLETE — YOUR CALL",
    var_used_badge: "VAR",
    share_text: (s, rt, v) => `I called it ${s}/100 in ${rt.toFixed(2)}s${v ? " (with VAR)" : ""} on "You Are the Ref" ⚽\nCan you beat me?`,
    notes: {
      yellow: "Studs-up + from behind + goal-scoring chance. Yellow (or red on some days). You saw the whole play.",
      foul: "Foul was right — but this tackle deserved a card. Missing the card = losing control of the match.",
      no_foul: "Attacker was clipped from behind, studs first. That's a foul all day.",
      play_on: "Advantage? No — attacker went down and the ball squibbed loose. Play should have stopped.",
    },
    var_note: "You went to VAR. Small confidence penalty — top refs read this in real time. But better safe than wrong.",
  },
  ar: {
    title: "أنت الحكم",
    subtitle: "شاهد الهجمة. اتخذ القرار.",
    hint: "الأزرق يهاجم · الأحمر يدافع · أنت (الأصفر) تطبق القوانين",
    start: "▶  ابدأ المباراة",
    question: "قرارك يا حكم؟",
    situation: "مسمار للأعلى · من الخلف · قرب منطقة الجزاء",
    play_on: "استمر",
    no_foul: "لا يوجد خطأ",
    foul: "خطأ",
    yellow: "بطاقة صفراء",
    perfect: "قرار مثالي",
    partial: "شبه صحيح",
    missed: "قرار خاطئ",
    your_call: "قرارك:",
    correct_call: "القرار الصحيح:",
    score_label: "النتيجة",
    reaction: "سرعة الرد",
    share: "📣  شارك النتيجة",
    replay: "↻  أعد اللعب",
    copied: "تم النسخ!",
    couldnt_share: "تعذّرت المشاركة — انسخ الرابط يدوياً",
    var_button: "🎥  الرجوع للفار",
    var_reviewing: "🔴  مراجعة الفار",
    var_complete: "اكتملت المراجعة — اتخذ قرارك",
    var_used_badge: "الفار",
    share_text: (s, rt, v) => `سجلت ${s}/100 في ${rt.toFixed(2)} ثانية${v ? " (بمساعدة الفار)" : ""} بلعبة "أنت الحكم" ⚽\nتقدر تتغلب علي؟`,
    notes: {
      yellow: "مسمار للأعلى + من الخلف + فرصة تهديف واضحة. صفراء (وأحياناً حمراء). قرأت اللعبة كاملة.",
      foul: "صح إنه خطأ — لكن هذا التدخل يستحق بطاقة. غياب البطاقة = فقدان السيطرة على المباراة.",
      no_foul: "المهاجم اُعترض من الخلف بالمسامير. خطأ واضح.",
      play_on: "استمرار؟ لا — المهاجم سقط والكرة انفلتت. كان لازم توقف اللعب.",
    },
    var_note: "رجعت للفار. خصم بسيط للثقة — الحكام الكبار يقرؤونها لحظياً. لكن الأمان أهم من الغلط.",
  },
};
let LANG = (typeof localStorage !== "undefined" && localStorage.getItem("refsim.lang")) || "en";
function t(k) {
  const v = I18N[LANG][k];
  return v === undefined ? k : v;
}
function tCallLabel(callKey) {
  return t(callKey.toLowerCase());
}
function isRTL() { return LANG === "ar"; }

// --- Hook up header language buttons ---
(function initLangUI() {
  const apply = (l) => {
    LANG = l;
    try { localStorage.setItem("refsim.lang", l); } catch (e) {}
    document.body.setAttribute("dir", l === "ar" ? "rtl" : "ltr");
    document.documentElement.setAttribute("lang", l);
    document.querySelectorAll("#lang button").forEach(b => {
      b.classList.toggle("active", b.dataset.lang === l);
    });
    if (window.__refGame) window.__refGame.scene.getScene("ref").scene.restart();
  };
  document.addEventListener("DOMContentLoaded", () => {
    apply(LANG);
    document.querySelectorAll("#lang button").forEach(b => {
      b.addEventListener("click", () => apply(b.dataset.lang));
    });
  });
})();

// --- Utility: hex → rgb string ---
function hex(n) { return "#" + n.toString(16).padStart(6, "0"); }

class RefScene extends Phaser.Scene {
  constructor() { super("ref"); }

  create() {
    this.state = "intro";
    this.decisionStart = 0;
    this.foulHappened = false;
    this.ballHeight = 0;    // fake z-axis
    this.trailPool = [];
    this.varUsed = false;
    this.decisionAccum = 0; // accumulated pre-VAR decision time (ms)

    this.worldLayer = this.add.container(0, 0);
    this.uiLayer = this.add.container(0, 0);

    this.drawStadium();
    this.spawnEntities();
    this.buildIntroOverlay();
  }

  // ============ STADIUM ============
  drawStadium() {
    const g = this.add.graphics();
    this.worldLayer.add(g);

    // BG (dark border around pitch)
    g.fillStyle(0x0a0f0a, 1);
    g.fillRect(0, 0, W, H);

    // Crowd behind top + bottom (colored pixel rows)
    this.drawCrowd(g, 0, 0, W, 40);
    this.drawCrowd(g, 0, H - 40, W, 40);

    // Ad boards
    this.drawAdBoards(g, 44, W - 44);

    // Pitch bounds
    const px = 60, py = 62, pw = W - 120, ph = H - 124;

    // Grass with mowed stripes
    const stripeH = 30;
    for (let y = py; y < py + ph; y += stripeH) {
      const shade = ((Math.floor((y - py) / stripeH)) % 2 === 0)
        ? COLORS.grassDark : COLORS.grassLight;
      g.fillStyle(shade, 1);
      g.fillRect(px, y, pw, Math.min(stripeH, py + ph - y));
    }
    // subtle vertical shade (broadcast lighting)
    for (let y = py; y < py + ph; y += 2) {
      const t = (y - py) / ph;
      const alpha = 0.04 + Math.abs(0.5 - t) * 0.08;
      g.fillStyle(0x000000, alpha);
      g.fillRect(px, y, pw, 2);
    }
    // grass texture flecks
    for (let i = 0; i < 300; i++) {
      const gx = px + Math.random() * pw;
      const gy = py + Math.random() * ph;
      g.fillStyle(COLORS.grassHilite, 0.35);
      g.fillRect(gx, gy, 1.5, 1.5);
    }

    // Field lines
    g.lineStyle(3, COLORS.line, 1);
    g.strokeRect(px, py, pw, ph);
    // Halfway
    g.lineBetween(W / 2, py, W / 2, py + ph);
    g.strokeCircle(W / 2, H / 2, 70);
    g.fillStyle(COLORS.line, 1);
    g.fillCircle(W / 2, H / 2, 3);
    // Right penalty area
    g.strokeRect(px + pw - 165, H / 2 - 130, 165, 260);
    g.strokeRect(px + pw - 65, H / 2 - 60, 65, 120);
    g.fillCircle(px + pw - 100, H / 2, 3);
    // Right goal + net
    this.drawGoalNet(g, px + pw, H / 2 - 42, 12, 84);
    // Left penalty area (mirrored, for balance)
    g.strokeRect(px, H / 2 - 130, 165, 260);
    g.strokeRect(px, H / 2 - 60, 65, 120);
    g.fillCircle(px + 100, H / 2, 3);
    this.drawGoalNet(g, px - 12, H / 2 - 42, 12, 84, true);

    // Corner arcs
    const cornerR = 12;
    [[px, py], [px + pw, py], [px, py + ph], [px + pw, py + ph]].forEach(([cx, cy]) => {
      g.beginPath();
      g.lineStyle(3, COLORS.line, 1);
      g.arc(cx, cy, cornerR, 0, Math.PI * 2);
      g.strokePath();
    });

    // Store pitch metrics for later
    this.pitch = { x: px, y: py, w: pw, h: ph };
  }

  drawCrowd(g, x, y, w, h) {
    // pack rows of tiny "heads"
    const step = 6;
    const shades = [COLORS.crowdA, COLORS.crowdB, COLORS.crowdC, 0x2b2b2b, 0x143148, 0x1e405c, 0x394760];
    for (let cy = y; cy < y + h; cy += step) {
      for (let cx = x; cx < x + w; cx += step) {
        if (Math.random() < 0.85) {
          const c = shades[Math.floor(Math.random() * shades.length)];
          g.fillStyle(c, 1);
          g.fillRect(cx + Math.random() * 2, cy + Math.random() * 2, 3, 3);
        }
      }
    }
    // dim vignette
    g.fillStyle(0x000000, 0.45);
    g.fillRect(x, y, w, h);
  }

  drawAdBoards(g, x1, x2) {
    const brands = ["STC", "SAFF", "Aramco", "Riyadh Air", "boyka.co", "Almarai", "HUMAIN", "Al Rajhi"];
    const boardY_top = 46, boardY_bot = H - 60;
    const boardH = 14;
    const chunk = 92;
    let bi = 0;
    for (let bx = x1; bx < x2; bx += chunk + 2) {
      const w = Math.min(chunk, x2 - bx);
      const c1 = COLORS.boardBase;
      const c2 = (bi % 2 === 0) ? COLORS.boardStripe : 0x2a2f34;
      // top row
      g.fillStyle(c1, 1); g.fillRect(bx, boardY_top, w, boardH);
      g.fillStyle(c2, 1); g.fillRect(bx, boardY_top, w, 3);
      // bottom row
      g.fillStyle(c1, 1); g.fillRect(bx, boardY_bot, w, boardH);
      g.fillStyle(c2, 1); g.fillRect(bx, boardY_bot + boardH - 3, w, 3);
      // Brand text
      const brand = brands[bi % brands.length];
      const style = { fontSize: "10px", fontStyle: "bold", color: "#eee", fontFamily: "Inter, sans-serif" };
      const t1 = this.add.text(bx + w / 2, boardY_top + boardH / 2, brand, style).setOrigin(0.5);
      const t2 = this.add.text(bx + w / 2, boardY_bot + boardH / 2, brand, style).setOrigin(0.5);
      this.worldLayer.add(t1); this.worldLayer.add(t2);
      bi++;
    }
  }

  drawGoalNet(g, x, y, w, h, mirrored = false) {
    // posts
    g.fillStyle(COLORS.goalPost, 1);
    g.fillRect(x, y, w, 3);
    g.fillRect(x, y + h - 3, w, 3);
    g.fillRect(mirrored ? x : x + w - 3, y, 3, h);
    // net mesh
    g.lineStyle(1, COLORS.net, 0.6);
    for (let i = 2; i < w; i += 4) g.lineBetween(x + i, y + 2, x + i, y + h - 2);
    for (let j = 2; j < h; j += 4) g.lineBetween(x + 1, y + j, x + w - 1, y + j);
  }

  // ============ ENTITIES ============
  spawnEntities() {
    // Ball first, then players — but render order: shadow layer under all, players on top of ball shadow, ball above players (like broadcast)
    this.attA = this.makePlayer(210, H / 2 + 30, COLORS.kitBlue, COLORS.kitBlueDark, "10");
    this.attB = this.makePlayer(240, H / 2 - 80, COLORS.kitBlue, COLORS.kitBlueDark, "9");
    this.def  = this.makePlayer(340, H / 2 + 60, COLORS.kitRed,  COLORS.kitRedDark,  "4");
    this.ref  = this.makeReferee(140, H / 2 - 40);

    this.ball = this.makeBall(232, H / 2 + 32);
  }

  makePlayer(x, y, kit, kitDark, num) {
    const c = this.add.container(x, y);
    // shadow (stays under feet)
    const shadow = this.add.ellipse(0, 15, 28, 10, COLORS.shadow, 0.4);
    // boots
    const bootL = this.add.ellipse(-5, 12, 7, 4, COLORS.boot);
    const bootR = this.add.ellipse( 5, 12, 7, 4, COLORS.boot);
    // shorts
    const shorts = this.add.rectangle(0, 4, 16, 8, COLORS.shorts).setStrokeStyle(1, 0x333);
    // shirt (main)
    const shirt = this.add.ellipse(0, -4, 22, 18, kit).setStrokeStyle(1.5, kitDark);
    // shirt stripe (V-neck detail)
    const stripe = this.add.rectangle(0, -6, 22, 3, kitDark);
    // number
    const label = this.add.text(0, -4, num, {
      fontSize: "10px", fontStyle: "bold", color: "#ffffff",
      fontFamily: "Inter, sans-serif",
    }).setOrigin(0.5);
    // arms
    const armL = this.add.ellipse(-10, -3, 5, 10, kit).setStrokeStyle(1, kitDark);
    const armR = this.add.ellipse( 10, -3, 5, 10, kit).setStrokeStyle(1, kitDark);
    // head
    const head = this.add.circle(0, -16, 6.5, COLORS.skin).setStrokeStyle(1, COLORS.skinDark);
    // hair tuft
    const hair = this.add.ellipse(0, -19, 12, 5, 0x2a1a10);
    c.add([shadow, bootL, bootR, armL, armR, shorts, shirt, stripe, label, hair, head]);
    c.list.forEach(o => { o._basePos = { x: o.x, y: o.y }; });
    this.worldLayer.add(c);
    return c;
  }

  makeReferee(x, y) {
    const c = this.add.container(x, y);
    const shadow = this.add.ellipse(0, 15, 28, 10, COLORS.shadow, 0.4);
    const bootL = this.add.ellipse(-5, 12, 7, 4, COLORS.boot);
    const bootR = this.add.ellipse( 5, 12, 7, 4, COLORS.boot);
    const shorts = this.add.rectangle(0, 4, 16, 8, COLORS.kitRef);
    const shirt = this.add.ellipse(0, -4, 22, 18, COLORS.kitRef).setStrokeStyle(1.5, COLORS.kitRefTrim);
    // ref trim (shoulder)
    const trim = this.add.rectangle(0, -11, 20, 2, COLORS.kitRefTrim);
    const label = this.add.text(0, -3, "R", {
      fontSize: "10px", fontStyle: "bold", color: hex(COLORS.kitRefTrim),
      fontFamily: "Inter, sans-serif",
    }).setOrigin(0.5);
    const armL = this.add.ellipse(-10, -3, 5, 10, COLORS.kitRef);
    const armR = this.add.ellipse( 10, -3, 5, 10, COLORS.kitRef);
    const head = this.add.circle(0, -16, 6.5, COLORS.skin).setStrokeStyle(1, COLORS.skinDark);
    const hair = this.add.ellipse(0, -19, 12, 5, 0x1a1208);
    // whistle glint
    const whistle = this.add.circle(3, -6, 1.4, COLORS.kitRefTrim);
    c.add([shadow, bootL, bootR, armL, armR, shorts, shirt, trim, label, hair, head, whistle]);
    this.worldLayer.add(c);
    return c;
  }

  makeBall(x, y) {
    const shadow = this.add.ellipse(x, y + 6, 14, 5, COLORS.shadow, 0.45);
    const ball   = this.add.container(x, y);
    const outer  = this.add.circle(0, 0, 7, COLORS.ball).setStrokeStyle(1.2, COLORS.ballDark);
    // pentagon-ish detail
    const dot1 = this.add.circle(-2, -2, 1.3, COLORS.ballDark);
    const dot2 = this.add.circle( 2.5, 1, 1.3, COLORS.ballDark);
    const dot3 = this.add.circle(-1, 3, 1.3, COLORS.ballDark);
    ball.add([outer, dot1, dot2, dot3]);
    this.worldLayer.add(shadow); this.worldLayer.add(ball);
    return { root: ball, shadow, radius: 7 };
  }

  setBallPos(x, y, height = 0) {
    this.ball.root.x = x;
    this.ball.root.y = y - height;
    this.ball.shadow.x = x;
    this.ball.shadow.y = y + 6;
    const s = Math.max(0.5, 1 - height / 80);
    this.ball.shadow.setScale(s, s);
    this.ball.shadow.setAlpha(0.45 * s);
  }

  spawnBallTrail() {
    // Called each frame during play; render a fading dot at ball pos
    if (this.state !== "running" && this.state !== "tackle") return;
    const dot = this.add.circle(this.ball.root.x, this.ball.root.y, 4, COLORS.ball, 0.7);
    this.worldLayer.add(dot);
    this.tweens.add({
      targets: dot, alpha: 0, scale: 0.4,
      duration: 350,
      onComplete: () => dot.destroy(),
    });
  }

  // ============ INTRO ============
  buildIntroOverlay() {
    const dim = this.add.rectangle(W / 2, H / 2, W, H, 0x000000, 0.55);
    const glow = this.add.rectangle(W / 2, H / 2 - 100, 520, 160, 0xf6cd3f, 0.05);
    const title = this.add.text(W / 2, H / 2 - 120, t("title"), {
      fontSize: "48px", fontStyle: "bold", color: "#f6cd3f",
      fontFamily: isRTL() ? "Cairo, sans-serif" : "Inter, sans-serif",
    }).setOrigin(0.5);
    const sub = this.add.text(W / 2, H / 2 - 60, t("subtitle"), {
      fontSize: "18px", color: "#f4f4f4",
      fontFamily: isRTL() ? "Cairo, sans-serif" : "Inter, sans-serif",
    }).setOrigin(0.5);
    const hint = this.add.text(W / 2, H / 2, t("hint"), {
      fontSize: "13px", color: "#bbb",
      fontFamily: isRTL() ? "Cairo, sans-serif" : "Inter, sans-serif",
    }).setOrigin(0.5);

    const btnBg = this.add.rectangle(W / 2, H / 2 + 80, 260, 60, 0xf6cd3f)
      .setStrokeStyle(3, 0x111111).setInteractive({ useHandCursor: true });
    const btnText = this.add.text(W / 2, H / 2 + 80, t("start"), {
      fontSize: "20px", fontStyle: "bold", color: "#111",
      fontFamily: isRTL() ? "Cairo, sans-serif" : "Inter, sans-serif",
    }).setOrigin(0.5);

    const group = [dim, glow, title, sub, hint, btnBg, btnText];
    group.forEach(o => this.uiLayer.add(o));

    // Pulse button
    this.tweens.add({
      targets: [btnBg], scaleX: 1.04, scaleY: 1.04,
      duration: 900, yoyo: true, repeat: -1, ease: "sine.inOut",
    });

    const kill = () => group.forEach(o => o.destroy());
    btnBg.on("pointerover", () => btnBg.setFillStyle(0xffd54f));
    btnBg.on("pointerout", () => btnBg.setFillStyle(0xf6cd3f));
    btnBg.on("pointerdown", () => { kill(); this.runPlay(); });
    this.input.keyboard.once("keydown-SPACE", () => { kill(); this.runPlay(); });
  }

  // ============ THE SEQUENCE ============
  runPlay() {
    this.state = "running";
    const dur = { A1: 1400, A2: 900, tackle: 650 };

    // subtle camera zoom-in on attacking third
    this.cameras.main.pan(W * 0.65, H / 2, dur.A1 + dur.A2, "sine.inOut", true);
    this.cameras.main.zoomTo(1.08, dur.A1 + dur.A2, "sine.inOut");

    // Attacker A dribbles
    this.tweens.add({
      targets: this.attA,
      x: 560, y: H / 2 + 20,
      duration: dur.A1, ease: "sine.inOut",
    });
    // Ball follows (slight bob)
    this.tweens.addCounter({
      from: 0, to: 1, duration: dur.A1, ease: "sine.inOut",
      onUpdate: (tw) => {
        const p = tw.getValue();
        const bx = 232 + (580 - 232) * p;
        const by = (H / 2 + 32) + Math.sin(p * Math.PI * 4) * 3;
        this.setBallPos(bx, by, 0);
      },
    });
    // Attacker B overlap
    this.tweens.add({
      targets: this.attB,
      x: 640, y: H / 2 - 20,
      duration: dur.A1 + 200, ease: "sine.inOut",
    });
    // Defender closes
    this.tweens.add({
      targets: this.def,
      x: 500, y: H / 2 + 40,
      duration: dur.A1, ease: "sine.inOut",
    });
    // Ref jogs, keeps diagonal
    this.tweens.add({
      targets: this.ref,
      x: 400, y: H / 2 - 40,
      duration: dur.A1 + dur.A2, ease: "sine.inOut",
    });

    this.trailTimer = this.time.addEvent({
      delay: 60, loop: true, callback: () => this.spawnBallTrail(),
    });

    this.time.delayedCall(dur.A1, () => this.slidingTackle(dur));
  }

  slidingTackle(dur) {
    this.state = "tackle";
    // Attacker A continues
    this.tweens.add({
      targets: this.attA,
      x: 680, y: H / 2 + 15,
      duration: dur.A2, ease: "sine.out",
    });
    this.tweens.addCounter({
      from: 0, to: 1, duration: dur.A2, ease: "sine.out",
      onUpdate: (tw) => {
        const p = tw.getValue();
        const bx = 580 + (700 - 580) * p;
        const by = (H / 2 + 20) - Math.sin(p * Math.PI) * 4;
        this.setBallPos(bx, by, 0);
      },
    });

    // Defender SLIDES from behind — stretched body implies lunge
    this.time.delayedCall(280, () => {
      this.tweens.add({
        targets: this.def,
        x: 670, y: H / 2 + 22,
        scaleX: 1.35, scaleY: 0.85,
        angle: -18,
        duration: dur.tackle, ease: "quad.in",
      });
      this.time.delayedCall(dur.tackle - 120, () => this.impact());
    });
  }

  impact() {
    this.foulHappened = true;

    // Camera punch
    this.cameras.main.shake(280, 0.008);
    // brief slow-mo
    this.time.timeScale = 0.35;
    this.time.delayedCall(320, () => { this.time.timeScale = 1; });

    // Attacker crumples forward
    this.tweens.add({
      targets: this.attA,
      angle: 90, x: this.attA.x + 22, y: this.attA.y + 8,
      duration: 320, ease: "back.out",
    });

    // Ball squibs loose + gets air
    this.tweens.addCounter({
      from: 0, to: 1, duration: 640, ease: "quad.out",
      onUpdate: (tw) => {
        const p = tw.getValue();
        const bx = this.ball.root.x + (95 * (p - (p * p * 0.4)));
        const by = (H / 2 + 20) + Math.sin(p * Math.PI) * -6 + p * 22;
        const height = Math.sin(p * Math.PI) * 28; // parabola
        this.setBallPos(bx, by, height);
      },
    });

    // Impact burst particles
    this.impactBurst(this.attA.x - 10, this.attA.y);

    // Whistle burst (yellow ring)
    const ring = this.add.circle(this.ref.x, this.ref.y, 6, 0xf6cd3f, 0);
    ring.setStrokeStyle(3, 0xf6cd3f, 1);
    this.worldLayer.add(ring);
    this.tweens.add({
      targets: ring, scale: 12, alpha: 0,
      duration: 700, ease: "quad.out",
      onComplete: () => ring.destroy(),
    });

    // Stop trail
    if (this.trailTimer) this.trailTimer.remove();

    this.time.delayedCall(650, () => this.showDecisionPanel());
  }

  impactBurst(x, y) {
    const N = 14;
    for (let i = 0; i < N; i++) {
      const angle = (Math.PI * 2 * i) / N + Math.random() * 0.4;
      const dist = 30 + Math.random() * 30;
      const p = this.add.circle(x, y, 2 + Math.random() * 2, 0xffffff, 1);
      this.worldLayer.add(p);
      this.tweens.add({
        targets: p,
        x: x + Math.cos(angle) * dist,
        y: y + Math.sin(angle) * dist,
        alpha: 0,
        duration: 500 + Math.random() * 200,
        ease: "quad.out",
        onComplete: () => p.destroy(),
      });
    }
    // shockwave
    const wave = this.add.circle(x, y, 4, 0xffffff, 0).setStrokeStyle(2, 0xffffff, 0.85);
    this.worldLayer.add(wave);
    this.tweens.add({
      targets: wave, scale: 6, alpha: 0,
      duration: 500, ease: "quad.out",
      onComplete: () => wave.destroy(),
    });
  }

  // ============ DECISION UI ============
  showDecisionPanel() {
    this.state = "decide";
    this.decisionStart = this.time.now;
    // reset camera (only if we're not fresh out of VAR review)
    this.cameras.main.zoomTo(1, 400, "sine.inOut");
    this.cameras.main.pan(W / 2, H / 2, 400, "sine.inOut", true);

    const dim = this.add.rectangle(W / 2, H / 2, W, H, 0x000000, 0.6);
    const banner = this.add.rectangle(W / 2, 90, W, 96, 0x0a0e0a, 0.9);
    const q = this.add.text(W / 2, 70, this.varUsed ? t("var_complete") : t("question"), {
      fontSize: this.varUsed ? "26px" : "36px", fontStyle: "bold",
      color: this.varUsed ? "#06d6a0" : "#f6cd3f",
      fontFamily: isRTL() ? "Cairo, sans-serif" : "Inter, sans-serif",
    }).setOrigin(0.5);
    const sub = this.add.text(W / 2, 112, t("situation"), {
      fontSize: "14px", color: "#eee",
      fontFamily: isRTL() ? "Cairo, sans-serif" : "Inter, sans-serif",
    }).setOrigin(0.5);

    this.decisionUI = [dim, banner, q, sub];
    this.decisionUI.forEach(o => this.uiLayer.add(o));

    // VAR button — only if not yet used
    if (!this.varUsed) {
      const vx = W / 2, vy = H - 200;
      const vbg = this.add.rectangle(vx, vy, 260, 48, 0x111111, 1)
        .setStrokeStyle(2, 0xff3333).setInteractive({ useHandCursor: true });
      // "REC" red dot
      const rec = this.add.circle(vx - 105, vy, 4, 0xff3333);
      this.tweens.add({ targets: rec, alpha: 0.2, duration: 500, yoyo: true, repeat: -1 });
      const vtxt = this.add.text(vx, vy, t("var_button"), {
        fontSize: "15px", fontStyle: "bold", color: "#ffffff",
        fontFamily: isRTL() ? "Cairo, sans-serif" : "Inter, sans-serif",
      }).setOrigin(0.5);
      vbg.on("pointerover", () => { vbg.setScale(1.05); vbg.setFillStyle(0x222); });
      vbg.on("pointerout",  () => { vbg.setScale(1);    vbg.setFillStyle(0x111); });
      vbg.on("pointerdown", () => this.goToVAR());
      this.decisionUI.push(vbg, rec, vtxt);
      this.uiLayer.add(vbg); this.uiLayer.add(rec); this.uiLayer.add(vtxt);
    }

    let opts = [
      { key: CALL.PLAY_ON,  color: 0x2a2a2a, accent: 0x777 },
      { key: CALL.NO_FOUL,  color: 0x2a2a2a, accent: 0x777 },
      { key: CALL.FOUL,     color: 0x8a5b00, accent: 0xf6cd3f },
      { key: CALL.YELLOW,   color: 0xb8860b, accent: 0xffd700 },
    ];
    if (isRTL()) opts = opts.reverse();

    const btnW = 200, btnH = 76, gap = 22;
    const totalW = opts.length * btnW + (opts.length - 1) * gap;
    const startX = (W - totalW) / 2 + btnW / 2;
    const y = H - 100;

    opts.forEach((opt, i) => {
      const x = startX + i * (btnW + gap);
      const bg = this.add.rectangle(x, y, btnW, btnH, opt.color, 1)
        .setStrokeStyle(2, opt.accent).setInteractive({ useHandCursor: true });
      const label = this.add.text(x, y, tCallLabel(opt.key), {
        fontSize: "17px", fontStyle: "bold", color: "#ffffff",
        fontFamily: isRTL() ? "Cairo, sans-serif" : "Inter, sans-serif",
        align: "center",
      }).setOrigin(0.5);

      bg.on("pointerover", () => { bg.setScale(1.05); bg.setFillStyle(Phaser.Display.Color.IntegerToColor(opt.color).brighten(15).color); });
      bg.on("pointerout",  () => { bg.setScale(1);    bg.setFillStyle(opt.color); });
      bg.on("pointerdown", () => this.commitCall(opt.key));

      this.decisionUI.push(bg, label);
      this.uiLayer.add(bg); this.uiLayer.add(label);
    });
  }

  goToVAR() {
    // Bank the pre-VAR reaction time so we don't unfairly punish thinking speed
    this.decisionAccum += this.time.now - this.decisionStart;
    this.varUsed = true;
    this.state = "var";
    this.decisionUI.forEach(o => o.destroy());
    this.decisionUI = [];

    // Zoom into the tackle point
    const focusX = this.attA.x - 20;
    const focusY = this.attA.y - 10;
    this.cameras.main.pan(focusX, focusY, 500, "sine.inOut", true);
    this.cameras.main.zoomTo(1.7, 500, "sine.inOut");

    // "VAR REVIEW" banner (fixed to screen — put in uiLayer at absolute pos)
    const banner = this.add.rectangle(W / 2, 44, W, 44, 0x000000, 0.9);
    const bannerTxt = this.add.text(W / 2, 44, t("var_reviewing"), {
      fontSize: "18px", fontStyle: "bold", color: "#ff5555",
      fontFamily: isRTL() ? "Cairo, sans-serif" : "Inter, sans-serif",
    }).setOrigin(0.5);
    banner.setScrollFactor(0);
    bannerTxt.setScrollFactor(0);
    this.uiLayer.add(banner); this.uiLayer.add(bannerTxt);

    // Blinking REC indicator top-left
    const rec = this.add.circle(30, 44, 6, 0xff3333).setScrollFactor(0);
    const recTxt = this.add.text(44, 44, "REC", {
      fontSize: "12px", fontStyle: "bold", color: "#ff5555",
      fontFamily: "Inter, sans-serif",
    }).setOrigin(0, 0.5).setScrollFactor(0);
    this.tweens.add({ targets: rec, alpha: 0.2, duration: 400, yoyo: true, repeat: -1 });
    this.uiLayer.add(rec); this.uiLayer.add(recTxt);

    // Highlight arrow pointing to studs / point of contact
    const marker = this.add.circle(this.def.x, this.def.y, 22, 0xff3333, 0);
    marker.setStrokeStyle(3, 0xff3333, 1);
    this.worldLayer.add(marker);
    this.tweens.add({
      targets: marker, scale: 1.5, alpha: 0.2,
      duration: 700, yoyo: true, repeat: 1, ease: "sine.inOut",
    });

    // Slow-mo pulse
    this.time.timeScale = 0.6;

    const cleanupList = [banner, bannerTxt, rec, recTxt, marker];

    this.time.delayedCall(2400, () => {
      this.time.timeScale = 1;
      cleanupList.forEach(o => o.destroy());
      this.showDecisionPanel(); // reopens without VAR button
    });
  }

  commitCall(callKey) {
    const rt = (this.decisionAccum + (this.time.now - this.decisionStart)) / 1000;
    this.decisionUI.forEach(o => o.destroy());
    this.showVerdict(callKey, rt);
  }

  // ============ VERDICT ============
  scoreFor(callKey) {
    // Base score
    let base;
    if (callKey === CALL.YELLOW)      base = { score: 100, verdictKey: "perfect", noteKey: "yellow", tone: "good" };
    else if (callKey === CALL.FOUL)   base = { score: 60,  verdictKey: "partial", noteKey: "foul",   tone: "mid"  };
    else if (callKey === CALL.NO_FOUL)base = { score: 0,   verdictKey: "missed",  noteKey: "no_foul", tone: "bad" };
    else if (callKey === CALL.PLAY_ON)base = { score: 0,   verdictKey: "missed",  noteKey: "play_on", tone: "bad" };
    else                              base = { score: 0,   verdictKey: "missed",  noteKey: "",        tone: "bad" };

    // VAR: -10 penalty (top refs read it live). Never negative.
    if (this.varUsed && base.score > 0) base.score = Math.max(0, base.score - 10);
    return base;
  }

  showVerdict(callKey, rt) {
    this.state = "verdict";
    const { score, verdictKey, noteKey, tone } = this.scoreFor(callKey);

    const dim = this.add.rectangle(W / 2, H / 2, W, H, 0x000000, 0.78);
    this.uiLayer.add(dim);

    const badge = tone === "good" ? "✅" : tone === "mid" ? "🟡" : "❌";
    const color = tone === "good" ? "#06d6a0" : tone === "mid" ? "#f6cd3f" : "#e63946";

    const icon = this.add.text(W / 2, 110, badge, { fontSize: "80px" }).setOrigin(0.5);
    const verdict = this.add.text(W / 2, 200, t(verdictKey), {
      fontSize: "42px", fontStyle: "bold", color,
      fontFamily: isRTL() ? "Cairo, sans-serif" : "Inter, sans-serif",
    }).setOrigin(0.5);

    const yourCall = this.add.text(W / 2, 260, `${t("your_call")}  ${tCallLabel(callKey)}`, {
      fontSize: "18px", color: "#f4f4f4",
      fontFamily: isRTL() ? "Cairo, sans-serif" : "Inter, sans-serif",
    }).setOrigin(0.5);
    const correctCall = this.add.text(W / 2, 290, `${t("correct_call")}  ${tCallLabel(CORRECT_CALL)}`, {
      fontSize: "16px", color: "#bbb",
      fontFamily: isRTL() ? "Cairo, sans-serif" : "Inter, sans-serif",
    }).setOrigin(0.5);

    // VAR badge if used
    const extras = [];
    if (this.varUsed) {
      const badgeBg = this.add.rectangle(W / 2, 322, 90, 22, 0xff3333, 1).setStrokeStyle(1, 0xffffff);
      const badgeTxt = this.add.text(W / 2, 322, t("var_used_badge"), {
        fontSize: "11px", fontStyle: "bold", color: "#ffffff", letterSpacing: 2,
        fontFamily: "Inter, sans-serif",
      }).setOrigin(0.5);
      extras.push(badgeBg, badgeTxt);
    }

    const notesText = (t("notes")[noteKey] || "") + (this.varUsed ? "\n\n" + t("var_note") : "");
    const note = this.add.text(W / 2, 370, notesText, {
      fontSize: "15px", color: "#ddd", align: "center",
      wordWrap: { width: 660 },
      fontFamily: isRTL() ? "Cairo, sans-serif" : "Inter, sans-serif",
    }).setOrigin(0.5);

    const scoreLbl = this.add.text(W / 2, 445,
      `${t("score_label")}  ${score} / 100    ·    ${t("reaction")}  ${rt.toFixed(2)}s`,
      { fontSize: "18px", fontStyle: "bold", color: "#fff",
        fontFamily: isRTL() ? "Cairo, sans-serif" : "Inter, sans-serif",
      }).setOrigin(0.5);

    // Buttons
    const share = this.makeUiButton(W / 2 - 130, 520, 220, 56, t("share"), 0x1e88e5, 0x111);
    const replay = this.makeUiButton(W / 2 + 130, 520, 220, 56, t("replay"), 0xf6cd3f, 0x111);
    share.bg.on("pointerdown", () => this.shareScore(score, rt));
    replay.bg.on("pointerdown", () => this.scene.restart());

    [icon, verdict, yourCall, correctCall, note, scoreLbl, ...extras].forEach(o => this.uiLayer.add(o));
  }

  makeUiButton(x, y, w, h, label, fill, txtColor) {
    const bg = this.add.rectangle(x, y, w, h, fill).setStrokeStyle(2, 0xffffff).setInteractive({ useHandCursor: true });
    const text = this.add.text(x, y, label, {
      fontSize: "16px", fontStyle: "bold", color: "#ffffff",
      fontFamily: isRTL() ? "Cairo, sans-serif" : "Inter, sans-serif",
    }).setOrigin(0.5);
    bg.on("pointerover", () => bg.setScale(1.05));
    bg.on("pointerout",  () => bg.setScale(1));
    this.uiLayer.add(bg); this.uiLayer.add(text);
    return { bg, text };
  }

  shareScore(score, rt) {
    const text = t("share_text")(score, rt, this.varUsed);
    if (navigator.share) {
      navigator.share({ title: t("title"), text, url: window.location.href })
        .catch(() => this.copyFallback(text));
    } else {
      this.copyFallback(text);
    }
  }
  copyFallback(text) {
    try {
      navigator.clipboard.writeText(text + "\n" + window.location.href);
      this.showToast(t("copied"));
    } catch (e) {
      this.showToast(t("couldnt_share"));
    }
  }
  showToast(msg) {
    const bg = this.add.rectangle(W / 2, H - 22, 300, 28, 0x000000, 0.85).setStrokeStyle(1, 0xf6cd3f);
    const tt = this.add.text(W / 2, H - 22, msg, {
      fontSize: "13px", color: "#f6cd3f",
      fontFamily: isRTL() ? "Cairo, sans-serif" : "Inter, sans-serif",
    }).setOrigin(0.5);
    this.uiLayer.add(bg); this.uiLayer.add(tt);
    this.time.delayedCall(1800, () => { bg.destroy(); tt.destroy(); });
  }
}

window.__refGame = new Phaser.Game({
  type: Phaser.AUTO,
  width: W,
  height: H,
  backgroundColor: "#060d0a",
  parent: "game-root",
  scene: [RefScene],
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
  },
  render: {
    antialias: true,
    pixelArt: false,
  },
});
