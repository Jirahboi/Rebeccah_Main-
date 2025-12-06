import React, { useEffect, useRef, useState } from "react";
import "./BirthdayPage.css"; 

// --- ASSETS (Keep your paths exactly as they were) ---
import panda from "../assets/Emoji/panda.jpg";
import rabbit from "../assets/Emoji/rabbit.jpg";
import cake from "../assets/Emoji/cake.jpg";
import cakeCutting from "../assets/Emoji/cake-cutting.png";
import giftImg from "../assets/Emoji/gift.jpg";

// **NEW ASSET IMPORTED**
import cakeStrawberries from "../assets/Emoji/cake-strawberries.png";

import photo1 from "../assets/Photos/photo1.jpeg";
import photo2 from "../assets/Photos/photo2.jpeg";
import photo3 from "../assets/Photos/photo3.jpeg";
import photo4 from "../assets/Photos/photo4.jpeg";
import photo5 from "../assets/Photos/photo5.jpeg";
import photo6 from "../assets/Photos/photo6.jpeg";
import photo7 from "../assets/Photos/photo7.jpeg";
import photo8 from "../assets/Photos/photo8.jpeg";

import softBirthday from "../assets/Sounds/soft-birthday.mp3";
import excitingBirthday from "../assets/Sounds/birthday-exciting.mp3";
import popExplode from "../assets/Sounds/pop-explosion.mp3";

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

