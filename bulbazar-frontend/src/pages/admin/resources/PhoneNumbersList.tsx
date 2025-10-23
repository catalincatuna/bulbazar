import React from 'react';
import {
    List,
    Datagrid,
    TextField,
    DateField,
    TopToolbar,
    CreateButton,
    ExportButton,
    FilterButton,
    TextInput,
    SelectInput,
} from 'react-admin';
import {EventLogField} from "@/pages/admin/resources/phone-numbers/EventLogField.tsx";

// Custom List component that uses AdminService
export default function PhoneNumbersList() {
    return (
        <List
            title="Phone Numbers"
            actions={<ListActions />}
            filters={Filters}
            sort={{ field: 'createdAt', order: 'DESC' }}
        >
            <Datagrid rowClick={false}>
                <TextField source="phone" label="Phone" />
                <TextField source="status" label="Status" />
                <TextField source="country" label="Country" />
                <TextField source="provider" label="Provider" />
                <EventLogField label="Events" source="eventLog" />
                <DateField source="createdAt" label="Created At" />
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