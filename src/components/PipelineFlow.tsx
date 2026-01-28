import { motion, AnimatePresence } from 'framer-motion';
import { useState, useEffect, useCallback } from 'react';
import { AgentOrb } from './AgentOrb';

type Phase =
  | 'input-appear'
  | 'intent-detect'
  | 'wrong-intent'
  | 'question'
  | 'chain-title'
  | 'chain-boxes'
  | 'chain-output'
  | 'orchestrator-intro'
  | 'results-appear'
  | 'arrows-flow'
  | 'agents-appear'
  | 'agent-routed'
  | 'redis-intro'
  | 'redis-conv1'
  | 'redis-conv2'
  | 'step3-exit'
  | 'pipeline-appear';

const PHASES: Phase[] = [
  'question',
  'input-appear',
  'intent-detect',
  'wrong-intent',
  'chain-title',
  'chain-boxes',
  'chain-output',
  'orchestrator-intro',
  'results-appear',
  'agents-appear',
  'arrows-flow',
  'agent-routed',
  'redis-intro',
  'redis-conv1',
  'redis-conv2',
  'step3-exit',
  'pipeline-appear',
];

function pi(p: Phase) { return PHASES.indexOf(p); }

function currentStep(p: Phase): number {
  if (pi(p) <= pi('wrong-intent')) return 0;
  if (pi(p) <= pi('chain-output')) return 1;
  if (pi(p) <= pi('agent-routed')) return 2;
  return 3;
}

const AGENTS = [
  { key: 'search', label: 'SearchAgent', icon: '🔍', desc: '텍스트/이미지 검색', color: '#3b82f6' },
  { key: 'fitting', label: 'FittingAgent', icon: '👗', desc: '가상 피팅', color: '#10b981' },
  { key: 'commerce', label: 'CommerceAgent', icon: '🛒', desc: '장바구니/결제', color: '#f59e0b' },
  { key: 'general', label: 'GeneralAgent', icon: '💬', desc: '일반 대화', color: '#8b5cf6' },
];

const ROUTED = 'search';

const RESULT_TAGS = [
  { key: 'intent', value: 'search', color: '#3b82f6' },
  { key: 'sub_intent', value: 'text_search', color: '#6366f1' },
  { key: 'confidence', value: '0.95', color: '#10b981' },
];

const PHASE_DESC: Record<Phase, string> = {
  'input-appear': '사용자 입력',
  'intent-detect': '의도 파악',
  'wrong-intent': '잘못된 처리',
  'question': '',
  'chain-title': 'LangChain + OpenAI',
  'chain-boxes': '체이닝 파이프라인',
  'chain-output': '파싱 결과',
  'orchestrator-intro': 'MainOrchestrator',
  'results-appear': '분류 결과',
  'arrows-flow': '에이전트 선택',
  'agents-appear': '4개 에이전트',
  'agent-routed': 'SearchAgent 라우팅',
  'redis-intro': 'Redis 세션',
  'redis-conv1': '첫 요청 → 저장',
  'redis-conv2': '문맥 유지 검색',
  'step3-exit': '',
  'pipeline-appear': '이미지 파이프라인',
};

