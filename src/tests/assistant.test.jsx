import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AppRoutes } from '../App';
import { AuthProvider } from '../context/AuthContext';
import { ThemeProvider } from '../context/ThemeContext';
import { clearAllClientSessionData } from '../services/sessionCleanup';
import { SEEDED_MOCK_USERS } from '../services/mocks/mockUsers';

function seedSession(user) {
  if (!user) {
    window.sessionStorage.clear();
    return;
  }
  window.sessionStorage.setItem(
    'resqlink_mock_session_v1',
    JSON.stringify({
      user,
      idToken: `test-token-${user.id}`,
      issuedAt: new Date().toISOString(),
    })
  );
}

function renderApp(initialPath = '/', sessionUser = null) {
  seedSession(sessionUser);
  return render(
    <ThemeProvider>
      <AuthProvider>
        <MemoryRouter initialEntries={[initialPath]}>
          <AppRoutes />
        </MemoryRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}

describe('SiteAssistant (Compact AI Icon, Ask-First, 10s Auto-Hide & Reset)', () => {
  beforeEach(() => {
    clearAllClientSessionData();
    vi.stubEnv('VITE_GROQ_API_KEY', '');
    window.localStorage.removeItem('resqlink_theme_mode');
    document.documentElement.removeAttribute('data-theme');
    document.documentElement.removeAttribute('data-theme-mode');
    delete window.SpeechRecognition;
    delete window.webkitSpeechRecognition;
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  it('asks if user wants anything else after login -> sign-up help, and waits 10s after "No" before hiding & resetting', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    renderApp('/credits');

    await user.click(screen.getByRole('button', { name: /Open voice and text website guide/i }));
    expect(screen.getByRole('complementary', { name: /ResQLink Website Guide/i })).toBeInTheDocument();

    const input = screen.getByLabelText(/Ask the website guide/i);
    await user.type(input, 'How do I log in?{enter}');

    // Opens /login and stays open waiting for sign-up answer (no 10s countdown yet)
    expect(await screen.findByRole('heading', { name: /Sign in to ResQLink/i })).toBeInTheDocument();
    expect(await screen.findByText(/have you already signed up/i)).toBeInTheDocument();
    expect(screen.queryByText(/Auto-hiding in/i)).toBeNull();

    // User answers "No" -> opens /register AND asks if user wants anything else
    await user.type(input, 'No I have not signed up yet{enter}');
    expect(await screen.findByRole('heading', { name: /Create a ResQLink account/i })).toBeInTheDocument();
    expect(await screen.findByText(/Would you like to ask anything else\?/i)).toBeInTheDocument();

    // User clicks "No, thanks" -> assistant gives closing note and waits 10s
    await user.click(screen.getByRole('button', { name: 'No, thanks' }));
    expect(await screen.findByText(/Waiting 10 seconds and closing now/i)).toBeInTheDocument();
    expect(screen.getByText(/Auto-hiding in 10s/i)).toBeInTheDocument();

    // After 5 seconds it is STILL visible
    act(() => {
      vi.advanceTimersByTime(5000);
    });
    expect(screen.getByRole('complementary', { name: /ResQLink Website Guide/i })).toBeInTheDocument();

    // After full 10 seconds it hides & resets cleanly
    act(() => {
      vi.advanceTimersByTime(5100);
    });
    expect(screen.queryByRole('complementary', { name: /ResQLink Website Guide/i })).toBeNull();

    // Reopening shows a cleanly reset welcome conversation
    await user.click(screen.getByRole('button', { name: /Open voice and text website guide/i }));
    expect(screen.queryByText(/No I have not signed up yet/i)).toBeNull();
    expect(screen.queryByText(/Waiting 10 seconds/i)).toBeNull();
  });

  it('answers general questions cleanly, lets user choose "Yes, ask more" to keep open, and switches dark mode', async () => {
    const user = userEvent.setup();
    renderApp('/');

    await user.click(screen.getByRole('button', { name: /Open voice and text website guide/i }));
    const input = screen.getByLabelText(/Ask the website guide/i);

    await user.type(input, 'Who sees my address and phone number?{enter}');
    expect(await screen.findByText(/hidden from volunteers before acceptance/i)).toBeInTheDocument();

    await user.type(input, 'Switch to dark mode{enter}');
    await waitFor(() => {
      expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
    });
    expect(
      await screen.findByText(/Switched to Dark mode\. Would you like to ask anything else\?/i)
    ).toBeInTheDocument();

    const yesButtons = screen.getAllByRole('button', { name: 'Yes, ask more' });
    await user.click(yesButtons[yesButtons.length - 1]);
    expect(await screen.findByText(/Type or use the mic to ask your next question/i)).toBeInTheDocument();
    expect(screen.queryByText(/Auto-hiding in/i)).toBeNull();
  });

  it('captures SpeechRecognition voice commands cleanly even via onend fallback', async () => {
    const user = userEvent.setup();
    let activeInstance = null;

    class MockSpeechRecognition {
      constructor() {
        this.lang = '';
        this.interimResults = false;
        this.continuous = false;
        this.maxAlternatives = 1;
        this.onstart = null;
        this.onresult = null;
        this.onerror = null;
        this.onend = null;
        activeInstance = this;
      }
      start = vi.fn(() => {
        this.onstart?.();
      });
      stop = vi.fn();
      abort = vi.fn();
    }

    window.SpeechRecognition = MockSpeechRecognition;
    renderApp('/');

    await user.click(screen.getByRole('button', { name: /Open voice and text website guide/i }));
    await user.click(screen.getByRole('button', { name: /Speak command/i }));

    expect(activeInstance).not.toBeNull();
    expect(screen.getByText(/Listening... speak your command/i)).toBeInTheDocument();

    await act(async () => {
      activeInstance.onresult({
        results: [Object.assign([{ transcript: 'How does ResQLink work?' }], { isFinal: false })],
      });
      activeInstance.onend();
    });

    expect(await screen.findByRole('heading', { name: /How ResQLink coordinates aid/i })).toBeInTheDocument();
    expect(await screen.findByText(/Would you like to ask anything else\?/i)).toBeInTheDocument();
  });

  it('shows Citizen-specific starter options when signed in as Citizen and hides login/volunteer prompts', async () => {
    const user = userEvent.setup();
    const citizen = SEEDED_MOCK_USERS.find((u) => u.id === 'usr-cit-01');
    renderApp('/citizen/dashboard', citizen);

    await user.click(screen.getByRole('button', { name: /Open voice and text website guide/i }));
    expect(screen.getByText(/Citizen Guide \| Priya Raman/i)).toBeInTheDocument();
    expect(screen.getByText(/Signed in as Priya Raman \(Citizen\)/i)).toBeInTheDocument();

    expect(screen.getByRole('button', { name: 'Track my request' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Request history' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Helplines & support' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'How do I log in?' })).toBeNull();
    expect(screen.queryByRole('button', { name: 'Volunteer guide' })).toBeNull();

    await user.click(screen.getByRole('button', { name: 'Request history' }));
    expect(await screen.findByRole('heading', { name: /Request history/i })).toBeInTheDocument();
    expect(await screen.findByText(/Would you like to ask anything else\?/i)).toBeInTheDocument();
  });

  it('shows Volunteer-specific options when signed in as Volunteer and blocks Citizen-only report flow', async () => {
    const user = userEvent.setup();
    const volunteer = SEEDED_MOCK_USERS.find((u) => u.id === 'usr-vol-01');
    renderApp('/volunteer/dashboard', volunteer);

    await user.click(screen.getByRole('button', { name: /Open voice and text website guide/i }));
    expect(screen.getByText(/Volunteer Guide \| Karthik Subramanian/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'My assignments' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Availability' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Skills & profile' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'How do I log in?' })).toBeNull();
    expect(screen.queryByRole('button', { name: 'Report emergency' })).toBeNull();

    const input = screen.getByLabelText(/Ask the website guide/i);
    await user.type(input, 'Report an emergency{enter}');
    expect(
      await screen.findByText(/does not have access to emergency report submission/i)
    ).toBeInTheDocument();
  });

  it('immediately uses Groq Whisper recording when SpeechRecognition is blocked in Brave without asking user for a key', async () => {
    const user = userEvent.setup();
    vi.stubEnv('VITE_GROQ_API_KEY', 'gsk_env_configured_key');
    let activeRecognition = null;
    let activeRecorder = null;

    class BlockedSpeechRecognition {
      constructor() {
        this.onstart = null;
        this.onresult = null;
        this.onerror = null;
        this.onend = null;
        activeRecognition = this;
      }
      start = vi.fn(() => {
        this.onerror?.({ error: 'network' });
        this.onend?.();
      });
      stop = vi.fn();
      abort = vi.fn();
    }

    const mockTrackStop = vi.fn();
    Object.defineProperty(navigator, 'mediaDevices', {
      configurable: true,
      value: {
        getUserMedia: vi.fn(async () => ({
          getTracks: () => [{ stop: mockTrackStop }],
        })),
      },
    });

    class MockMediaRecorder {
      constructor() {
        this.mimeType = 'audio/webm';
        this.ondataavailable = null;
        this.onstop = null;
        activeRecorder = this;
      }
      static isTypeSupported = vi.fn(() => true);
      start = vi.fn();
      stop = vi.fn(() => {
        this.ondataavailable?.({ data: new Blob(['voice-bytes'], { type: 'audio/webm' }) });
        this.onstop?.();
      });
    }
    window.MediaRecorder = MockMediaRecorder;
    window.SpeechRecognition = BlockedSpeechRecognition;

    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockImplementation(async (url) => {
      if (String(url).includes('/audio/transcriptions')) {
        return {
          ok: true,
          json: async () => ({ text: 'How does ResQLink work?' }),
        };
      }
      return {
        ok: true,
        json: async () => ({
          choices: [
            {
              message: {
                content: JSON.stringify({
                  reply: 'Opening How ResQLink works.',
                  navigateTo: '/how-it-works',
                  navigateLabel: 'How it works',
                  pendingTopic: 'anything_else',
                  autoClose: true,
                  action: null,
                  quickReplies: [],
                }),
              },
            },
          ],
        }),
      };
    });

    renderApp('/');
    await user.click(screen.getByRole('button', { name: /Open voice and text website guide/i }));
    await user.click(screen.getByRole('button', { name: /Speak command/i }));

    expect(activeRecognition).not.toBeNull();
    expect(screen.queryByLabelText(/Enable Whisper mic/i)).toBeNull();
    expect(screen.queryByText(/VITE_GROQ_API_KEY/i)).toBeNull();
    expect(await screen.findByText(/Recording audio\.\.\. tap mic again to send/i)).toBeInTheDocument();
    expect(activeRecorder).not.toBeNull();

    await user.click(screen.getByRole('button', { name: /Stop voice command/i }));
    expect(await screen.findByRole('heading', { name: /How ResQLink coordinates aid/i })).toBeInTheDocument();
    expect(fetchSpy).toHaveBeenCalled();
    expect(mockTrackStop).toHaveBeenCalled();
  });

  it('immediately cancels spoken speech synthesis when closing via either X cross button', async () => {
    const user = userEvent.setup();
    const cancelSpy = vi.fn();
    const speakSpy = vi.fn();
    class MockUtterance {
      constructor(text) {
        this.text = text;
        this.lang = '';
        this.rate = 1;
      }
    }
    const origSynth = window.speechSynthesis;
    const origUtt = window.SpeechSynthesisUtterance;
    window.speechSynthesis = { speak: speakSpy, cancel: cancelSpy };
    window.SpeechSynthesisUtterance = MockUtterance;

    try {
      renderApp('/');
      await user.click(screen.getByRole('button', { name: /Open voice and text website guide/i }));
      await user.click(screen.getByRole('button', { name: /Read answers aloud/i }));

      const input = screen.getByLabelText(/Ask the website guide/i);
      await user.type(input, 'Who sees my address?{enter}');
      await screen.findByText(/hidden from volunteers before acceptance/i);
      expect(speakSpy).toHaveBeenCalled();

      cancelSpy.mockClear();
      await user.click(screen.getByRole('button', { name: /Close website guide/i }));
      expect(cancelSpy).toHaveBeenCalled();
      expect(screen.queryByRole('complementary', { name: /ResQLink Website Guide/i })).toBeNull();

      await user.click(screen.getByRole('button', { name: /Open voice and text website guide/i }));
      await user.type(screen.getByLabelText(/Ask the website guide/i), 'Switch to dark mode{enter}');
      await screen.findByText(/Switched to Dark mode/i);

      cancelSpy.mockClear();
      await user.click(screen.getByRole('button', { name: /Hide AI Help Assistant/i }));
      expect(cancelSpy).toHaveBeenCalled();
      expect(screen.queryByRole('complementary', { name: /ResQLink Website Guide/i })).toBeNull();
    } finally {
      window.speechSynthesis = origSynth;
      window.SpeechSynthesisUtterance = origUtt;
    }
  });
});
