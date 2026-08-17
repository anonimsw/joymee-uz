import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Mic, MicOff, Search, Sparkles, Loader2, Volume2, X, Check } from 'lucide-react';
import { api } from '../../lib/api';
import { SearchFilters } from '../../types';

interface VoiceSearchBarProps {
  onFiltersParsed?: (filters: Partial<SearchFilters>) => void;
  className?: string;
  compact?: boolean;
}

export const VoiceSearchBar: React.FC<VoiceSearchBarProps> = ({
  onFiltersParsed,
  className = '',
  compact = false,
}) => {
  const navigate = useNavigate();
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [loading, setLoading] = useState(false);
  const [voiceSupported, setVoiceSupported] = useState(true);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    // Check Web Speech API support
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setVoiceSupported(false);
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.lang = 'ru-RU'; // Supports Russian / Uzbek voice input

    recognition.onresult = (event: any) => {
      let currentText = '';
      for (let i = event.resultIndex; i < event.results.length; i++) {
        currentText += event.results[i][0].transcript;
      }
      setTranscript(currentText);
    };

    recognition.onerror = (event: any) => {
      console.warn('Speech recognition error:', event.error);
      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognitionRef.current = recognition;
  }, []);

  const toggleListening = () => {
    if (!recognitionRef.current) return;

    if (isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
    } else {
      setTranscript('');
      setSuccessMsg(null);
      setIsListening(true);
      try {
        recognitionRef.current.start();
      } catch (e) {
        console.error(e);
      }
    }
  };

  const handleVoiceSubmit = async (textToParse?: string) => {
    const text = textToParse || transcript;
    if (!text.trim()) return;

    setLoading(true);
    setSuccessMsg(null);

    try {
      const parsedFilters = await api.parseVoiceQuery(text);
      setSuccessMsg(`Распознано: ${text}`);

      if (onFiltersParsed) {
        onFiltersParsed(parsedFilters);
      } else {
        // Build URL search params and navigate
        const params = new URLSearchParams();
        if (parsedFilters.type && parsedFilters.type !== 'all') params.set('type', parsedFilters.type);
        if (parsedFilters.category && parsedFilters.category !== 'all') params.set('category', parsedFilters.category);
        if (parsedFilters.district) params.set('district', parsedFilters.district);
        if (parsedFilters.rooms && parsedFilters.rooms.length > 0) params.set('rooms', parsedFilters.rooms.join(','));
        if (parsedFilters.priceMax) params.set('priceMax', String(parsedFilters.priceMax));
        if (parsedFilters.search) params.set('search', parsedFilters.search);

        navigate(`/search?${params.toString()}`);
      }
    } catch (err) {
      console.error('Failed to parse voice query:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={`relative ${className}`}>
      <div className={`flex items-center bg-white border-2 transition-all rounded-2xl shadow-sm ${
        isListening ? 'border-teal-500 ring-4 ring-teal-100' : 'border-slate-200 hover:border-slate-300'
      }`}>
        
        {/* Mic toggle button */}
        <button
          type="button"
          onClick={toggleListening}
          className={`p-3 rounded-xl transition-all flex items-center justify-center shrink-0 ${
            isListening
              ? 'bg-red-500 text-white animate-pulse shadow-md shadow-red-500/30'
              : 'bg-teal-50 hover:bg-teal-100 text-teal-600'
          }`}
          title={isListening ? 'Остановить запись' : 'Голосовой поиск (Web Speech API)'}
        >
          {isListening ? (
            <MicOff className="w-5 h-5" />
          ) : (
            <Mic className="w-5 h-5" />
          )}
        </button>

        {/* Input / Transcript Display */}
        <div className="flex-1 px-3 py-2 text-sm">
          {isListening ? (
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-red-500 animate-ping" />
              <span className="font-semibold text-slate-800">
                {transcript || 'Слушаю ваш голос... Говорите (например: "3 комнатная квартира на Чиланзаре до $80000")'}
              </span>
            </div>
          ) : (
            <input
              type="text"
              value={transcript}
              onChange={(e) => setTranscript(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleVoiceSubmit()}
              placeholder="Голосовой или текстовый поиск (например: 'Аренда 2 комн на Юнусабаде')..."
              className="w-full bg-transparent outline-none text-slate-900 font-medium placeholder-slate-400"
            />
          )}
        </div>

        {/* Action button */}
        {transcript.trim() && (
          <button
            type="button"
            onClick={() => handleVoiceSubmit()}
            disabled={loading}
            className="mr-2 px-3.5 py-2 bg-teal-500 hover:bg-teal-600 text-white font-bold text-xs rounded-xl shadow-md transition-all flex items-center gap-1.5 shrink-0"
          >
            {loading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <>
                <Sparkles className="w-3.5 h-3.5" />
                <span>Найти</span>
              </>
            )}
          </button>
        )}
      </div>

      {/* Helper voice suggestions badge */}
      {!compact && (
        <div className="flex flex-wrap items-center gap-2 mt-2 text-xs text-slate-500">
          <span className="font-bold text-slate-700 flex items-center gap-1">
            <Volume2 className="w-3.5 h-3.5 text-teal-600" />
            Примеры команд:
          </span>
          <button
            type="button"
            onClick={() => {
              setTranscript('3 комнатная квартира в Чиланзарском районе до 80000 долларов');
              handleVoiceSubmit('3 комнатная квартира в Чиланзарском районе до 80000 долларов');
            }}
            className="px-2.5 py-1 bg-slate-100 hover:bg-teal-50 hover:text-teal-700 rounded-lg font-medium transition-colors"
          >
            "3 комн в Чиланзаре до $80 000"
          </button>
          <button
            type="button"
            onClick={() => {
              setTranscript('Снять дом в Юнусабадском районе');
              handleVoiceSubmit('Снять дом в Юнусабадском районе');
            }}
            className="px-2.5 py-1 bg-slate-100 hover:bg-teal-50 hover:text-teal-700 rounded-lg font-medium transition-colors"
          >
            "Снять дом на Юнусабаде"
          </button>
        </div>
      )}

      {/* Success notification badge */}
      {successMsg && (
        <div className="mt-2 p-2.5 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold rounded-xl flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Check className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>AI нейро-распознавание применило фильтры! ({successMsg})</span>
          </div>
          <button onClick={() => setSuccessMsg(null)}>
            <X className="w-3.5 h-3.5 text-emerald-600" />
          </button>
        </div>
      )}
    </div>
  );
};
