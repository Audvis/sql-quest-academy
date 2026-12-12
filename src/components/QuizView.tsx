import { useState } from 'react';
import { CheckCircle2, ChevronRight, RotateCcw, XCircle } from 'lucide-react';
import { QUIZ_QUESTIONS } from '../data/quizzesAndAchievements';

interface QuizViewProps {
  completedQuizIds: string[];
  onQuizCorrect: (quizId: string, xpReward: number) => void;
}

export function QuizView({ completedQuizIds, onQuizCorrect }: QuizViewProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [sessionScore, setSessionScore] = useState(0);

  const question = QUIZ_QUESTIONS[currentIndex];
  const isAnswered = selectedOption !== null;
  const isCorrect = selectedOption === question.correctIndex;
  const alreadyCompleted = completedQuizIds.includes(question.id);

  const handleSelect = (idx: number) => {
    if (isAnswered) return;
    setSelectedOption(idx);
    if (idx === question.correctIndex) {
      setSessionScore((s) => s + 1);
      onQuizCorrect(question.id, question.xpReward);
    }
  };

  const handleNext = () => {
    setSelectedOption(null);
    setCurrentIndex((prev) => (prev + 1) % QUIZ_QUESTIONS.length);
  };

  const handleRestart = () => {
    setSelectedOption(null);
    setCurrentIndex(0);
    setSessionScore(0);
  };

  return (
    <div className="bg-workbench-grid min-h-[calc(100vh-52px)] px-4 py-10 sm:px-6">
      <div className="mx-auto max-w-2xl">
        {/* Header */}
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-[#1F2530] pb-5">
          <div>
            <div className="font-mono text-[10px] uppercase tracking-widest text-[#C6F135]">
              Evaluación Rápida
            </div>
            <h1 className="mt-1 font-display text-2xl font-bold text-[#F2F4F8]">Reto Relámpago SQL</h1>
          </div>
          <div className="flex items-center gap-4 font-mono text-xs tabular-nums">
            <div>
              <span className="text-[#6B7688]">Dominadas </span>
              <span className="font-semibold text-[#C6F135]">
                {completedQuizIds.length}/{QUIZ_QUESTIONS.length}
              </span>
            </div>
            <span className="text-[#232B38]">|</span>
            <div>
              <span className="text-[#6B7688]">Sesión </span>
              <span className="font-semibold text-[#F5A524]">{sessionScore}</span>
            </div>
          </div>
        </div>

        {/* Segmented Progress Bar */}
        <div className="mb-6 flex items-center gap-1">
          {QUIZ_QUESTIONS.map((q, i) => {
            const done = completedQuizIds.includes(q.id);
            const isCurr = i === currentIndex;
            return (
              <button
                key={q.id}
                type="button"
                onClick={() => {
                  setCurrentIndex(i);
                  setSelectedOption(null);
                }}
                aria-label={`Pregunta ${i + 1}`}
                className={`h-1.5 flex-1 transition ${
                  isCurr
                    ? 'bg-[#C6F135]'
                    : done
                      ? 'bg-[#C6F135]/40'
                      : 'bg-[#1F2530] hover:bg-[#2C3545]'
                }`}
              />
            );
          })}
        </div>

        {/* Question Panel */}
        <div className="animate-pop-in border border-[#1F2530] bg-[#0D1015] p-6 sm:p-8">
          <div className="mb-4 flex items-center justify-between font-mono text-[11px] uppercase tracking-wider">
            <span className="text-[#7F8A9C] tabular-nums">
              Pregunta {String(currentIndex + 1).padStart(2, '0')} / {String(QUIZ_QUESTIONS.length).padStart(2, '0')} ·{' '}
              {question.difficulty}
            </span>
            <span className={alreadyCompleted ? 'text-[#C6F135]' : 'text-[#F5A524]'}>
              {alreadyCompleted ? 'Completada' : `+${question.xpReward} XP`}
            </span>
          </div>

          <h2 className="font-display text-xl font-bold leading-snug text-[#F2F4F8]">
            {question.question}
          </h2>

          {question.codeSnippet && (
            <pre className="mt-4 overflow-x-auto border border-[#1F2530] bg-[#090B0E] p-4 font-mono text-xs text-[#FDA4AF]">
              {question.codeSnippet}
            </pre>
          )}

          <div className="mt-6 space-y-2">
            {question.options.map((opt, idx) => {
              let style =
                'border-[#1F2530] bg-[#090B0E] text-[#D0D7E2] hover:border-[#384357] hover:bg-[#12161E]';
              if (isAnswered) {
                if (idx === question.correctIndex) {
                  style = 'border-[#C6F135] bg-[#C6F135]/10 text-[#F2F4F8]';
                } else if (idx === selectedOption) {
                  style = 'border-[#FB7185] bg-[#FB7185]/10 text-[#FFE4E6]';
                } else {
                  style = 'border-[#171C24] bg-[#090B0E]/60 text-[#5D6778]';
                }
              }
              return (
                <button
                  key={idx}
                  type="button"
                  disabled={isAnswered}
                  onClick={() => handleSelect(idx)}
                  className={`flex w-full items-center justify-between gap-3 border px-4 py-3 text-left text-sm transition ${style}`}
                >
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-xs font-semibold text-[#6B7688]">
                      {String.fromCharCode(65 + idx)}.
                    </span>
                    <span className="font-medium">{opt}</span>
                  </div>
                  {isAnswered && idx === question.correctIndex && (
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-[#C6F135]" />
                  )}
                  {isAnswered && idx === selectedOption && idx !== question.correctIndex && (
                    <XCircle className="h-4 w-4 shrink-0 text-[#FB7185]" />
                  )}
                </button>
              );
            })}
          </div>

          {isAnswered && (
            <div
              className={`mt-5 border-l-2 bg-[#11151C] px-4 py-3 text-xs leading-relaxed ${
                isCorrect ? 'border-[#C6F135] text-[#D0D7E2]' : 'border-[#FB7185] text-[#D0D7E2]'
              }`}
            >
              <div className={`font-semibold ${isCorrect ? 'text-[#C6F135]' : 'text-[#FB7185]'}`}>
                {isCorrect ? 'Correcto' : 'Explicación'}
              </div>
              <p className="mt-1">{question.explanation}</p>
            </div>
          )}

          <div className="mt-6 flex items-center justify-between border-t border-[#1F2530] pt-5">
            <button
              type="button"
              onClick={handleRestart}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#7F8A9C] transition hover:text-[#F2F4F8]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reiniciar
            </button>
            <button
              type="button"
              onClick={handleNext}
              className="inline-flex items-center gap-1.5 rounded-md bg-[#C6F135] px-4 py-2 text-xs font-bold text-[#090B0E] transition hover:bg-[#D5F760]"
            >
              Siguiente
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
