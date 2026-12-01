import GroupingMembersTable from '@/app/groupings/[groupingPath]/@tab/_components/grouping-members-table/grouping-members-table';
import { GroupingGroupMember, GroupingGroupMembers } from '@/lib/types';
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { createMockProviders } from 'tests/vitest.setup';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import * as Actions from '@/lib/actions';
import userEvent from '@testing-library/user-event';
import { type OnUrlUpdateFunction } from 'nuqs/adapters/testing';

vi.mock('next/navigation', () => ({
    useRouter: () => ({
        refresh: vi.fn(),
        push: vi.fn(),
        replace: vi.fn(),
        back: vi.fn(),
        forward: vi.fn()
    })
}));

const pageSize = parseInt(process.env.NEXT_PUBLIC_PAGE_SIZE as string);

describe('GroupingMembersTable', () => {
    const groupingPath = 'tmp:testiwta:testiwta-aux';

    const groupingMembers: GroupingGroupMember[] = [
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
        },
        {
            resultCode: 'SUCCESS',
            uid: 'testiwtc',
            uhUuid: '99997033',
            name: 'Testf-iwt-c TestIAM-staff',
            firstName: 'Testf-iwt-c',
            lastName: 'TestIAM-staff'
        },
        {
            resultCode: 'SUCCESS',
            uid: 'testiwtd',
            uhUuid: '99997043',
            name: 'Testf-iwt-d TestIAM-faculty',
            firstName: 'Testf-iwt-d',
            lastName: 'TestIAM-faculty'
        },
        {
            resultCode: 'SUCCESS',
            uid: 'testiwte',
            uhUuid: '99997056',
            name: 'Testf-iwt-e TestIAM-student',
            firstName: 'Testf-iwt-e',
            lastName: 'TestIAM-student'
        }
    ];
    const mockGroupingGroupMembers = {
        resultCode: 'SUCCESS',
        groupPath: 'tmp:testiwta:testiwta-aux',
        size: groupingMembers.length,
        members: groupingMembers
    } as GroupingGroupMembers;

    describe('Columns', () => {
        it('should not display the "Basis?" or "Listing" columns in the Basis and Owners tabs', async () => {
            const { rerender } = render(
                <GroupingMembersTable
                    groupingGroupMembers={mockGroupingGroupMembers}
                    groupingPath={groupingPath}
                    group="basis"
                />,
                {
                    wrapper: createMockProviders()
                }
            );
            expect(screen.queryByText('Basis?')).not.toBeInTheDocument();
            expect(screen.queryByText('Listing')).not.toBeInTheDocument();

            rerender(
                <GroupingMembersTable
                    groupingGroupMembers={mockGroupingGroupMembers}
                    groupingPath={groupingPath}
                    group="owners"
                />
            );
            expect(screen.queryByText('Basis?')).not.toBeInTheDocument();
            expect(screen.queryByText('Listing')).not.toBeInTheDocument();
        });

        describe('Listing', () => {
            it('should display the column in the All Members tab', async () => {
                render(
                    <GroupingMembersTable
                        groupingGroupMembers={mockGroupingGroupMembers}
                        groupingPath={groupingPath}
                    />,
                    {
                        wrapper: createMockProviders()
                    }
                );

                expect(screen.getByText('Listing')).toBeInTheDocument();
            });

            it('should call getGroupingMembersWhereListed with the current page members', async () => {
                const getGroupingMembersWhereListedSpy = vi.spyOn(Actions, 'getGroupingMembersWhereListed');
                getGroupingMembersWhereListedSpy.mockResolvedValue({
                    members: mockGroupingGroupMembers.members.slice(0, pageSize).map((member) => ({
                        ...member,
                        whereListed: 'Basis & Include'
                    }))
                });

                render(
                    <GroupingMembersTable
                        groupingGroupMembers={mockGroupingGroupMembers}
                        groupingPath={groupingPath}
                    />,
                    {
                        wrapper: createMockProviders()
                    }
                );

                expect(getGroupingMembersWhereListedSpy).toHaveBeenCalledWith(
                    groupingPath,
                    mockGroupingGroupMembers.members.slice(0, pageSize).map((member) => member.uhUuid)
                );
            });
        });

        describe('Basis?', () => {
            it('should display the column in the Include and Exclude tabs', async () => {
                const { rerender } = render(
                    <GroupingMembersTable
                        groupingGroupMembers={mockGroupingGroupMembers}
                        groupingPath={groupingPath}
                        group="include"
                    />,
                    {
                        wrapper: createMockProviders()
                    }
                );
                expect(screen.getByText('Basis?')).toBeInTheDocument();

                rerender(
                    <GroupingMembersTable
                        groupingGroupMembers={mockGroupingGroupMembers}
                        groupingPath={groupingPath}
                        group="exclude"
                    />
                );
                expect(screen.getByText('Basis?')).toBeInTheDocument();
            });

            it('should call getGroupingMembersIsBasis with the current page members', async () => {
                const getGroupingMembersIsBasisSpy = vi.spyOn(Actions, 'getGroupingMembersIsBasis');
                getGroupingMembersIsBasisSpy.mockResolvedValue({
                    members: mockGroupingGroupMembers.members.slice(0, pageSize).map((member) => ({
                        ...member,
                        whereListed: 'Basis'
                    }))
                });

                render(
                    <GroupingMembersTable
                        groupingGroupMembers={mockGroupingGroupMembers}
                        groupingPath={groupingPath}
                        group="include"
                    />,
                    {
                        wrapper: createMockProviders()
                    }
                );

                expect(getGroupingMembersIsBasisSpy).toHaveBeenCalledWith(
                    groupingPath,
                    mockGroupingGroupMembers.members.slice(0, pageSize).map((member) => member.uhUuid)
                );
            });
        });

        describe('Checkbox Column', () => {
            it.each(['include', 'exclude'] as const)(
                'should display the checkbox column in the %s tab',
                async (tab) => {
                    render(
                        <GroupingMembersTable
                            groupingGroupMembers={mockGroupingGroupMembers}
                            groupingPath={groupingPath}
                            group={tab}
                        />,
                        {
                            wrapper: createMockProviders()
                        }
                    );

                    // Verify presence of "select all rows" checkbox.
                    expect(screen.getByRole('checkbox', { name: /select all rows/i })).toBeInTheDocument();
                    // Verify presence of row checkboxes.
                    const rowCheckBoxes = screen.getAllByRole('checkbox', { name: /select row/i });
                    expect(rowCheckBoxes).toHaveLength(mockGroupingGroupMembers.members.length);
                }
            );

            it.each([
                { name: 'allMembers', group: undefined },
                { name: 'basis', group: 'basis' as const },
                { name: 'owners', group: 'owners' as const }
            ])('should NOT display the checkbox column in the $name tab', async ({ group }) => {
                render(
                    <GroupingMembersTable
                        groupingGroupMembers={mockGroupingGroupMembers}
                        groupingPath={groupingPath}
                        group={group}
                    />,
                    {
                        wrapper: createMockProviders()
                    }
                );

                // Verify absence of select all rows checkbox.
                expect(screen.queryByRole('checkbox', { name: /select all rows/i })).not.toBeInTheDocument();

                // Verify Absence of row checkboxes.
                const rowCheckBoxes = screen.queryAllByRole('checkbox', { name: /select row/i });
                expect(rowCheckBoxes).toHaveLength(0);
            });

            describe('Checkbox Selection Behavior', () => {
                let user: ReturnType<typeof userEvent.setup>;
                let selectAllCheckbox: HTMLElement;
                let rowCheckboxes: HTMLElement[];
                beforeEach(() => {
                    user = userEvent.setup();
                    render(
                        <GroupingMembersTable
                            groupingGroupMembers={mockGroupingGroupMembers}
                            groupingPath={groupingPath}
                            group="include"
                        />,
                        {
                            wrapper: createMockProviders()
                        }
                    );
                    selectAllCheckbox = screen.getByRole('checkbox', { name: /select all rows/i });
                    rowCheckboxes = screen.getAllByRole('checkbox', { name: /select row/i });
                });

                it('should show initial unchecked state for all checkboxes', async () => {
                    expect(selectAllCheckbox).not.toBeChecked();
                    rowCheckboxes.forEach((checkbox) => {
                        expect(checkbox).not.toBeChecked();
                    });
                });

                it('should select a single checkbox when clicked', async () => {
                    await user.click(rowCheckboxes[0]);

                    expect(rowCheckboxes[0]).toBeChecked();
                    // other checkboxes should remain unchecked
                    for (let i = 1; i < rowCheckboxes.length; i++) {
                        expect(rowCheckboxes[i]).not.toBeChecked();
                    }
                    expect(selectAllCheckbox).not.toBeChecked();
                });

                it('should unselect a single checkbox when clicked again', async () => {
                    await user.click(rowCheckboxes[0]);
                    expect(rowCheckboxes[0]).toBeChecked();

                    await user.click(rowCheckboxes[0]);
                    expect(rowCheckboxes[0]).not.toBeChecked();
                });

                it('should check the select-all checkbox it is clicked and uncheck when clicked again', async () => {
                    expect(selectAllCheckbox).not.toBeChecked();
                    await user.click(selectAllCheckbox);

                    expect(selectAllCheckbox).toBeChecked();

                    await user.click(selectAllCheckbox);
                    expect(selectAllCheckbox).not.toBeChecked();
                });

                // Passing using fireEvent
                it('should select all row checkboxes when select-all gets checked (fireEvent)', async () => {
                    // Use fireEvent.click instead of user.click
                    fireEvent.click(selectAllCheckbox);

                    expect(selectAllCheckbox).toBeChecked();

                    // Query fresh rowCheckboxes
                    const rowCheckboxes = screen.getAllByRole('checkbox', { name: /select row/i });
                    rowCheckboxes.forEach((checkbox) => {
                        expect(checkbox).toBeChecked();
                    });
                });

                it('should unselect all row checkboxes when select-all gets unchecked (fireEvent)', async () => {
                    fireEvent.click(selectAllCheckbox);

                    await waitFor(() => {
                        expect(selectAllCheckbox).toBeChecked();
                        const rowCheckboxes = screen.getAllByRole('checkbox', { name: /select row/i });
                        rowCheckboxes.forEach((checkbox) => {
                            expect(checkbox).toBeChecked();
                        });
                    });

                    // Now Uncheck select-all - re-query to avoid stale reference
                    const updatedSelectAll = screen.getByRole('checkbox', { name: /select all rows/i });
                    fireEvent.click(updatedSelectAll);

                    // Query updated row checkboxes
                    await waitFor(() => {
                        const uncheckRowCheckboxes = screen.getAllByRole('checkbox', { name: /select row/i });
                        uncheckRowCheckboxes.forEach((checkbox) => {
                            expect(checkbox).not.toBeChecked();
                        });
                    });
                });

                it('should uncheck select-all when any individual checkbox gets unchecked', async () => {
                    // First select all
                    fireEvent.click(selectAllCheckbox);
                    expect(selectAllCheckbox).toBeChecked();

                    // Verify all row checkboxes are checked
                    const rowCheckboxes = screen.getAllByRole('checkbox', { name: /select row/i });
                    rowCheckboxes.forEach((checkbox) => {
                        expect(checkbox).toBeChecked();
                    });

                    // Then uncheck one individual checkbox
                    fireEvent.click(rowCheckboxes[0]);
                    const selectAllCheckboxUnchecked = screen.getByRole('checkbox', { name: /select all rows/i });
                    expect(selectAllCheckboxUnchecked).not.toBeChecked();

                    // Other checkboxes should remain checked
                    for (let i = 1; i < rowCheckboxes.length; i++) {
                        expect(rowCheckboxes[i]).toBeChecked();
                    }
                });
            });

            // Tests for checkbox being disabled upon input in the inputbox

            describe.each(['include', 'exclude'] as const)(
                'Checkbox Disabling When Input Box Has Content (%s tab)',
                (tab) => {
                    let user: ReturnType<typeof userEvent.setup>;
                    let selectAllCheckbox: HTMLElement;
                    let rowCheckboxes: HTMLElement[];
                    let inputBox: HTMLElement;

                    beforeEach(() => {
                        user = userEvent.setup();
                        render(
                            <GroupingMembersTable
                                groupingGroupMembers={mockGroupingGroupMembers}
                                groupingPath={groupingPath}
                                group={tab}
                            />,
                            { wrapper: createMockProviders() }
                        );
                        selectAllCheckbox = screen.getByRole('checkbox', { name: /select all rows/i });
                        rowCheckboxes = screen.getAllByRole('checkbox', { name: /select row/i });
                        inputBox = screen.getByPlaceholderText(/UH Username or UH Number/i);
                    });

                    // Basic Cases of Input Box

                    it('should disable and uncheck checkboxes when one row is checked and user types in input', async () => {
                        await user.click(rowCheckboxes[0]);
                        expect(rowCheckboxes[0]).toBeChecked();

                        await user.type(inputBox, 'testiwta');

                        await waitFor(() => {
                            const updated = screen.getAllByRole('checkbox', { name: /select row/i });
                            expect(updated[0]).not.toBeChecked();
                            expect(updated[0]).toBeDisabled();
                            expect(screen.getByRole('checkbox', { name: /select all rows/i })).toBeDisabled();
                        });
                    });

                    it('should disable and uncheck checkboxes when multiple rows are checked and user types in input', async () => {
                        await user.click(rowCheckboxes[0]);
                        await user.click(rowCheckboxes[1]);
                        await user.click(rowCheckboxes[2]);
                        expect(rowCheckboxes[0]).toBeChecked();
                        expect(rowCheckboxes[1]).toBeChecked();
                        expect(rowCheckboxes[2]).toBeChecked();

                        await user.type(inputBox, 'testiwta');

                        await waitFor(() => {
                            const updated = screen.getAllByRole('checkbox', { name: /select row/i });
                            expect(updated[0]).not.toBeChecked();
                            expect(updated[1]).not.toBeChecked();
                            expect(updated[2]).not.toBeChecked();
                            updated.forEach((cb) => expect(cb).toBeDisabled());
                        });
                    });

                    it('should disable and uncheck all checkboxes when select-all is checked and user types in input', async () => {
                        fireEvent.click(selectAllCheckbox);
                        await waitFor(() => expect(selectAllCheckbox).toBeChecked());

                        await user.type(inputBox, 'testiwta');

                        await waitFor(() => {
                            const updatedSelectAll = screen.getByRole('checkbox', { name: /select all rows/i });
                            const updated = screen.getAllByRole('checkbox', { name: /select row/i });
                            expect(updatedSelectAll).not.toBeChecked();
                            expect(updatedSelectAll).toBeDisabled();
                            updated.forEach((cb) => {
                                expect(cb).not.toBeChecked();
                                expect(cb).toBeDisabled();
                            });
                        });
                    });

                    it('should disable checkboxes when no rows are checked and user types in input', async () => {
                        rowCheckboxes.forEach((cb) => expect(cb).not.toBeChecked());

                        await user.type(inputBox, 'testiwta');

                        await waitFor(() => {
                            const updated = screen.getAllByRole('checkbox', { name: /select row/i });
                            const updatedSelectAll = screen.getByRole('checkbox', { name: /select all rows/i });
                            updated.forEach((cb) => expect(cb).toBeDisabled());
                            expect(updatedSelectAll).toBeDisabled();
                        });
                    });

                    // Clearing Input Re-enables Checkboxes

                    it('should re-enable checkboxes when input is cleared after typing', async () => {
                        await user.type(inputBox, 'testiwta');
                        await waitFor(() => {
                            expect(screen.getAllByRole('checkbox', { name: /select row/i })[0]).toBeDisabled();
                        });

                        await user.clear(inputBox);

                        await waitFor(() => {
                            const updated = screen.getAllByRole('checkbox', { name: /select row/i });
                            const updatedSelectAll = screen.getByRole('checkbox', { name: /select all rows/i });
                            updated.forEach((cb) => expect(cb).not.toBeDisabled());
                            expect(updatedSelectAll).not.toBeDisabled();
                        });
                    });

                    // Separator Input Cases

                    it('should disable and uncheck checkboxes when spaces-only input is entered', async () => {
                        await user.click(rowCheckboxes[0]);
                        expect(rowCheckboxes[0]).toBeChecked();

                        fireEvent.change(inputBox, { target: { value: '   ' } });

                        await waitFor(() => {
                            const updated = screen.getAllByRole('checkbox', { name: /select row/i });
                            expect(updated[0]).not.toBeChecked();
                            expect(updated[0]).toBeDisabled();
                        });
                    });

                    it('should disable and uncheck checkboxes when commas-only input is entered', async () => {
                        await user.click(rowCheckboxes[0]);
                        expect(rowCheckboxes[0]).toBeChecked();

                        await user.type(inputBox, ',,,');

                        await waitFor(() => {
                            const updated = screen.getAllByRole('checkbox', { name: /select row/i });
                            expect(updated[0]).not.toBeChecked();
                            expect(updated[0]).toBeDisabled();
                        });
                    });

                    it('should disable and uncheck checkboxes when a mix of spaces and commas is entered', async () => {
                        await user.click(rowCheckboxes[0]);
                        expect(rowCheckboxes[0]).toBeChecked();

                        fireEvent.change(inputBox, { target: { value: ' , , ,' } });

                        await waitFor(() => {
                            const updated = screen.getAllByRole('checkbox', { name: /select row/i });
                            expect(updated[0]).not.toBeChecked();
                            expect(updated[0]).toBeDisabled();
                        });
                    });

                    it('should not disable checkboxes when clicking into an empty input box without typing', async () => {
                        // Checkboxes start out enabled
                        rowCheckboxes.forEach((cb) => expect(cb).not.toBeDisabled());
                        expect(screen.getByRole('checkbox', { name: /select all rows/i })).not.toBeDisabled();

                        // Click the input without typing anything
                        await user.click(inputBox);

                        // Checkboxes should remain enabled - empty input means no disabling
                        await waitFor(() => {
                            const updated = screen.getAllByRole('checkbox', { name: /select row/i });
                            const updatedSelectAll = screen.getByRole('checkbox', { name: /select all rows/i });
                            updated.forEach((cb) => expect(cb).not.toBeDisabled());
                            expect(updatedSelectAll).not.toBeDisabled();
                        });
                    });

                    // Paste Cases (simulated a paste using fireEvent.change)

                    it('should disable checkboxes when 0 rows are checked and user pastes input', async () => {
                        rowCheckboxes.forEach((cb) => expect(cb).not.toBeChecked());

                        await user.click(inputBox);
                        fireEvent.change(inputBox, { target: { value: 'testiwta' } });

                        await waitFor(() => {
                            const updated = screen.getAllByRole('checkbox', { name: /select row/i });
                            updated.forEach((cb) => expect(cb).toBeDisabled());
                        });
                    });

                    it('should disable and uncheck checkboxes when some rows are checked and user pastes input', async () => {
                        await user.click(rowCheckboxes[0]);
                        await user.click(rowCheckboxes[1]);
                        expect(rowCheckboxes[0]).toBeChecked();
                        expect(rowCheckboxes[1]).toBeChecked();

                        await user.click(inputBox);
                        fireEvent.change(inputBox, { target: { value: 'testiwta' } });

                        await waitFor(() => {
                            const updated = screen.getAllByRole('checkbox', { name: /select row/i });
                            expect(updated[0]).not.toBeChecked();
                            expect(updated[1]).not.toBeChecked();
                            updated.forEach((cb) => expect(cb).toBeDisabled());
                        });
                    });

                    it('should disable and uncheck all checkboxes when all are selected and user pastes input', async () => {
                        fireEvent.click(selectAllCheckbox);
                        await waitFor(() => expect(selectAllCheckbox).toBeChecked());

                        await user.click(inputBox);
                        fireEvent.change(inputBox, { target: { value: 'testiwta' } });

                        await waitFor(() => {
                            const updatedSelectAll = screen.getByRole('checkbox', { name: /select all rows/i });
                            const updated = screen.getAllByRole('checkbox', { name: /select row/i });
                            expect(updatedSelectAll).not.toBeChecked();
                            expect(updatedSelectAll).toBeDisabled();
                            updated.forEach((cb) => {
                                expect(cb).not.toBeChecked();
                                expect(cb).toBeDisabled();
                            });
                        });
                    });

                    // Click Outside Input Box (with content) – checkboxes remain disabled

                    it('should keep checkboxes disabled when user clicks outside the input box while it still has content', async () => {
                        await user.type(inputBox, 'testiwta');
                        await waitFor(() => {
                            expect(screen.getAllByRole('checkbox', { name: /select row/i })[0]).toBeDisabled();
                        });

                        await user.click(document.body);

                        await waitFor(() => {
                            const updated = screen.getAllByRole('checkbox', { name: /select row/i });
                            updated.forEach((cb) => expect(cb).toBeDisabled());
                        });
                    });

                    // Different Pages Cases
                    // Selections accumulated across pages are all cleared once input is entered.

                    it('should clear all current-page selections and disable checkboxes when user types in input (cross-page clearing)', async () => {
                        await user.click(rowCheckboxes[0]);
                        await user.click(rowCheckboxes[1]);
                        expect(rowCheckboxes[0]).toBeChecked();
                        expect(rowCheckboxes[1]).toBeChecked();

                        await user.type(inputBox, 'testiwta');

                        await waitFor(() => {
                            const updated = screen.getAllByRole('checkbox', { name: /select row/i });
                            updated.forEach((cb) => {
                                expect(cb).not.toBeChecked();
                                expect(cb).toBeDisabled();
                            });
                        });
                    });

                    it('should clear all current-page selections and disable checkboxes when user pastes input (cross-page clearing)', async () => {
                        await user.click(rowCheckboxes[0]);
                        await user.click(rowCheckboxes[1]);
                        expect(rowCheckboxes[0]).toBeChecked();
                        expect(rowCheckboxes[1]).toBeChecked();

                        await user.click(inputBox);
                        fireEvent.change(inputBox, { target: { value: 'testiwta' } });

                        await waitFor(() => {
                            const updated = screen.getAllByRole('checkbox', { name: /select row/i });
                            updated.forEach((cb) => {
                                expect(cb).not.toBeChecked();
                                expect(cb).toBeDisabled();
                            });
                        });
                    });
                }
            );
        });

        // Check for trash icon
        describe('Trash Icon', () => {
            const tabsWithTrashIcon = ['include', 'exclude', 'owners'] as const;

            it.each(tabsWithTrashIcon)('should display trash icon in the %s tab', async (tab) => {
                render(
                    <GroupingMembersTable
                        groupingGroupMembers={mockGroupingGroupMembers}
                        groupingPath={groupingPath}
                        group={tab}
                    />,
                    {
                        wrapper: createMockProviders()
                    }
                );

                const trashIcons = screen.getAllByRole('button', { name: /remove member/i });
                // Check if the number of trash icons is equal to the number of grouping members
                expect(trashIcons).toHaveLength(mockGroupingGroupMembers.members.length);
            });

            // Absence of trash icons in All Members and Basis tabs
            it.each([
                { name: 'allMembers', group: undefined },
                { name: 'basis', group: 'basis' as const }
            ])('should not display trash icon in the $name tab', async ({ group }) => {
                render(
                    <GroupingMembersTable
                        groupingGroupMembers={mockGroupingGroupMembers}
                        groupingPath={groupingPath}
                        group={group}
                    />,
                    {
                        wrapper: createMockProviders()
                    }
                );

                const trashIcons = screen.queryAllByRole('button', { name: /remove member/i });
                // Check if there are no trash icons
                expect(trashIcons).toHaveLength(0);
            });

            it('should open RemoveMemberModal with correct member when trash icon is clicked', async () => {
                render(
                    <GroupingMembersTable
                        groupingGroupMembers={mockGroupingGroupMembers}
                        groupingPath={groupingPath}
                        group="include"
                    />,
                    { wrapper: createMockProviders() }
                );

                // click the trash icon
                const trashIconButton = screen.getAllByRole('button', { name: /remove member/i })[0];
                await fireEvent.click(trashIconButton);

                // Expect modal to show
                await waitFor(() => {
                    const modal = screen.getByTestId('remove-member-modal');
                    expect(modal).toBeInTheDocument();

                    //expect title:
                    expect(within(modal).getByText('Remove Member')).toBeInTheDocument();

                    // Expect matching names of member to remove
                    const firstMember = mockGroupingGroupMembers.members[0];
                    expect(within(modal).getAllByText(firstMember.name)[0]).toBeInTheDocument();
                    expect(within(modal).getAllByText(firstMember.uhUuid)[0]).toBeInTheDocument();
                    expect(within(modal).getAllByText(firstMember.uid)[0]).toBeInTheDocument();
                });
            });
        });
    });

    describe('RemoveMemberModal', () => {
        it('should close the remove member modal when cancel action is triggered', async () => {
            //open remove member modal through click of trash icon
            render(
                <GroupingMembersTable
                    groupingGroupMembers={mockGroupingGroupMembers}
                    groupingPath={groupingPath}
                    group="include"
                />,
                { wrapper: createMockProviders() }
            );

            const trashIconButton = screen.getAllByRole('button', { name: /remove member/i })[0];
            await fireEvent.click(trashIconButton);

            await waitFor(() => {
                const modal = screen.getByTestId('remove-member-modal');
                expect(modal).toBeInTheDocument();

                // Click the modal close button
                fireEvent.click(within(modal).getByTestId('modal-close-button'));

                // Expect the modal to be closed
                expect(screen.queryByTestId('remove-member-modal')).not.toBeInTheDocument();
            });
        });
    });

    describe('Pagination', () => {
        vi.spyOn(Actions, 'getNumberOfGroupingMembers').mockResolvedValue(100);

        it('should match the page searchParam to the table', async () => {
            const user = userEvent.setup();
            const onUrlUpdate = vi.fn<OnUrlUpdateFunction>();

            render(
                <GroupingMembersTable
                    groupingGroupMembers={mockGroupingGroupMembers}
                    groupingPath={groupingPath}
                    group="include"
                />,
                {
                    wrapper: createMockProviders('?page=5', onUrlUpdate)
                }
            );

            expect(await screen.findByText('5')).toBeInTheDocument();
            // expect(screen.getByText('5')).toBeInTheDocument();
            expect(screen.queryByText('2')).not.toBeInTheDocument();

            await user.click(screen.getByText('3'));

            expect(screen.getByText('2')).toBeInTheDocument();
            expect(onUrlUpdate).toHaveBeenCalledOnce();

            const event = onUrlUpdate.mock.calls[0][0]!;
            expect(event.queryString).toBe('?page=3');
            expect(event.searchParams.get('page')).toBe('3');
            expect(event.options.history).toBe('replace');
        });

        it('should disable the "Last" button until getNumberOfGroupingMembers resolves', async () => {
            const { rerender } = render(
                <GroupingMembersTable
                    groupingGroupMembers={mockGroupingGroupMembers}
                    groupingPath={groupingPath}
                    group="include"
                />,
                {
                    wrapper: createMockProviders()
                }
            );
            expect(screen.getByTestId('pagination-last')).toHaveClass('cursor-not-allowed');

            vi.spyOn(Actions, 'getNumberOfGroupingMembers').mockResolvedValue(100);
            rerender(
                <GroupingMembersTable
                    groupingGroupMembers={mockGroupingGroupMembers}
                    groupingPath={groupingPath}
                    group="include"
                />
            );
            await waitFor(() => {
                expect(screen.getByTestId('pagination-last')).toHaveClass('cursor-pointer');
            });
        });
    });

    describe('Sorting', () => {
        it('should match the sortBy and isAscending searchParams to the table', async () => {
            const user = userEvent.setup();
            const onUrlUpdate = vi.fn<OnUrlUpdateFunction>();

            render(
                <GroupingMembersTable
                    groupingGroupMembers={mockGroupingGroupMembers}
                    groupingPath={groupingPath}
                    group="include"
                />,
                {
                    wrapper: createMockProviders('?sortBy=uid&isAscending=false', onUrlUpdate)
                }
            );

            expect(
                within(screen.getByRole('columnheader', { name: 'UH Username' })).getByTestId('chevron-up-icon')
            ).toBeInTheDocument();

            // Verify isAscending becomes true (removed from searchParams)
            await user.click(screen.getByTestId('chevron-up-icon'));

            expect(onUrlUpdate).toHaveBeenCalledTimes(1);

            let event = onUrlUpdate.mock.calls[0][0]!;
            expect(event.queryString).toBe('?sortBy=uid');
            expect(event.searchParams.get('isAscending')).toBeNull();
            expect(event.options.history).toBe('replace');

            // Verify correct sortBy values in searchParams
            await user.click(screen.getByRole('columnheader', { name: 'Name' }));

            expect(onUrlUpdate).toHaveBeenCalledTimes(2);

            event = onUrlUpdate.mock.calls[1][0]!;
            expect(event.queryString).toBe('');
            expect(event.searchParams.get('sortBy')).toBeNull();
            expect(event.searchParams.get('isAscending')).toBeNull();
            expect(event.options.history).toBe('replace');

            await user.click(screen.getByRole('columnheader', { name: 'UH Number' }));

            expect(onUrlUpdate).toHaveBeenCalledTimes(3);

            event = onUrlUpdate.mock.calls[2][0]!;
            expect(event.queryString).toBe('?sortBy=uhUuid');
            expect(event.searchParams.get('isAscending')).toBeNull();
            expect(event.options.history).toBe('replace');
        });
    });

    describe('Search', () => {
        it('should match the search searchParam to the table', async () => {
            const user = userEvent.setup();
            const onUrlUpdate = vi.fn<OnUrlUpdateFunction>();

            render(
                <GroupingMembersTable
                    groupingGroupMembers={mockGroupingGroupMembers}
                    groupingPath={groupingPath}
                    group="include"
                />,
                {
                    wrapper: createMockProviders('?search=test', onUrlUpdate)
                }
            );

            expect(screen.getByRole('searchbox')).toHaveValue('test');

            await user.type(screen.getByRole('searchbox'), 's');

            await waitFor(() => {
                expect(onUrlUpdate).toHaveBeenCalledTimes(1);
            });

            let event = onUrlUpdate.mock.calls[0][0]!;
            expect(event.queryString).toBe('?search=tests');
            expect(event.searchParams.get('search')).toBe('tests');
            expect(event.options.history).toBe('replace');

            await user.clear(screen.getByRole('searchbox'));

            await waitFor(() => {
                expect(onUrlUpdate).toHaveBeenCalledTimes(2);
            });

            event = onUrlUpdate.mock.calls[1][0]!;
            expect(event.queryString).toBe('');
            expect(event.searchParams.get('search')).toBeNull();
            expect(event.options.history).toBe('replace');
        });
    });

    describe('List Management', () => {
        //   Should display input box, add button and remove button in include, exclude, and owners tab
        //   Should display import file button in include and exclude tab

        it.each(['include', 'exclude', 'owners'] as const)(
            'should display ListManagement inputbox, add, and remove buttons in the %s tab',
            async (tab) => {
                render(
                    <GroupingMembersTable
                        groupingGroupMembers={mockGroupingGroupMembers}
                        groupingPath={groupingPath}
                        group={tab}
                    />,
                    {
                        wrapper: createMockProviders()
                    }
                );

                // Verify presence of ListManagement component elements
                expect(screen.getByPlaceholderText(/UH Username or UH Number/i)).toBeInTheDocument();
                expect(screen.getByTestId('add-member-button')).toBeInTheDocument();
                expect(screen.getByTestId('remove-member-button')).toBeInTheDocument();
            }
        );

        //Include and exclude tabs should have import file button
        it.each(['include', 'exclude'] as const)(
            'should display ListManagement import file button in the %s tab',
            async (tab) => {
                render(
                    <GroupingMembersTable
                        groupingGroupMembers={mockGroupingGroupMembers}
                        groupingPath={groupingPath}
                        group={tab}
                    />,
                    {
                        wrapper: createMockProviders()
                    }
                );

                //Verify presence of import file button
                expect(screen.getByTestId('import-file-button')).toBeInTheDocument();
            }
        );

        // Owners tab should NOT have import file button
        it('should NOT display ListManagement import file button in the owners tab', async () => {
            render(
                <GroupingMembersTable
                    groupingGroupMembers={mockGroupingGroupMembers}
                    groupingPath={groupingPath}
                    group="owners"
                />,
                {
                    wrapper: createMockProviders()
                }
            );

            //Verify absence of import file button
            expect(screen.queryByTestId('import-file-button')).not.toBeInTheDocument();
        });

        // Absence of ListManagement component in All Members and Basis tabs
        it.each([
            { name: 'allMembers', group: undefined },
            { name: 'basis', group: 'basis' as const }
        ])('should NOT display ListManagement component in the $name tab', async ({ group }) => {
            render(
                <GroupingMembersTable
                    groupingGroupMembers={mockGroupingGroupMembers}
                    groupingPath={groupingPath}
                    group={group}
                />,
                {
                    wrapper: createMockProviders()
                }
            );

            // Verify absence of ListManagement component elements
            expect(screen.queryByPlaceholderText(/UH Username or UH Number/i)).not.toBeInTheDocument();
            expect(screen.queryByTestId('add-member-button')).not.toBeInTheDocument();
            expect(screen.queryByTestId('remove-member-button')).not.toBeInTheDocument();
            expect(screen.queryByTestId('import-file-button')).not.toBeInTheDocument();
        });
    });
});
