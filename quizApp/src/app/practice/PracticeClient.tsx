'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { getNextQuestion, submitAnswer } from '../actions';

interface QuestionContext {
  id: number;
  text: string;
  options: string[];
  difficulty: number;
}

export default function PracticeClient({ topicId, isAll }: { topicId?: number; isAll?: boolean }) {
  const [question, setQuestion] = useState<QuestionContext | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [showFeedback, setShowFeedback] = useState<{ isCorrect: boolean, correctAnswer: string } | null>(null);
  const router = useRouter();

  const loadQuestion = async () => {
    setLoading(true);
    setSelectedOption(null);
    setShowFeedback(null);
    try {
      const q = await getNextQuestion(isAll ? undefined : topicId ? [topicId] : undefined);
      if (!q) {
        alert('No hay preguntas en este tópico.');
        router.push('/dashboard');
        return;
      }
      setQuestion(q);
    } catch (e: unknown) {
      alert((e as Error).message);
      router.push('/dashboard');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadQuestion();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [topicId, isAll]);

  const handleOptionClick = async (option: string) => {
    if (showFeedback || !question) return; // Prevent double click
    setSelectedOption(option);
    
    try {
      const res = await submitAnswer(question.id, option);
      setShowFeedback({ isCorrect: res.isCorrect, correctAnswer: res.correctAnswer });
    } catch (e: unknown) {
      alert((e as Error).message);
    }
  };

  const handleNext = () => {
    loadQuestion();
  };

  if (loading) {
    return <div className="flex h-[60vh] items-center justify-center text-gray-400">Cargando siguiente reto...</div>;
  }

  if (!question) return null;

  const letterMap = ['A', 'B', 'C', 'D'];

  return (
    <div className="w-full max-w-2xl mx-auto mt-12 bg-gray-800 rounded-2xl p-8 shadow-2xl border border-gray-700 relative overflow-hidden">
      
      {/* Indicador de Dificultad Dinámico */}
      <div className="absolute top-0 right-0 px-4 py-1 bg-yellow-500/20 text-yellow-400 text-xs font-bold rounded-bl-xl">
        NVL {question.difficulty}
      </div>

      <h2 className="text-2xl font-semibold mb-8 text-white mt-4">{question.text}</h2>

      <div className="space-y-4">
        {question.options.map((opt, idx) => {
          let btnClass = "w-full text-left px-6 py-4 rounded-xl border-2 transition-all duration-200 flex items-center group ";
          
          if (!showFeedback) {
            btnClass += "border-gray-600 bg-gray-700/50 hover:bg-gray-700 hover:border-blue-500 cursor-pointer";
          } else {
            // Evaluando
            if (opt === showFeedback.correctAnswer) {
              btnClass += "border-green-500 bg-green-500/20"; // Correcta siempre se pone verde
            } else if (opt === selectedOption && !showFeedback.isCorrect) {
              btnClass += "border-red-500 bg-red-500/20"; // La que elegí mal se pone roja
            } else {
              btnClass += "border-gray-700 bg-gray-800 opacity-50"; // Las demás grises
            }
          }

          return (
            <button 
              key={idx} 
              disabled={!!showFeedback}
              onClick={() => handleOptionClick(opt)}
              className={btnClass}
            >
              <span className="flex-shrink-0 w-8 h-8 rounded-full bg-gray-900 border border-gray-600 flex items-center justify-center font-bold mr-4 text-gray-300">
                {letterMap[idx]}
              </span>
              <span className="text-lg font-medium text-gray-100">{opt}</span>
            </button>
          );
        })}
      </div>

      {showFeedback && (
        <div className={`mt-8 p-4 rounded-xl flex items-center justify-between animate-in fade-in slide-in-from-bottom-2 ${showFeedback.isCorrect ? 'bg-green-900/30 text-green-300' : 'bg-red-900/30 text-red-300'}`}>
          <div className="text-lg font-bold">
            {showFeedback.isCorrect ? '¡Correcto! Excelente trabajo.' : 'Incorrecto. No te rindas, repasaremos esto.'}
          </div>
          <button 
            onClick={handleNext}
            className="px-6 py-2 bg-white/10 hover:bg-white/20 transition rounded-lg font-bold"
          >
            Siguiente
          </button>
        </div>
      )}
    </div>
  );
}
