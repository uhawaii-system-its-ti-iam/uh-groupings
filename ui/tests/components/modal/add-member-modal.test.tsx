import { render, screen } from '@testing-library/react';
import AddMemberModal from '@/components/modal/add-member-modal';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import userEvent from '@testing-library/user-event';

describe('AddMemberModal', () => {
    let mockConfirm: ReturnType<typeof vi.fn>;
    let mockClose: ReturnType<typeof vi.fn>;

    beforeEach(() => {
        mockConfirm = vi.fn();
        mockClose = vi.fn();
        vi.clearAllMocks();
    });

    const renderModal = () =>
        render(
            <AddMemberModal
                open={true}
                uid="testiwta"
                name="Testf-iwt-a TestIAM-staff"
                uhUuid="99997010"
                group="test-group"
                onConfirm={mockConfirm}
                onClose={mockClose}
            />
        );

    it('renders the modal with user info', () => {
        renderModal();

        expect(screen.getByTestId('add-member-modal')).toBeInTheDocument();
        expect(screen.getByText('Add Member')).toBeInTheDocument();
        expect(screen.getAllByText('Testf-iwt-a TestIAM-staff')).toHaveLength(2);
        expect(screen.getByText('testiwta')).toBeInTheDocument();
        expect(screen.getByText('99997010')).toBeInTheDocument();
        expect(screen.getAllByText('test-group')).toHaveLength(2);
    });

    it('calls onConfirm when "Yes" is clicked', async () => {
        const user = userEvent.setup();
        renderModal();

        await user.click(screen.getByRole('button', { name: 'Yes' }));

        expect(mockConfirm).toHaveBeenCalledTimes(1);
    });

    it('calls onClose when "Cancel" is clicked', async () => {
        const user = userEvent.setup();
        renderModal();

        await user.click(screen.getByRole('button', { name: 'Cancel' }));

        expect(mockClose).toHaveBeenCalled();
    });
});
