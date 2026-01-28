import { motion, AnimatePresence } from 'framer-motion';
import { useState, useEffect, useCallback } from 'react';

type Phase =
  | 'idle'
  | 'upload'
  | 'vision-result'
  | 'celery-start'
  | 'celery-crop'
  | 'celery-requeue'
  | 'celery-greenlets'
  | 'celery-process'
  | 'celery-search';

const PHASE_ORDER: Phase[] = [
  'idle', 'upload',
  'vision-result',
  'celery-start', 'celery-crop', 'celery-requeue', 'celery-greenlets',
  'celery-process', 'celery-search',
];

function phi(p: Phase) { return PHASE_ORDER.indexOf(p); }

const CROP_ITEMS = [
  { label: '크롭 1', img: '/shoe.png', greenlet: 'greenlet 2', desc: '크롭 1 처리', match: '/match_shoe.png', name: 'Shoe' },
  { label: '크롭 2', img: '/hat.png', greenlet: 'greenlet 3', desc: '크롭 2 처리', match: '/match_hat.png', name: 'Hat' },
  { label: '크롭 3', img: '/pants2.png', greenlet: 'greenlet 4', desc: '크롭 3 처리', match: '/match_pants.png', name: 'Pants' },
  { label: '크롭 4', img: '/outwear.png', greenlet: 'greenlet 5', desc: '크롭 4 처리', match: '/match_outwear.png', name: 'Outwear' },
];

const CROP_VECTOR_DATA = [
  {
    vector: '[0.023, -0.189, 0.452,\n 0.031, -0.287, 0.156,\n 0.094, -0.412, ...]',
    attrs: [
      { key: 'color', value: 'Brown' },
      { key: 'material', value: 'Suede' },
      { key: 'category', value: 'Sneakers' },
    ],
    matchId: 'PRD-28491',
    score: 0.94,
  },
  {
    vector: '[0.178, 0.042, -0.331,\n 0.289, 0.015, -0.198,\n -0.067, 0.224, ...]',
    attrs: [
      { key: 'color', value: 'Beige' },
      { key: 'material', value: 'Cotton' },
      { key: 'category', value: 'Hat' },
    ],
    matchId: 'PRD-15732',
    score: 0.91,
  },
  {
    vector: '[-0.102, 0.267, 0.088,\n -0.445, 0.321, 0.073,\n 0.158, -0.039, ...]',
    attrs: [
      { key: 'color', value: 'Gray' },
      { key: 'material', value: 'Denim' },
      { key: 'category', value: 'Pants' },
    ],
    matchId: 'PRD-39184',
    score: 0.89,
  },
  {
    vector: '[0.341, -0.056, 0.192,\n 0.127, -0.408, 0.234,\n -0.301, 0.119, ...]',
    attrs: [
      { key: 'color', value: 'Black' },
      { key: 'material', value: 'Nylon' },
      { key: 'category', value: 'Jacket' },
    ],
    matchId: 'PRD-42067',
    score: 0.92,
  },
];

const PHASE_LABEL: Record<Phase, string> = {
  idle: '클릭하여 시작',
  upload: '사용자 코디 이미지 업로드',
  'vision-result': '🔍 객체별 분석 완료',
  'celery-start': '⚙️ RabbitMQ → Celery Worker greenlet 1',
  'celery-crop': '✂️ Vision API + 크롭 4개',
  'celery-requeue': '📋 크롭된 이미지를 다시 RabbitMQ에 발행',
  'celery-greenlets': '🔀 greenlet 2~5 병렬 처리',
  'celery-process': '🧵 ThreadPoolExecutor — Claude 속성추출 + MarqoCLIP 임베딩 병렬 실행',
  'celery-search': '🔎 OpenSearch k-NN 벡터 유사도 검색 → 매칭 상품',
};

const PHASE_DESC: Record<Phase, string> = {
  'idle': '',
  'upload': '이미지 업로드',
  'vision-result': 'Vision API 분석',
  'celery-start': 'Celery Worker 시작',
  'celery-crop': '이미지 크롭',
  'celery-requeue': 'RabbitMQ 재발행',
  'celery-greenlets': 'greenlet 병렬 처리',
  'celery-process': 'Claude + CLIP 병렬',
  'celery-search': 'OpenSearch 검색',
};

