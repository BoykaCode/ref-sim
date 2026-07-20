// You Are the Ref — MVP v0.1
// One scripted attacking sequence. Player calls the foul.
// Correct answer for this play: YELLOW CARD (studs-up sliding tackle from behind, near penalty area).

const W = 900;
const H = 600;

const COLORS = {
  pitch: 0x2f7d32,
  pitchStripe: 0x2a6f2d,
  line: 0xffffff,
  attackerA: 0x1e88e5,
  attackerB: 0x1565c0,
  defender: 0xe53935,
  ref: 0xffd54f,
  ball: 0xffffff,
  ballLine: 0x111111,
  buttonBg: 0x111111,
  buttonBorder: 0xffffff,
};

const CALL = {
  FOUL: "FOUL",
  YELLOW: "YELLOW CARD",
  NO_FOUL: "NO FOUL",
  PLAY_ON: "PLAY ON",
};

const CORRECT_CALL = CALL.YELLOW;

class RefScene extends Phaser.Scene {
  constructor() { super("ref"); }

  create() {
    this.state = "intro";       // intro → running → decide → verdict → end
    this.startTime = 0;
    this.pickedCall = null;
    this.foulHappened = false;

    this.drawPitch();
    this.spawnEntities();
    this.buildIntroOverlay();
  }

  // --- FIELD ---
  drawPitch() {
    const g = this.add.graphics();
    // grass stripes
    g.fillStyle(COLORS.pitch, 1);
    g.fillRect(0, 0, W, H);
    g.fillStyle(COLORS.pitchStripe, 1);
    const stripeH = 60;
    for (let y = 0; y < H; y += stripeH * 2) g.fillRect(0, y, W, stripeH);

    // outer touchline
    g.lineStyle(3, COLORS.line, 1);
    g.strokeRect(20, 20, W - 40, H - 40);

    // halfway line
    g.lineBetween(W / 2, 20, W / 2, H - 20);
    // center circle
    g.strokeCircle(W / 2, H / 2, 70);
    g.fillStyle(COLORS.line, 1);
    g.fillCircle(W / 2, H / 2, 3);

    // penalty box (right — attacking direction)
    g.strokeRect(W - 180, H / 2 - 130, 160, 260);
    // 6-yard box
    g.strokeRect(W - 80, H / 2 - 60, 60, 120);
    // goal
    g.lineStyle(4, COLORS.line, 1);
    g.strokeRect(W - 20, H / 2 - 40, 8, 80);

    // penalty spot
    g.fillStyle(COLORS.line, 1);
    g.fillCircle(W - 110, H / 2, 3);
  }

  // --- PLAYERS + BALL ---
  spawnEntities() {
    // Attacker A (with ball)
    this.attA = this.makePlayer(180, H / 2 + 30, COLORS.attackerA, "10");
    // Attacker B (supporting run)
    this.attB = this.makePlayer(220, H / 2 - 80, COLORS.attackerB, "9");
    // Defender
    this.def = this.makePlayer(320, H / 2 + 60, COLORS.defender, "4");
    // Referee (you)
    this.ref = this.makePlayer(120, H / 2 - 40, COLORS.ref, "R", true);

    // Ball
    this.ball = this.add.container(200, H / 2 + 30);
    const bc = this.add.circle(0, 0, 8, COLORS.ball).setStrokeStyle(1, COLORS.ballLine);
    this.ball.add(bc);
  }

  makePlayer(x, y, color, num, isRef = false) {
    const c = this.add.container(x, y);
    const shadow = this.add.ellipse(0, 14, 24, 8, 0x000000, 0.35);
    const body = this.add.circle(0, 0, 14, color).setStrokeStyle(2, 0x111111);
    const label = this.add.text(0, 0, num, {
      fontSize: "13px", fontStyle: "bold", color: "#111",
    }).setOrigin(0.5);
    c.add([shadow, body, label]);
    if (isRef) body.setStrokeStyle(2, 0x000000);
    return c;
  }

