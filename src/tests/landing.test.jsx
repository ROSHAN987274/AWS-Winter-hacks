import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it } from 'vitest';
import { AuthProvider } from '../context/AuthContext';
import { AppRoutes } from '../App';
import { HOME_SHOWCASE_IDS, HERO_SLIDE_IDS } from '../assets/mediaConfig';
import { Home } from '../pages/public/Home';
import { HowItWorks } from '../pages/public/HowItWorks';
import { Login } from '../pages/Login';
import { clearAllClientSessionData } from '../services/sessionCleanup';

function renderHome() {
  return render(
    <AuthProvider>
      <MemoryRouter initialEntries={['/']}>
        <Home />
      </MemoryRouter>
    </AuthProvider>
  );
}

describe('Home Page (Auto-Sliding 7-Photo Hero & Zero Repeats)', () => {
  beforeEach(() => {
    clearAllClientSessionData();
    document.documentElement.classList.remove('reduce-motion');
    document.documentElement.removeAttribute('data-reduce-motion');
  });

  it('keeps Hero slides and lower showcase photos strictly non-repeating and removes overlay pause button', async () => {
    const overlap = HERO_SLIDE_IDS.filter((id) => HOME_SHOWCASE_IDS.includes(id));
    expect(overlap).toHaveLength(0);

    renderHome();

    expect(
      await screen.findByRole('heading', {
        name: /Real help in minutes, not hours/i,
      })
    ).toBeInTheDocument();

    expect(
      screen.getAllByText('For life-threatening emergencies, call 112 first.').length
    ).toBeGreaterThanOrEqual(1);

    // Pause/Play button intentionally removed from Hero slider frame
    expect(
      screen.queryByRole('button', { name: /Pause posters|Auto-slide posters/i })
    ).toBeNull();

    // All 7 hero thumbnails present
    expect(
      screen.getByRole('group', { name: 'Disaster poster thumbnails' }).querySelectorAll('button')
    ).toHaveLength(7);

    // 8 category links preselecting category
    const floodLink = screen.getByRole('link', { name: /Flood rescue/i });
    expect(floodLink).toHaveAttribute('href', '/citizen/report?category=FLOOD_RESCUE');
    const medLink = screen.getByRole('link', { name: /Medical aid/i });
    expect(medLink).toHaveAttribute('href', '/citizen/report?category=MEDICAL');
  });

  it('supports HeroPosterSlider stepping, Reduce motion data attribute, and footer credits link', async () => {
    const user = userEvent.setup();
    renderHome();

    expect(screen.getByText('01 / 07')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Next poster' }));
    expect(screen.getByText('02 / 07')).toBeInTheDocument();

    const reduceBtn = screen.getByRole('button', { name: /Reduce motion/i });
    await user.click(reduceBtn);
    expect(document.documentElement.classList.contains('reduce-motion')).toBe(true);
    expect(document.documentElement.getAttribute('data-reduce-motion')).toBe('true');

    expect(screen.getByRole('link', { name: 'Media credits' })).toHaveAttribute('href', '/credits');
    expect(
      screen.getByText(/ResQLink is an independent volunteer coordination platform and is not a government service/i)
    ).toBeInTheDocument();
  });

  it('supports password view toggle and asterisk required indicator on /login, plus interactive 3D workflow on /how-it-works', async () => {
    const user = userEvent.setup();
    const { unmount } = render(
      <AuthProvider>
        <MemoryRouter initialEntries={['/login']}>
          <Login />
        </MemoryRouter>
      </AuthProvider>
    );

    const passwordInput = await screen.findByLabelText(/^Password/i);
    expect(passwordInput).toHaveAttribute('type', 'password');
    expect(screen.queryByText('(required)')).toBeNull();

    await user.click(screen.getByRole('button', { name: 'Show password' }));
    expect(passwordInput).toHaveAttribute('type', 'text');
    await user.click(screen.getByRole('button', { name: 'Hide password' }));
    expect(passwordInput).toHaveAttribute('type', 'password');
    unmount();

    render(
      <AuthProvider>
        <MemoryRouter initialEntries={['/how-it-works']}>
          <HowItWorks />
        </MemoryRouter>
      </AuthProvider>
    );

    expect(await screen.findByText(/End-to-end 3D dispatch pipeline/i)).toBeInTheDocument();
    expect(screen.getByText('Disaster strikes')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Stage 04: Volunteers matched/i }));
    expect(screen.getByText('Volunteers matched')).toBeInTheDocument();
  });

  it('opens direct emergency dial modal when clicking 112 and renders Disasters, Citizens, Volunteers, Organisations, About, Credits', async () => {
    const user = userEvent.setup();
    const { unmount } = render(
      <AuthProvider>
        <MemoryRouter initialEntries={['/']}>
          <AppRoutes />
        </MemoryRouter>
      </AuthProvider>
    );

    const callBtn = await screen.findByRole('button', { name: /Emergency\? Call 112/i });
    await user.click(callBtn);
    expect(await screen.findByRole('dialog', { name: /Call 112 now\?/i })).toBeInTheDocument();
    const dialLink = screen.getByRole('link', { name: /Dial 112/i });
    expect(dialLink).toHaveAttribute('href', 'tel:112');
    unmount();

    for (const [route, heading] of [
      ['/disasters', /Disasters we help coordinate/i],
      ['/disasters/flood', /Floods response/i],
      ['/citizens', /For citizens seeking help/i],
      ['/volunteers', /For verified field volunteers/i],
      ['/organisations', /For coordinators & NGOs/i],
      ['/about', /About ResQLink platform/i],
      ['/credits', /Public media credits/i],
    ]) {
      const { unmount: unmountPage } = render(
        <AuthProvider>
          <MemoryRouter initialEntries={[route]}>
            <AppRoutes />
          </MemoryRouter>
        </AuthProvider>
      );
      expect(await screen.findByRole('heading', { name: heading })).toBeInTheDocument();
      unmountPage();
    }
  });
});
