import { describe, it, vi, beforeEach, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import OwnersModal from '@/components/modal/owners-modal';
import { GroupingGroupMember } from '@/lib/types';

vi.mock('@/lib/actions', () => ({
    groupingOwners: vi.fn()
}));

describe('OwnersModal', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('should render and open the modal and shows owners when crown icon is clicked', async () => {
        const mockOwners: GroupingGroupMember[] = [
            {
                resultCode: 'SUCCESS',
                uid: 'testiwta',
                uhUuid: '99997010',
                name: 'Testf-iwt-a TestIAM-staff',
                firstName: 'Testf-iwt-a',
                lastName: 'TestIAM-staff'
            },
            {
                resultCode: 'SUCCESS',
                uid: 'testiwtb',
                uhUuid: '99997027',
                name: 'Testf-iwt-b TestIAM-staff',
                firstName: 'Testf-iwt-b',
                lastName: 'TestIAM-staff'
            }
        ];

        const onClose = vi.fn();

        render(
            <OwnersModal open={true} onClose={onClose} modalData={mockOwners} />
        );

        // const modal = await screen.findByRole('alertdialog');
        // expect(modal).toBeInTheDocument();

        expect(screen.getByText('Owners')).toBeInTheDocument();

        expect(screen.getByText('Username')).toBeInTheDocument();
        expect(screen.getByText('UH Number')).toBeInTheDocument();
        expect(screen.getByText('Name')).toBeInTheDocument();

        expect(screen.getByText('Testf-iwt-a TestIAM-staff')).toBeInTheDocument();
        expect(screen.getByText('Testf-iwt-b TestIAM-staff')).toBeInTheDocument();

        const closeButton = await screen.findByRole('button', { name: 'Close' });
        expect(closeButton).toBeInTheDocument();
    });
});