export default function BirthdayPage() {
  const [page, setPage] = useState(1);
  const [countdown, setCountdown] = useState(3);
  const [name] = useState("Rebeccah Masih");
  
  // Audio State
  const [startedAudio, setStartedAudio] = useState(false);
  const [bgMuted, setBgMuted] = useState(false);
  const [needAudioGesture, setNeedAudioGesture] = useState(false);
  
  // Game State
  const [balloonPopped, setBalloonPopped] = useState([false, false, false, false]);
  const [cardIndex, setCardIndex] = useState(0);
  const [decorated, setDecorated] = useState(false);
  const [showCakeCutting, setShowCakeCutting] = useState(false);
  const [giftOpened, setGiftOpened] = useState(false);

  const photos = [photo1, photo2, photo3, photo4, photo5, photo6, photo7, photo8];

  // Refs
  const cardRef = useRef(null);
  const pointer = useRef({ down: false, startX: 0, curX: 0 });
  const bgRef = useRef(null);
  const finalRef = useRef(null);
  const confettiCanvasRef = useRef(null);
  const audioCtxRef = useRef(null);
  const popBufferRef = useRef(null);
  const heartsRootRef = useRef(null);
  const [viewport, setViewport] = useState({ w: window.innerWidth, h: window.innerHeight });

  // --- INITIALIZATION & AUDIO SETUP ---
  useEffect(() => {
    function onResize() { setViewport({ w: window.innerWidth, h: window.innerHeight }); }
    window.addEventListener("resize", onResize);

    bgRef.current = new Audio(softBirthday);
    bgRef.current.loop = true;
    bgRef.current.volume = 1.0;
    
    finalRef.current = new Audio(excitingBirthday);
    finalRef.current.loop = false;
    finalRef.current.volume = 0.9;

    // Web Audio API for fast pop sounds
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (AudioContext) {
        audioCtxRef.current = new AudioContext();
        fetch(popExplode)
          .then((r) => r.arrayBuffer())
          .then((ab) => audioCtxRef.current.decodeAudioData(ab))
          .then((buf) => { popBufferRef.current = buf; })
          .catch(() => { popBufferRef.current = null; });
      }
    } catch (e) { console.log("Audio Context not supported"); }

    return () => window.removeEventListener("resize", onResize);
  }, []);

  useEffect(() => {
    if (bgRef.current) bgRef.current.muted = bgMuted;
    if (finalRef.current) finalRef.current.muted = bgMuted;
  }, [bgMuted]);

  // --- COUNTDOWN LOGIC ---
  useEffect(() => {
    if (page !== 1) return;
    if (countdown > 0) {
      const t = setTimeout(() => setCountdown((c) => c - 1), 1000);
      return () => clearTimeout(t);
    }
    // Auto start audio if possible, else ask user
    attemptPlayAudio();
    const t2 = setTimeout(() => setPage(2), 600);
    return () => clearTimeout(t2);
  }, [countdown, page]);

  const attemptPlayAudio = async () => {
    try {
      await bgRef.current?.play();
      setStartedAudio(true);
      setNeedAudioGesture(false);
    } catch (e) {
      setNeedAudioGesture(true);
    }
  };

  // --- CONFETTI ENGINE (Optimized) ---
  useEffect(() => {
    const c = confettiCanvasRef.current;
    if (!c) return;
    const dpr = window.devicePixelRatio || 1;
    c.width = c.clientWidth * dpr;
    c.height = c.clientHeight * dpr;
    const ctx = c.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }, [viewport]);

  function spawnConfetti(x = viewport.w / 2, y = viewport.h / 3, amount = 30) {
    const canvas = confettiCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const palette = ["#ff6fa3", "#ff9fc8", "#ffd166", "#7bd389", "#6fc3ff"];
    
    let particles = [];
    for (let i = 0; i < amount; i++) {
      particles.push({
        x: x, y: y,
        vx: (Math.random() - 0.5) * 10,
        vy: (Math.random() - 1) * 10 - 2,
        size: Math.random() * 8 + 4,
        color: palette[Math.floor(Math.random() * palette.length)],
        life: 100,
        grav: 0.2
      });
    }

    function animate() {
      if(particles.length === 0) return;
      ctx.clearRect(0, 0, canvas.width, canvas.height); // Note: this clears whole canvas, effectively simple implementation
      // In a real app with continuous confetti, you'd manage a global particle array.
      // For this snippet, we'll keep it simple as provided, but beware clearing affects other bursts.
      // *Better approach for single file:* Just simple gravity.
      
      particles.forEach((p, i) => {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += p.grav;
        p.life--;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      });
      particles = particles.filter(p => p.life > 0);
      if(particles.length) requestAnimationFrame(animate);
      else ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
    animate();
  }

  // Helper for multiple bursts
  function burstConfettiSequence() {
     [0, 200, 400].forEach(delay => {
        setTimeout(() => spawnConfetti(Math.random() * viewport.w, viewport.h * 0.5, 40), delay);
     });
  }

  function playPop() {
    try {
      if (audioCtxRef.current && popBufferRef.current) {
        const src = audioCtxRef.current.createBufferSource();
        src.buffer = popBufferRef.current;
        src.connect(audioCtxRef.current.destination);
        src.start(0);
      } else {
        new Audio(popExplode).play().catch(() => {});
      }
      if (navigator.vibrate) navigator.vibrate(50);
    } catch(e){}
  }

  // --- CARD SWIPE LOGIC ---
  useEffect(() => {
    const el = cardRef.current;
    if (!el) return;
    
    // Simple swipe logic
    const handleStart = (e) => {
      pointer.current = { down: true, startX: e.clientX || e.touches[0].clientX, curX: e.clientX || e.touches[0].clientX };
      el.style.transition = 'none';
    };
    const handleMove = (e) => {
      if (!pointer.current.down) return;
      const x = e.clientX || (e.touches ? e.touches[0].clientX : 0);
      pointer.current.curX = x;
      const dx = x - pointer.current.startX;
      el.style.transform = `translateX(${dx}px) rotate(${dx * 0.05}deg)`;
    };
    const handleEnd = () => {
      if (!pointer.current.down) return;
      pointer.current.down = false;
      const dx = pointer.current.curX - pointer.current.startX;
      const threshold = 100;
      el.style.transition = 'transform 0.3s ease';
      
      if (dx > threshold && cardIndex > 0) {
        setCardIndex(i => i - 1);
        playPop();
      } else if (dx < -threshold && cardIndex < photos.length - 1) {
        setCardIndex(i => i + 1);
        playPop();
      }
      el.style.transform = `translateX(0px) rotate(0deg)`;
    };

    el.addEventListener('mousedown', handleStart);
    el.addEventListener('touchstart', handleStart);
    window.addEventListener('mousemove', handleMove);
    window.addEventListener('touchmove', handleMove);
    window.addEventListener('mouseup', handleEnd);
    window.addEventListener('touchend', handleEnd);

    return () => {
      if(el) {
        el.removeEventListener('mousedown', handleStart);
        el.removeEventListener('touchstart', handleStart);
      }
      window.removeEventListener('mousemove', handleMove);
      window.removeEventListener('touchmove', handleMove);
      window.removeEventListener('mouseup', handleEnd);
      window.removeEventListener('touchend', handleEnd);
    };
  }, [cardIndex, photos.length]);

  // --- NAVIGATION ---
  function goNext() {
    if (page === 15) return;
    setPage(p => p + 1);
    playPop();
  }

  // --- REPLAY: Reset state and restart background audio (replaces reload) ---
  function replayAll() {
    try {
      // stop final music if playing
      if (finalRef.current) {
        finalRef.current.pause();
        finalRef.current.currentTime = 0;
      }
    } catch (e) {}

    // restart background music (if allowed)
    try {
      bgRef.current.currentTime = 0;
      bgRef.current.play().catch(() => {});
    } catch (e) {}

    // reset all UI/game state
    setPage(1);
    setCountdown(3);
    setStartedAudio(false);
    setNeedAudioGesture(false);
    setBgMuted(false);
    setBalloonPopped([false, false, false, false]);
    setCardIndex(0);
    setDecorated(false);
    setShowCakeCutting(false);
    setGiftOpened(false);

    // clear confetti canvas
    const c = confettiCanvasRef.current;
    if (c) {
      const ctx = c.getContext("2d");
      ctx.clearRect(0, 0, c.width, c.height);
    }
  }

  // --- RENDER HELPERS ---
  const renderSlide = () => {
    const cls = "slide active"; // simplified for this approach, handling visibility via 'page' check in parent
    
    switch(page) {
      case 1:
        return (
          <div className={cls}>
            <div className="count-circle">{countdown}</div>
            <h2 className="type">A surprise is loading...</h2>
          </div>
        );
      case 2:
        return (
          <div className={cls}>
            <img src={panda} alt="panda" className="hero heartbeat" />
            <h2>Happy Birthday, Queen!</h2>
            <p className="sub">13 Years of Awesomeness.</p>
            <button className="btn primary" onClick={() => { playPop(); burstConfettiSequence(); goNext(); }}>
              🎁 Start Surprise
            </button>
          </div>
        );
      case 3:
        return (
          <div className={cls}>
            {/* **UPDATED IMAGE SRC** */}
            <img 
              src={decorated ? cakeStrawberries : cake} 
              className="hero" 
              alt="cake" 
              style={{ transform: decorated ? 'scale(1.1)' : 'scale(1)' }} 
            />
            {decorated && <h2 style={{animation: 'popIn 0.5s'}}>✨ Beautiful! ✨</h2>}
            {!decorated ? (
              <>
                <h2>Time to Decorate!</h2>
                <button className="btn primary" onClick={() => { setDecorated(true); burstConfettiSequence(); playPop(); }}>
                  🍓 Add Strawberries
                </button>
              </>
            ) : (
              <button className="btn primary" onClick={goNext}>Looks Tasty →</button>
            )}
          </div>
        );
      case 4:
        return (
          <div className={cls}>
            <img src={cake} className="hero" alt="cake" style={{ filter: 'brightness(0.9)' }} />
            <h2>Make a Wish...</h2>
            <button className="btn primary" onClick={() => { setShowCakeCutting(true); goNext(); }}>
              🔥 Light Candle
            </button>
          </div>
        );
      case 5:
        return (
          <div className={cls}>
            <img src={cakeCutting} className="hero" alt="cutting" />
            <h2>Yayyyy!</h2>
            <p>Ajjj tumhara din he MUMMAAA</p>
            <button className="btn primary" onClick={() => { burstConfettiSequence(); goNext(); }}>
              🍰 Cut the Cake
            </button>
           </div>
        );
      case 6: case 7: case 8: case 9:
        return (
          <div className={cls}>
            <h2>Pop the Balloons!</h2>
            <div className="balloons">
              {["You", "Are", "A", "Blessing"].map((w, i) => (
                <div key={i} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                  <button 
                    className="balloon" 
                    onClick={() => {
                       const newPopped = [...balloonPopped];
                       newPopped[i] = true;
                       setBalloonPopped(newPopped);
                       playPop();
                       spawnConfetti(viewport.w/2, viewport.h/2);
                       if(newPopped.every(Boolean)) setTimeout(() => setPage(10), 1000);
                    }}
                    style={{ opacity: balloonPopped[i] ? 0 : 1, transform: balloonPopped[i] ? 'scale(1.5)' : 'scale(1)' }}
                  >
                    🎈
                  </button>
                  <span className="balloon-word">{balloonPopped[i] ? w : "?"}</span>
                </div>
              ))}
            </div>
            {balloonPopped.every(Boolean) && <button className="btn primary" onClick={() => setPage(10)}>Next</button>}
          </div>
        );
      case 10:
        return (
           <div className={cls}>
             <h2>You Are a Blessing!</h2>
             <p>Never forget how special you are.</p>
             <button className="btn primary" onClick={goNext}>See Memories →</button>
           </div>
        );
      case 11:
        return (
          <div className={cls}>
            <h2>Sweet Memories</h2>
            <p className="sub">Swipe or tap arrows</p>
            <div className="memories-area">
              <div className="card-wrap">
                <div className="card" ref={cardRef}>
                  <img src={photos[cardIndex]} className="card-photo" alt="Memory" />
                </div>
              </div>
              <button className="btn" style={{position:'absolute', left: 0}} onClick={() => {if(cardIndex > 0) setCardIndex(i=>i-1)}}>◀</button>
              <button className="btn" style={{position:'absolute', right: 0}} onClick={() => {if(cardIndex < photos.length-1) setCardIndex(i=>i+1)}}>▶</button>
            </div>
            <div style={{marginTop: 20}}>
               {cardIndex + 1} / {photos.length}
            </div>
            <button className="btn primary" onClick={goNext}>Read Message →</button>
          </div>
        );
      case 12:
        return (
          <div className={cls}>
             <div className="card-front" onClick={goNext} style={{ background: '#fff', padding: 40, borderRadius: 10, boxShadow: '0 10px 20px rgba(0,0,0,0.1)', cursor: 'pointer' }}>
               <h1>💌</h1>
               <h2>A Letter for You</h2>
               <p>(Tap to Open)</p>
             </div>
          </div>
        );
      case 13:
        return (
          <div className={cls}>
             <div className="open-card">
               <div className="message-scroll">
                 <h3>My dear Rebeccah,</h3>
                 <p>You are one of the most precious gifts God ever placed in my life...</p>
                 <p>Among all my students, you are not just special — you are my first and only favourite.</p>
                 <br/>
                 <p>When you called me “Papa”... that word became the whole world to me.</p>
                 <br/>
                 <p><strong>Remember:</strong> You are the beloved daughter of God.</p>
                 <br/>
                 <p>Happy Birthday, my favourite Rebeccah. 💗✨</p>
               </div>
             </div>
             <button className="btn primary" style={{marginTop: 20}} onClick={goNext}>One Last Gift →</button>
          </div>
        );
      case 14:
        return (
          <div className={cls}>
            <h2>A Gift for You</h2>
            <img 
              src={giftImg} 
              alt="gift" 
              className={`gift-img ${giftOpened ? 'open' : ''}`}
              onClick={() => {
                setGiftOpened(true);
                playPop();
                burstConfettiSequence();
                setTimeout(goNext, 1500);
              }}
            />
            <p>Tap the box!</p>
          </div>
        );
      case 15:
        return (
          <div className={cls}>
             <img src={rabbit} className="hero heartbeat" alt="rabbit" />
             <h2>Lots of Love! ❤️</h2>
             <p>Hope you liked your surprise.</p>
             {/* replay now calls replayAll instead of reload */}
             <button className="btn" onClick={replayAll}>Replay 🔄</button>
          </div>
        );
      default: return null;
    }
  }

  return (
    <div className="mobile-wrapper">
      <div className="mobile-screen">
        
        <canvas ref={confettiCanvasRef} style={{position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 99}} />
        
        {needAudioGesture && (
           <div className="audio-gesture" onClick={attemptPlayAudio}>
             <div className="audio-gesture__btn">▶</div>
             <p>Tap to start music</p>
           </div>
        )}

        <header className="topbar">
           <div className="brand">🎉 Rebeccah</div>
           <div className="controls small">
             <button className="btn" onClick={() => setBgMuted(!bgMuted)}>{bgMuted ? "🔇" : "🔊"}</button>
           </div>
        </header>

        <main className="bd-card">
           {renderSlide()}
        </main>

      </div>
    </div>
  );
}