  // --- INTRO ---
  buildIntroOverlay() {
    const dim = this.add.rectangle(W / 2, H / 2, W, H, 0x000000, 0.55);
    const title = this.add.text(W / 2, H / 2 - 90, "YOU ARE THE REF", {
      fontSize: "36px", fontStyle: "bold", color: "#f6cd3f",
    }).setOrigin(0.5);
    const sub = this.add.text(W / 2, H / 2 - 40,
      "Watch one attacking move. Make the call.",
      { fontSize: "16px", color: "#f4f4f4" }).setOrigin(0.5);
    const hint = this.add.text(W / 2, H / 2 + 10,
      "Blue attacks · Red defends · You (yellow) enforce the laws",
      { fontSize: "13px", color: "#bbb" }).setOrigin(0.5);

    const btnBg = this.add.rectangle(W / 2, H / 2 + 70, 220, 54, 0xf6cd3f)
      .setStrokeStyle(3, 0x111111).setInteractive({ useHandCursor: true });
    const btnText = this.add.text(W / 2, H / 2 + 70, "▶  START MATCH", {
      fontSize: "18px", fontStyle: "bold", color: "#111",
    }).setOrigin(0.5);

    const introGroup = [dim, title, sub, hint, btnBg, btnText];
    const kill = () => introGroup.forEach(o => o.destroy());

    btnBg.on("pointerover", () => btnBg.setFillStyle(0xffd54f));
    btnBg.on("pointerout", () => btnBg.setFillStyle(0xf6cd3f));
    btnBg.on("pointerdown", () => { kill(); this.runPlay(); });
    this.input.keyboard.once("keydown-SPACE", () => { kill(); this.runPlay(); });
  }

  // --- THE SEQUENCE ---
  runPlay() {
    this.state = "running";
    this.startTime = this.time.now;

    const dur = { A1: 1200, A2: 1000, tackle: 700 };

    // Ball follows attacker A
    this.attAWithBall = true;

    // Attacker A dribbles forward-right
    this.tweens.add({
      targets: this.attA,
      x: 520, y: H / 2 + 20,
      duration: dur.A1, ease: "sine.inOut",
    });
    // Ball tracks A
    this.tweens.add({
      targets: this.ball,
      x: 540, y: H / 2 + 20,
      duration: dur.A1, ease: "sine.inOut",
    });

    // Attacker B makes overlapping run
    this.tweens.add({
      targets: this.attB,
      x: 600, y: H / 2 - 30,
      duration: dur.A1 + 200, ease: "sine.inOut",
    });

    // Defender closes in
    this.tweens.add({
      targets: this.def,
      x: 470, y: H / 2 + 30,
      duration: dur.A1, ease: "sine.inOut",
    });

    // Referee jogs forward
    this.tweens.add({
      targets: this.ref,
      x: 380, y: H / 2 - 20,
      duration: dur.A1 + dur.A2, ease: "sine.inOut",
    });

    // Phase 2: A continues, defender slides from behind (studs up)
    this.time.delayedCall(dur.A1, () => this.slidingTackle(dur));
  }

  slidingTackle(dur) {
    // Attacker A continues
    this.tweens.add({
      targets: this.attA,
      x: 640, y: H / 2 + 15,
      duration: dur.A2, ease: "sine.out",
    });
    this.tweens.add({
      targets: this.ball,
      x: 660, y: H / 2 + 15,
      duration: dur.A2, ease: "sine.out",
    });

    // Defender launches from BEHIND (studs-up slide)
    this.time.delayedCall(300, () => {
      this.tweens.add({
        targets: this.def,
        x: 630, y: H / 2 + 20,
        duration: dur.tackle, ease: "quad.in",
      });
      // Impact
      this.time.delayedCall(dur.tackle - 100, () => this.impact());
    });
  }

