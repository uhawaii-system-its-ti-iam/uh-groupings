import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import GeneralInfoSection from '@/app/about/_components/general-info-section';

describe('GeneralInfoSection', () => {
    it('should render with question and answer', () => {
        render(<GeneralInfoSection />);

        expect(screen.getAllByText('?', { exact: false }).length).toBe(5);
    });

    it('should render the configured reference URLs', () => {
        render(<GeneralInfoSection />);

        const infoUrl = process.env.NEXT_PUBLIC_UH_GROUPINGS_INFO_URL;
        const requestFormUrl = process.env.NEXT_PUBLIC_GROUPING_REQUEST_FORM_URL;

        expect(infoUrl).toBeTruthy();
        expect(requestFormUrl).toBeTruthy();

        const links = screen.getAllByRole('link');
        const urls = links.map((link) => link.getAttribute('href'));

        expect(urls).toContain(infoUrl);
        expect(urls).toContain(requestFormUrl);
    });
});
