import React from 'react';
import {
    List,
    Datagrid,
    TextField,
    NumberField,
    DateField,
    EmailField,
    BooleanField,
    EditButton,
    DeleteButton,
    TopToolbar,
    CreateButton,
    ExportButton,
    FilterButton,
    TextInput,
    SelectInput,
} from 'react-admin';

// Custom List component that uses AdminService
export default function UsersList() {
    return (
        <List
            title="Users Management"
            actions={<ListActions />}
            filters={UserFilters}
        >
            <Datagrid rowClick={false}>
                <EmailField source="email" label="Email" />
                <TextField source="name" label="Name" />
                <DateField source="lastInteraction" label="Last Interaction" showTime={true} />
                <NumberField source="creditsConsumed" label="Credits Consumed ($)" />
                <NumberField source="propertiesCount" label="Properties Count" />
                <NumberField source="trialSecondsLeft" label="Trial Seconds Left" />
                <NumberField source="webSessionSeconds" label="WebRTC Time (s)" />
                <BooleanField source="isActive" label="Active" />
                <DateField source="createdAt" label="Created" showTime />
                <EditButton />
                <DeleteButton />
            </Datagrid>
        </List>
    );
};

// Filter components
const UserFilters = [
    <TextInput source="search" label="Search" alwaysOn />,
    <SelectInput
        source="isActive"
        label="Status"
        choices={[
            { id: 'true', name: 'Active' },
            { id: 'false', name: 'Inactive' },
        ]}
    />,
];

// Top toolbar with actions
const ListActions = () => (
    <TopToolbar>
        <FilterButton />
        <CreateButton />
        <ExportButton />
    </TopToolbar>
);