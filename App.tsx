
import React, { useState, useEffect, useRef } from 'react';
import CameraScanner from './components/CameraScanner';
import { identifyObject, getSpeech } from './services/geminiService';
import { AppStatus } from './types';
import { Sparkles, Heart, Trash2, Home, Volume2, Play } from 'lucide-react';

const App: React.FC = () => {
  const [status, setStatus] = useState<AppStatus>(AppStatus.IDLE);
  const [result, setResult] = useState<string>('');
  const [history, setHistory] = useState<string[]>([]);
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);
  const [hasStarted, setHasStarted] = useState<boolean>(false);
  
  const audioContextRef = useRef<AudioContext | null>(null);

  const decodeBase64 = (base64: string) => {
    const binaryString = atob(base64);
    const bytes = new Uint8Array(binaryString.length);
    for (let i = 0; i < binaryString.length; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }
    return bytes;
  };

  const decodeAudioData = async (
    data: Uint8Array,
    ctx: AudioContext,
    sampleRate: number = 24000,
    numChannels: number = 1
  ): Promise<AudioBuffer> => {
    const dataInt16 = new Int16Array(data.buffer);
    const frameCount = dataInt16.length / numChannels;
    const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

    for (let channel = 0; channel < numChannels; channel++) {
      const channelData = buffer.getChannelData(channel);
      for (let i = 0; i < frameCount; i++) {
        channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
      }
    }
    return buffer;
  };

  const speak = async (text: string) => {
    if (!audioContextRef.current) return;
    
    setIsSpeaking(true);
    const base64Audio = await getSpeech(text);
    
    if (base64Audio) {
      const audioBuffer = await decodeAudioData(
        decodeBase64(base64Audio),
        audioContextRef.current
      );
      const source = audioContextRef.current.createBufferSource();
      source.buffer = audioBuffer;
      source.connect(audioContextRef.current.destination);
      source.onended = () => setIsSpeaking(false);
      source.start();
    } else {
      setIsSpeaking(false);
    }
  };

  const startApp = async () => {
    audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
    setHasStarted(true);
    const greeting = "Hello Ariyan, tumi kisu chinte na parle amar samne rakho, ami tomake bole dibo.";
    setResult(greeting + " 😊");
    await speak(greeting);
  };

  const handleCapture = async (base64: string) => {
    setStatus(AppStatus.PROCESSING);
    const responseText = await identifyObject(base64);
    setResult(responseText);
    setHistory(prev => [responseText, ...prev.slice(0, 4)]);
    setStatus(AppStatus.RESULT);
    
    // Speak the response
    await speak(responseText);
  };

  const resetScanner = () => {
    setStatus(AppStatus.IDLE);
    const resetMsg = "Hello Ariyan, tumi kisu chinte na parle amar samne rakho, ami tomake bole dibo. 😊";
    setResult(resetMsg);
    speak("Hello Ariyan, tumi kisu chinte na parle amar samne rakho, ami tomake bole dibo.");
  };

  if (!hasStarted) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F0F9FF] px-4">
        <div className="child-card bg-white p-12 text-center max-w-sm border-4 border-blue-200">
          <div className="w-24 h-24 bg-blue-100 rounded-full flex items-center justify-center text-5xl mx-auto mb-6 animate-bounce">
            🤖
          </div>
          <h1 className="text-3xl font-black text-blue-600 mb-4">Ariyan's AI Buddy</h1>
          <p className="text-gray-600 mb-8 font-medium">Ready to learn something new today?</p>
          <button 
            onClick={startApp}
            className="w-full py-4 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-full font-black text-xl shadow-lg hover:scale-105 transition-transform flex items-center justify-center gap-3"
          >
            <Play fill="white" /> START
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col items-center px-4 py-8 md:py-12 bg-transparent text-gray-800">
      <header className="text-center mb-8 animate-bounce-slow">
        <h1 className="text-4xl md:text-5xl font-black text-blue-600 drop-shadow-sm flex items-center justify-center gap-2">
          <Sparkles className="text-yellow-400" />
          Ariyan's Buddy
          <Sparkles className="text-yellow-400" />
        </h1>
        <p className="text-lg text-pink-500 font-bold mt-2">Let's learn and have fun! 🎈</p>
      </header>

      <main className="w-full max-w-2xl flex flex-col gap-8">
        <div className="child-card bg-white p-6 md:p-8 flex flex-col items-center gap-4 border-4 border-blue-200 relative overflow-hidden">
          <div className={`w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center text-4xl ${isSpeaking ? 'animate-pulse scale-110 ring-4 ring-blue-300' : ''}`}>
            {isSpeaking ? '🗣️' : '🤖'}
          </div>
          
          <div className="bg-blue-50 p-6 rounded-3xl w-full text-center relative">
            <div className="absolute -top-3 left-1/2 -translate-x-1/2 w-0 h-0 border-l-[15px] border-l-transparent border-r-[15px] border-r-transparent border-b-[15px] border-b-blue-50"></div>
            <p className="text-xl md:text-2xl font-bold text-gray-700 leading-relaxed">
              {result}
            </p>
          </div>
          
          {isSpeaking && (
            <div className="flex gap-1">
              <div className="w-1 h-4 bg-blue-400 rounded-full animate-wave-1"></div>
              <div className="w-1 h-6 bg-blue-500 rounded-full animate-wave-2"></div>
              <div className="w-1 h-4 bg-blue-400 rounded-full animate-wave-3"></div>
            </div>
          )}

          {status === AppStatus.RESULT && (
            <button 
              onClick={resetScanner}
              className="mt-2 flex items-center gap-2 px-6 py-2 bg-pink-100 text-pink-600 font-bold rounded-full hover:bg-pink-200 transition-colors"
            >
              <Home size={20} /> Home Page
            </button>
          )}
        </div>

        <section className="flex flex-col items-center gap-4">
          <CameraScanner 
            onCapture={handleCapture} 
            isProcessing={status === AppStatus.PROCESSING} 
          />
          <p className="text-sm text-gray-500 font-medium">Click the button to scan an object! 📷</p>
        </section>

        {history.length > 1 && (
          <section className="mt-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-black text-blue-600 flex items-center gap-2">
                <Heart className="text-red-400 fill-red-400" size={24} />
                Recent Discoveries
              </h3>
              <button 
                onClick={() => setHistory([])}
                className="text-gray-400 hover:text-red-500"
              >
                <Trash2 size={18} />
              </button>
            </div>
            <div className="space-y-3">
              {history.slice(1).map((item, idx) => (
                <div key={idx} className="bg-white/80 backdrop-blur p-4 rounded-2xl border-2 border-dashed border-gray-200 text-gray-600 font-medium flex justify-between items-center group">
                  <span>{item}</span>
                  <button 
                    onClick={() => speak(item)}
                    className="p-2 text-blue-400 opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <Volume2 size={20} />
                  </button>
                </div>
              ))}
            </div>
          </section>
        )}
      </main>

      <footer className="mt-auto pt-12 pb-6 text-gray-400 font-bold text-center">
        Made with ❤️ for Ariyan
      </footer>

      <style dangerouslySetInnerHTML={{ __html: `
        @keyframes bounce-slow {
          0%, 100% { transform: translateY(-5px); }
          50% { transform: translateY(5px); }
        }
        @keyframes wave {
          0%, 100% { height: 10px; }
          50% { height: 24px; }
        }
        .animate-bounce-slow { animation: bounce-slow 3s ease-in-out infinite; }
        .animate-wave-1 { animation: wave 1s ease-in-out infinite; }
        .animate-wave-2 { animation: wave 1s ease-in-out infinite 0.2s; }
        .animate-wave-3 { animation: wave 1s ease-in-out infinite 0.4s; }
      `}} />
    </div>
  );
};

export default App;
