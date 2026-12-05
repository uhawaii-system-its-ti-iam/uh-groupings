const TechnicalInfoSection = () => {
    const technicalInfoItems = [
        { name: 'React.js', url: process.env.NEXT_PUBLIC_REACT_DOCS_URL, description: '(Quickstart)' },
        { name: 'shadcn/ui', url: process.env.NEXT_PUBLIC_SHADCN_DOCS_URL, description: '(Guide)' },
        { name: 'Vitest', url: process.env.NEXT_PUBLIC_VITEST_DOCS_URL, description: '(Introduction)' },
        { name: 'Next.js', url: process.env.NEXT_PUBLIC_NEXTJS_DOCS_URL, description: '(Introduction)' },
        {
            name: 'Tanstack Table',
            url: process.env.NEXT_PUBLIC_TANSTACK_TABLE_DOCS_URL,
            description: '(Introduction)'
        },
        { name: 'React Testing Library', url: process.env.NEXT_PUBLIC_REACT_TESTING_LIBRARY_DOCS_URL, description: '(Documentation)' },
        { name: 'Typescript', url: process.env.NEXT_PUBLIC_TYPESCRIPT_DOCS_URL, description: '(Guide)' },
        {
            name: 'Tanstack Query',
            url: process.env.NEXT_PUBLIC_TANSTACK_QUERY_DOCS_URL,
            description: '(Guide)'
        },
        { name: '', url: '', description: '' },
        { name: 'Tailwind CSS', url: process.env.NEXT_PUBLIC_TAILWIND_DOCS_URL, description: '(Guide)' },
        { name: 'Iron Session', url: process.env.NEXT_PUBLIC_IRON_SESSION_URL, description: '(GitHub)' }
    ];

    return (
        <div className="container pb-10 pt-6">
            <h2 className="text-center text-text-color text-xl font-bold pb-7">TECHNICAL INFORMATION</h2>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <div className="col-span-1">
                    <h3 className="text-text-color text-lg pb-2">Resources</h3>
                    <p className="pb-3">
                        Source code is available on{' '}
                        <a
                            className="text-link-color hover:underline hover:text-link-hover-color"
                            href={process.env.NEXT_PUBLIC_UH_GROUPINGS_GITHUB_URL}
                        >
                            GitHub
                        </a>
                    </p>
                </div>
                <div className="col-span-3">
                    <h3 className="text-text-color text-lg pb-2">Technologies</h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 md:gap-4 gap-0">
                        {technicalInfoItems.map((item, index) => (
                            <div key={index}>
                                <p>
                                    {item.name}&nbsp;
                                    <a
                                        className="text-link-color hover:underline hover:text-link-hover-color"
                                        href={item.url}
                                        aria-label={`Link to ${item.name} ${item.description}`}
                                    >
                                        {item.description}
                                    </a>
                                </p>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default TechnicalInfoSection;
