import { AdminService, AdminTicket } from '@/services/AdminService';
import React, { useEffect, useState } from 'react';
import {
    List,
    Datagrid,
    TextField,
    DateField,
    EmailField,
    BooleanField,
    EditButton,
    DeleteButton,
    Filter,
    SelectInput,
    SearchInput,
} from 'react-admin';

// Custom filters
const TicketFilters = () => (
    <Filter>
        <SearchInput source="title" placeholder="Search by title" />
        <SelectInput
            source="status"
            choices={[
                { id: 'open', name: 'Open' },
                { id: 'in_progress', name: 'In Progress' },
                { id: 'resolved', name: 'Resolved' },
                { id: 'closed', name: 'Closed' },
                { id: 'urgent', name: 'Urgent' },
            ]}
            placeholder="Filter by status"
        />
        <SelectInput
            source="priority"
            choices={[
                { id: 'low', name: 'Low' },
                { id: 'medium', name: 'Medium' },
                { id: 'high', name: 'High' },
                { id: 'urgent', name: 'Urgent' },
            ]}
            placeholder="Filter by priority"
        />
        <SelectInput
            source="category"
            choices={[
                { id: 'technical', name: 'Technical Issue' },
                { id: 'billing', name: 'Billing & Payment' },
                { id: 'feature', name: 'Feature Request' },
                { id: 'general', name: 'General Inquiry' },
            ]}
            placeholder="Filter by category"
        />
    </Filter>
);



export default function TicketsList() {

    return (
    <List
        title="Support Tickets"
        perPage={25}
        sort={{ field: 'createdAt', order: 'DESC' }}
        filters={<TicketFilters />}
        filterDefaultValues={{ status: '', priority: '', category: '' }}
    >
            <Datagrid >
                <TextField source="title" label="Title" />
                <TextField source="description" label="Description" />
                <TextField source="userName" label="User Name" />
                <TextField source="status" label="Status" />
                <TextField source="priority" label="Priority" />
                <TextField source="category" label="Category" />
                <DateField source="createdAt" label="Created" showTime />
                <DateField source="updatedAt" label="Updated" showTime />
                <EditButton />
                <DeleteButton />
            </Datagrid>
    </List>
    );
}