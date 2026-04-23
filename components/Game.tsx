'use client';
import { useEffect, useRef, useState } from 'react';
import confetti from 'canvas-confetti';

type Props = { name: string; volume: number; setVolume: (v: number) => void; onRestart: () => void };

const COLORS = ['#ffb3b3', '#ffd8a8', '#fff3a8', '#b3d9ff', '#b8e6c1', '#d6b3ff'];
const ROWS = 5, COLS = 8;
const LOGICAL_WIDTH = 800, LOGICAL_HEIGHT = 600;
const APPS_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbzXHHzs2siNqslM8cI7L2Br233gYI3hKb4RoFdPwIqXVNy2C5tHe0Wl0n7zNrx_yslTLw/exec';

export default function Game({ name, volume, setVolume, onRestart }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const bgmRef = useRef<HTMLAudioElement | null>(null);
  const hitRef = useRef<HTMLAudioElement | null>(null);
  const stateRef = useRef<any>(null);
  const [lives, setLives] = useState(3);
  const [redBroken, setRedBroken] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const [paused, setPaused] = useState(false);
  const [status, setStatus] = useState<'ready' | 'playing' | 'win' | 'lose'>('ready');
  const [countdown, setCountdown] = useState(3);
  const [top3, setTop3] = useState<any[]>([]);

  const initBricks = () => {
    const total = ROWS * COLS;
    const redCount = Math.round(total * 0.3);
    const colorArr: number[] = [];
    for (let i = 0; i < redCount; i++) colorArr.push(0);
    for (let i = redCount; i < total; i++) colorArr.push(1 + Math.floor(Math.random() * 5));
    for (let i = colorArr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [colorArr[i], colorArr[j]] = [colorArr[j], colorArr[i]];
    }
    const bricks: any[] = [];
    for (let r = 0; r < ROWS; r++)
      for (let c = 0; c < COLS; c++)
        bricks.push({ r, c, alive: true, color: colorArr[r * COLS + c] });
    return bricks;
  };

  const resetGame = () => {
    stateRef.current = {
      paddleX: LOGICAL_WIDTH / 2 - 50,
      paddleW: 100, paddleH: 14,
      ballX: LOGICAL_WIDTH / 2, ballY: LOGICAL_HEIGHT - 60,
      ballDX: 5, ballDY: -5, ballR: 8,
      bricks: initBricks(),
      keys: { left: false, right: false },
      started: false,
    };
  };

  useEffect(() => {
    const canvas = canvasRef.current!;
    const resize = () => {
      // Logic pixels are fixed at 800x600, CSS handles the scaling
    };
    canvas.width = LOGICAL_WIDTH;
    canvas.height = LOGICAL_HEIGHT;
    resize();
    window.addEventListener('resize', resize);
    resetGame();

    const bgm = new Audio('/Hyper_Speed_Run.mp3');
    bgm.loop = true; bgm.volume = volume;
    bgmRef.current = bgm;
    hitRef.current = new Audio('/hit.mp3');
    hitRef.current.volume = volume;

    let cd = 3;
    setCountdown(3);
    const cdTimer = setInterval(() => {
      cd--;
      if (cd <= 0) {
        clearInterval(cdTimer);
        setStatus('playing');
        stateRef.current.started = true;
        bgm.play().catch(() => { });
      } else setCountdown(cd);
    }, 1000);

    const kd = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') stateRef.current.keys.left = true;
      if (e.key === 'ArrowRight') stateRef.current.keys.right = true;
    };
    const ku = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') stateRef.current.keys.left = false;
      if (e.key === 'ArrowRight') stateRef.current.keys.right = false;
    };
    window.addEventListener('keydown', kd);
    window.addEventListener('keyup', ku);

    let touchX = 0;
    const ts = (e: TouchEvent) => { touchX = e.touches[0].clientX; };
    const tm = (e: TouchEvent) => {
      const dx = e.touches[0].clientX - touchX;
      touchX = e.touches[0].clientX;
      const s = stateRef.current;
      if (!s) return;
      // Scale touch movement to logical coordinates
      const scale = LOGICAL_WIDTH / canvas.clientWidth;
      s.paddleX = Math.max(0, Math.min(LOGICAL_WIDTH - s.paddleW, s.paddleX + dx * scale));
    };
    canvas.addEventListener('touchstart', ts);
    canvas.addEventListener('touchmove', tm);

    return () => {
      clearInterval(cdTimer);
      window.removeEventListener('keydown', kd);
      window.removeEventListener('keyup', ku);
      window.removeEventListener('resize', resize);
      canvas.removeEventListener('touchstart', ts);
      canvas.removeEventListener('touchmove', tm);
      bgm.pause();
    };
  }, []);

  useEffect(() => {
    if (bgmRef.current) bgmRef.current.volume = volume;
    if (hitRef.current) hitRef.current.volume = volume;
  }, [volume]);

  useEffect(() => {
    if (status !== 'playing' || paused) return;
    const t = setInterval(() => setElapsed((e) => e + 1), 1000);
    return () => clearInterval(t);
  }, [status, paused]);

  useEffect(() => {
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext('2d')!;
    let raf = 0;

    const loop = () => {
      const s = stateRef.current;
      if (!s) return;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      const bw = (LOGICAL_WIDTH - 20) / COLS, bh = 22, pad = 6;
      s.bricks.forEach((b: any) => {
        if (!b.alive) return;
        ctx.fillStyle = COLORS[b.color];
        ctx.beginPath();
        const bx = 10 + b.c * bw + pad / 2, by = 40 + b.r * (bh + pad);
        ctx.roundRect(bx, by, bw - pad, bh, 4);
        ctx.fill();
      });

      // Paddle
      ctx.fillStyle = '#4facfe';
      ctx.shadowBlur = 10;
      ctx.shadowColor = 'rgba(79, 172, 254, 0.4)';
      ctx.beginPath();
      ctx.roundRect(s.paddleX, canvas.height - 24, s.paddleW, s.paddleH, 6);
      ctx.fill();
      ctx.shadowBlur = 0;

      // Ball
      ctx.fillStyle = '#ff7675';
      ctx.shadowBlur = 15;
      ctx.shadowColor = 'rgba(255, 118, 117, 0.5)';
      ctx.beginPath();
      ctx.arc(s.ballX, s.ballY, s.ballR, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;

      if (status === 'playing' && !paused && s.started) {
        if (s.keys.left) s.paddleX = Math.max(0, s.paddleX - 7);
        if (s.keys.right) s.paddleX = Math.min(canvas.width - s.paddleW, s.paddleX + 7);

        // 작은 스텝으로 쪼개서 이동 (터널링 방지)
        const speed = Math.hypot(s.ballDX, s.ballDY);
        const steps = Math.max(1, Math.ceil(speed / (s.ballR / 2)));
        const stepX = s.ballDX / steps;
        const stepY = s.ballDY / steps;

        for (let step = 0; step < steps; step++) {
          s.ballX += stepX;
          s.ballY += stepY;

          if (s.ballX < s.ballR) { s.ballX = s.ballR; s.ballDX = Math.abs(s.ballDX); }
          if (s.ballX > canvas.width - s.ballR) { s.ballX = canvas.width - s.ballR; s.ballDX = -Math.abs(s.ballDX); }
          if (s.ballY < s.ballR) { s.ballY = s.ballR; s.ballDY = Math.abs(s.ballDY); }

          // 패들 충돌
          if (s.ballY + s.ballR >= canvas.height - 24 &&
            s.ballY - s.ballR <= canvas.height - 24 + s.paddleH &&
            s.ballX >= s.paddleX && s.ballX <= s.paddleX + s.paddleW) {
            s.ballDY = -Math.abs(s.ballDY);
            s.ballY = canvas.height - 24 - s.ballR;
            const hitPos = (s.ballX - (s.paddleX + s.paddleW / 2)) / (s.paddleW / 2);
            s.ballDX = hitPos * 7;
            stepY !== 0 && (step = steps); // 한 프레임 이동 중단
            break;
          }

          // 벽돌 충돌: 원 vs AABB, 가장 가까운 벽돌 하나만 처리
          let hit: any = null;
          let hitDist = Infinity;
          for (const b of s.bricks) {
            if (!b.alive) continue;
            const bx = 10 + b.c * bw + pad / 2;
            const by = 40 + b.r * (bh + pad);
            const bw2 = bw - pad;
            const cx = Math.max(bx, Math.min(s.ballX, bx + bw2));
            const cy = Math.max(by, Math.min(s.ballY, by + bh));
            const dx = s.ballX - cx;
            const dy = s.ballY - cy;
            const d2 = dx * dx + dy * dy;
            if (d2 < s.ballR * s.ballR && d2 < hitDist) {
              hit = { b, bx, by, bw2, bh, cx, cy, dx, dy };
              hitDist = d2;
            }
          }

          if (hit) {
            hit.b.alive = false;
            if (hitRef.current) { hitRef.current.currentTime = 0; hitRef.current.play().catch(() => { }); }

            // 어느 면에 부딪혔는지 판정: 관통 깊이 비교
            const overlapX = s.ballR - Math.abs(hit.dx);
            const overlapY = s.ballR - Math.abs(hit.dy);
            if (hit.dx === 0 && hit.dy === 0) {
              // 공이 완전히 내부에 있는 경우 - 이동 방향 기준으로 반사
              if (Math.abs(stepX) > Math.abs(stepY)) s.ballDX *= -1;
              else s.ballDY *= -1;
            } else if (overlapX < overlapY) {
              s.ballDX = hit.dx > 0 ? Math.abs(s.ballDX) : -Math.abs(s.ballDX);
              s.ballX += hit.dx > 0 ? overlapX : -overlapX;
            } else {
              s.ballDY = hit.dy > 0 ? Math.abs(s.ballDY) : -Math.abs(s.ballDY);
              s.ballY += hit.dy > 0 ? overlapY : -overlapY;
            }

            if (hit.b.color === 0) {
              setRedBroken((r) => {
                const nr = r + 1;
                if (nr >= 3) { setStatus('win'); bgmRef.current?.pause(); }
                return nr;
              });
            }
            break; // 이 프레임의 남은 서브스텝 중단
          }
        }

        // 바닥
        if (s.ballY > canvas.height) {
          setLives((L) => {
            const nl = L - 1;
            if (nl <= 0) { setStatus('lose'); bgmRef.current?.pause(); }
            else {
              s.ballX = canvas.width / 2;
              s.ballY = canvas.height - 40;
              s.ballDX = 4; s.ballDY = -4;
            }
            return nl;
          });
        }
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [status, paused]);

  useEffect(() => {
    if (status !== 'win') return;
    const fire = () => confetti({ particleCount: 120, spread: 80, origin: { y: 0.6 } });
    fire(); setTimeout(fire, 400); setTimeout(fire, 800);

    const mm = String(Math.floor(elapsed / 60)).padStart(2, '0');
    const ss = String(elapsed % 60).padStart(2, '0');
    const cleartime = `${mm}:${ss}`;

    (async () => {
      try {
        await fetch(APPS_SCRIPT_URL, {
          method: 'POST',
          mode: 'no-cors',
          headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          body: JSON.stringify({ cleartime, name }),
        });
      } catch (err) {
        console.error('save failed:', err);
      }

      try {
        await new Promise((r) => setTimeout(r, 800));
        const res = await fetch(APPS_SCRIPT_URL + '?t=' + Date.now());
        const d = await res.json();
        setTop3(d.top3 || []);
      } catch (err) {
        console.error('top3 fetch failed:', err);
      }
    })();
  }, [status, elapsed, name]);

  const mm = String(Math.floor(elapsed / 60)).padStart(2, '0');
  const ss = String(elapsed % 60).padStart(2, '0');

  const btnStyle = {
    padding: '10px 20px',
    borderRadius: '10px',
    border: 'none',
    background: '#fff',
    color: '#2d3436',
    fontWeight: '600',
    cursor: 'pointer',
    boxShadow: '0 4px 6px rgba(0,0,0,0.05)',
    transition: 'all 0.2s',
    display: 'flex',
    alignItems: 'center',
    gap: '6px'
  };

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)',
      color: '#2d3436',
      padding: '20px',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      fontFamily: '"Segoe UI", Roboto, Helvetica, Arial, sans-serif'
    }}>
      <div style={{
        display: 'flex',
        flexWrap: 'wrap',
        justifyContent: 'center',
        gap: '12px 20px',
        background: 'rgba(255, 255, 255, 0.8)',
        padding: '12px 24px',
        borderRadius: '16px',
        boxShadow: '0 8px 32px rgba(0,0,0,0.05)',
        backdropFilter: 'blur(8px)',
        marginBottom: '20px',
        fontWeight: '600',
        fontSize: '15px',
        width: 'fit-content',
        maxWidth: '100%',
        boxSizing: 'border-box'
      }}>
        <span>👤 {name}</span>
        <span style={{ color: '#4facfe' }}>⏱ {mm}:{ss}</span>
        <span style={{ color: '#ff7675' }}>❤ {lives}</span>
        <span style={{ color: '#fab1a0' }}>🔴 {redBroken}/3</span>
      </div>

      <div style={{
        position: 'relative',
        background: '#fff',
        padding: '8px',
        borderRadius: '20px',
        boxShadow: '0 15px 35px rgba(0,0,0,0.1)',
        overflow: 'hidden',
        width: '100%',
        maxWidth: '800px',
        boxSizing: 'border-box'
      }}>
        <canvas ref={canvasRef} style={{
          display: 'block',
          width: '100%',
          height: 'auto',
          aspectRatio: '800 / 600',
          borderRadius: '12px',
          touchAction: 'none'
        }} />

        {(status === 'ready' && countdown > 0) && (
          <Overlay>
            <div style={{ fontSize: '120px', fontWeight: '900', color: '#4facfe', textShadow: '0 10px 20px rgba(79,172,254,0.3)' }}>
              {countdown}
            </div>
          </Overlay>
        )}
        {status === 'lose' && (
          <Overlay>
            <h2 style={{ fontSize: '32px', marginBottom: '20px' }}>💥 Game Over</h2>
            <button onClick={onRestart} style={{ ...btnStyle, background: '#4facfe', color: '#fff', padding: '14px 28px' }}>다시 시작</button>
          </Overlay>
        )}
        {status === 'win' && (
          <Overlay>
            <h2 style={{ fontSize: '32px', color: '#4facfe' }}>🎆 Mission Success!</h2>
            <p style={{ fontSize: '18px', fontWeight: '500' }}>Time: {mm}:{ss}</p>
            <div style={{
              width: '100%',
              maxWidth: '250px',
              background: 'rgba(0,0,0,0.03)',
              padding: '20px',
              borderRadius: '16px',
              margin: '10px 0'
            }}>
              <h3 style={{ marginTop: 0, fontSize: '16px', textAlign: 'center' }}>🏆 Top 3</h3>
              <ol style={{ paddingLeft: '20px', margin: 0 }}>
                {top3.map((t, i) => (
                  <li key={i} style={{ padding: '4px 0', borderBottom: i < top3.length - 1 ? '1px solid rgba(0,0,0,0.05)' : 'none' }}>
                    <span style={{ fontWeight: '600' }}>{t.name}</span> - {t.cleartime}
                  </li>
                ))}
              </ol>
            </div>
            <button onClick={onRestart} style={{ ...btnStyle, background: '#4facfe', color: '#fff', padding: '14px 28px' }}>다시 시작</button>
          </Overlay>
        )}
      </div>

      <div style={{
        marginTop: '24px',
        display: 'flex',
        flexWrap: 'wrap',
        gap: '12px',
        alignItems: 'center',
        justifyContent: 'center',
        width: '100%',
        maxWidth: '500px'
      }}>
        <button
          onClick={() => setPaused((p) => !p)}
          style={btnStyle}
          onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-2px)'}
          onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}
        >
          {paused ? '▶ 재개' : '⏸ 멈춤'}
        </button>
        <button
          onClick={onRestart}
          style={btnStyle}
          onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-2px)'}
          onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}
        >
          🔄 다시 시작
        </button>
        <button
          onClick={() => { bgmRef.current?.pause(); onRestart(); }}
          style={{ ...btnStyle, color: '#ff7675' }}
          onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-2px)'}
          onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}
        >
          ⛔ 종료
        </button>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginLeft: '12px' }}>
          <span>🔊</span>
          <input
            type="range" min={0} max={1} step={0.05} value={volume}
            onChange={(e) => setVolume(parseFloat(e.target.value))}
            style={{ width: '100px', cursor: 'pointer' }}
          />
        </div>
      </div>
    </div>
  );
}

function Overlay({ children }: { children: React.ReactNode }) {
  return (
    <div style={{
      position: 'absolute', inset: 0, background: 'rgba(255,255,255,0.85)',
      display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
      color: '#2d3436', gap: '12px', zIndex: 10, backdropFilter: 'blur(4px)'
    }}>{children}</div>
  );
}
