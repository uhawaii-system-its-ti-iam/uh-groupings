import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import TechnicalInfoSection from '@/app/about/_components/technical-info-section';

describe('TechnicalInfoSection', () => {
    it('should render with name, url, and description', () => {
        render(<TechnicalInfoSection />);

        const guideLinks = screen.getAllByText('(Guide)');
        const introductionLinks = screen.getAllByText('(Introduction)');

        expect(process.env.NEXT_PUBLIC_REACT_DOCS_URL).toBeTruthy();
        expect(process.env.NEXT_PUBLIC_SHADCN_DOCS_URL).toBeTruthy();
        expect(process.env.NEXT_PUBLIC_VITEST_DOCS_URL).toBeTruthy();
        expect(process.env.NEXT_PUBLIC_NEXTJS_DOCS_URL).toBeTruthy();
        expect(process.env.NEXT_PUBLIC_TANSTACK_TABLE_DOCS_URL).toBeTruthy();
        expect(process.env.NEXT_PUBLIC_REACT_TESTING_LIBRARY_DOCS_URL).toBeTruthy();
        expect(process.env.NEXT_PUBLIC_TYPESCRIPT_DOCS_URL).toBeTruthy();
        expect(process.env.NEXT_PUBLIC_TANSTACK_QUERY_DOCS_URL).toBeTruthy();
        expect(process.env.NEXT_PUBLIC_TAILWIND_DOCS_URL).toBeTruthy();
        expect(process.env.NEXT_PUBLIC_IRON_SESSION_URL).toBeTruthy();

        expect(screen.getByText('React.js')).toBeInTheDocument();
        expect(screen.getByText('(Quickstart)')).toBeInTheDocument();
        expect(screen.getByText('(Quickstart)')).toHaveAttribute(
            'href',
            process.env.NEXT_PUBLIC_REACT_DOCS_URL
        );

        expect(screen.getByText('shadcn/ui')).toBeInTheDocument();
        expect(guideLinks[0]).toBeInTheDocument();
        expect(guideLinks[0]).toHaveAttribute(
            'href',
            process.env.NEXT_PUBLIC_SHADCN_DOCS_URL
        );

        expect(screen.getByText('Vitest')).toBeInTheDocument();
        expect(introductionLinks[0]).toBeInTheDocument();
        expect(introductionLinks[0]).toHaveAttribute(
            'href',
            process.env.NEXT_PUBLIC_VITEST_DOCS_URL
        );

        expect(screen.getByText('Next.js')).toBeInTheDocument();
        expect(introductionLinks[1]).toBeInTheDocument();
        expect(introductionLinks[1]).toHaveAttribute(
            'href',
            process.env.NEXT_PUBLIC_NEXTJS_DOCS_URL
        );

        expect(screen.getByText('Tanstack Table')).toBeInTheDocument();
        expect(introductionLinks[2]).toBeInTheDocument();
        expect(introductionLinks[2]).toHaveAttribute(
            'href',
            process.env.NEXT_PUBLIC_TANSTACK_TABLE_DOCS_URL
        );

        expect(screen.getByText('React Testing Library')).toBeInTheDocument();
        expect(screen.getByText('(Documentation)')).toBeInTheDocument();
        expect(screen.getByText('(Documentation)')).toHaveAttribute(
            'href',
            process.env.NEXT_PUBLIC_REACT_TESTING_LIBRARY_DOCS_URL
        );

        expect(screen.getByText('Typescript')).toBeInTheDocument();
        expect(guideLinks[1]).toBeInTheDocument();
        expect(guideLinks[1]).toHaveAttribute(
            'href',
            process.env.NEXT_PUBLIC_TYPESCRIPT_DOCS_URL
        );

        expect(screen.getByText('Tanstack Query')).toBeInTheDocument();
        expect(guideLinks[2]).toBeInTheDocument();
        expect(guideLinks[2]).toHaveAttribute(
            'href',
            process.env.NEXT_PUBLIC_TANSTACK_QUERY_DOCS_URL
        );

        expect(screen.getByText('Tailwind CSS')).toBeInTheDocument();
        expect(guideLinks[3]).toBeInTheDocument();
        expect(guideLinks[3]).toHaveAttribute(
            'href',
            process.env.NEXT_PUBLIC_TAILWIND_DOCS_URL
        );

        expect(screen.getByText('Iron Session')).toBeInTheDocument();
        expect(screen.getByText('(GitHub)')).toBeInTheDocument();
        expect(screen.getByText('(GitHub)')).toHaveAttribute(
            'href',
            process.env.NEXT_PUBLIC_IRON_SESSION_URL
        );
    });

    it('should render the configured UH Groupings GitHub URL', () => {
        render(<TechnicalInfoSection />);

        const githubUrl = process.env.NEXT_PUBLIC_UH_GROUPINGS_GITHUB_URL;

        expect(githubUrl).toBeTruthy();

        const links = screen.getAllByRole('link');
        const urls = links.map((link) => link.getAttribute('href'));

        expect(urls).toContain(githubUrl);
    });
});
