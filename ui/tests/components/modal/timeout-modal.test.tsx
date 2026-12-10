import { vi, describe, beforeEach, afterEach, it, expect } from 'vitest';
import Role from '@/lib/access/role';
import User from '@/lib/access/user';
import TimeoutModal from '@/components/modal/timeout-modal';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { signOutFromEntra } from '@/lib/auth-client';

const testUser: User = JSON.parse(process.env.TEST_USER_A as string);

const timeoutMinutes = Number(process.env.NEXT_PUBLIC_SESSION_TIMEOUT_MINUTES);
const warningMinutes = Number(process.env.NEXT_PUBLIC_SESSION_WARNING_MINUTES);

const timeout = 1000 * 60 * timeoutMinutes;
const promptBeforeIdle = 1000 * 60 * warningMinutes;
const promptTime = timeout - promptBeforeIdle;

vi.mock('@/lib/auth-client', () => ({ signOutFromEntra: vi.fn() }));

describe('TimeoutModal', () => {
    beforeEach(() => {
        vi.useFakeTimers();
        vi.clearAllMocks();

        expect(timeoutMinutes).toBeGreaterThan(0);
        expect(warningMinutes).toBeGreaterThan(0);
        expect(warningMinutes).toBeLessThan(timeoutMinutes);
    });

    afterEach(() => {
        vi.useRealTimers();
        testUser.roles = [];
    });

    it('should not open the timeout modal when the user is not logged-in', () => {
        render(<TimeoutModal currentUser={testUser} />);

        act(() => vi.advanceTimersByTime(promptTime));
        fireEvent.focus(document);

        expect(screen.queryByRole('alertdialog', { name: 'Inactivity Warning' })).not.toBeInTheDocument();
    });

    it('should not open the timeout modal before the configured warning time', () => {
        testUser.roles.push(Role.UH);
        render(<TimeoutModal currentUser={testUser} />);

        act(() => vi.advanceTimersByTime(promptTime - 1000));
        fireEvent.focus(document);

        expect(screen.queryByRole('alertdialog', { name: 'Inactivity Warning' })).not.toBeInTheDocument();
    });

    it('should open the timeout modal after the configured idle time', () => {
        testUser.roles.push(Role.UH);
        render(<TimeoutModal currentUser={testUser} />);

        act(() => vi.advanceTimersByTime(promptTime));
        fireEvent.focus(document);

        expect(screen.getByRole('alertdialog', { name: 'Inactivity Warning' })).toBeInTheDocument();
    });

    it('should display the countdown timer', () => {
        testUser.roles.push(Role.UH);
        render(<TimeoutModal currentUser={testUser} />);

        act(() => vi.advanceTimersByTime(promptTime));
        fireEvent.focus(document);

        expect(screen.getByRole('alertdialog', { name: 'Inactivity Warning' })).toBeInTheDocument();

        for (let i = warningMinutes; i >= 0; i--) {
            const matches = screen.getAllByText((_, element) =>
                element?.tagName === 'P' && element.textContent?.includes(`${i}:00`)
            );
            expect(matches.length).toBe(1);

            if (i > 0) {
                act(() => vi.advanceTimersByTime(1000 * 60));
                fireEvent.focus(document);
            }
        }
    });

    it('should reset the idle timer when "Stay logged in" is pressed', () => {
        testUser.roles.push(Role.UH);
        render(<TimeoutModal currentUser={testUser} />);

        act(() => vi.advanceTimersByTime(promptTime));
        fireEvent.focus(document);

        expect(screen.getByRole('alertdialog', { name: 'Inactivity Warning' })).toBeInTheDocument();
        fireEvent.click(screen.getByRole('button', { name: 'Stay logged in' }));
        expect(screen.queryByRole('alertdialog', { name: 'Inactivity Warning' })).not.toBeInTheDocument();

        act(() => vi.advanceTimersByTime(promptTime - 1000));
        fireEvent.focus(document);

        expect(screen.queryByRole('alertdialog', { name: 'Inactivity Warning' })).not.toBeInTheDocument();
    });

    it('should logout when "Log off now" is pressed', () => {
        testUser.roles.push(Role.UH);
        render(<TimeoutModal currentUser={testUser} />);

        act(() => vi.advanceTimersByTime(promptTime));
        fireEvent.focus(document);

        expect(screen.getByRole('alertdialog', { name: 'Inactivity Warning' })).toBeInTheDocument();
        fireEvent.click(screen.getByText('Log off now'));
        expect(signOutFromEntra).toHaveBeenCalled();
    });

    it('should logout after the configured session timeout', () => {
        testUser.roles.push(Role.UH);
        render(<TimeoutModal currentUser={testUser} />);

        act(() => vi.advanceTimersByTime(timeout + 1));
        fireEvent.focus(document);

        expect(signOutFromEntra).toHaveBeenCalled();
    });
});
