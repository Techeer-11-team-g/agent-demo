import { motion, AnimatePresence } from 'framer-motion';
import { useState, useEffect, useCallback } from 'react';
import { AgentOrb } from './AgentOrb';

type Phase = 'input-appear' | 'intent-detect' | 'wrong-intent' | 'question' | 'langchain-openai' | 'orchestrator-empty' | 'orchestrator' | 'orchestrator-focus' | 'orchestrator-parse' | 'agent-routing';

const PHASES: Phase[] = ['input-appear', 'intent-detect', 'wrong-intent', 'question', 'langchain-openai', 'orchestrator-empty', 'orchestrator', 'orchestrator-focus', 'orchestrator-parse', 'agent-routing'];

const PHASE_DESC: Record<Phase, string> = {
  'input-appear': '사용자 입력',
  'intent-detect': '의도 파악',
  'wrong-intent': '잘못된 처리',
  'question': '',
  'langchain-openai': 'LangChain + OpenAI',
  'orchestrator-empty': '',
  'orchestrator': '메인 오케스트레이터',
  'orchestrator-focus': '메인 오케스트레이터',
  'orchestrator-parse': '의도 파싱',
  'agent-routing': '서브에이전트 라우팅',
};

export function PipelineFlow({ onComplete, onPhaseChange }: { onComplete?: () => void; onPhaseChange?: (desc: string) => void }) {
  const [phaseIndex, setPhaseIndex] = useState(0);

  const advance = useCallback(() => {
    setPhaseIndex(prev => {
      const next = prev + 1;
      if (next >= PHASES.length) {
        onComplete?.();
        return prev;
      }
      return next;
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

  useEffect(() => {
    onPhaseChange?.(PHASE_DESC[phase]);
  }, [phase, onPhaseChange]);

  const showIntentDetect = phase === 'intent-detect';
  const showWrongIntent = phase === 'wrong-intent';
  const showQuestion = phase === 'question';
  const showLangchainOpenai = phase === 'langchain-openai';
  const showOrchestratorEmpty = phase === 'orchestrator-empty';
  const showOrchestrator = phase === 'orchestrator' || phase === 'orchestrator-focus';
  const showOrchestratorFocus = phase === 'orchestrator-focus';
  const showOrchestratorParse = phase === 'orchestrator-parse';
  const showAgentRouting = phase === 'agent-routing';
  const showMainFlow = phase === 'input-appear' || phase === 'intent-detect' || phase === 'wrong-intent';

  return (
    <div className="w-full h-full flex items-center justify-center relative overflow-hidden">
      <div className="absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage: 'radial-gradient(circle, rgba(255,255,255,0.3) 1px, transparent 1px)',
          backgroundSize: '48px 48px',
        }}
      />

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

      {/* Phase 5: 랭체인 + 오픈AI */}
      <AnimatePresence>
        {showLangchainOpenai && (
          <motion.div
            className="absolute inset-0 flex items-center justify-center gap-16"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
          >
            {/* 랭체인 원 */}
            <motion.div
              className="w-64 h-64 rounded-full flex items-center justify-center"
              style={{
                border: '2px solid rgba(255,255,255,0.3)',
                background: 'rgba(255,255,255,0.05)',
              }}
              initial={{ opacity: 0, x: -50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2, duration: 0.5 }}
            >
              <span className="text-3xl text-white/80 font-medium">랭체인</span>
            </motion.div>

            {/* + 기호 */}
            <motion.span
              className="text-6xl text-white/60 font-bold"
              initial={{ opacity: 0, scale: 0.5 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.4, duration: 0.4 }}
            >
              +
            </motion.span>

            {/* 오픈AI 원 */}
            <motion.div
              className="w-64 h-64 rounded-full flex items-center justify-center"
              style={{
                border: '2px solid rgba(255,255,255,0.3)',
                background: 'rgba(255,255,255,0.05)',
              }}
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2, duration: 0.5 }}
            >
              <span className="text-3xl text-white/80 font-medium">오픈 AI</span>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Phase 6: 빈 오케스트라 박스 */}
      <AnimatePresence>
        {showOrchestratorEmpty && (
          <motion.div
            className="absolute inset-0 flex flex-col items-center justify-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
          >
            {/* 빈 오케스트라 박스 */}
            <motion.div
              className="rounded-3xl flex items-center justify-center"
              style={{
                width: 700,
                height: 450,
                border: '2px solid rgba(255,255,255,0.2)',
                background: 'rgba(255,255,255,0.02)',
              }}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 0.3, scale: 1 }}
              transition={{ delay: 0.2, type: 'spring', stiffness: 100, damping: 15 }}
            >
              <span className="text-4xl text-white/30 font-medium">메인 오케스트라</span>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Phase 7-8: 메인 오케스트레이터 */}
      <AnimatePresence>
        {showOrchestrator && (
          <motion.div
            className="absolute inset-0 flex flex-col items-center justify-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
          >
            {/* 메인 오케스트라 박스 */}
            <motion.div
              className="rounded-3xl flex flex-col items-center p-8 relative"
              style={{
                width: 700,
                border: '2px solid rgba(255,255,255,0.3)',
                background: 'rgba(255,255,255,0.03)',
              }}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: showOrchestratorFocus ? 0.2 : 1, scale: 1 }}
              transition={{ delay: 0.2, type: 'spring', stiffness: 100, damping: 15 }}
            >
              {/* 타이틀 */}
              <span className="text-3xl text-white/80 font-medium mb-8">메인 오케스트라</span>

              {/* 랭체인 + 오픈AI 원 */}
              <div className="flex items-center gap-8 mb-10">
                <motion.div
                  className="w-32 h-32 rounded-full flex items-center justify-center"
                  style={{ border: '2px solid rgba(255,255,255,0.25)', background: 'rgba(255,255,255,0.05)' }}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.4, duration: 0.4 }}
                >
                  <span className="text-xl text-white/70">랭체인</span>
                </motion.div>

                <motion.div
                  className="w-32 h-32 rounded-full flex flex-col items-center justify-center"
                  style={{ border: '2px solid rgba(255,255,255,0.25)', background: 'rgba(255,255,255,0.05)' }}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.5, duration: 0.4 }}
                >
                  <span className="text-xl text-white/70">오픈</span>
                  <span className="text-xl text-white/70">AI</span>
                </motion.div>
              </div>

              {/* Prompt → LLM → Parser 체인 */}
              <motion.div
                className="flex items-stretch gap-4"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6, duration: 0.5 }}
              >
                {/* Prompt */}
                <div className="flex flex-col items-center gap-3 rounded-2xl p-5"
                  style={{ width: 160, background: 'rgba(0,0,0,0.4)', border: '1px solid rgba(255,255,255,0.1)' }}
                >
                  <span className="text-lg text-white/80 font-semibold">Prompt</span>
                  <div className="rounded-xl px-4 py-3" style={{ background: 'rgba(245,158,11,0.15)', border: '1px solid rgba(245,158,11,0.3)' }}>
                    <span className="text-sm text-amber-400/80 text-center block leading-relaxed">
                      "패션<br/>어시스턴트<br/>입니다"
                    </span>
                  </div>
                </div>

                {/* 화살표 */}
                <div className="flex items-center">
                  <span className="text-2xl text-white/30">→</span>
                </div>

                {/* LLM */}
                <div className="flex flex-col items-center gap-3 rounded-2xl p-5"
                  style={{ width: 160, background: 'rgba(0,0,0,0.4)', border: '1px solid rgba(255,255,255,0.1)' }}
                >
                  <span className="text-lg text-white/80 font-semibold">LLM</span>
                  <span className="text-sm text-white/50">(GPT-4o)</span>
                  <div className="rounded-xl px-4 py-3" style={{ background: 'rgba(59,130,246,0.15)', border: '1px solid rgba(59,130,246,0.3)' }}>
                    <span className="text-sm text-blue-400/90 text-center block">
                      Function<br/>Calling
                    </span>
                  </div>
                </div>

                {/* 화살표 */}
                <div className="flex items-center">
                  <span className="text-2xl text-white/30">→</span>
                </div>

                {/* Parser */}
                <div className="flex flex-col items-center gap-3 rounded-2xl p-5"
                  style={{ width: 160, background: 'rgba(0,0,0,0.4)', border: '1px solid rgba(255,255,255,0.1)' }}
                >
                  <span className="text-lg text-white/80 font-semibold">Parser</span>
                  <span className="text-sm text-white/50">(Pydantic)</span>
                  <div className="rounded-xl px-4 py-3" style={{ background: 'rgba(168,85,247,0.15)', border: '1px solid rgba(168,85,247,0.3)' }}>
                    <span className="text-sm text-purple-400/90 text-center block">
                      JSON →<br/>객체변환
                    </span>
                  </div>
                </div>
              </motion.div>
            </motion.div>

            {/* Focus 상태: 가운데 메인 오케스트라 텍스트 */}
            <AnimatePresence>
              {showOrchestratorFocus && (
                <motion.div
                  className="absolute inset-0 flex items-center justify-center pointer-events-none"
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ delay: 0.3, type: 'spring', stiffness: 100, damping: 15 }}
                >
                  <span className="text-5xl text-white font-bold">메인 오케스트라</span>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Phase 9: 오케스트레이터 파싱 */}
      <AnimatePresence>
        {showOrchestratorParse && (
          <motion.div
            className="absolute inset-0 flex items-center justify-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
          >
            {/* 왼쪽: 사용자 입력들 */}
            <motion.div
              className="absolute left-16 flex flex-col gap-3"
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2, duration: 0.5 }}
            >
              {['안녕?', '장바구니에 담아줘', '운동화 찾아줘', '가상피팅 해줘'].map((text, i) => (
                <motion.div
                  key={text}
                  className="rounded-2xl px-5 py-3"
                  style={{
                    background: text === '운동화 찾아줘'
                      ? 'rgba(59,130,246,0.25)'
                      : 'rgba(255,255,255,0.05)',
                    border: text === '운동화 찾아줘'
                      ? '2px solid rgba(59,130,246,0.5)'
                      : '1px solid rgba(255,255,255,0.1)',
                    boxShadow: text === '운동화 찾아줘'
                      ? '0 0 20px rgba(59,130,246,0.3)'
                      : 'none',
                  }}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: text === '운동화 찾아줘' ? 1 : 0.4, x: 0 }}
                  transition={{ delay: 0.3 + i * 0.1, duration: 0.4 }}
                >
                  <span className={`text-lg ${text === '운동화 찾아줘' ? 'text-blue-300 font-semibold' : 'text-white/50'}`}>
                    "{text}"
                  </span>
                </motion.div>
              ))}
            </motion.div>

            {/* 이동하는 "운동화 찾아줘" 복제 */}
            <motion.div
              className="absolute rounded-2xl px-5 py-3 z-10 pointer-events-none"
              style={{
                background: 'rgba(59,130,246,0.35)',
                border: '2px solid rgba(59,130,246,0.6)',
                boxShadow: '0 0 30px rgba(59,130,246,0.5)',
                left: 64,
                top: '50%',
              }}
              initial={{ opacity: 0, x: 0, y: 24, scale: 1 }}
              animate={{ opacity: [0, 1, 1, 0], x: 300, y: -20, scale: 0.8 }}
              transition={{
                delay: 1.5,
                duration: 2.0,
                ease: [0.4, 0, 0.2, 1],
                opacity: { delay: 1.5, duration: 2.0, times: [0, 0.1, 0.85, 1] }
              }}
            >
              <span className="text-lg text-blue-300 font-semibold">"운동화 찾아줘"</span>
            </motion.div>

            {/* 가운데: 메인 오케스트레이터 박스 (7번과 동일) */}
            <motion.div
              className="rounded-3xl flex flex-col items-center p-6 relative"
              style={{
                width: 580,
                border: '2px solid rgba(255,255,255,0.3)',
                background: 'rgba(255,255,255,0.03)',
              }}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.3, type: 'spring', stiffness: 100, damping: 15 }}
            >
              {/* 타이틀 */}
              <span className="text-2xl text-white/80 font-medium mb-5">메인 오케스트라</span>

              {/* 랭체인 + 오픈AI 원 */}
              <div className="flex items-center gap-6 mb-6">
                <motion.div
                  className="w-24 h-24 rounded-full flex items-center justify-center"
                  style={{ border: '2px solid rgba(255,255,255,0.25)', background: 'rgba(255,255,255,0.05)' }}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.5, duration: 0.4 }}
                >
                  <span className="text-base text-white/70">랭체인</span>
                </motion.div>

                <motion.div
                  className="w-24 h-24 rounded-full flex flex-col items-center justify-center"
                  style={{ border: '2px solid rgba(255,255,255,0.25)', background: 'rgba(255,255,255,0.05)' }}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.6, duration: 0.4 }}
                >
                  <span className="text-base text-white/70">오픈</span>
                  <span className="text-base text-white/70">AI</span>
                </motion.div>
              </div>

              {/* Prompt → LLM → Parser 체인 */}
              <motion.div
                className="flex items-stretch gap-3"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.7, duration: 0.5 }}
              >
                {/* Prompt */}
                <div className="flex flex-col items-center gap-2 rounded-xl p-3"
                  style={{ width: 130, background: 'rgba(0,0,0,0.4)', border: '1px solid rgba(255,255,255,0.1)' }}
                >
                  <span className="text-sm text-white/80 font-semibold">Prompt</span>
                  <div className="rounded-lg px-3 py-2" style={{ background: 'rgba(245,158,11,0.15)', border: '1px solid rgba(245,158,11,0.3)' }}>
                    <span className="text-xs text-amber-400/80 text-center block leading-relaxed">
                      "패션<br/>어시스턴트"
                    </span>
                  </div>
                </div>

                {/* 화살표 */}
                <div className="flex items-center">
                  <span className="text-xl text-white/30">→</span>
                </div>

                {/* LLM */}
                <div className="flex flex-col items-center gap-2 rounded-xl p-3"
                  style={{ width: 130, background: 'rgba(0,0,0,0.4)', border: '1px solid rgba(255,255,255,0.1)' }}
                >
                  <span className="text-sm text-white/80 font-semibold">LLM</span>
                  <span className="text-xs text-white/50">(GPT-4o)</span>
                  <div className="rounded-lg px-3 py-2" style={{ background: 'rgba(59,130,246,0.15)', border: '1px solid rgba(59,130,246,0.3)' }}>
                    <span className="text-xs text-blue-400/90 text-center block">
                      Function<br/>Calling
                    </span>
                  </div>
                </div>

                {/* 화살표 */}
                <div className="flex items-center">
                  <span className="text-xl text-white/30">→</span>
                </div>

                {/* Parser */}
                <div className="flex flex-col items-center gap-2 rounded-xl p-3"
                  style={{ width: 130, background: 'rgba(0,0,0,0.4)', border: '1px solid rgba(255,255,255,0.1)' }}
                >
                  <span className="text-sm text-white/80 font-semibold">Parser</span>
                  <span className="text-xs text-white/50">(Pydantic)</span>
                  <div className="rounded-lg px-3 py-2" style={{ background: 'rgba(168,85,247,0.15)', border: '1px solid rgba(168,85,247,0.3)' }}>
                    <span className="text-xs text-purple-400/90 text-center block">
                      JSON →<br/>객체변환
                    </span>
                  </div>
                </div>
              </motion.div>
            </motion.div>

            {/* 오른쪽: 파싱 결과 */}
            <motion.div
              className="absolute right-16 flex flex-col gap-2"
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 5.0, duration: 0.6, ease: "easeOut" }}
            >
              <span className="text-base text-white/60 font-medium mb-1">파싱결과</span>
              <motion.div
                className="rounded-2xl p-4"
                style={{
                  background: 'rgba(0,0,0,0.5)',
                  border: '1px solid rgba(168,85,247,0.4)',
                  boxShadow: '0 0 20px rgba(168,85,247,0.2)',
                  fontFamily: 'monospace',
                }}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 5.2, duration: 0.5, ease: "easeOut" }}
              >
                <pre className="text-xs text-purple-300/90 leading-relaxed">
{`{
  "intent": "상품검색",
  "sub_intent": "운동화",
  "search_params": {
    "category": "신발",
    "type": "운동화"
  },
  "references": [],
  "confidence": 0.95
}`}
                </pre>
              </motion.div>
            </motion.div>

            {/* 나가는 결과 애니메이션 */}
            <motion.div
              className="absolute rounded-xl px-3 py-2 z-10 pointer-events-none"
              style={{
                background: 'rgba(168,85,247,0.3)',
                border: '1px solid rgba(168,85,247,0.5)',
                boxShadow: '0 0 20px rgba(168,85,247,0.4)',
                fontFamily: 'monospace',
              }}
              initial={{ opacity: 0, x: 120, y: 0, scale: 0.8 }}
              animate={{ opacity: [0, 1, 1, 0], x: 380, scale: 1 }}
              transition={{
                delay: 3.5,
                duration: 2.0,
                ease: [0.4, 0, 0.2, 1],
                opacity: { delay: 3.5, duration: 2.0, times: [0, 0.1, 0.85, 1] }
              }}
            >
              <span className="text-xs text-purple-300">{"{ intent: 상품검색 }"}</span>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Phase 10: 에이전트 라우팅 */}
      <AnimatePresence>
        {showAgentRouting && (
          <motion.div
            className="absolute inset-0 flex items-center justify-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
          >
            {/* 왼쪽: 메인 오케스트레이터 (축소) */}
            <motion.div
              className="absolute left-12 rounded-3xl flex flex-col items-center p-5"
              style={{
                width: 320,
                border: '2px solid rgba(255,255,255,0.2)',
                background: 'rgba(255,255,255,0.03)',
              }}
              initial={{ opacity: 0, x: 100 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2, duration: 0.6, ease: "easeOut" }}
            >
              <span className="text-xl text-white/80 font-medium mb-4">오케스트라</span>

              {/* 랭체인 + 오픈AI 원 (작게) */}
              <div className="flex items-center gap-4 mb-4">
                <div
                  className="w-16 h-16 rounded-full flex items-center justify-center"
                  style={{ border: '1px solid rgba(255,255,255,0.2)', background: 'rgba(255,255,255,0.05)' }}
                >
                  <span className="text-xs text-white/60">랭체인</span>
                </div>
                <div
                  className="w-16 h-16 rounded-full flex flex-col items-center justify-center"
                  style={{ border: '1px solid rgba(255,255,255,0.2)', background: 'rgba(255,255,255,0.05)' }}
                >
                  <span className="text-xs text-white/60">오픈</span>
                  <span className="text-xs text-white/60">AI</span>
                </div>
              </div>

              {/* Prompt → LLM → Parser (간략화) */}
              <div className="flex items-center gap-2">
                <div className="rounded-lg px-3 py-2" style={{ background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.1)' }}>
                  <span className="text-xs text-white/60">Prompt</span>
                </div>
                <span className="text-sm text-white/30">→</span>
                <div className="rounded-lg px-3 py-2" style={{ background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.1)' }}>
                  <span className="text-xs text-white/60">LLM</span>
                </div>
                <span className="text-sm text-white/30">→</span>
                <div className="rounded-lg px-3 py-2" style={{ background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.1)' }}>
                  <span className="text-xs text-white/60">Parser</span>
                </div>
              </div>
            </motion.div>

            {/* 가운데: 파싱 결과 (intent 강조) - 고정 위치 */}
            <motion.div
              className="flex flex-col gap-2"
              style={{ marginLeft: 80 }}
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.4, duration: 0.6, ease: "easeOut" }}
            >
              <span className="text-sm text-white/50 font-medium">의도</span>
              <div
                className="rounded-2xl p-4"
                style={{
                  background: 'rgba(0,0,0,0.5)',
                  border: '2px solid rgba(59,130,246,0.5)',
                  boxShadow: '0 0 25px rgba(59,130,246,0.3)',
                  fontFamily: 'monospace',
                }}
              >
                <span className="text-lg text-blue-400 font-semibold">"상품검색"</span>
              </div>
            </motion.div>

            {/* 이동하는 의도 */}
            <motion.div
              className="absolute rounded-2xl px-4 py-2 z-10 pointer-events-none"
              style={{
                background: 'rgba(59,130,246,0.35)',
                border: '2px solid rgba(59,130,246,0.6)',
                boxShadow: '0 0 30px rgba(59,130,246,0.5)',
                left: '50%',
                top: '50%',
                marginLeft: 40,
                marginTop: -20,
              }}
              initial={{ opacity: 0, x: 0, y: 0 }}
              animate={{
                opacity: [0, 1, 1, 0],
                x: 350,
                y: -100
              }}
              transition={{
                delay: 1.5,
                duration: 2.0,
                ease: [0.4, 0, 0.2, 1],
                opacity: { times: [0, 0.1, 0.9, 1], duration: 2.0 }
              }}
            >
              <span className="text-base text-blue-300 font-semibold">"상품검색"</span>
            </motion.div>

            {/* 연결선: 의도 → 검색 에이전트 */}
            <motion.svg
              className="absolute pointer-events-none"
              style={{
                left: '50%',
                top: '50%',
                marginLeft: 120,
                marginTop: -60,
                width: 300,
                height: 80,
              }}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 3.5, duration: 0.5 }}
            >
              <motion.line
                x1="0"
                y1="50"
                x2="240"
                y2="10"
                stroke="rgba(59,130,246,0.5)"
                strokeWidth="2"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ delay: 3.5, duration: 0.6, ease: "easeOut" }}
              />
            </motion.svg>

            {/* 오른쪽: 서브 에이전트들 */}
            <motion.div
              className="absolute right-16 flex flex-col gap-4"
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.6, duration: 0.6, ease: "easeOut" }}
            >
              <div className="text-center mb-2">
                <motion.span
                  className="text-lg text-white/60 font-medium"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.8, duration: 0.4 }}
                >
                  의도에 맞게 분류!
                </motion.span>
                <motion.p
                  className="text-sm text-white/40 mt-1"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.9, duration: 0.4 }}
                >
                  서브에이전트
                </motion.p>
              </div>

              {/* 검색 에이전트 (하이라이트) */}
              <motion.div
                className="rounded-2xl px-8 py-4 text-center relative"
                style={{
                  background: 'rgba(59,130,246,0.2)',
                  border: '2px solid rgba(59,130,246,0.5)',
                }}
                initial={{ opacity: 0, y: 10, boxShadow: '0 0 0px rgba(59,130,246,0)' }}
                animate={{
                  opacity: 1,
                  y: 0,
                  boxShadow: [
                    '0 0 0px rgba(59,130,246,0)',
                    '0 0 0px rgba(59,130,246,0)',
                    '0 0 40px rgba(59,130,246,0.6)',
                    '0 0 25px rgba(59,130,246,0.4)'
                  ]
                }}
                transition={{
                  delay: 1.0,
                  duration: 2.5,
                  boxShadow: { delay: 1.0, duration: 2.5, times: [0, 0.5, 0.7, 1] }
                }}
              >
                <span className="text-lg text-blue-300 font-semibold">검색 에이전트</span>
              </motion.div>

              {/* 커머스 에이전트 */}
              <motion.div
                className="rounded-2xl px-8 py-4 text-center"
                style={{
                  background: 'rgba(255,255,255,0.05)',
                  border: '1px solid rgba(255,255,255,0.15)',
                }}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 0.5, y: 0 }}
                transition={{ delay: 1.1, duration: 0.4 }}
              >
                <span className="text-lg text-white/50">커머스 에이전트</span>
              </motion.div>

              {/* 피팅 에이전트 */}
              <motion.div
                className="rounded-2xl px-8 py-4 text-center"
                style={{
                  background: 'rgba(255,255,255,0.05)',
                  border: '1px solid rgba(255,255,255,0.15)',
                }}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 0.5, y: 0 }}
                transition={{ delay: 1.2, duration: 0.4 }}
              >
                <span className="text-lg text-white/50">피팅 에이전트</span>
              </motion.div>

              {/* 일반 에이전트 */}
              <motion.div
                className="rounded-2xl px-8 py-4 text-center"
                style={{
                  background: 'rgba(255,255,255,0.05)',
                  border: '1px solid rgba(255,255,255,0.15)',
                }}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 0.5, y: 0 }}
                transition={{ delay: 1.3, duration: 0.4 }}
              >
                <span className="text-lg text-white/50">일반 에이전트</span>
              </motion.div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 메인 레이아웃 - flex로 가운데 정렬 */}
      <AnimatePresence>
      {showMainFlow && (
      <motion.div
        className="flex items-center gap-12"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.4 }}
      >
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
          {/* Agent Orb */}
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
    </div>
  );
}