export function ImagePipeline({ onPhaseChange }: { onPhaseChange?: (desc: string) => void } = {}) {
  const [phaseIndex, setPhaseIndex] = useState(0);
  const [searchSubPhase, setSearchSubPhase] = useState(0);

  const advance = useCallback(() => {
    setPhaseIndex(prev => Math.min(prev + 1, PHASE_ORDER.length - 1));
  }, []);

  const goBack = useCallback(() => {
    setPhaseIndex(prev => Math.max(prev - 1, 0));
  }, []);

  useEffect(() => {
    const handleClick = () => advance();
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight' || e.key === ' ') { e.preventDefault(); advance(); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); goBack(); }
    };
    window.addEventListener('click', handleClick);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('click', handleClick);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [advance, goBack]);

  const phase = PHASE_ORDER[phaseIndex];

  useEffect(() => {
    onPhaseChange?.(PHASE_DESC[phase]);
  }, [phase, onPhaseChange]);

  const showUpload = phase === 'upload';
  const showVisionResult = phase === 'vision-result';
  const showCelery = phi(phase) >= phi('celery-start') && phi(phase) <= phi('celery-greenlets');
  const showProcess = phase === 'celery-process';
  const showSearch = phase === 'celery-search';

  useEffect(() => {
    if (showSearch) {
      setSearchSubPhase(0);
      const t1 = setTimeout(() => setSearchSubPhase(1), 2000);
      const t2 = setTimeout(() => setSearchSubPhase(2), 4000);
      const t3 = setTimeout(() => setSearchSubPhase(3), 6000);
      return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); };
    }
  }, [showSearch]);

  return (
    <div className="w-full h-full flex flex-col items-center justify-center relative overflow-hidden">
      {/* 배경 도트 */}
      <div className="absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage: 'radial-gradient(circle, rgba(255,255,255,0.3) 1px, transparent 1px)',
          backgroundSize: '48px 48px',
        }}
      />

      {/* ── Step: 이미지 업로드 ── */}
      <AnimatePresence>
        {showUpload && (
          <motion.div key="upload" className="absolute inset-0 flex items-center justify-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            <div className="flex items-center gap-20">
              <div className="flex flex-col items-end gap-4">
                <span className="text-7xl font-bold text-white/95">이미지 업로드!</span>
                <span className="text-3xl text-white/40">사용자가 코디 사진을 전송합니다</span>
              </div>
              <div className="relative flex flex-col items-center gap-5">
                <span className="text-2xl text-white/80 font-medium">코디 사진</span>
                <img
                  src="/hi-removebg.png"
                  alt="코디 사진"
                  className="h-[720px] object-contain"
                  draggable={false}
                />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Step: Google Vision 객체별 분석 결과 ── */}
      <AnimatePresence>
        {showVisionResult && (
          <motion.div key="vision-result" className="absolute inset-0 flex flex-col items-center justify-center gap-10"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            <img src="/vision.png" alt="Google Vision" className="h-36 object-contain" draggable={false} />
            <span className="text-4xl text-white/90 font-bold">객체별 분석</span>
            <img src="/overlay.png" alt="객체 탐지 결과" className="h-[900px] object-contain" draggable={false} />
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Step: Celery Worker 다이어그램 ── */}
      <AnimatePresence>
        {showCelery && (
          <motion.div key="celery" className="absolute inset-0 flex items-center justify-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            <div className="flex flex-col items-center gap-10" style={{ minWidth: 1300 }}>
              {/* 헤더: RabbitMQ | Celery Worker */}
              <div className="flex items-start gap-28 w-full justify-center">
                {/* RabbitMQ 컬럼 */}
                <div className="flex flex-col items-center gap-8" style={{ width: 420 }}>
                  <img src="/mq.png" alt="RabbitMQ" className="h-32 object-contain" draggable={false} />
                  <span className="text-4xl text-white/80 font-semibold">RabbitMQ</span>

                  {/* 원본 이미지 */}
                  <motion.div className="flex flex-col items-center gap-4 mt-4"
                    initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }}
                  >
                    <div className="rounded-2xl overflow-hidden" style={{ background: 'rgba(245,158,11,0.08)', border: '1px solid rgba(245,158,11,0.25)', padding: 12 }}>
                      <img src="/overlay.png" alt="원본" className="h-72 object-contain" draggable={false} />
                    </div>
                    <span className="text-2xl text-white/40">원본</span>
                  </motion.div>

                  {/* 크롭된 이미지들 */}
                  <AnimatePresence>
                    {phi(phase) >= phi('celery-requeue') && (
                      <motion.div className="flex flex-col items-center gap-4 mt-6"
                        initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }}
                      >
                        <div className="grid grid-cols-2 gap-4">
                          {CROP_ITEMS.map((item, i) => (
                            <motion.div key={item.label} className="flex flex-col items-center gap-2"
                              initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.1, duration: 0.3 }}
                            >
                              <div className="rounded-xl overflow-hidden" style={{ background: 'rgba(245,158,11,0.08)', border: '1px solid rgba(245,158,11,0.2)', padding: 6 }}>
                                <img src={item.img} alt={item.label} className="h-36 w-36 object-contain" draggable={false} />
                              </div>
                              <span className="text-lg text-white/30">{item.label}</span>
                            </motion.div>
                          ))}
                        </div>
                        <motion.span className="text-2xl text-amber-400/60 font-medium mt-3"
                          initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4, duration: 0.3 }}
                        >다시 RabbitMQ에 넣음</motion.span>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* 화살표 영역 */}
                <div className="flex flex-col items-center gap-8 pt-48">
                  {/* 원본 → greenlet 1 */}
                  <motion.div className="flex items-center text-white/20"
                    initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }}
                  >
                    <span className="text-5xl">→</span>
                  </motion.div>

                  {/* 크롭 ← 화살표 */}
                  <AnimatePresence>
                    {phi(phase) >= phi('celery-requeue') && (
                      <motion.div className="flex items-center text-white/20 mt-60"
                        initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }}
                      >
                        <span className="text-5xl">←</span>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* Celery Worker 컬럼 */}
                <div className="flex flex-col items-center gap-8" style={{ width: 520 }}>
                  <img src="/celery.png" alt="Celery" className="h-48 object-contain" draggable={false} />
                  <span className="text-4xl text-white/80 font-semibold">Celery Worker</span>

                  {/* greenlet 1 */}
                  <motion.div className="flex flex-col items-start gap-4 mt-4 w-full"
                    initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }}
                  >
                    <div className="rounded-2xl px-8 py-5 w-full"
                      style={{ background: 'rgba(59,130,246,0.08)', border: '1px solid rgba(59,130,246,0.25)' }}
                    >
                      <span className="text-2xl text-blue-400/80 font-mono font-semibold">→ greenlet 1</span>
                      <span className="text-xl text-white/40 ml-4">(메인태스크)</span>
                    </div>

                    {/* Vision API + 크롭 */}
                    <AnimatePresence>
                      {phi(phase) >= phi('celery-crop') && (
                        <motion.div className="flex flex-col gap-3 pl-10"
                          initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }}
                        >
                          <span className="text-xl text-white/80">• Vision API</span>
                          <span className="text-xl text-white/80">• 크롭 4개</span>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>

                  {/* greenlet 2~5 */}
                  <AnimatePresence>
                    {phi(phase) >= phi('celery-greenlets') && (
                      <motion.div className="flex flex-col gap-3 w-full mt-6"
                        initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }}
                      >
                        {CROP_ITEMS.map((item, i) => (
                          <motion.div key={item.greenlet}
                            className="rounded-2xl px-8 py-4 flex items-center gap-4"
                            style={{ background: 'rgba(139,92,246,0.08)', border: '1px solid rgba(139,92,246,0.2)' }}
                            initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.1, duration: 0.3 }}
                          >
                            <span className="text-xl text-purple-400/80 font-mono font-semibold">→ {item.greenlet}</span>
                            <span className="text-lg text-white/40">({item.desc})</span>
                            <img src={item.img} alt={item.label} className="h-28 w-28 object-contain ml-auto" draggable={false} />
                          </motion.div>
                        ))}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Step: ThreadPoolExecutor — Claude + MarqoCLIP 병렬 처리 ── */}
      <AnimatePresence>
        {showProcess && (
          <motion.div key="celery-process" className="absolute inset-0 flex items-center justify-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            <div className="flex flex-col items-center gap-10">
              {/* 상단 제목 */}
              <div className="flex flex-col items-center gap-2">
                <span className="text-4xl text-white/85 font-semibold">ThreadPoolExecutor</span>
                <span className="text-2xl text-white/30">각 greenlet이 2개의 작업을 병렬 실행</span>
              </div>

              {/* 가로 플로우 */}
              <div className="flex items-center gap-16">
                {/* 왼쪽: 크롭 이미지 4개 */}
                <div className="flex flex-col items-center gap-5">
                  <span className="text-2xl text-purple-400/60 font-semibold">greenlet 2 ~ 5</span>
                  <div className="grid grid-cols-2 gap-5">
                    {CROP_ITEMS.map((item, i) => (
                      <motion.div key={item.label} className="flex flex-col items-center gap-2"
                        initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.08, duration: 0.3 }}
                      >
                        <div className="rounded-2xl overflow-hidden" style={{ background: 'rgba(139,92,246,0.08)', border: '1px solid rgba(139,92,246,0.2)', padding: 6 }}>
                          <img src={item.img} alt={item.label} className="h-44 w-44 object-contain" draggable={false} />
                        </div>
                        <span className="text-xl text-white/30 font-mono">{item.name}</span>
                      </motion.div>
                    ))}
                  </div>
                </div>

                {/* 화살표 */}
                <motion.div className="flex flex-col items-center gap-3"
                  initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3, duration: 0.3 }}
                >
                  <span className="text-6xl text-white/15">→</span>
                </motion.div>

                {/* 가운데: Claude + FashionCLIP */}
                <motion.div className="flex flex-col gap-8"
                  initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4, duration: 0.3 }}
                >
                  <div className="flex flex-col items-center gap-5 rounded-2xl p-10"
                    style={{ width: 400, background: 'rgba(204,120,50,0.06)', border: '1px solid rgba(204,120,50,0.2)' }}
                  >
                    <img src="/claude.png" alt="Claude" className="h-28 object-contain" draggable={false} />
                    <span className="text-3xl text-amber-400/70 font-semibold">Claude 속성 추출</span>
                    <span className="text-xl text-white/55">색상 · 패턴 · 소재 · 카테고리</span>
                  </div>
                  <div className="flex flex-col items-center gap-5 rounded-2xl p-10"
                    style={{ width: 400, background: 'rgba(59,130,246,0.06)', border: '1px solid rgba(59,130,246,0.2)' }}
                  >
                    <img src="/clip.png" alt="MarqoCLIP" className="h-28 object-contain" draggable={false} />
                    <span className="text-3xl text-blue-400/70 font-semibold">FashionCLIP 임베딩</span>
                    <span className="text-xl text-white/55">512차원 벡터화</span>
                  </div>
                </motion.div>

                {/* 화살표 */}
                <motion.div className="flex flex-col items-center"
                  initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5, duration: 0.3 }}
                >
                  <span className="text-6xl text-white/15">→</span>
                </motion.div>

                {/* 오른쪽: 출력 */}
                <motion.div className="flex flex-col gap-8"
                  initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6, duration: 0.3 }}
                >
                  <div className="rounded-2xl px-10 py-7"
                    style={{ background: 'rgba(204,120,50,0.06)', border: '1px solid rgba(204,120,50,0.15)' }}
                  >
                    <span className="text-2xl text-amber-400/50 font-mono">attributes</span>
                    <p className="text-lg text-white/55 mt-2">color, pattern, material ...</p>
                  </div>
                  <div className="rounded-2xl px-10 py-7"
                    style={{ background: 'rgba(59,130,246,0.06)', border: '1px solid rgba(59,130,246,0.15)' }}
                  >
                    <span className="text-2xl text-blue-400/50 font-mono">embedding [512]</span>
                    <p className="text-lg text-white/55 mt-2">float32 vector</p>
                  </div>
                </motion.div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Step: OpenSearch 검색 → 매칭 상품 ── */}
      <AnimatePresence>
        {showSearch && (
          <motion.div key="celery-search" className="absolute inset-0 flex items-center justify-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            <div className="flex flex-col items-center gap-12">
              {/* OpenSearch 로고 + 설명 */}
              <div className="flex flex-col items-center gap-5">
                <img src="/search.png" alt="OpenSearch" className="h-36 object-contain" draggable={false} />
                <span className="text-4xl text-white/85 font-semibold">OpenSearch k-NN</span>
                <span className="text-2xl text-white/30">512차원 벡터 + 속성 데이터 → 코사인 유사도 검색</span>
              </div>

              {/* 크롭 → 벡터/속성 → ID → 매칭 상품 */}
              <div className="flex gap-14">
                {CROP_ITEMS.map((item, i) => {
                  const vd = CROP_VECTOR_DATA[i];
                  return (
                    <motion.div key={item.name} className="flex flex-col items-center gap-5"
                      initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.12, duration: 0.3 }}
                    >
                      {/* 상단: 크롭 이미지 → 벡터+속성 */}
                      <AnimatePresence mode="wait">
                        {searchSubPhase < 1 ? (
                          <motion.div key="crop" className="rounded-2xl overflow-hidden"
                            style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.1)', padding: 8 }}
                            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, scale: 0.9 }}
                            transition={{ duration: 0.3 }}
                          >
                            <img src={item.img} alt={item.label} className="h-52 w-52 object-contain" draggable={false} />
                          </motion.div>
                        ) : (
                          <motion.div key="vector-attrs" className="flex flex-col gap-3"
                            style={{ width: 240, minHeight: 230 }}
                            initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0 }} transition={{ duration: 0.4 }}
                          >
                            <div className="rounded-xl px-5 py-4"
                              style={{ background: 'rgba(59,130,246,0.08)', border: '1px solid rgba(59,130,246,0.2)' }}
                            >
                              <span className="text-sm text-blue-400/70 font-mono font-semibold block mb-2">embedding [512]</span>
                              <span className="text-xs text-blue-300/50 font-mono leading-relaxed block whitespace-pre">{vd.vector}</span>
                            </div>
                            <div className="rounded-xl px-5 py-4"
                              style={{ background: 'rgba(204,120,50,0.06)', border: '1px solid rgba(204,120,50,0.2)' }}
                            >
                              <span className="text-sm text-amber-400/70 font-mono font-semibold block mb-2">attributes</span>
                              {vd.attrs.map(a => (
                                <div key={a.key} className="flex gap-2 text-xs font-mono">
                                  <span className="text-white/40">{a.key}:</span>
                                  <span className="text-amber-300/60">{a.value}</span>
                                </div>
                              ))}
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>

                      {/* 화살표 */}
                      {searchSubPhase >= 2 && (
                        <motion.span className="text-4xl text-white/20"
                          initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }}
                        >↓</motion.span>
                      )}

                      {/* 하단: 매칭 ID → 매칭 이미지 */}
                      <AnimatePresence mode="wait">
                        {searchSubPhase === 2 && (
                          <motion.div key="match-id" className="rounded-2xl px-6 py-5 flex flex-col items-center gap-2"
                            style={{ background: 'rgba(16,185,129,0.06)', border: '2px solid rgba(16,185,129,0.2)', width: 240 }}
                            initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.9 }} transition={{ duration: 0.3 }}
                          >
                            <span className="text-lg text-emerald-400/80 font-mono font-bold">{vd.matchId}</span>
                            <span className="text-sm text-emerald-400/50 font-mono">score: {vd.score}</span>
                          </motion.div>
                        )}
                        {searchSubPhase >= 3 && (
                          <motion.div key="match-img" className="rounded-2xl overflow-hidden"
                            style={{ background: 'rgba(16,185,129,0.08)', border: '2px solid rgba(16,185,129,0.3)', padding: 8 }}
                            initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }}
                            transition={{ type: 'spring', stiffness: 120, damping: 14 }}
                          >
                            <img src={item.match} alt={`매칭 ${item.name}`} className="h-64 w-64 object-contain" draggable={false} />
                          </motion.div>
                        )}
                      </AnimatePresence>

                      {searchSubPhase >= 3 && (
                        <motion.span className="text-2xl text-emerald-400/60 font-medium"
                          initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }}
                        >{item.name}</motion.span>
                      )}
                    </motion.div>
                  );
                })}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