export function PipelineFlow({ onComplete, onPhaseChange }: { onComplete?: () => void; onPhaseChange?: (desc: string) => void }) {
  const [phaseIndex, setPhaseIndex] = useState(0);

  const advance = useCallback(() => {
    setPhaseIndex(prev => {
      if (prev >= PHASES.length - 1) {
        onComplete?.();
        return prev;
      }
      return prev + 1;
    });
  }, [onComplete]);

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

  const phase = PHASES[phaseIndex];
  const p = phaseIndex;
  const step = currentStep(phase);

  useEffect(() => {
    onPhaseChange?.(PHASE_DESC[phase]);
  }, [phase, onPhaseChange]);

  // Current main phases (1-4)
  const showMainFlow = phase === 'input-appear' || phase === 'intent-detect' || phase === 'wrong-intent';
  const showIntentDetect = phase === 'intent-detect';
  const showWrongIntent = phase === 'wrong-intent';
  const showQuestion = phase === 'question';

  // ppt/v1 phases (5+)
  const showChainTitle = phase === 'chain-title';
  const showChainBoxes = phase === 'chain-boxes';
  const showChainOutput = phase === 'chain-output';
  const showOrchestratorIntro = phase === 'orchestrator-intro';
  const showResults = p >= pi('results-appear') && p <= pi('agent-routed');
  const showAgents = p >= pi('agents-appear') && p <= pi('agent-routed');
  const isRouted = phase === 'agent-routed';
  const showRedisIntro = phase === 'redis-intro';
  const showRedisConv1 = phase === 'redis-conv1';
  const showRedisConv2 = phase === 'redis-conv2';
  const showPipeline = p >= pi('pipeline-appear');

  return (
    <div className="w-full h-full flex items-center justify-center relative overflow-hidden">
      <div className="absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage: 'radial-gradient(circle, rgba(255,255,255,0.3) 1px, transparent 1px)',
          backgroundSize: '48px 48px',
        }}
      />

      {/* ══════════════════════════════════════════════════════════════════
          현재 main 페이즈 1-4: input-appear, intent-detect, wrong-intent, question
          ══════════════════════════════════════════════════════════════════ */}

      {/* Phase 1-3: 메인 레이아웃 (사용자 입력 → ORB → 의도파악/에러) */}
      <AnimatePresence>
        {showMainFlow && (
          <motion.div
            className="absolute inset-0 flex items-center justify-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
          >
            <div className="flex items-center gap-12">
            {/* 사용자 명령 텍스트 */}
            <motion.div
              className="rounded-3xl px-12 py-8"
              style={{
                background: 'rgba(255,255,255,0.06)',
                border: '2px solid rgba(255,255,255,0.15)',
                backdropFilter: 'blur(20px)'
              }}
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2, duration: 0.5 }}
            >
              <span className="text-4xl font-medium text-white/90">
                "아디다스 브라운 운동화 찾아줘"
              </span>
            </motion.div>

            {/* 화살표 */}
            <motion.div
              initial={{ opacity: 0, scale: 0.5 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.5, duration: 0.4 }}
            >
              <svg width="80" height="40" viewBox="0 0 80 40">
                <motion.line
                  x1="0" y1="20" x2="60" y2="20"
                  stroke="rgba(255,255,255,0.4)"
                  strokeWidth="2"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ delay: 0.6, duration: 0.4 }}
                />
                <motion.polygon
                  points="55,12 75,20 55,28"
                  fill="rgba(255,255,255,0.4)"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.9, duration: 0.3 }}
                />
              </svg>
            </motion.div>

            {/* Agent Orb + 의도 옵션들 영역 */}
            <div className="relative">
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.8, type: 'spring', stiffness: 100, damping: 15 }}
              >
                <AgentOrb state={showWrongIntent ? "error" : "thinking"} size="xl" />

                {/* Phase 2: ? 오버레이 */}
                <AnimatePresence>
                  {showIntentDetect && (
                    <motion.div
                      className="absolute inset-0 flex items-center justify-center pointer-events-none"
                      initial={{ opacity: 0, scale: 0.5 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ delay: 0.2, type: 'spring', stiffness: 150, damping: 12 }}
                    >
                      <span className="text-7xl text-white font-bold drop-shadow-lg">?</span>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Phase 3: 에러 오버레이 */}
                <AnimatePresence>
                  {showWrongIntent && (
                    <motion.div
                      className="absolute inset-0 flex items-center justify-center pointer-events-none"
                      initial={{ opacity: 0, scale: 0.5 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ delay: 0.2, type: 'spring', stiffness: 150, damping: 12 }}
                    >
                      <span className="text-5xl text-red-500 font-bold drop-shadow-lg">%!%@</span>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>

              {/* Phase 2: 의도 옵션들 */}
              <AnimatePresence>
                {showIntentDetect && (
                  <>
                    <motion.span
                      className="absolute text-2xl text-white/50 font-medium whitespace-nowrap"
                      style={{ top: -80, right: -100 }}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      transition={{ delay: 0.3, duration: 0.4 }}
                    >
                      일반 대화?
                    </motion.span>

                    <motion.span
                      className="absolute text-2xl text-white/50 font-medium whitespace-nowrap"
                      style={{ top: 40, right: -120 }}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      transition={{ delay: 0.45, duration: 0.4 }}
                    >
                      주문?
                    </motion.span>

                    <motion.span
                      className="absolute text-2xl text-white/50 font-medium whitespace-nowrap"
                      style={{ bottom: 40, right: -130 }}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      transition={{ delay: 0.6, duration: 0.4 }}
                    >
                      장바구니?
                    </motion.span>

                    <motion.span
                      className="absolute text-2xl text-white/50 font-medium whitespace-nowrap"
                      style={{ bottom: -60, right: -80 }}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      transition={{ delay: 0.75, duration: 0.4 }}
                    >
                      가상피팅?
                    </motion.span>
                  </>
                )}
              </AnimatePresence>

              {/* Phase 3: 잘못된 의도 - "주문을 하자!" */}
              <AnimatePresence>
                {showWrongIntent && (
                  <motion.span
                    className="absolute text-2xl text-white/70 font-medium whitespace-nowrap"
                    style={{ top: -60, right: -100 }}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ delay: 0.3, duration: 0.4 }}
                  >
                    주문을 하자!
                  </motion.span>
                )}
              </AnimatePresence>
            </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Phase 3: 하단 에러 메시지 */}
      <AnimatePresence>
        {showWrongIntent && (
          <motion.div
            className="absolute bottom-32 left-1/2 -translate-x-1/2"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ delay: 0.5, duration: 0.4 }}
          >
            <span className="text-3xl text-red-400 font-medium">
              사용자의 의도를 엉뚱하게 처리함!
            </span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Phase 4: 질문 화면 */}
      <AnimatePresence>
        {showQuestion && (
          <motion.div
            className="absolute inset-0 flex items-center justify-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
          >
            <motion.span
              className="text-4xl text-white/80 font-medium"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2, duration: 0.5 }}
            >
              그럼 어떻게 사용자의 의도에 따라 적절한 응답을 보내줄 수 있을까?
            </motion.span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ══════════════════════════════════════════════════════════════════
          ppt/v1 페이즈 5+: chain-title 부터
          ══════════════════════════════════════════════════════════════════ */}

      {/* 메인 콘텐츠 영역 */}
      <div className="relative flex items-center justify-center" style={{ width: 1200, height: 700 }}>

        {/* ── 화면: LangChain + OpenAI Function Call ── */}
        <AnimatePresence mode="wait">
          {showChainTitle && (
            <motion.div key="chain-title" className="absolute inset-0 flex flex-col items-center justify-center"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.4 }}
            >
              {/* 로고 + Function Call */}
              <motion.div
                className="flex items-center gap-8"
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1, duration: 0.4 }}
              >
                <img src="/langchain.png" alt="LangChain" className="h-32 object-contain" draggable={false} />
                <span className="text-3xl text-white/30">+</span>
                <img src="/openai.png" alt="OpenAI" className="h-24 object-contain" draggable={false} />
                <motion.div
                  className="rounded-2xl px-8 py-4 ml-4"
                  style={{ background: 'rgba(59,130,246,0.15)', border: '2px solid rgba(59,130,246,0.4)' }}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.3, duration: 0.4 }}
                >
                  <span className="text-3xl text-blue-400 font-semibold">Function Call</span>
                </motion.div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── 화면: Chain 박스들 (Prompt → LLM → Parser) ── */}
        <AnimatePresence mode="wait">
          {showChainBoxes && (
            <motion.div key="chain-boxes" className="absolute inset-0 flex flex-col items-center justify-center"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.4 }}
            >
              {/* 박스 컨테이너 */}
              <motion.div
                className="rounded-3xl p-10 flex flex-col items-center gap-8"
                style={{
                  background: 'rgba(255,255,255,0.03)',
                  border: '2px solid rgba(255,255,255,0.15)',
                }}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.2, duration: 0.4 }}
              >
                {/* 랭체인 + 오픈AI 이미지 */}
                <div className="flex items-center gap-6 mb-4">
                  <img src="/langchain.png" alt="LangChain" className="h-16 object-contain" draggable={false} />
                  <span className="text-xl text-white/30">+</span>
                  <img src="/openai.png" alt="OpenAI" className="h-12 object-contain" draggable={false} />
                </div>

                <span className="text-2xl text-white/60 font-mono mb-4">chain = prompt | llm | parser</span>

                <div className="flex items-stretch gap-5">
                  {/* Prompt */}
                  <motion.div className="flex flex-col items-center gap-3 rounded-2xl p-6"
                    style={{ width: 220, background: 'rgba(255,255,255,0.04)', border: '2px solid rgba(255,255,255,0.12)' }}
                    initial={{ opacity: 0, x: -30 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.3, duration: 0.4 }}
                  >
                    <span className="text-2xl text-white/85 font-semibold">Prompt</span>
                    <div className="rounded-xl px-5 py-3 mt-2" style={{ background: 'rgba(245,158,11,0.08)', border: '1px solid rgba(245,158,11,0.2)' }}>
                      <span className="text-base text-amber-400/80 font-mono text-center block">
                        "패션<br />어시스턴트<br />입니다"
                      </span>
                    </div>
                  </motion.div>

                  {/* 화살표 */}
                  <motion.div className="flex items-center"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.4, duration: 0.3 }}
                  >
                    <span className="text-3xl text-white/20">→</span>
                  </motion.div>

                  {/* LLM */}
                  <motion.div className="flex flex-col items-center gap-3 rounded-2xl p-6"
                    style={{ width: 220, background: 'rgba(255,255,255,0.04)', border: '2px solid rgba(255,255,255,0.12)' }}
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.45, duration: 0.4 }}
                  >
                    <span className="text-2xl text-white/85 font-semibold">LLM</span>
                    <span className="text-lg text-white/50">(GPT-4o)</span>
                    <div className="rounded-xl px-5 py-3 mt-2" style={{ background: 'rgba(59,130,246,0.1)', border: '1px solid rgba(59,130,246,0.25)' }}>
                      <span className="text-base text-blue-400/90 font-mono text-center block">
                        Function<br />Calling
                      </span>
                    </div>
                  </motion.div>

                  {/* 화살표 */}
                  <motion.div className="flex items-center"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.55, duration: 0.3 }}
                  >
                    <span className="text-3xl text-white/20">→</span>
                  </motion.div>

                  {/* Parser */}
                  <motion.div className="flex flex-col items-center gap-3 rounded-2xl p-6"
                    style={{ width: 220, background: 'rgba(255,255,255,0.04)', border: '2px solid rgba(255,255,255,0.12)' }}
                    initial={{ opacity: 0, x: 30 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.6, duration: 0.4 }}
                  >
                    <span className="text-2xl text-white/85 font-semibold">Parser</span>
                    <span className="text-lg text-white/50">(Pydantic)</span>
                    <div className="rounded-xl px-5 py-3 mt-2" style={{ background: 'rgba(168,85,247,0.1)', border: '1px solid rgba(168,85,247,0.25)' }}>
                      <span className="text-base text-purple-400/90 font-mono text-center block">
                        JSON →<br />객체변환
                      </span>
                    </div>
                  </motion.div>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── 화면: 출력 JSON ── */}
        <AnimatePresence mode="wait">
          {showChainOutput && (
            <motion.div key="chain-output" className="absolute inset-0 flex items-center justify-center gap-10"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.4 }}
            >
              {/* 왼쪽: 사용자 입력 */}
              <motion.div
                className="flex flex-col items-center gap-4"
                initial={{ opacity: 0, x: -30 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.1, duration: 0.4 }}
              >
                <span className="text-xl text-white/50">사용자 입력</span>
                <div
                  className="rounded-2xl px-8 py-6"
                  style={{
                    background: 'rgba(255,255,255,0.06)',
                    border: '2px solid rgba(255,255,255,0.15)',
                  }}
                >
                  <span className="text-2xl text-white/90 font-medium">
                    "아디다스 브라운 운동화 찾아줘"
                  </span>
                </div>
              </motion.div>

              {/* 화살표 */}
              <motion.div
                initial={{ opacity: 0, scale: 0.5 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.3, duration: 0.4 }}
              >
                <svg width="80" height="40" viewBox="0 0 80 40">
                  <motion.line
                    x1="0" y1="20" x2="55" y2="20"
                    stroke="rgba(16,185,129,0.6)"
                    strokeWidth="3"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ delay: 0.4, duration: 0.5 }}
                  />
                  <motion.polygon
                    points="50,10 75,20 50,30"
                    fill="rgba(16,185,129,0.6)"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.8, duration: 0.3 }}
                  />
                </svg>
              </motion.div>

              {/* 오른쪽: 파싱 결과 */}
              <motion.div
                className="flex flex-col items-center gap-4"
                initial={{ opacity: 0, x: 30 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.5, duration: 0.4 }}
              >
                <span className="text-xl text-white/50">파싱 결과</span>
                <div className="rounded-2xl p-6 font-mono text-base leading-relaxed"
                  style={{ background: 'rgba(16,185,129,0.06)', border: '2px solid rgba(16,185,129,0.25)' }}
                >
                  <span className="text-white/40">{'{'}</span>
                  <br />
                  <span className="text-white/50 ml-4">"intent":</span>
                  <span className="text-blue-400/90"> "search"</span>
                  <span className="text-white/40">,</span>
                  <br />
                  <span className="text-white/50 ml-4">"sub_intent":</span>
                  <span className="text-blue-400/90"> "new_search"</span>
                  <span className="text-white/40">,</span>
                  <br />
                  <span className="text-white/50 ml-4">"search_params":</span>
                  <span className="text-white/40"> {'{'}</span>
                  <br />
                  <span className="text-white/50 ml-8">"target_categories":</span>
                  <span className="text-emerald-400/90"> ["shoes"]</span>
                  <span className="text-white/40">,</span>
                  <br />
                  <span className="text-white/50 ml-8">"brand_filter":</span>
                  <span className="text-emerald-400/90"> "adidas"</span>
                  <span className="text-white/40">,</span>
                  <br />
                  <span className="text-white/50 ml-8">"color_filter":</span>
                  <span className="text-emerald-400/90"> "brown"</span>
                  <span className="text-white/40">,</span>
                  <br />
                  <span className="text-white/50 ml-8">"search_keywords":</span>
                  <span className="text-emerald-400/90"> "운동화"</span>
                  <br />
                  <span className="text-white/40 ml-4">{'}'}</span>
                  <span className="text-white/40">,</span>
                  <br />
                  <span className="text-white/50 ml-4">"confidence":</span>
                  <span className="text-amber-400/90"> 0.95</span>
                  <br />
                  <span className="text-white/40">{'}'}</span>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── 화면: MainOrchestrator 구조 소개 ── */}
        <AnimatePresence mode="wait">
          {showOrchestratorIntro && (
            <motion.div key="orchestrator-intro" className="absolute inset-0 flex flex-col items-center justify-center"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.4 }}
            >
              {/* 타이틀 */}
              <motion.span
                className="text-4xl text-white font-bold mb-12"
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1, duration: 0.4 }}
              >
                MainOrchestrator 구조
              </motion.span>

              {/* 메인 다이어그램 */}
              <div className="flex items-center gap-8">
                {/* 왼쪽: 파싱된 의도 */}
                <motion.div
                  className="flex flex-col items-center gap-3"
                  initial={{ opacity: 0, x: -30 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.2, duration: 0.4 }}
                >
                  <span className="text-lg text-white/50">파싱된 의도</span>
                  <div
                    className="rounded-2xl px-6 py-4"
                    style={{
                      background: 'rgba(59,130,246,0.15)',
                      border: '2px solid rgba(59,130,246,0.4)',
                    }}
                  >
                    <span className="text-xl text-blue-400 font-semibold">intent: "search"</span>
                  </div>
                </motion.div>

                {/* 화살표 1 */}
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.4, duration: 0.3 }}
                >
                  <span className="text-3xl text-white/30">→</span>
                </motion.div>

                {/* 가운데: MainOrchestrator */}
                <motion.div
                  className="rounded-3xl p-8 flex flex-col items-center gap-6"
                  style={{
                    background: 'rgba(255,255,255,0.05)',
                    border: '3px solid rgba(168,85,247,0.5)',
                    boxShadow: '0 0 40px rgba(168,85,247,0.2)',
                  }}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.3, duration: 0.5 }}
                >
                  <span className="text-2xl text-purple-400 font-bold">MainOrchestrator</span>
                  <div className="flex flex-col gap-2 text-lg text-white/60">
                    <span>• 의도 분석</span>
                    <span>• 에이전트 선택</span>
                    <span>• 라우팅 결정</span>
                  </div>
                </motion.div>

                {/* 화살표 2 */}
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.6, duration: 0.3 }}
                >
                  <span className="text-3xl text-white/30">→</span>
                </motion.div>

                {/* 오른쪽: 서브 에이전트들 */}
                <motion.div
                  className="flex flex-col gap-3"
                  initial={{ opacity: 0, x: 30 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.5, duration: 0.4 }}
                >
                  <span className="text-lg text-white/50 text-center mb-2">서브 에이전트</span>
                  {[
                    { name: 'SearchAgent', color: '#3b82f6', highlight: true },
                    { name: 'FittingAgent', color: '#10b981', highlight: false },
                    { name: 'CommerceAgent', color: '#f59e0b', highlight: false },
                    { name: 'GeneralAgent', color: '#8b5cf6', highlight: false },
                  ].map((agent, i) => (
                    <motion.div
                      key={agent.name}
                      className="rounded-xl px-5 py-2 text-center"
                      style={{
                        background: agent.highlight ? `${agent.color}25` : 'rgba(255,255,255,0.03)',
                        border: agent.highlight ? `2px solid ${agent.color}` : '1px solid rgba(255,255,255,0.1)',
                        boxShadow: agent.highlight ? `0 0 15px ${agent.color}40` : 'none',
                      }}
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: agent.highlight ? 1 : 0.5, x: 0 }}
                      transition={{ delay: 0.6 + i * 0.1, duration: 0.3 }}
                    >
                      <span
                        className="text-base font-medium"
                        style={{ color: agent.highlight ? agent.color : 'rgba(255,255,255,0.5)' }}
                      >
                        {agent.name}
                      </span>
                    </motion.div>
                  ))}
                </motion.div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── Step 2: 결과 + 화살표 + 에이전트 ── */}
        <AnimatePresence>
          {showResults && (
            <motion.div key="step2" className="absolute inset-0 flex flex-col items-center justify-center gap-16"
              initial={{ opacity: 0 }}
              animate={phase === 'step3-exit' ? { opacity: 0 } : { opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.4 }}
            >
              {/* 결과 태그 */}
              <motion.div className="flex gap-6">
                {RESULT_TAGS.map((tag, i) => (
                  <motion.div key={tag.key}
                    className="flex items-center gap-4 px-10 py-5 rounded-2xl"
                    style={{ background: 'rgba(255,255,255,0.04)', border: `2px solid ${tag.color}30` }}
                    initial={{ opacity: 0, y: -20, scale: 0.8 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{ delay: i * 0.15, type: 'spring', stiffness: 120, damping: 14 }}
                  >
                    <span className="text-2xl text-white/70">{tag.key}:</span>
                    <span className="text-3xl font-mono font-semibold" style={{ color: tag.color }}>{tag.value}</span>
                  </motion.div>
                ))}
              </motion.div>

              {/* 화살표 */}
              <AnimatePresence>
                {p >= pi('arrows-flow') && (
                  <motion.div className="flex justify-center"
                    initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }}
                  >
                    <svg width="1100" height="120" viewBox="0 0 1100 120">
                      {AGENTS.map((agent, i) => {
                        const isTarget = agent.key === ROUTED;
                        const cx = 137 + i * 275;
                        return (
                          <motion.g key={agent.key}>
                            <motion.line x1="550" y1="0" x2={cx} y2="104"
                              stroke={isTarget ? agent.color : 'rgba(255,255,255,0.1)'}
                              strokeWidth={isTarget ? 4 : 2}
                              strokeDasharray={isTarget ? undefined : '10 7'}
                              initial={{ pathLength: 0, opacity: 0 }}
                              animate={{ pathLength: 1, opacity: 1 }}
                              transition={{ duration: 0.4, delay: i * 0.08 }}
                            />
                            <motion.polygon points={`${cx - 9},${90} ${cx},${112} ${cx + 9},${90}`}
                              fill={isTarget ? agent.color : 'rgba(255,255,255,0.1)'}
                              initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 + i * 0.08 }}
                            />
                          </motion.g>
                        );
                      })}
                    </svg>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* 에이전트 카드 */}
              <AnimatePresence>
                {showAgents && (
                  <motion.div className="flex gap-8" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }}>
                    {AGENTS.map((agent, i) => {
                      const isTarget = agent.key === ROUTED;
                      return (
                        <motion.div key={agent.key}
                          className="relative flex flex-col items-center gap-4 rounded-3xl px-8 py-10"
                          style={{
                            width: 260,
                            background: isRouted && isTarget ? `${agent.color}12` : 'rgba(255,255,255,0.03)',
                            border: `2px solid ${isRouted && isTarget ? `${agent.color}50` : 'rgba(255,255,255,0.08)'}`,
                            boxShadow: isRouted && isTarget ? `0 0 60px ${agent.color}20` : 'none',
                          }}
                          initial={{ opacity: 0, y: 20, scale: 0.9 }}
                          animate={{
                            opacity: isRouted && !isTarget ? 0.4 : 1,
                            y: 0,
                            scale: isRouted && isTarget ? 1.05 : isRouted && !isTarget ? 0.95 : 1,
                          }}
                          transition={{ delay: i * 0.1, type: 'spring', stiffness: 120, damping: 14 }}
                        >
                          <span className="text-7xl">{agent.icon}</span>
                          <span className="text-2xl font-semibold text-center"
                            style={{ color: isRouted && isTarget ? agent.color : 'rgba(255,255,255,0.85)' }}
                          >{agent.label}</span>
                          <span className="text-lg text-white/60">{agent.desc}</span>

                          {/* SearchAgent 선택 시 adidas 이미지 */}
                          <AnimatePresence>
                            {isRouted && isTarget && agent.key === 'search' && (
                              <motion.img src="/adidas.png" alt="검색 결과"
                                className="mt-4 h-64 object-contain drop-shadow-2xl"
                                draggable={false}
                                initial={{ opacity: 0, scale: 0.7, y: 20 }}
                                animate={{ opacity: 1, scale: 1, y: 0 }}
                                transition={{ type: 'spring', stiffness: 150, damping: 15, delay: 0.5 }}
                              />
                            )}
                          </AnimatePresence>

                          <AnimatePresence>
                            {isRouted && isTarget && (
                              <motion.div className="absolute -top-4 -right-4 w-14 h-14 rounded-full flex items-center justify-center"
                                style={{ background: agent.color, boxShadow: `0 0 25px ${agent.color}60` }}
                                initial={{ scale: 0 }} animate={{ scale: 1 }}
                                transition={{ type: 'spring', stiffness: 200, damping: 12, delay: 0.3 }}
                              >
                                <svg width="24" height="24" viewBox="0 0 12 12" fill="none">
                                  <path d="M2.5 6L5 8.5L9.5 3.5" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                                </svg>
                              </motion.div>
                            )}
                          </AnimatePresence>

                          {isRouted && isTarget && (
                            <motion.div className="absolute inset-[-6px] rounded-3xl pointer-events-none"
                              style={{ border: `3px solid ${agent.color}` }}
                              animate={{ opacity: [0.4, 0.8, 0.4] }}
                              transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
                            />
                          )}
                        </motion.div>
                      );
                    })}
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── Redis 1: 인트로 (큰 로고 + 타이틀) ── */}
        <AnimatePresence mode="wait">
          {showRedisIntro && (
            <motion.div key="redis-intro" className="absolute inset-0 flex flex-col items-center justify-center gap-10"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.4 }}
            >
              <motion.img src="/redis.png" alt="Redis"
                className="h-72 object-contain drop-shadow-2xl"
                draggable={false}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ type: 'spring', stiffness: 100, damping: 15 }}
              />
              <motion.span className="text-4xl text-white/80 font-medium"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3, duration: 0.5 }}
              >
                Redis 세션 기반 대화 문맥 유지
              </motion.span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── Redis 2: 첫 번째 대화 ── */}
        <AnimatePresence mode="wait">
          {showRedisConv1 && (
            <motion.div key="redis-conv1" className="absolute inset-0 flex flex-col items-center justify-center gap-6"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.4 }}
            >
              <span className="text-2xl text-white/50 mb-2">첫 번째 요청</span>

              <motion.div className="rounded-3xl p-10"
                style={{ background: 'rgba(255,255,255,0.02)', border: '2px solid rgba(220,38,38,0.25)', minWidth: 700 }}
              >
                <div className="flex items-start gap-4 mb-4">
                  <span className="text-2xl text-blue-400/80 font-semibold">User:</span>
                  <span className="text-2xl text-white/80 font-mono">"아디다스 브라운 운동화 찾아줘"</span>
                </div>

                <div className="flex flex-col items-start ml-16 my-6">
                  <span className="text-xl text-white/30">│</span>
                  <span className="text-xl text-white/30">▼</span>
                </div>

                <motion.div className="ml-16 mb-6 rounded-2xl px-8 py-5 inline-flex items-center gap-4"
                  style={{ background: 'rgba(220,38,38,0.1)', border: '2px solid rgba(220,38,38,0.3)' }}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.3, duration: 0.4 }}
                >
                  <img src="/redis.png" alt="Redis" className="h-10 object-contain" draggable={false} />
                  <span className="text-xl text-red-400/90 font-mono font-semibold">Redis 저장</span>
                </motion.div>

                <motion.div className="flex items-start gap-4 mt-6"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.5, duration: 0.4 }}
                >
                  <span className="text-2xl text-emerald-400/80 font-semibold">AI:</span>
                  <span className="text-2xl text-white/70">"아디다스 브라운 운동화 5개 찾았어요"</span>
                </motion.div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── Redis 3: 두 번째 대화 ── */}
        <AnimatePresence mode="wait">
          {showRedisConv2 && (
            <motion.div key="redis-conv2" className="absolute inset-0 flex flex-col items-center justify-center gap-6"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.4 }}
            >
              <span className="text-2xl text-white/50 mb-2">두 번째 요청 (문맥 유지)</span>

              <motion.div className="rounded-3xl p-10"
                style={{ background: 'rgba(255,255,255,0.02)', border: '2px solid rgba(220,38,38,0.25)', minWidth: 700 }}
              >
                <div className="flex items-start gap-4 mb-4">
                  <span className="text-2xl text-blue-400/80 font-semibold">User:</span>
                  <span className="text-2xl text-white/80 font-mono">"노란색으로 다시 찾아줘"</span>
                </div>

                <div className="flex flex-col items-start ml-16 my-6">
                  <span className="text-xl text-white/30">│</span>
                  <span className="text-xl text-white/30">▼</span>
                </div>

                <motion.div className="ml-16 mb-6 rounded-2xl px-8 py-5 inline-flex flex-col gap-3"
                  style={{ background: 'rgba(220,38,38,0.1)', border: '2px solid rgba(220,38,38,0.3)' }}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.2, duration: 0.4 }}
                >
                  <div className="flex items-center gap-4">
                    <img src="/redis.png" alt="Redis" className="h-10 object-contain" draggable={false} />
                    <span className="text-xl text-red-400/90 font-mono font-semibold">Redis 로드</span>
                    <span className="text-white/30 text-xl">+</span>
                    <span className="text-xl text-white/60 font-mono">새 요청</span>
                  </div>
                  <div className="flex flex-col gap-2 mt-2 pl-2">
                    <div className="flex items-center gap-3 text-lg">
                      <span className="text-amber-400/80 font-mono">brand: adidas</span>
                      <span className="text-emerald-400/80">← 유지</span>
                    </div>
                    <div className="flex items-center gap-3 text-lg">
                      <span className="text-amber-400/80 font-mono">category: shoes</span>
                      <span className="text-emerald-400/80">← 유지</span>
                    </div>
                    <div className="flex items-center gap-3 text-lg">
                      <span className="text-blue-400/80 font-mono">color: yellow</span>
                      <span className="text-blue-400/80">← 변경</span>
                    </div>
                  </div>
                </motion.div>

                <motion.div className="flex items-start gap-4 mt-6"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.5, duration: 0.4 }}
                >
                  <span className="text-2xl text-emerald-400/80 font-semibold">AI:</span>
                  <span className="text-2xl text-white/70">"아디다스 노란색 운동화 5개 찾았어요"</span>
                </motion.div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── Step 3: 이미지 분석 파이프라인 ── */}
        <AnimatePresence>
          {showPipeline && (
            <motion.div key="step3" className="absolute inset-0 flex flex-col items-center justify-center gap-12"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.4 }}
            >
              <motion.div className="relative rounded-[32px] flex items-center justify-center"
                style={{ width: 860, height: 280, background: 'rgba(255,255,255,0.04)', border: '2px solid rgba(59,130,246,0.3)', backdropFilter: 'blur(20px)' }}
                animate={{
                  boxShadow: ['0 0 60px rgba(59,130,246,0.08)', '0 0 120px rgba(59,130,246,0.15)', '0 0 60px rgba(59,130,246,0.08)'],
                  borderColor: ['rgba(59,130,246,0.3)', 'rgba(59,130,246,0.5)', 'rgba(59,130,246,0.3)'],
                }}
                transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
              >
                <span className="text-5xl font-semibold text-white/80 tracking-wider">
                  이미지 분석 파이프라인
                </span>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── 설명 텍스트 ── */}
        <AnimatePresence mode="wait">
          {phase === 'agent-routed' && (
            <motion.p key="s2" className="absolute bottom-[-80px] text-3xl text-white/80 text-center"
              initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ delay: 0.4, duration: 0.5 }}
            >SearchAgent로 라우팅되었습니다</motion.p>
          )}
          {phase === 'pipeline-appear' && (
            <motion.p key="s3" className="absolute bottom-[-80px] text-3xl text-white/80 text-center"
              initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3, duration: 0.5 }}
            >이미지 분석 파이프라인으로 진입합니다</motion.p>
          )}
        </AnimatePresence>
      </div>

      {/* ── 하단 단계 ── */}
      <motion.div className="absolute bottom-12 left-1/2 -translate-x-1/2 flex items-center gap-6"
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5 }}
      >
        {[
          { n: 0, label: '문제 인식' },
          { n: 1, label: '자연어 파싱' },
          { n: 2, label: '에이전트 라우팅' },
          { n: 3, label: '이미지 분석' },
        ].map(({ n, label }, i) => {
          const isActive = n === step;
          const done = n < step;
          return (
            <div key={n} className="flex items-center gap-3">
              {i > 0 && <div className="w-2.5 h-2.5 rounded-full bg-white/10" />}
              <div className="w-16 h-16 rounded-full flex items-center justify-center text-xl transition-all duration-500"
                style={
                  isActive
                    ? { background: 'rgba(0,188,136,0.2)', border: '3px solid rgba(0,188,136,0.5)', color: 'rgba(0,188,136,0.9)', fontWeight: 700 }
                    : done
                      ? { background: 'rgba(0,188,136,0.1)', border: '2px solid rgba(0,188,136,0.3)', color: 'rgba(0,188,136,0.6)' }
                      : { background: 'rgba(255,255,255,0.03)', border: '2px solid rgba(255,255,255,0.08)', color: 'rgba(255,255,255,0.4)' }
                }
              >{done ? '✓' : n}</div>
              <span className={`text-xl transition-all duration-500 ${isActive ? 'text-white/80' : done ? 'text-white/60' : 'text-white/40'}`}>
                {label}
              </span>
            </div>
          );
        })}
      </motion.div>
    </div>
  );
}
