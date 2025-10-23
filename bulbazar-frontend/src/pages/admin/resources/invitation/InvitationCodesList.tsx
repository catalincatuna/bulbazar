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
export default function InvitationCodesList() {
    return (
        <List
            title="Invitation Codes"
            actions={<ListActions />}
            filters={Filters}
        >
            <Datagrid rowClick={false}>
                <TextField source="code" label="Code" />
                <TextField source="userId" label="User" />
                <TextField source="propertyId" label="Property" />
                <NumberField source="duration" label="Duration" />
                <BooleanField source="used" label="Used"/>
                <DateField showTime={true} source="createdAt" label="Created at"/>
            </Datagrid>
        </List>
    );
};

// Filter components
const Filters = [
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