  impact() {
    this.foulHappened = true;
    this.cameras.main.shake(220, 0.006);

    // Attacker goes down
    this.tweens.add({
      targets: this.attA,
      angle: 90,
      x: this.attA.x + 20,
      y: this.attA.y + 10,
      duration: 260, ease: "back.out",
    });

    // Ball squibs loose
    this.tweens.add({
      targets: this.ball,
      x: this.ball.x + 90, y: this.ball.y + 25,
      duration: 500, ease: "quad.out",
    });

    // Freeze frame after 500ms
    this.time.delayedCall(550, () => this.showDecisionPanel());
  }

  // --- DECISION UI ---
  showDecisionPanel() {
    this.state = "decide";
    this.decisionStart = this.time.now;

    // Dim overlay
    this.decisionDim = this.add.rectangle(W / 2, H / 2, W, H, 0x000000, 0.55);

    const q = this.add.text(W / 2, 80, "YOUR CALL, REF?", {
      fontSize: "34px", fontStyle: "bold", color: "#f6cd3f",
    }).setOrigin(0.5);
    const timer = this.add.text(W / 2, 118, "Studs-up · from behind · near penalty area", {
      fontSize: "14px", color: "#eee",
    }).setOrigin(0.5);

    this.decisionUI = [this.decisionDim, q, timer];

    const opts = [
      { label: CALL.PLAY_ON,  color: 0x2a2a2a },
      { label: CALL.NO_FOUL,  color: 0x2a2a2a },
      { label: CALL.FOUL,     color: 0x2a2a2a },
      { label: CALL.YELLOW,   color: 0x2a2a2a },
    ];

    const btnW = 190, btnH = 70, gap = 20;
    const totalW = opts.length * btnW + (opts.length - 1) * gap;
    const startX = (W - totalW) / 2 + btnW / 2;
    const y = H - 90;

    opts.forEach((opt, i) => {
      const x = startX + i * (btnW + gap);
      const bg = this.add.rectangle(x, y, btnW, btnH, opt.color, 1)
        .setStrokeStyle(2, 0xffffff).setInteractive({ useHandCursor: true });
      const label = this.add.text(x, y, opt.label, {
        fontSize: "16px", fontStyle: "bold", color: "#ffffff",
      }).setOrigin(0.5);

      bg.on("pointerover", () => bg.setFillStyle(0x444444));
      bg.on("pointerout", () => bg.setFillStyle(opt.color));
      bg.on("pointerdown", () => this.commitCall(opt.label));

      this.decisionUI.push(bg, label);
    });
  }

  commitCall(callName) {
    this.pickedCall = callName;
    const rt = this.time.now - this.decisionStart;
    this.decisionUI.forEach(o => o.destroy());
    this.showVerdict(callName, rt);
  }

  // --- VERDICT + SCORE ---
  scoreFor(call) {
    // Correct call is YELLOW. Nearby answers score partial. Wrong calls score 0.
    if (call === CALL.YELLOW)  return { score: 100, verdict: "PERFECT CALL",
      note: "Studs-up + from behind + goal-scoring opportunity = yellow (or red on some days). You saw the whole play." };
    if (call === CALL.FOUL)    return { score: 60,  verdict: "PARTIAL",
      note: "Foul was right — but this tackle deserved a card. Missing the card = losing control of the match." };
    if (call === CALL.NO_FOUL) return { score: 0,   verdict: "MISSED IT",
      note: "Attacker was clipped from behind, studs first. That's a foul all day." };
    if (call === CALL.PLAY_ON) return { score: 0,   verdict: "MISSED IT",
      note: "Advantage? No — attacker went down and ball squibbed loose. Play should have stopped." };
    return { score: 0, verdict: "?", note: "" };
  }

