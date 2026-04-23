'use client';
import { useState } from 'react';
import Game from '@/components/Game';

export default function Home() {
  const [name, setName] = useState('');
  const [started, setStarted] = useState(false);
  const [volume, setVolume] = useState(0.3);

  if (started) return <Game name={name} volume={volume} setVolume={setVolume} onRestart={() => setStarted(false)} />;

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      padding: 20,
      background: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)',
      color: '#2d3436',
      fontFamily: '"Segoe UI", Roboto, Helvetica, Arial, sans-serif'
    }}>
      <div style={{
        background: 'rgba(255, 255, 255, 0.9)',
        padding: '40px',
        borderRadius: '24px',
        boxShadow: '0 10px 25px rgba(0,0,0,0.05)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        backdropFilter: 'blur(10px)',
        width: 'min(400px, 90vw)'
      }}>
        <h1 style={{
          fontSize: 'clamp(24px, 5vw, 36px)',
          fontWeight: '800',
          marginBottom: '20px',
          background: 'linear-gradient(to right, #4facfe 0%, #00f2fe 100%)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent'
        }}>INU 벽돌깨기</h1>

        <img src="/Mascot.jpg" alt="Mascot" style={{
          width: '180px',
          height: '180px',
          objectFit: 'cover',
          borderRadius: '50%',
          marginBottom: '24px',
          boxShadow: '0 8px 16px rgba(0,0,0,0.1)',
          border: '4px solid #fff'
        }} />

        <input
          value={name} onChange={(e) => setName(e.target.value)}
          placeholder="이름을 입력하세요"
          style={{
            padding: '14px 20px',
            fontSize: '16px',
            borderRadius: '12px',
            border: '1px solid #dfe6e9',
            width: '100%',
            outline: 'none',
            transition: 'border-color 0.2s',
            boxSizing: 'border-box'
          }}
          onFocus={(e) => e.target.style.borderColor = '#4facfe'}
          onBlur={(e) => e.target.style.borderColor = '#dfe6e9'}
        />

        <button
          disabled={!name.trim()}
          onClick={() => setStarted(true)}
          style={{
            marginTop: '20px',
            padding: '14px 40px',
            fontSize: '18px',
            fontWeight: '600',
            borderRadius: '12px',
            background: name.trim() ? 'linear-gradient(to right, #4facfe 0%, #00f2fe 100%)' : '#b2bec3',
            color: '#fff',
            border: 'none',
            cursor: name.trim() ? 'pointer' : 'not-allowed',
            transition: 'transform 0.2s, box-shadow 0.2s',
            boxShadow: name.trim() ? '0 4px 15px rgba(79, 172, 254, 0.4)' : 'none',
            width: '100%'
          }}
          onMouseEnter={(e) => name.trim() && (e.currentTarget.style.transform = 'translateY(-2px)')}
          onMouseLeave={(e) => name.trim() && (e.currentTarget.style.transform = 'translateY(0)')}
        >게임 시작</button>

        <div style={{ marginTop: '24px', display: 'flex', alignItems: 'center', gap: '12px', width: '100%' }}>
          <span style={{ fontSize: '14px', fontWeight: '500', color: '#636e72' }}>🔊 볼륨</span>
          <input
            type="range" min={0} max={1} step={0.05} value={volume}
            onChange={(e) => setVolume(parseFloat(e.target.value))}
            style={{ flex: 1, cursor: 'pointer' }}
          />
        </div>
      </div>

      <p style={{ position: 'fixed', bottom: 20, fontSize: '12px', color: '#636e72', fontWeight: '500' }}>
        건설환경공학 202502079 권도현
      </p>
    </div>
  );
}
