import GroupingMemberNameCell from '@/app/groupings/[groupingPath]/@tab/_components/grouping-members-table/table-element/grouping-member-name-cell';
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

describe('GroupingMemberNameCell', () => {
    const name = 'Testf-iwt-a TestIAM-staff';
    const uid = 'testiwta';
    const uhUuid = '99997010';

    it('should render the name', () => {
        render(<GroupingMemberNameCell name={name} uid={uid} uhUuid={uhUuid} />);
        expect(screen.getByText(name)).toBeInTheDocument();
    });

    it('should render the departmental account icon', () => {
        // Matching uid and uhUuid values deliberately simulate departmental accounts.
        const { rerender } = render(<GroupingMemberNameCell name={name} uid="testiwta" uhUuid="testiwta" />);
        expect(screen.getByLabelText('Departmental Account Icon')).toBeInTheDocument();

        rerender(<GroupingMemberNameCell name={name} uid="testiwtb" uhUuid="testiwtb" />);
        expect(screen.getByLabelText('Departmental Account Icon')).toBeInTheDocument();
    });

    it('should not render the departmental account icon for a personal account or missing UH UUID', () => {
        const { rerender } = render(<GroupingMemberNameCell name={name} uid={uid} uhUuid={uhUuid} />);
        expect(screen.queryByLabelText('Departmental Account Icon')).not.toBeInTheDocument();

        rerender(<GroupingMemberNameCell name={name} uid={uid} uhUuid="" />);
        expect(screen.queryByLabelText('Departmental Account Icon')).not.toBeInTheDocument();
    });
});
