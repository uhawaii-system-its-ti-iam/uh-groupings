import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import Footer from '@/components/layout/footer';

describe('Footer', () => {
    it('should render a footer with the UH System logo and appropriate links', () => {
        render(<Footer />);

        const nonDiscriminationUrl = process.env.NEXT_PUBLIC_NON_DISCRIMINATION_POLICY_URL;
        const executivePolicyUrl = process.env.NEXT_PUBLIC_EXECUTIVE_POLICY_URL;

        expect(nonDiscriminationUrl).toBeTruthy();
        expect(executivePolicyUrl).toBeTruthy();

        expect(screen.getByRole('contentinfo')).toBeInTheDocument();
        expect(screen.getByRole('img', { name: 'UH System logo' })).toHaveAttribute(
            'src',
            '/uhgroupings/uh-logo-system.svg'
        );
        expect(
            screen.getByRole('link', {
                name: 'equal opportunity institution'
            })
        ).toHaveAttribute('href', nonDiscriminationUrl);
        expect(screen.getByRole('link', { name: 'Usage Policy' })).toHaveAttribute(
            'href',
            executivePolicyUrl
        );
    });
});
