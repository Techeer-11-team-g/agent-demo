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
  | 'search-question'
  | 'brand-logos'
  | 'brand-merge'
  | 'crawl-data'
  | 'db-direct'
  | 'opensearch-knn'
  | 'knn-question'
  | 'knn-limit'
  | 'knn-limit-expand'
  | 'hybrid-search'
  | 'result-intro';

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
  'search-question',
  'brand-logos',
  'brand-merge',
  'crawl-data',
  'db-direct',
  'opensearch-knn',
  'knn-question',
  'knn-limit',
  'knn-limit-expand',
  'hybrid-search',
  'result-intro',
];

function pi(p: Phase) { return PHASES.indexOf(p); }


const AGENTS = [
  { key: 'search', label: 'SearchAgent', icon: '🔍', desc: '텍스트/이미지 검색', color: '#3b82f6' },
  { key: 'fitting', label: 'FittingAgent', icon: '👗', desc: '가상 피팅', color: '#10b981' },
  { key: 'commerce', label: 'CommerceAgent', icon: '🛒', desc: '장바구니/결제', color: '#f59e0b' },
  { key: 'general', label: 'GeneralAgent', icon: '💬', desc: '일반 대화', color: '#8b5cf6' },
];

const ROUTED = 'search';

const RESULT_TAGS = [
  { key: '의도', value: 'search', color: '#3b82f6' },
  { key: '세부 의도', value: 'text_search', color: '#6366f1' },
  { key: '신뢰도', value: '0.95', color: '#10b981' },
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
  'search-question': '',
  'brand-logos': '브랜드 로고들',
  'brand-merge': '데이터 통합',
  'crawl-data': '크롤링 데이터',
  'db-direct': 'DB 직접 조회',
  'opensearch-knn': 'OpenSearch k-NN',
  'knn-question': 'k-NN 한계',
  'knn-limit': '이미지 벡터 검색의 한계',
  'knn-limit-expand': '미스 매치 발생',
  'hybrid-search': '하이브리드 검색',
  'result-intro': '결과',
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

  useEffect(() => {
    onPhaseChange?.(PHASE_DESC[phase]);
  }, [phase, onPhaseChange]);

  // Auto-advance from brand-merge to crawl-data after animation completes
  useEffect(() => {
    if (phase === 'brand-merge') {
      const timer = setTimeout(() => {
        advance();
      }, 1800); // Wait for merge animation to complete (0.4 delay + 0.8 duration + 0.6 pause)
      return () => clearTimeout(timer);
    }
  }, [phase, advance]);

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
  const showSearchQuestion = phase === 'search-question';
  const showBrandLogos = phase === 'brand-logos';
  const showBrandMerge = phase === 'brand-merge';
  const showCrawlData = phase === 'crawl-data';
  const showDbDirect = phase === 'db-direct';
  const showOpensearchKnn = phase === 'opensearch-knn';
  const showKnnQuestion = phase === 'knn-question';
  const showKnnLimit = phase === 'knn-limit' || phase === 'knn-limit-expand';
  const isKnnLimitExpanded = phase === 'knn-limit-expand';
  const showHybridSearch = phase === 'hybrid-search';
  const showResultIntro = phase === 'result-intro';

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
            <div className="flex items-center gap-20">
            {/* 사용자 명령 텍스트 */}
            <motion.div
              className="rounded-3xl px-16 py-12"
              style={{
                background: 'rgba(255,255,255,0.06)',
                border: '3px solid rgba(255,255,255,0.15)',
                backdropFilter: 'blur(20px)'
              }}
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2, duration: 0.5 }}
            >
              <span className="text-6xl font-medium text-white/90">
                "아디다스 브라운 운동화 찾아줘"
              </span>
            </motion.div>

            {/* 화살표 */}
            <motion.div
              initial={{ opacity: 0, scale: 0.5 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.5, duration: 0.4 }}
            >
              <svg width="120" height="60" viewBox="0 0 120 60">
                <motion.line
                  x1="0" y1="30" x2="90" y2="30"
                  stroke="rgba(255,255,255,0.4)"
                  strokeWidth="4"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ delay: 0.6, duration: 0.4 }}
                />
                <motion.polygon
                  points="82,15 115,30 82,45"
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
                      <span className="text-9xl text-white font-bold drop-shadow-lg">?</span>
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
                      <span className="text-7xl text-red-500 font-bold drop-shadow-lg">%!%@</span>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>

              {/* Phase 2: 의도 옵션들 */}
              <AnimatePresence>
                {showIntentDetect && (
                  <>
                    <motion.span
                      className="absolute text-4xl text-white/50 font-medium whitespace-nowrap"
                      style={{ top: -120, right: -150 }}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      transition={{ delay: 0.3, duration: 0.4 }}
                    >
                      일반 대화?
                    </motion.span>

                    <motion.span
                      className="absolute text-4xl text-white/50 font-medium whitespace-nowrap"
                      style={{ top: 60, right: -180 }}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      transition={{ delay: 0.45, duration: 0.4 }}
                    >
                      주문?
                    </motion.span>

                    <motion.span
                      className="absolute text-4xl text-white/50 font-medium whitespace-nowrap"
                      style={{ bottom: 60, right: -200 }}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      transition={{ delay: 0.6, duration: 0.4 }}
                    >
                      장바구니?
                    </motion.span>

                    <motion.span
                      className="absolute text-4xl text-white/50 font-medium whitespace-nowrap"
                      style={{ bottom: -100, right: -120 }}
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
                    className="absolute text-4xl text-white/70 font-medium whitespace-nowrap"
                    style={{ top: -100, right: -150 }}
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
            className="absolute bottom-40 left-1/2 -translate-x-1/2"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ delay: 0.5, duration: 0.4 }}
          >
            <span className="text-5xl text-red-400 font-medium">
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
              className="text-7xl text-white/80 font-medium"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2, duration: 0.5 }}
            >
              어떻게 사용자의 의도에 따라 적절한 응답을 보내줄 수 있을까?
            </motion.span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ══════════════════════════════════════════════════════════════════
          ppt/v1 페이즈 5+: chain-title 부터
          ══════════════════════════════════════════════════════════════════ */}

      {/* 메인 콘텐츠 영역 */}
      <div className="relative flex items-center justify-center" style={{ width: 1600, height: 900 }}>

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
                className="flex items-center gap-12"
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1, duration: 0.4 }}
              >
                <img src="/langchain.png" alt="LangChain" className="h-48 object-contain" draggable={false} />
                <span className="text-5xl text-white/30">+</span>
                <img src="/openai.png" alt="OpenAI" className="h-40 object-contain" draggable={false} />
                <motion.div
                  className="rounded-3xl px-12 py-6 ml-6"
                  style={{ background: 'rgba(59,130,246,0.15)', border: '3px solid rgba(59,130,246,0.4)' }}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.3, duration: 0.4 }}
                >
                  <span className="text-5xl text-blue-400 font-semibold">Function Call</span>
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
                className="rounded-3xl p-16 flex flex-col items-center gap-12"
                style={{
                  background: 'rgba(255,255,255,0.03)',
                  border: '3px solid rgba(255,255,255,0.15)',
                }}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.2, duration: 0.4 }}
              >
                {/* 랭체인 + 오픈AI 이미지 */}
                <div className="flex items-center gap-10 mb-2">
                  <img src="/langchain.png" alt="LangChain" className="h-32 object-contain" draggable={false} />
                  <span className="text-4xl text-white/30">+</span>
                  <img src="/openai.png" alt="OpenAI" className="h-28 object-contain" draggable={false} />
                </div>

                <span className="text-5xl text-white/60 font-mono mb-2">chain = prompt | llm | parser</span>

                <div className="flex items-stretch gap-10">
                  {/* Prompt */}
                  <motion.div className="flex flex-col items-center gap-5 rounded-3xl p-10"
                    style={{ width: 340, background: 'rgba(255,255,255,0.04)', border: '3px solid rgba(255,255,255,0.12)' }}
                    initial={{ opacity: 0, x: -30 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.3, duration: 0.4 }}
                  >
                    <span className="text-5xl text-white/85 font-semibold">Prompt</span>
                    <div className="rounded-xl px-8 py-5 mt-2" style={{ background: 'rgba(245,158,11,0.08)', border: '2px solid rgba(245,158,11,0.2)' }}>
                      <span className="text-2xl text-amber-400/80 font-mono text-center block">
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
                    <span className="text-7xl text-white/20">→</span>
                  </motion.div>

                  {/* LLM */}
                  <motion.div className="flex flex-col items-center gap-5 rounded-3xl p-10"
                    style={{ width: 340, background: 'rgba(255,255,255,0.04)', border: '3px solid rgba(255,255,255,0.12)' }}
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.45, duration: 0.4 }}
                  >
                    <span className="text-5xl text-white/85 font-semibold">LLM</span>
                    <span className="text-3xl text-white/50">(GPT-4o)</span>
                    <div className="rounded-xl px-8 py-5 mt-2" style={{ background: 'rgba(59,130,246,0.1)', border: '2px solid rgba(59,130,246,0.25)' }}>
                      <span className="text-2xl text-blue-400/90 font-mono text-center block">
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
                    <span className="text-7xl text-white/20">→</span>
                  </motion.div>

                  {/* Parser */}
                  <motion.div className="flex flex-col items-center gap-5 rounded-3xl p-10"
                    style={{ width: 340, background: 'rgba(255,255,255,0.04)', border: '3px solid rgba(255,255,255,0.12)' }}
                    initial={{ opacity: 0, x: 30 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.6, duration: 0.4 }}
                  >
                    <span className="text-5xl text-white/85 font-semibold">Parser</span>
                    <span className="text-3xl text-white/50">(Pydantic)</span>
                    <div className="rounded-xl px-8 py-5 mt-2" style={{ background: 'rgba(168,85,247,0.1)', border: '2px solid rgba(168,85,247,0.25)' }}>
                      <span className="text-2xl text-purple-400/90 font-mono text-center block">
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
            <motion.div key="chain-output" className="absolute inset-0 flex items-center justify-center gap-20"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.4 }}
            >
              {/* 왼쪽: 사용자 입력 */}
              <motion.div
                className="flex flex-col items-center gap-8"
                initial={{ opacity: 0, x: -30 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.1, duration: 0.4 }}
              >
                <span className="text-4xl text-white/50">사용자 입력</span>
                <div
                  className="relative rounded-3xl px-16 py-12"
                  style={{
                    background: 'rgba(255,255,255,0.06)',
                    border: '4px solid rgba(255,255,255,0.15)',
                  }}
                >
                  <span className="text-5xl text-white/90 font-medium whitespace-nowrap">
                    "<motion.span
                      className="relative"
                      initial={{ color: 'rgba(255,255,255,0.9)' }}
                      animate={{ color: 'rgb(52,211,153)' }}
                      transition={{ delay: 0.8, duration: 0.4 }}
                    >아디다스</motion.span>{' '}
                    <motion.span
                      className="relative"
                      initial={{ color: 'rgba(255,255,255,0.9)' }}
                      animate={{ color: 'rgb(52,211,153)' }}
                      transition={{ delay: 1.0, duration: 0.4 }}
                    >브라운</motion.span>{' '}
                    <motion.span
                      className="relative"
                      initial={{ color: 'rgba(255,255,255,0.9)' }}
                      animate={{ color: 'rgb(52,211,153)' }}
                      transition={{ delay: 1.2, duration: 0.4 }}
                    >운동화</motion.span>{' '}
                    <motion.span
                      className="relative"
                      initial={{ color: 'rgba(255,255,255,0.9)' }}
                      animate={{ color: 'rgb(96,165,250)' }}
                      transition={{ delay: 1.4, duration: 0.4 }}
                    >찾아줘</motion.span>"
                  </span>
                </div>
              </motion.div>

              {/* 화살표 */}
              <motion.div
                initial={{ opacity: 0, scale: 0.5 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.3, duration: 0.4 }}
              >
                <svg width="160" height="80" viewBox="0 0 160 80">
                  <motion.line
                    x1="0" y1="40" x2="115" y2="40"
                    stroke="rgba(16,185,129,0.6)"
                    strokeWidth="6"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ delay: 0.4, duration: 0.5 }}
                  />
                  <motion.polygon
                    points="100,15 155,40 100,65"
                    fill="rgba(16,185,129,0.6)"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.8, duration: 0.3 }}
                  />
                </svg>
              </motion.div>

              {/* 오른쪽: 파싱 결과 */}
              <motion.div
                className="flex flex-col items-center gap-8"
                initial={{ opacity: 0, x: 30 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.5, duration: 0.4 }}
              >
                <span className="text-4xl text-white/50">파싱 결과</span>
                <div className="rounded-3xl px-10 py-8 font-mono text-3xl leading-relaxed"
                  style={{ background: 'rgba(16,185,129,0.06)', border: '4px solid rgba(16,185,129,0.25)', minWidth: 650 }}
                >
                  <span className="text-white/40">{'{'}</span>
                  <br />
                  <span className="text-white/50 ml-8">"intent":</span>
                  <span className="text-blue-400/90"> "search"</span>
                  <span className="text-white/40">,</span>
                  <br />
                  <span className="text-white/50 ml-8">"sub_intent":</span>
                  <span className="text-blue-400/90"> "new_search"</span>
                  <span className="text-white/40">,</span>
                  <br />
                  <span className="text-white/50 ml-8">"search_params":</span>
                  <span className="text-white/40"> {'{'}</span>
                  <br />
                  <span className="text-white/50 ml-16">"target_categories":</span>
                  <span className="text-emerald-400/90"> ["shoes"]</span>
                  <span className="text-white/40">,</span>
                  <br />
                  <span className="text-white/50 ml-16">"brand_filter":</span>
                  <span className="text-emerald-400/90"> "adidas"</span>
                  <span className="text-white/40">,</span>
                  <br />
                  <span className="text-white/50 ml-16">"color_filter":</span>
                  <span className="text-emerald-400/90"> "brown"</span>
                  <span className="text-white/40">,</span>
                  <br />
                  <span className="text-white/50 ml-16">"search_keywords":</span>
                  <span className="text-emerald-400/90"> "운동화"</span>
                  <br />
                  <span className="text-white/40 ml-8">{'}'}</span>
                  <span className="text-white/40">,</span>
                  <br />
                  <span className="text-white/50 ml-8">"confidence":</span>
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
            <motion.div key="orchestrator-intro" className="absolute inset-0 flex flex-col items-center justify-center gap-10"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.4 }}
            >
              {/* 상단: MainOrchestrator */}
              <motion.div
                className="rounded-3xl px-20 py-10 flex flex-col items-center gap-5"
                style={{
                  background: 'rgba(168,85,247,0.1)',
                  border: '4px solid rgba(168,85,247,0.5)',
                  boxShadow: '0 0 60px rgba(168,85,247,0.25)',
                }}
                initial={{ opacity: 0, y: -30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1, duration: 0.4 }}
              >
                <div className="flex items-center gap-6 mb-2">
                  <img src="/langchain.png" alt="LangChain" className="h-20 object-contain" draggable={false} />
                  <span className="text-3xl text-white/30">+</span>
                  <img src="/openai.png" alt="OpenAI" className="h-16 object-contain" draggable={false} />
                </div>
                <span className="text-6xl text-purple-400 font-bold">MainOrchestrator</span>
                <div className="flex flex-col items-center gap-1 text-3xl text-white/60">
                  <span>의도 분석 • 에이전트 선택 • 라우팅 결정</span>
                </div>
              </motion.div>

              {/* 화살표 */}
              <motion.div className="flex justify-center"
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3, duration: 0.3 }}
              >
                <svg width="1200" height="120" viewBox="0 0 1200 120">
                  {AGENTS.map((agent, i) => {
                    const cx = 150 + i * 300;
                    return (
                      <motion.g key={agent.key}>
                        <motion.line x1="600" y1="0" x2={cx} y2="100"
                          stroke="rgba(255,255,255,0.2)"
                          strokeWidth="3"
                          strokeDasharray="12 8"
                          initial={{ pathLength: 0, opacity: 0 }}
                          animate={{ pathLength: 1, opacity: 1 }}
                          transition={{ duration: 0.4, delay: 0.4 + i * 0.08 }}
                        />
                        <motion.polygon points={`${cx - 12},${84} ${cx},${110} ${cx + 12},${84}`}
                          fill="rgba(255,255,255,0.2)"
                          initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6 + i * 0.08 }}
                        />
                      </motion.g>
                    );
                  })}
                </svg>
              </motion.div>

              {/* 하단: 에이전트 카드 */}
              <motion.div className="flex gap-8" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5, duration: 0.3 }}>
                {AGENTS.map((agent, i) => (
                  <motion.div key={agent.key}
                    className="flex flex-col items-center gap-4 rounded-3xl px-10 py-8"
                    style={{
                      width: 280,
                      background: 'rgba(255,255,255,0.03)',
                      border: '3px solid rgba(255,255,255,0.08)',
                    }}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.6 + i * 0.1, type: 'spring', stiffness: 120, damping: 14 }}
                  >
                    <span className="text-7xl">{agent.icon}</span>
                    <span className="text-3xl font-semibold text-white/85">{agent.label}</span>
                    <span className="text-xl text-white/50">{agent.desc}</span>
                  </motion.div>
                ))}
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── Step 2: 결과 + 화살표 + 에이전트 ── */}
        <AnimatePresence>
          {showResults && (
            <motion.div key="step2" className="absolute inset-0 flex flex-col items-center justify-center gap-5"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.4 }}
            >
              {/* 사용자 입력 */}
              <motion.div
                className="rounded-3xl px-12 py-6"
                style={{
                  background: 'rgba(255,255,255,0.06)',
                  border: '3px solid rgba(255,255,255,0.15)',
                }}
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1, duration: 0.4 }}
              >
                <span className="text-4xl text-white/90 font-medium">
                  "아디다스 브라운 운동화 찾아줘"
                </span>
              </motion.div>

              {/* 아래 화살표 1 */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.15, duration: 0.3 }}
              >
                <svg width="50" height="50" viewBox="0 0 50 50">
                  <motion.line
                    x1="25" y1="0" x2="25" y2="35"
                    stroke="rgba(255,255,255,0.4)"
                    strokeWidth="4"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ delay: 0.2, duration: 0.3 }}
                  />
                  <motion.polygon
                    points="12,30 25,48 38,30"
                    fill="rgba(255,255,255,0.4)"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.4, duration: 0.2 }}
                  />
                </svg>
              </motion.div>

              {/* MainOrchestrator */}
              <motion.div
                className="rounded-3xl px-14 py-6 flex items-center gap-6"
                style={{
                  background: 'rgba(168,85,247,0.1)',
                  border: '3px solid rgba(168,85,247,0.4)',
                  boxShadow: '0 0 40px rgba(168,85,247,0.15)',
                }}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.25, duration: 0.4 }}
              >
                <img src="/langchain.png" alt="LangChain" className="h-14 object-contain" draggable={false} />
                <span className="text-2xl text-white/30">+</span>
                <img src="/openai.png" alt="OpenAI" className="h-12 object-contain" draggable={false} />
                <span className="text-4xl text-purple-400 font-bold ml-4">MainOrchestrator</span>
              </motion.div>

              {/* 아래 화살표 2 */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.35, duration: 0.3 }}
              >
                <svg width="50" height="50" viewBox="0 0 50 50">
                  <motion.line
                    x1="25" y1="0" x2="25" y2="35"
                    stroke="rgba(168,85,247,0.5)"
                    strokeWidth="4"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ delay: 0.4, duration: 0.3 }}
                  />
                  <motion.polygon
                    points="12,30 25,48 38,30"
                    fill="rgba(168,85,247,0.5)"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.6, duration: 0.2 }}
                  />
                </svg>
              </motion.div>

              {/* 결과 태그 */}
              <motion.div className="flex gap-8">
                {RESULT_TAGS.map((tag, i) => (
                  <motion.div key={tag.key}
                    className="flex items-center gap-5 px-12 py-6 rounded-3xl"
                    style={{ background: 'rgba(255,255,255,0.04)', border: `3px solid ${tag.color}30` }}
                    initial={{ opacity: 0, y: -20, scale: 0.8 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{ delay: i * 0.15, type: 'spring', stiffness: 120, damping: 14 }}
                  >
                    <span className="text-3xl text-white/70">{tag.key}:</span>
                    <span className="text-4xl font-mono font-semibold" style={{ color: tag.color }}>{tag.value}</span>
                  </motion.div>
                ))}
              </motion.div>

              {/* 화살표 */}
              <AnimatePresence>
                {p >= pi('arrows-flow') && (
                  <motion.div className="flex justify-center"
                    initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }}
                  >
                    <svg width="1200" height="100" viewBox="0 0 1200 100">
                      {AGENTS.map((agent, i) => {
                        const isTarget = agent.key === ROUTED;
                        const cx = 150 + i * 300;
                        return (
                          <motion.g key={agent.key}>
                            <motion.line x1="600" y1="0" x2={cx} y2="84"
                              stroke={isTarget ? agent.color : 'rgba(255,255,255,0.15)'}
                              strokeWidth={isTarget ? 5 : 3}
                              strokeDasharray={isTarget ? undefined : '12 8'}
                              initial={{ pathLength: 0, opacity: 0 }}
                              animate={{ pathLength: 1, opacity: 1 }}
                              transition={{ duration: 0.4, delay: i * 0.08 }}
                            />
                            <motion.polygon points={`${cx - 12},${70} ${cx},${95} ${cx + 12},${70}`}
                              fill={isTarget ? agent.color : 'rgba(255,255,255,0.15)'}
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
                  <motion.div className="flex gap-6" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }}>
                    {AGENTS.map((agent, i) => {
                      const isTarget = agent.key === ROUTED;
                      return (
                        <motion.div key={agent.key}
                          className="relative flex flex-col items-center gap-4 rounded-3xl px-8 py-8"
                          style={{
                            width: 280,
                            background: isRouted && isTarget ? `${agent.color}12` : 'rgba(255,255,255,0.03)',
                            border: `3px solid ${isRouted && isTarget ? `${agent.color}50` : 'rgba(255,255,255,0.08)'}`,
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
                          <span className="text-6xl">{agent.icon}</span>
                          <span className="text-3xl font-semibold text-center"
                            style={{ color: isRouted && isTarget ? agent.color : 'rgba(255,255,255,0.85)' }}
                          >{agent.label}</span>
                          <span className="text-xl text-white/60">{agent.desc}</span>

                          {/* SearchAgent 선택 시 adidas 이미지 */}
                          <AnimatePresence>
                            {isRouted && isTarget && agent.key === 'search' && (
                              <motion.img src="/adidas.png" alt="검색 결과"
                                className="mt-4 h-48 object-contain drop-shadow-2xl"
                                draggable={false}
                                initial={{ opacity: 0, scale: 0.7, y: 20 }}
                                animate={{ opacity: 1, scale: 1, y: 0 }}
                                transition={{ type: 'spring', stiffness: 150, damping: 15, delay: 0.5 }}
                              />
                            )}
                          </AnimatePresence>

                          <AnimatePresence>
                            {isRouted && isTarget && (
                              <motion.div className="absolute -top-5 -right-5 w-16 h-16 rounded-full flex items-center justify-center"
                                style={{ background: agent.color, boxShadow: `0 0 30px ${agent.color}60` }}
                                initial={{ scale: 0 }} animate={{ scale: 1 }}
                                transition={{ type: 'spring', stiffness: 200, damping: 12, delay: 0.3 }}
                              >
                                <svg width="30" height="30" viewBox="0 0 12 12" fill="none">
                                  <path d="M2.5 6L5 8.5L9.5 3.5" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                                </svg>
                              </motion.div>
                            )}
                          </AnimatePresence>

                          {isRouted && isTarget && (
                            <motion.div className="absolute inset-[-8px] rounded-3xl pointer-events-none"
                              style={{ border: `4px solid ${agent.color}` }}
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

        {/* ── 서치 에이전트 질문 ── */}
        <AnimatePresence>
          {showSearchQuestion && (
            <motion.div
              className="absolute inset-0 flex items-center justify-center"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.5 }}
            >
              <motion.span
                className="text-7xl text-white/80 font-medium"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2, duration: 0.5 }}
              >
                서치 에이전트는 어떻게 상품을 찾아올까?
              </motion.span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── 브랜드 로고들 ── */}
        <AnimatePresence>
          {showBrandLogos && (
            <motion.div
              className="absolute inset-0 flex items-center justify-center"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.5 }}
            >
              <div className="flex items-center gap-20">
                <motion.img
                  src="/wcon.png"
                  alt="W Concept"
                  className="h-60 object-contain"
                  draggable={false}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.2, duration: 0.4 }}
                />
                <motion.span
                  className="text-7xl text-white/40"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.35, duration: 0.3 }}
                >+</motion.span>
                <motion.img
                  src="/29.png"
                  alt="29CM"
                  className="h-60 object-contain"
                  draggable={false}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.4, duration: 0.4 }}
                />
                <motion.span
                  className="text-7xl text-white/40"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.55, duration: 0.3 }}
                >+</motion.span>
                <motion.img
                  src="/musin.png"
                  alt="Musinsa"
                  className="h-60 object-contain"
                  draggable={false}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.6, duration: 0.4 }}
                />
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── 하나로 합쳐짐 ── */}
        <AnimatePresence>
          {showBrandMerge && (
            <motion.div
              className="absolute inset-0 flex items-center justify-center"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.5 }}
            >
              <div className="relative flex items-center justify-center" style={{ width: 800, height: 400 }}>
                <motion.img
                  src="/wcon.png"
                  alt="W Concept"
                  className="h-48 object-contain absolute"
                  draggable={false}
                  initial={{ opacity: 1, x: -300 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.2, duration: 0.8, ease: 'easeInOut' }}
                />
                <motion.img
                  src="/29.png"
                  alt="29CM"
                  className="h-48 object-contain absolute"
                  draggable={false}
                  initial={{ opacity: 1, y: -200 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3, duration: 0.8, ease: 'easeInOut' }}
                />
                <motion.img
                  src="/musin.png"
                  alt="Musinsa"
                  className="h-48 object-contain absolute"
                  draggable={false}
                  initial={{ opacity: 1, x: 300 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.4, duration: 0.8, ease: 'easeInOut' }}
                />
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── 크롤링 데이터 ── */}
        <AnimatePresence>
          {showCrawlData && (
            <motion.div
              className="absolute inset-0 flex flex-col items-center justify-center gap-10"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.5 }}
            >
              <motion.div
                className="rounded-3xl px-16 py-12 flex flex-col items-center justify-center gap-4"
                style={{
                  background: 'rgba(255,255,255,0.05)',
                  border: '4px solid rgba(255,255,255,0.15)',
                }}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.2, type: 'spring', stiffness: 100, damping: 15 }}
              >
                <span className="text-4xl text-white/60">크롤링한 데이터</span>
                <span className="text-8xl text-white font-bold">147k</span>
              </motion.div>
              <motion.span
                className="text-5xl text-white/80 font-medium"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5, duration: 0.4 }}
              >
                약 14만 7천개의 상품 데이터!
              </motion.span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── DB 직접 조회 (Brute Force) ── */}
        <AnimatePresence>
          {showDbDirect && (
            <motion.div
              className="absolute inset-0 flex flex-col items-center justify-center gap-12"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.5 }}
            >
              {/* 상단 질문 */}
              <motion.span
                className="text-6xl text-white/80 font-medium"
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1, duration: 0.4 }}
              >
                만약 DB에서 직접 조회를 한다면..?
              </motion.span>

              {/* Django ↔ MySQL 박스 */}
              <div className="flex items-center gap-12">
                {/* Django 박스 */}
                <motion.div
                  className="rounded-3xl flex items-center justify-center"
                  style={{
                    background: 'rgba(255,255,255,0.03)',
                    border: '3px solid rgba(255,255,255,0.15)',
                    width: 280,
                    height: 280,
                  }}
                  initial={{ opacity: 0, x: -30 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.2, duration: 0.4 }}
                >
                  <img src="/django.png" alt="Django" className="h-40 object-contain" draggable={false} />
                </motion.div>

                {/* 양방향 화살표 */}
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.4, duration: 0.3 }}
                >
                  <svg width="140" height="60" viewBox="0 0 140 60">
                    <motion.line x1="10" y1="24" x2="110" y2="24" stroke="rgba(255,255,255,0.4)" strokeWidth="4"
                      initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ delay: 0.5, duration: 0.4 }} />
                    <motion.polygon points="100,12 130,24 100,36" fill="rgba(255,255,255,0.4)"
                      initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.8 }} />
                    <motion.line x1="130" y1="36" x2="30" y2="36" stroke="rgba(255,255,255,0.4)" strokeWidth="4"
                      initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ delay: 0.6, duration: 0.4 }} />
                    <motion.polygon points="40,24 10,36 40,48" fill="rgba(255,255,255,0.4)"
                      initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.9 }} />
                  </svg>
                </motion.div>

                {/* MySQL 박스 */}
                <motion.div
                  className="rounded-3xl flex flex-col items-center justify-center gap-4"
                  style={{
                    background: 'rgba(255,255,255,0.03)',
                    border: '3px solid rgba(255,255,255,0.15)',
                    width: 280,
                    height: 280,
                  }}
                  initial={{ opacity: 0, x: 30 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.3, duration: 0.4 }}
                >
                  <img src="/mysql.png" alt="MySQL" className="h-28 object-contain" draggable={false} />
                  <div className="flex flex-col items-center">
                    <span className="text-xl text-white/50">크롤링한 데이터</span>
                    <span className="text-5xl text-white font-bold">147k</span>
                  </div>
                </motion.div>
              </div>

              {/* 하단 설명 */}
              <motion.span
                className="text-4xl text-white/70"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.7, duration: 0.4 }}
              >
                Brute Force 알고리즘(O(n)) 채택 → <span className="text-red-400 font-semibold">147,000번</span>의 비교 연산 필요!
              </motion.span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── OpenSearch k-NN ── */}
        <AnimatePresence>
          {showOpensearchKnn && (
            <motion.div
              className="absolute inset-0 flex flex-col items-center justify-center gap-12"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.5 }}
            >
              {/* 상단 질문 */}
              <motion.span
                className="text-6xl text-white/80 font-medium"
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1, duration: 0.4 }}
              >
                OpenSearch k-NN 기술을 활용해 조회한다면..?
              </motion.span>

              {/* Django ↔ OpenSearch 박스 */}
              <div className="flex items-center gap-12">
                {/* Django 박스 */}
                <motion.div
                  className="rounded-3xl flex items-center justify-center"
                  style={{
                    background: 'rgba(255,255,255,0.03)',
                    border: '3px solid rgba(255,255,255,0.15)',
                    width: 280,
                    height: 280,
                  }}
                  initial={{ opacity: 0, x: -30 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.2, duration: 0.4 }}
                >
                  <img src="/django.png" alt="Django" className="h-40 object-contain" draggable={false} />
                </motion.div>

                {/* 양방향 화살표 */}
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.4, duration: 0.3 }}
                >
                  <svg width="140" height="60" viewBox="0 0 140 60">
                    <motion.line x1="10" y1="24" x2="110" y2="24" stroke="rgba(16,185,129,0.6)" strokeWidth="4"
                      initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ delay: 0.5, duration: 0.4 }} />
                    <motion.polygon points="100,12 130,24 100,36" fill="rgba(16,185,129,0.6)"
                      initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.8 }} />
                    <motion.line x1="130" y1="36" x2="30" y2="36" stroke="rgba(16,185,129,0.6)" strokeWidth="4"
                      initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ delay: 0.6, duration: 0.4 }} />
                    <motion.polygon points="40,24 10,36 40,48" fill="rgba(16,185,129,0.6)"
                      initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.9 }} />
                  </svg>
                </motion.div>

                {/* OpenSearch 박스 */}
                <motion.div
                  className="rounded-3xl flex flex-col items-center justify-center gap-4"
                  style={{
                    background: 'rgba(16,185,129,0.05)',
                    border: '3px solid rgba(16,185,129,0.3)',
                    width: 280,
                    height: 280,
                  }}
                  initial={{ opacity: 0, x: 30 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.3, duration: 0.4 }}
                >
                  <img src="/search.png" alt="OpenSearch" className="h-28 object-contain" draggable={false} />
                  <div className="flex flex-col items-center">
                    <span className="text-xl text-white/50">크롤링한 데이터</span>
                    <span className="text-5xl text-white font-bold">147k</span>
                  </div>
                </motion.div>
              </div>

              {/* 하단 설명 */}
              <motion.span
                className="text-4xl text-white/70"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.7, duration: 0.4 }}
              >
                HNSW 알고리즘(O(log n)) 채택 → <span className="text-emerald-400 font-semibold">약 17번</span>의 비교 연산 필요!
              </motion.span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── k-NN 한계 질문 ── */}
        <AnimatePresence>
          {showKnnQuestion && (
            <motion.div
              className="absolute inset-0 flex flex-col items-center justify-center gap-10"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.5 }}
            >
              <motion.span
                className="text-7xl text-white/80 font-medium"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2, duration: 0.5 }}
              >
                근데 k-NN 만으로 충분할까?
              </motion.span>
              <motion.span
                className="text-4xl text-white/50"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5, duration: 0.5 }}
              >
                실제로 단순 k-NN 알고리즘만을 사용하면 한계가 있는 건 사실!
              </motion.span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── 결과 인트로 ── */}
        <AnimatePresence>
          {showResultIntro && (
            <motion.div
              className="absolute inset-0 flex flex-col items-center justify-center gap-32"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.5 }}
            >
              {/* 결과 */}
              <motion.span
                className="text-7xl text-white/90 font-bold"
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1, duration: 0.4 }}
              >
                결과
              </motion.span>

              {/* 직접 테스트한 정량적 지표 */}
              <motion.span
                className="text-5xl text-white/60"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4, duration: 0.4 }}
              >
                직접 테스트한 정량적 지표
              </motion.span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── 해결책: 하이브리드 검색 ── */}
        <AnimatePresence>
          {showHybridSearch && (
            <motion.div
              className="absolute inset-0 flex flex-col items-center justify-center gap-14"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.5 }}
            >
              {/* 제목 */}
              <motion.span
                className="text-6xl text-white/90 font-bold"
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1, duration: 0.4 }}
              >
                해결책 : 하이브리드 검색
              </motion.span>

              {/* 두 개의 박스 비교 */}
              <div className="flex items-center gap-16">
                {/* 기존 방식 */}
                <motion.div
                  className="rounded-3xl p-8 flex flex-col items-center justify-between"
                  style={{
                    background: 'rgba(255,255,255,0.03)',
                    border: '3px solid rgba(255,255,255,0.15)',
                    width: 460,
                    height: 380,
                  }}
                  initial={{ opacity: 0, x: -30 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.2, duration: 0.4 }}
                >
                  <span className="text-3xl text-white/50">기존</span>

                  <div className="flex items-center gap-6">
                    {/* Vector 박스 */}
                    <div
                      className="rounded-2xl px-8 py-6 flex flex-col items-center gap-2"
                      style={{ background: 'rgba(255,255,255,0.05)', border: '3px solid rgba(255,255,255,0.2)' }}
                    >
                      <span className="text-2xl text-white/80 font-semibold">Vector</span>
                      <span className="text-4xl">🖼️</span>
                    </div>

                    {/* 화살표 */}
                    <span className="text-4xl text-white/40">→</span>

                    {/* OpenSearch DB 박스 */}
                    <div
                      className="rounded-2xl px-6 py-5 flex flex-col items-center gap-2"
                      style={{ background: 'rgba(255,255,255,0.05)', border: '3px solid rgba(255,255,255,0.2)' }}
                    >
                      <img src="/search.png" alt="OpenSearch" className="h-12 object-contain" draggable={false} />
                      <span className="text-xl text-white/70 font-bold">DB</span>
                    </div>
                  </div>

                  {/* X 마크 */}
                  <motion.span
                    className="text-5xl text-red-500 font-bold"
                    initial={{ opacity: 0, scale: 0.5 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.5, type: 'spring', stiffness: 200 }}
                  >
                    ✕
                  </motion.span>
                </motion.div>

                {/* 하이브리드 방식 */}
                <motion.div
                  className="rounded-3xl p-8 flex flex-col items-center justify-between"
                  style={{
                    background: 'rgba(16,185,129,0.05)',
                    border: '3px solid rgba(16,185,129,0.3)',
                    width: 460,
                    height: 380,
                  }}
                  initial={{ opacity: 0, x: 30 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.3, duration: 0.4 }}
                >
                  <span className="text-3xl text-emerald-400/80">하이브리드</span>

                  <div className="flex items-center gap-4">
                    {/* Vector, Color, Brand 박스들 */}
                    <div className="flex flex-col gap-2">
                      <div
                        className="rounded-xl px-4 py-2 flex items-center gap-2"
                        style={{ background: 'rgba(255,255,255,0.05)', border: '2px solid rgba(255,255,255,0.2)' }}
                      >
                        <span className="text-lg text-white/80 font-semibold">Vector</span>
                        <span className="text-lg">🖼️</span>
                      </div>
                      <div
                        className="rounded-xl px-4 py-2 flex items-center gap-2"
                        style={{ background: 'rgba(255,255,255,0.05)', border: '2px solid rgba(255,255,255,0.2)' }}
                      >
                        <span className="text-lg text-white/80 font-semibold">color</span>
                        <span className="text-lg">🎨</span>
                      </div>
                      <div
                        className="rounded-xl px-4 py-2 flex items-center gap-2"
                        style={{ background: 'rgba(255,255,255,0.05)', border: '2px solid rgba(255,255,255,0.2)' }}
                      >
                        <span className="text-lg text-white/80 font-semibold">brand</span>
                        <span className="text-lg">🏷️</span>
                      </div>
                    </div>

                    {/* 중괄호 */}
                    <span className="text-6xl text-white/30 font-thin">{'}'}</span>

                    {/* 화살표 */}
                    <span className="text-4xl text-emerald-400/60">→</span>

                    {/* OpenSearch DB 박스 */}
                    <div
                      className="rounded-2xl px-6 py-5 flex flex-col items-center gap-2"
                      style={{ background: 'rgba(16,185,129,0.1)', border: '3px solid rgba(16,185,129,0.3)' }}
                    >
                      <img src="/search.png" alt="OpenSearch" className="h-12 object-contain" draggable={false} />
                      <span className="text-xl text-emerald-400 font-bold">DB</span>
                    </div>
                  </div>

                  {/* 체크 마크 */}
                  <motion.span
                    className="text-5xl text-emerald-500 font-bold"
                    initial={{ opacity: 0, scale: 0.5 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.6, type: 'spring', stiffness: 200 }}
                  >
                    ✓
                  </motion.span>
                </motion.div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── 이미지 벡터 검색의 한계 ── */}
        <AnimatePresence>
          {showKnnLimit && (
            <motion.div
              className="absolute inset-0 flex flex-col items-center justify-center"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.5 }}
            >
              {/* 제목 */}
              <motion.span
                className="text-6xl text-white/90 font-bold"
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1, duration: 0.4 }}
              >
                이미지 벡터 검색의 한계
              </motion.span>

              {/* 상단 두 개의 예시 */}
              <motion.div
                className="flex items-start gap-24"
                animate={{ marginTop: isKnnLimitExpanded ? 40 : 48, marginBottom: isKnnLimitExpanded ? 0 : 48 }}
                transition={{ duration: 0.5, ease: 'easeInOut' }}
              >
                {/* 같은 상품, 다른 각도 */}
                <motion.div
                  className="flex flex-col items-center gap-6"
                  initial={{ opacity: 0, x: -30 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.2, duration: 0.4 }}
                >
                  <div className="flex items-center gap-6">
                    <div className="rounded-2xl p-4" style={{ background: 'rgba(168,85,247,0.1)', border: '3px solid rgba(168,85,247,0.3)' }}>
                      <img src="/adidasyellowup.png" alt="Yellow Up" className="h-40 w-40 object-contain" draggable={false} />
                    </div>
                    <span className="text-5xl text-purple-400 font-bold">≠</span>
                    <div className="rounded-2xl p-4" style={{ background: 'rgba(168,85,247,0.1)', border: '3px solid rgba(168,85,247,0.3)' }}>
                      <img src="/adidasyellowdown.png" alt="Yellow Down" className="h-40 w-40 object-contain" draggable={false} />
                    </div>
                  </div>
                  <span className="text-2xl text-white/60">같은 상품, 다른 각도 → 다른 벡터</span>
                </motion.div>

                {/* 같은 상품, 다른 조명 */}
                <motion.div
                  className="flex flex-col items-center gap-6"
                  initial={{ opacity: 0, x: 30 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.3, duration: 0.4 }}
                >
                  <div className="flex items-center gap-6">
                    <div className="rounded-2xl p-4" style={{ background: 'rgba(251,191,36,0.1)', border: '3px solid rgba(251,191,36,0.3)' }}>
                      <img src="/adidasdarklight.png" alt="Dark Light" className="h-40 w-40 object-contain" draggable={false} />
                    </div>
                    <span className="text-5xl text-amber-400 font-bold">≠</span>
                    <div className="rounded-2xl p-4" style={{ background: 'rgba(251,191,36,0.1)', border: '3px solid rgba(251,191,36,0.3)' }}>
                      <img src="/adidaslight.png" alt="Light" className="h-40 w-40 object-contain" draggable={false} />
                    </div>
                  </div>
                  <span className="text-2xl text-white/60">같은 상품, 다른 조명 → 다른 벡터</span>
                </motion.div>
              </motion.div>

              {/* 중간 텍스트 - 확장 시 나타남 */}
              <AnimatePresence>
                {isKnnLimitExpanded && (
                  <motion.div
                    className="flex flex-col items-center gap-3 my-10"
                    initial={{ opacity: 0, height: 0, scale: 0.8 }}
                    animate={{ opacity: 1, height: 'auto', scale: 1 }}
                    exit={{ opacity: 0, height: 0, scale: 0.8 }}
                    transition={{ duration: 0.5, ease: 'easeOut' }}
                  >
                    <span className="text-5xl text-red-400 font-bold">전혀 다른 상품이 매칭되거나, 같은 상품도 유사도가 떨어지는</span>
                    <span className="text-6xl text-red-500 font-black drop-shadow-lg" style={{ textShadow: '0 0 30px rgba(239,68,68,0.5)' }}>미스 매치 발생!</span>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* 하단 예시: 같은 신발 카테고리, 완전히 다른 벡터 */}
              <motion.div
                className="flex flex-col items-center gap-6"
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0, marginTop: isKnnLimitExpanded ? 0 : 0 }}
                transition={{ delay: 0.5, duration: 0.4 }}
              >
                <div className="flex items-center gap-6">
                  <div className="rounded-2xl p-4" style={{ background: 'rgba(59,130,246,0.1)', border: '3px solid rgba(59,130,246,0.3)' }}>
                    <img src="/adidasyellowdown.png" alt="Yellow Down" className="h-40 w-40 object-contain" draggable={false} />
                  </div>
                  <span className="text-5xl text-blue-400 font-bold">≠</span>
                  <div className="rounded-2xl p-4" style={{ background: 'rgba(59,130,246,0.1)', border: '3px solid rgba(59,130,246,0.3)' }}>
                    <img src="/match_shoe.png" alt="Match Shoe" className="h-40 w-40 object-contain" draggable={false} />
                  </div>
                  <span className="text-5xl text-blue-400 font-bold">≠</span>
                  <div className="rounded-2xl p-4" style={{ background: 'rgba(59,130,246,0.1)', border: '3px solid rgba(59,130,246,0.3)' }}>
                    <img src="/adidaslight.png" alt="Adidas Light" className="h-40 w-40 object-contain" draggable={false} />
                  </div>
                </div>
                <span className="text-2xl text-white/60">같은 "신발" 카테고리 → 완전히 다른 벡터</span>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

      </div>

    </div>
  );
}
