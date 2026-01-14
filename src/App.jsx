import React, { useState, useEffect, useRef, Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { Environment, OrbitControls, PerspectiveCamera, Text, Sparkles } from '@react-three/drei';
import { motion as motion3d } from 'framer-motion-3d';
import { Hands } from '@mediapipe/hands';
import { Camera } from '@mediapipe/camera_utils';

// UI 样式
const uiStyle = {
  position: 'absolute',
  top: 0,
  left: 0,
  width: '100vw',
  height: '100vh',
  pointerEvents: 'none',
  display: 'flex',
  flexDirection: 'column',
  justifyContent: 'space-between',
  padding: '20px',
  boxSizing: 'border-box',
  color: '#d4af37',
  fontFamily: 'serif',
  background: 'radial-gradient(circle at center, transparent 0%, #1a0529 90%)',
  zIndex: 10,
};

// 手势辅助：判断手指伸直
const isFingerExtended = (landmarks, fingerTipIndex, fingerPipIndex) => {
    return landmarks[fingerTipIndex].y < landmarks[fingerPipIndex].y;
};

// 手势分类器
const detectGesture = (landmarks) => {
    if (!landmarks) return 'NONE';
    const thumbUp = isFingerExtended(landmarks, 4, 2);
    const indexUp = isFingerExtended(landmarks, 8, 6);
    const middleUp = isFingerExtended(landmarks, 12, 10);
    const ringUp = isFingerExtended(landmarks, 16, 14);
    const pinkyUp = isFingerExtended(landmarks, 20, 18);

    const extendedCount = [thumbUp, indexUp, middleUp, ringUp, pinkyUp].filter(Boolean).length;

    if (extendedCount === 0) return 'FIST'; 
    if (extendedCount === 5) return 'OPEN_PALM'; 
    if (indexUp && extendedCount === 1) return 'POINTING'; 

    return 'OTHER';
};

// 3D 卡牌组件
const TarotCard = ({ isSelected, isFanned, index, totalCards }) => {
  const fanAngle = (index - (totalCards - 1) / 2) * 0.15;
  const fanRadius = 3;

  let targetPos = [0, -1, 0];
  let targetRot = [0, Math.PI, 0];
  let targetScale = [1, 1.5, 0.01];

  if (isSelected) {
    targetPos = [0, 0.5, 2]; 
    targetRot = [0, 0, 0]; 
    targetScale = [1.5, 2.25, 0.01];
  } else if (isFanned) {
    targetPos = [fanRadius * Math.sin(fanAngle), -0.5 + fanRadius * (1 - Math.cos(fanAngle)) * 0.5, -index * 0.01];
    targetRot = [0, 0, -fanAngle];
  } else {
       targetPos = [0, -1.5, -index * 0.02];
  }

  return (
    <motion3d.group
      animate={{ position: targetPos, rotation: targetRot, scale: targetScale }}
      transition={{ type: 'spring', stiffness: 50, damping: 10 }}
    >
      <mesh>
        <boxGeometry args={[1, 1.5, 0.01]} />
        <meshStandardMaterial color={isSelected ? "#d4af37" : "#4a3f6b"} metallic={0.8} roughness={0.2} />
      </mesh>
      {isSelected && <Sparkles count={30} scale={[1.2, 1.8, 0.1]} size={2} speed={0.4} color="#ffec99" />}
    </motion3d.group>
  );
};

// 主程序
function App() {
  const [gameState, setGameState] = useState('IDLE');
  const [drawnCards, setDrawnCards] = useState([]);
  const [lastGesture, setLastGesture] = useState('NONE');
  const videoRef = useRef(null);
  const [cameraReady, setCameraReady] = useState(false);

  const totalCardsInDeck = 22;
  const deckIndices = Array.from({ length: totalCardsInDeck }, (_, i) => i);

  useEffect(() => {
    const hands = new Hands({
      locateFile: (file) => `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`,
    });
    hands.setOptions({
      maxNumHands: 1,
      modelComplexity: 1,
      minDetectionConfidence: 0.7,
      minTrackingConfidence: 0.5,
    });

    hands.onResults((results) => {
        if (results.multiHandLandmarks.length > 0) {
            const landmarks = results.multiHandLandmarks[0];
            const currentGesture = detectGesture(landmarks);

            if (gameState === 'IDLE' && drawnCards.length < 3) {
                if (lastGesture === 'FIST' && currentGesture === 'OPEN_PALM') {
                    setGameState('FANNING');
                }
            }
            if (gameState === 'FANNING' && currentGesture === 'POINTING') {
                handleDrawCard();
            }
            setLastGesture(currentGesture);
        }
    });

    if (videoRef.current) {
      const camera = new Camera(videoRef.current, {
        onFrame: async () => { await hands.send({ image: videoRef.current }); },
        width: 640, height: 480,
      });
      camera.start().then(() => setCameraReady(true));
    }
  }, [gameState, drawnCards, lastGesture]); // Add deps to ensure state updates inside closure

  const handleDrawCard = () => {
      if (drawnCards.length >= 3) return;
      let available = deckIndices.filter(idx => !drawnCards.includes(idx));
      if (available.length === 0) return;
      const randomSelection = available[Math.floor(Math.random() * available.length)];
      setDrawnCards(prev => [...prev, randomSelection]);
      setGameState('SELECTING');
      setTimeout(() => {
          if (drawnCards.length + 1 === 3) setGameState('FINISHED');
          else setGameState('IDLE');
      }, 2000);
  };

  return (
    <div style={{ width: '100vw', height: '100vh', background: '#000' }}>
      <video ref={videoRef} style={{ display: 'none' }} />
      <div style={uiStyle}>
          <div>
              <h1 style={{ margin: 0, fontSize: '2em', textShadow: '0 0 10px #8a2be2' }}>TAROT DIVINATION</h1>
              <p>{!cameraReady ? "Initializing Camera..." : "Camera Ready."}</p>
          </div>
          <div style={{ textAlign: 'center' }}>
              <p style={{ fontSize: '1.2em' }}>
                  {gameState === 'IDLE' && drawnCards.length < 3 && "Make a FIST, then OPEN hand to fan."}
                  {gameState === 'FANNING' && "POINT to choose."}
                  {gameState === 'SELECTING' && "Revealing..."}
                  {gameState === 'FINISHED' && "Destiny Revealed."}
              </p>
              <p>Cards: {drawnCards.length} / 3 | Debug: {lastGesture}</p>
          </div>
      </div>
      <Canvas shadows>
        <PerspectiveCamera makeDefault position={[0, 2, 6]} fov={50} />
        <color attach="background" args={['#1a0529']} />
        <fog attach="fog" args={['#1a0529', 5, 15]} />
        <ambientLight intensity={0.2} />
        <spotLight position={[5, 10, 5]} intensity={1} castShadow />
        <Sparkles count={100} scale={10} size={2} speed={0.2} color="#8a2be2" opacity={0.5} />
        <Suspense fallback={null}>
            <group>
                {deckIndices.map((cardIndex, i) => {
                    const isSelected = drawnCards.includes(cardIndex);
                    if (drawnCards.length > 0 && !isSelected && gameState !== 'FANNING') return null;
                    return (
                    <TarotCard key={cardIndex} index={i} totalCards={totalCardsInDeck}
                        isFanned={gameState === 'FANNING'} isSelected={isSelected}
                    />);
                })}
            </group>
            <Environment preset="night" />
        </Suspense>
        <OrbitControls enableZoom={false} enablePan={false} maxPolarAngle={Math.PI / 2} />
      </Canvas>
    </div>
  );
}

export default App;