  showVerdict(call, rt) {
    const { score, verdict, note } = this.scoreFor(call);
    this.state = "verdict";

    const dim = this.add.rectangle(W / 2, H / 2, W, H, 0x000000, 0.72);
    const badge = score === 100 ? "✅"
                : score >= 60  ? "🟡"
                : "❌";
    const badgeColor = score === 100 ? "#06d6a0"
                     : score >= 60  ? "#f6cd3f"
                     : "#e63946";

    const bigIcon = this.add.text(W / 2, 130, badge, {
      fontSize: "72px",
    }).setOrigin(0.5);
    const bigVerdict = this.add.text(W / 2, 210, verdict, {
      fontSize: "38px", fontStyle: "bold", color: badgeColor,
    }).setOrigin(0.5);
    const yourCall = this.add.text(W / 2, 260, `Your call:  ${call}`, {
      fontSize: "18px", color: "#f4f4f4",
    }).setOrigin(0.5);
    const correctCall = this.add.text(W / 2, 290, `Correct call:  ${CORRECT_CALL}`, {
      fontSize: "16px", color: "#bbb",
    }).setOrigin(0.5);

    const noteBox = this.add.text(W / 2, 355, note, {
      fontSize: "15px", color: "#ddd", align: "center",
      wordWrap: { width: 620 },
    }).setOrigin(0.5);

    const scoreLbl = this.add.text(W / 2, 430,
      `SCORE  ${score} / 100    ·    reaction  ${(rt / 1000).toFixed(2)}s`,
      { fontSize: "18px", fontStyle: "bold", color: "#fff" }).setOrigin(0.5);

    // Share button
    const shareBg = this.add.rectangle(W / 2 - 120, 500, 200, 54, 0x1e88e5)
      .setStrokeStyle(2, 0xffffff).setInteractive({ useHandCursor: true });
    const shareTxt = this.add.text(W / 2 - 120, 500, "📣  SHARE SCORE", {
      fontSize: "16px", fontStyle: "bold", color: "#ffffff",
    }).setOrigin(0.5);

    shareBg.on("pointerover", () => shareBg.setFillStyle(0x42a5f5));
    shareBg.on("pointerout", () => shareBg.setFillStyle(0x1e88e5));
    shareBg.on("pointerdown", () => this.shareScore(score, rt));

    // Replay button
    const replayBg = this.add.rectangle(W / 2 + 120, 500, 200, 54, 0xf6cd3f)
      .setStrokeStyle(2, 0x111111).setInteractive({ useHandCursor: true });
    const replayTxt = this.add.text(W / 2 + 120, 500, "↻  PLAY AGAIN", {
      fontSize: "16px", fontStyle: "bold", color: "#111",
    }).setOrigin(0.5);

    replayBg.on("pointerover", () => replayBg.setFillStyle(0xffd54f));
    replayBg.on("pointerout", () => replayBg.setFillStyle(0xf6cd3f));
    replayBg.on("pointerdown", () => this.scene.restart());
  }

  shareScore(score, rt) {
    const text = `I called it ${score}/100 in ${(rt/1000).toFixed(2)}s on "You Are the Ref" ⚽\nCan you beat me?`;
    if (navigator.share) {
      navigator.share({ title: "You Are the Ref", text }).catch(() => this.copyFallback(text));
    } else {
      this.copyFallback(text);
    }
  }
  copyFallback(text) {
    try {
      navigator.clipboard.writeText(text);
      this.showToast("Copied to clipboard!");
    } catch (e) {
      this.showToast("Couldn't share — copy the URL manually");
    }
  }
  showToast(msg) {
    const t = this.add.text(W / 2, H - 30, msg, {
      fontSize: "14px", color: "#f6cd3f", backgroundColor: "#000",
      padding: { x: 12, y: 6 },
    }).setOrigin(0.5);
    this.time.delayedCall(1600, () => t.destroy());
  }
}

new Phaser.Game({
  type: Phaser.AUTO,
  width: W,
  height: H,
  backgroundColor: "#0d1b0d",
  parent: "game-root",
  scene: [RefScene],
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
  },
});
