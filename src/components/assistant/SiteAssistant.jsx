import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Bot,
  Mic,
  MicOff,
  RotateCcw,
  Send,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { useHelplineCall } from '../../context/HelplineContext';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../hooks/useAuth';
import {
  askWebsiteAssistant,
  getAssistantRoleProfile,
  isGroqConfigured,
  transcribeAudioWithGroq,
} from '../../services/assistantService';

const SPEECH_LOCALE_MAP = {
  en: 'en-IN',
  ta: 'ta-IN',
  hi: 'hi-IN',
};

function buildWelcomeMessage(profile) {
  return {
    id: 'welcome',
    sender: 'guide',
    text: profile.welcomeText,
    quickReplies: profile.quickReplies,
  };
}

export function SiteAssistant() {
  const { user, isAuthenticated, language, setLanguage } = useAuth();
  const { themeMode, setThemeMode } = useTheme();
  const { requestCall } = useHelplineCall();
  const navigate = useNavigate();
  const location = useLocation();

  const roleProfile = useMemo(
    () =>
      getAssistantRoleProfile({
        isAuthenticated,
        user,
        currentPath: location.pathname,
      }),
    [isAuthenticated, user, location.pathname]
  );

  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState(() => [buildWelcomeMessage(roleProfile)]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [listening, setListening] = useState(false);
  const [recordingMode, setRecordingMode] = useState('none'); // none | speech | audio
  const [voiceNote, setVoiceNote] = useState('');
  const [speakReplies, setSpeakReplies] = useState(false);
  const [pendingTopic, setPendingTopic] = useState(null);
  const [autoCloseSeconds, setAutoCloseSeconds] = useState(null);

  const listEndRef = useRef(null);
  const inputRef = useRef(null);
  const recognitionRef = useRef(null);
  const mediaRecorderRef = useRef(null);
  const mediaStreamRef = useRef(null);
  const audioChunksRef = useRef([]);
  const transcriptRef = useRef('');
  const voiceSubmittedRef = useRef(false);
  const speechBlockedRef = useRef(false);
  const autoHideTimerRef = useRef(null);
  const countdownIntervalRef = useRef(null);
  const sessionEpochRef = useRef(0);

  const groqActive = isGroqConfigured();
  const speechSupported =
    typeof window !== 'undefined' &&
    Boolean(window.SpeechRecognition || window.webkitSpeechRecognition);
  const audioRecorderSupported =
    typeof navigator !== 'undefined' &&
    Boolean(navigator.mediaDevices?.getUserMedia) &&
    typeof MediaRecorder !== 'undefined';

  const cancelAutoHide = useCallback(() => {
    if (autoHideTimerRef.current) {
      window.clearTimeout(autoHideTimerRef.current);
      autoHideTimerRef.current = null;
    }
    if (countdownIntervalRef.current) {
      window.clearInterval(countdownIntervalRef.current);
      countdownIntervalRef.current = null;
    }
    setAutoCloseSeconds(null);
  }, []);

  const authIdentityKey = isAuthenticated
    ? `${user?.id || 'auth'}:${user?.role || ''}`
    : 'anonymous';
  const prevAuthKeyRef = useRef(authIdentityKey);

  const stopMediaTracks = useCallback(() => {
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((track) => track.stop());
      mediaStreamRef.current = null;
    }
  }, []);

  const stopAudioAndSpeech = useCallback(() => {
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
    if (recognitionRef.current) {
      const activeRecognition = recognitionRef.current;
      recognitionRef.current = null;
      try {
        activeRecognition.abort();
      } catch {
        // Ignore cleanup failures
      }
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      const activeRecorder = mediaRecorderRef.current;
      mediaRecorderRef.current = null;
      activeRecorder.onstop = null;
      try {
        activeRecorder.stop();
      } catch {
        // Ignore cleanup failures
      }
    }
    stopMediaTracks();
  }, [stopMediaTracks]);

  const resetAndHide = useCallback(() => {
    sessionEpochRef.current += 1;
    cancelAutoHide();
    stopAudioAndSpeech();
    setOpen(false);
    setBusy(false);
    setMessages([buildWelcomeMessage(roleProfile)]);
    setPendingTopic(null);
    setInput('');
    setVoiceNote('');
    setListening(false);
    setRecordingMode('none');
  }, [cancelAutoHide, roleProfile, stopAudioAndSpeech]);

  useEffect(() => {
    if (prevAuthKeyRef.current !== authIdentityKey) {
      prevAuthKeyRef.current = authIdentityKey;
      sessionEpochRef.current += 1;
      cancelAutoHide();
      stopAudioAndSpeech();
      setMessages([buildWelcomeMessage(roleProfile)]);
      setPendingTopic(null);
      setVoiceNote('');
      return;
    }
    setMessages((prev) =>
      prev.length === 1 && prev[0]?.id === 'welcome'
        ? [buildWelcomeMessage(roleProfile)]
        : prev
    );
  }, [authIdentityKey, cancelAutoHide, roleProfile, stopAudioAndSpeech]);

  const startAutoHideCountdown = useCallback(() => {
    cancelAutoHide();
    setAutoCloseSeconds(10);
    countdownIntervalRef.current = window.setInterval(() => {
      setAutoCloseSeconds((prev) => (prev && prev > 1 ? prev - 1 : prev));
    }, 1000);
    autoHideTimerRef.current = window.setTimeout(() => {
      resetAndHide();
    }, 10000);
  }, [cancelAutoHide, resetAndHide]);

  useEffect(() => {
    listEndRef.current?.scrollIntoView?.({ behavior: 'auto', block: 'end' });
  }, [messages, open]);

  useEffect(() => {
    if (open) {
      window.setTimeout(() => {
        inputRef.current?.focus();
      }, 60);
    } else if (typeof window !== 'undefined' && window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
  }, [open]);

  useEffect(() => {
    return () => {
      sessionEpochRef.current += 1;
      cancelAutoHide();
      stopAudioAndSpeech();
    };
  }, [cancelAutoHide, stopAudioAndSpeech]);

  const speakText = useCallback(
    (text) => {
      if (
        !speakReplies ||
        typeof window === 'undefined' ||
        !window.speechSynthesis ||
        !text
      ) {
        return;
      }
      try {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = SPEECH_LOCALE_MAP[language] || 'en-IN';
        utterance.rate = 1.02;
        window.speechSynthesis.speak(utterance);
      } catch {
        // Ignore speech synthesis errors on unsupported environments
      }
    },
    [language, speakReplies]
  );

  const handleSend = useCallback(
    async (rawText, { fromVoice = false } = {}) => {
      const trimmed = String(rawText || '').trim();
      if (!trimmed || busy) return;

      const requestEpoch = sessionEpochRef.current;
      cancelAutoHide();
      if (typeof window !== 'undefined' && window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
      const userEntry = {
        id: `u-${Date.now()}`,
        sender: 'user',
        text: trimmed,
      };
      setMessages((prev) => [...prev, userEntry]);
      setInput('');
      setVoiceNote('');
      setBusy(true);

      try {
        const result = await askWebsiteAssistant({
          message: trimmed,
          history: messages,
          context: {
            currentPath: location.pathname,
            isAuthenticated,
            user,
            language,
            themeMode,
            pendingTopic,
          },
        });

        if (requestEpoch !== sessionEpochRef.current) {
          return;
        }

        setPendingTopic(result.pendingTopic || null);

        if (result.action?.type === 'theme' && result.action.value) {
          setThemeMode(result.action.value);
        }
        if (result.action?.type === 'language' && result.action.value) {
          setLanguage(result.action.value);
        }
        if (result.action?.type === 'textSize' && typeof document !== 'undefined') {
          document.documentElement.classList.toggle(
            'text-scale-lg',
            result.action.value === 'large'
          );
        }
        if (result.action?.type === 'call' && result.action.value) {
          requestCall(result.action.value);
        }
        if (result.navigateTo) {
          navigate(result.navigateTo);
        }

        const guideEntry = {
          id: `g-${Date.now() + 1}`,
          sender: 'guide',
          text: result.reply,
          navigateTo: result.navigateTo,
          navigateLabel: result.navigateLabel,
          quickReplies: result.quickReplies || [],
        };

        setMessages((prev) => [...prev, guideEntry]);
        if (fromVoice || speakReplies) {
          speakText(result.reply);
        }

        // Ask user if they need anything else first, then wait 10s before hiding & resetting
        if (result.autoClose) {
          startAutoHideCountdown();
        }
      } finally {
        setBusy(false);
      }
    },
    [
      busy,
      cancelAutoHide,
      isAuthenticated,
      language,
      location.pathname,
      messages,
      navigate,
      pendingTopic,
      requestCall,
      setLanguage,
      setThemeMode,
      speakReplies,
      speakText,
      startAutoHideCountdown,
      themeMode,
      user,
    ]
  );

  const startGroqAudioFallback = useCallback(async () => {
    if (!audioRecorderSupported) {
      setVoiceNote('Audio recording is unavailable here. Type below or press Win+H to dictate.');
      inputRef.current?.focus();
      return;
    }

    if (!isGroqConfigured()) {
      setVoiceNote('Built-in browser voice is blocked here. Type your request below or press Win+H to dictate.');
      inputRef.current?.focus();
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaStreamRef.current = stream;
      audioChunksRef.current = [];

      const preferredTypes = [
        'audio/webm;codecs=opus',
        'audio/webm',
        'audio/ogg;codecs=opus',
        'audio/mp4',
      ];
      const chosenMime =
        typeof MediaRecorder.isTypeSupported === 'function'
          ? preferredTypes.find((type) => MediaRecorder.isTypeSupported(type))
          : undefined;
      const recorder = chosenMime
        ? new MediaRecorder(stream, { mimeType: chosenMime })
        : new MediaRecorder(stream);

      recorder.ondataavailable = (ev) => {
        if (ev.data?.size > 0) {
          audioChunksRef.current.push(ev.data);
        }
      };

      const requestEpoch = sessionEpochRef.current;
      recorder.onstop = async () => {
        stopMediaTracks();
        setListening(false);
        setRecordingMode('none');
        if (requestEpoch !== sessionEpochRef.current) {
          return;
        }
        const blob = new Blob(audioChunksRef.current, {
          type: recorder.mimeType || chosenMime || 'audio/webm',
        });
        if (!blob.size) {
          setVoiceNote('No audio captured. Tap mic and speak clearly.');
          return;
        }
        setVoiceNote('Transcribing voice...');
        try {
          const text = await transcribeAudioWithGroq(blob, language);
          if (requestEpoch !== sessionEpochRef.current) {
            return;
          }
          if (text) {
            setVoiceNote('');
            handleSend(text, { fromVoice: true });
          } else {
            setVoiceNote('Could not hear words clearly. Please try again or type.');
          }
        } catch {
          if (requestEpoch === sessionEpochRef.current) {
            setVoiceNote('Voice transcription failed. Type your request below.');
          }
        }
      };

      mediaRecorderRef.current = recorder;
      recorder.start();
      setRecordingMode('audio');
      setListening(true);
      setVoiceNote('Recording audio... tap mic again to send');
    } catch {
      stopMediaTracks();
      setListening(false);
      setRecordingMode('none');
      setVoiceNote('Microphone access was denied. Allow mic permission in the address bar or type below.');
      inputRef.current?.focus();
    }
  }, [audioRecorderSupported, handleSend, language, stopMediaTracks]);

  const handleToggleVoice = () => {
    cancelAutoHide();

    if (listening) {
      if (recordingMode === 'audio') {
        try {
          mediaRecorderRef.current?.stop();
        } catch {
          stopMediaTracks();
          setListening(false);
          setRecordingMode('none');
        }
        return;
      }

      try {
        recognitionRef.current?.stop();
      } catch {
        // Ignore stop errors
      }
      setListening(false);
      setRecordingMode('none');
      return;
    }

    if (!speechSupported || speechBlockedRef.current) {
      startGroqAudioFallback();
      return;
    }

    try {
      const Recognition =
        window.SpeechRecognition || window.webkitSpeechRecognition;
      const recognition = new Recognition();
      recognition.lang = SPEECH_LOCALE_MAP[language] || 'en-IN';
      recognition.interimResults = true;
      recognition.continuous = false;
      recognition.maxAlternatives = 1;

      transcriptRef.current = '';
      voiceSubmittedRef.current = false;

      recognition.onstart = () => {
        setRecordingMode('speech');
        setListening(true);
        setVoiceNote('Listening... speak your command');
      };

      recognition.onresult = (event) => {
        let combined = '';
        for (let i = 0; i < event.results.length; i += 1) {
          combined += event.results[i][0]?.transcript || '';
        }
        const cleaned = combined.trim();
        transcriptRef.current = cleaned;
        setInput(combined);

        const lastResult = event.results[event.results.length - 1];
        if (lastResult?.isFinal && cleaned && !voiceSubmittedRef.current) {
          voiceSubmittedRef.current = true;
          recognitionRef.current = null;
          setListening(false);
          setRecordingMode('none');
          setVoiceNote('');
          handleSend(cleaned, { fromVoice: true });
        }
      };

      recognition.onerror = (ev) => {
        const errCode = ev?.error || '';
        if (recognitionRef.current === recognition) {
          recognitionRef.current = null;
        }
        setListening(false);
        setRecordingMode('none');

        if (
          errCode === 'network' ||
          errCode === 'service-not-allowed' ||
          errCode === 'language-not-supported'
        ) {
          speechBlockedRef.current = true;
          startGroqAudioFallback();
        } else if (errCode === 'not-allowed' || errCode === 'audio-capture') {
          setVoiceNote('Microphone blocked. Allow mic permission in browser settings or type below.');
          inputRef.current?.focus();
        } else if (errCode === 'no-speech') {
          setVoiceNote('No speech detected. Speak closer to the mic and try again.');
        } else if (errCode !== 'aborted') {
          setVoiceNote('Could not capture voice input. You can type your request below.');
          inputRef.current?.focus();
        }
      };

      recognition.onend = () => {
        if (recognitionRef.current !== recognition) {
          return;
        }
        recognitionRef.current = null;
        setListening(false);
        setRecordingMode('none');
        if (transcriptRef.current && !voiceSubmittedRef.current) {
          voiceSubmittedRef.current = true;
          const pendingSpeech = transcriptRef.current;
          transcriptRef.current = '';
          setVoiceNote('');
          handleSend(pendingSpeech, { fromVoice: true });
        }
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch {
      recognitionRef.current = null;
      startGroqAudioFallback();
    }
  };

  const handleReset = () => {
    sessionEpochRef.current += 1;
    cancelAutoHide();
    stopAudioAndSpeech();
    setBusy(false);
    setListening(false);
    setRecordingMode('none');
    setMessages([buildWelcomeMessage(roleProfile)]);
    setPendingTopic(null);
    setVoiceNote('');
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    handleSend(input);
  };

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col items-end">
      {/* Compact side-anchored slide card */}
      {open && (
        <aside
          aria-label="ResQLink Website Guide"
          className="mb-2.5 flex max-h-[min(460px,72vh)] w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-card border-2 border-ink-900 bg-white text-ink-900 shadow-hard-lg sm:w-[344px]"
        >
          <div className="flex items-center justify-between gap-2 border-b-2 border-ink-900 bg-ink-900 px-3.5 py-2.5 text-white">
            <div className="flex min-w-0 items-center gap-2">
              <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-pill border border-teal bg-teal text-white">
                <Bot size={15} strokeWidth={2.2} aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <p className="truncate font-heading text-14 font-extrabold leading-tight text-white">
                  AI Help Assistant
                </p>
                <p className="truncate font-mono text-14 leading-tight text-teal-tint">
                  {roleProfile.badgeTitle}
                  {groqActive ? ' · Groq' : ''}
                </p>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-1">
              <button
                type="button"
                onClick={() => {
                  setSpeakReplies((prev) => {
                    if (prev && typeof window !== 'undefined' && window.speechSynthesis) {
                      window.speechSynthesis.cancel();
                    }
                    return !prev;
                  });
                }}
                aria-label={speakReplies ? 'Mute spoken answers' : 'Read answers aloud'}
                aria-pressed={speakReplies}
                title={speakReplies ? 'Spoken answers on' : 'Spoken answers off'}
                className="inline-flex min-h-[34px] min-w-[34px] items-center justify-center rounded-control border border-ink-700 bg-ink-800 text-white hover:bg-ink-700"
              >
                {speakReplies ? (
                  <Volume2 size={15} strokeWidth={1.75} aria-hidden="true" />
                ) : (
                  <VolumeX size={15} strokeWidth={1.75} aria-hidden="true" />
                )}
              </button>

              <button
                type="button"
                onClick={handleReset}
                aria-label="Clear guide chat"
                title="Reset conversation"
                className="inline-flex min-h-[34px] min-w-[34px] items-center justify-center rounded-control border border-ink-700 bg-ink-800 text-white hover:bg-ink-700"
              >
                <RotateCcw size={14} strokeWidth={1.75} aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={resetAndHide}
                aria-label="Close website guide"
                className="inline-flex min-h-[34px] min-w-[34px] items-center justify-center rounded-control border border-ink-700 bg-ink-800 text-white hover:bg-ink-700"
              >
                <X size={16} strokeWidth={2} aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="flex-1 space-y-2.5 overflow-y-auto bg-paper p-3" aria-live="polite">
            {messages.map((item) => {
              const isUser = item.sender === 'user';
              return (
                <div
                  key={item.id}
                  className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
                >
                  <div
                    className={
                      isUser
                        ? 'max-w-[85%] rounded-card border-2 border-ink-900 bg-ink-900 px-3 py-2 text-14 font-medium text-white'
                        : 'max-w-[92%] rounded-card border-2 border-ink-900 bg-white px-3 py-2 text-14 font-medium text-ink-900 shadow-hard'
                    }
                  >
                    <p className="leading-snug">{item.text}</p>

                    {!isUser && item.navigateTo && (
                      <button
                        type="button"
                        onClick={() => navigate(item.navigateTo)}
                        className="mt-2 inline-flex min-h-[32px] items-center gap-1.5 rounded-pill border border-ink-900 bg-teal-tint px-2.5 py-0.5 font-mono text-14 font-semibold text-teal-text hover:bg-sand"
                      >
                        <span>{item.navigateLabel || item.navigateTo}</span>
                        <ArrowRight size={13} strokeWidth={2} aria-hidden="true" />
                      </button>
                    )}
                  </div>

                  {!isUser && item.quickReplies?.length > 0 && (
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      {item.quickReplies.map((qr) => (
                        <button
                          key={qr.label}
                          type="button"
                          onClick={() => handleSend(qr.value)}
                          disabled={busy}
                          className="inline-flex min-h-[32px] items-center rounded-pill border border-ink-900 bg-white px-2.5 py-0.5 text-14 font-semibold text-ink-900 hover:bg-sand disabled:opacity-50"
                        >
                          {qr.label}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}

            {busy && (
              <p className="font-mono text-14 text-ink-500">Thinking...</p>
            )}
            <div ref={listEndRef} />
          </div>

          {voiceNote && (
            <div
              role="status"
              className="border-t border-ink-200 bg-sand px-3 py-1.5 text-14 font-medium text-ink-900"
            >
              {voiceNote}
            </div>
          )}

          {autoCloseSeconds !== null && (
            <div
              role="status"
              className="flex items-center justify-between gap-2 border-t border-ink-200 bg-teal-tint px-3 py-1.5 font-mono text-14 font-semibold text-teal-text"
            >
              <span>Auto-hiding in {autoCloseSeconds}s</span>
              <button
                type="button"
                onClick={cancelAutoHide}
                className="underline hover:text-ink-900"
              >
                Stay open
              </button>
            </div>
          )}

          <form
            onSubmit={handleFormSubmit}
            className="flex items-center gap-1.5 border-t-2 border-ink-900 bg-white p-2"
          >
            <button
              type="button"
              onClick={handleToggleVoice}
              aria-label={listening ? 'Stop voice command' : 'Speak command'}
              aria-pressed={listening}
              title={listening ? 'Stop listening' : 'Speak a command'}
              className={[
                'inline-flex min-h-[40px] min-w-[40px] shrink-0 items-center justify-center rounded-control border-2 border-ink-900',
                listening
                  ? 'bg-rescue-red text-white'
                  : 'bg-teal-tint text-teal-text hover:bg-sand',
              ].join(' ')}
            >
              {listening ? (
                <MicOff size={17} strokeWidth={2} aria-hidden="true" />
              ) : (
                <Mic size={17} strokeWidth={2} aria-hidden="true" />
              )}
            </button>

            <label htmlFor="site-guide-input" className="sr-only">
              Ask the website guide
            </label>
            <input
              ref={inputRef}
              id="site-guide-input"
              type="text"
              value={input}
              onChange={(e) => {
                cancelAutoHide();
                setInput(e.target.value);
              }}
              placeholder="Ask anything or tap mic..."
              className="min-h-[40px] min-w-0 flex-1 rounded-control border-2 border-ink-200 bg-paper px-2.5 py-1 text-14 text-ink-900 placeholder:text-ink-500 focus:border-ink-900"
            />

            <button
              type="submit"
              disabled={!input.trim() || busy}
              aria-label="Send question"
              className="inline-flex min-h-[40px] min-w-[40px] shrink-0 items-center justify-center rounded-control border-2 border-ink-900 bg-ink-900 text-white hover:bg-ink-800 disabled:cursor-not-allowed disabled:opacity-45"
            >
              <Send size={16} strokeWidth={2} aria-hidden="true" />
            </button>
          </form>
        </aside>
      )}

      {/* Compact 44x44 floating AI help icon button */}
      <button
        type="button"
        onClick={() => {
          if (open) {
            resetAndHide();
          } else {
            cancelAutoHide();
            setOpen(true);
          }
        }}
        aria-expanded={open}
        title="AI Help Assistant"
        aria-label={open ? 'Hide AI Help Assistant' : 'Open voice and text website guide'}
        className="poster-press inline-flex h-11 w-11 items-center justify-center rounded-pill border-2 border-white bg-teal text-white shadow-hard hover:bg-teal-text"
      >
        {open ? (
          <X size={20} strokeWidth={2.2} aria-hidden="true" />
        ) : (
          <Bot size={21} strokeWidth={2.1} aria-hidden="true" />
        )}
      </button>
    </div>
  );
}
