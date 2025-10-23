import React, { useState, useEffect } from 'react';
import {
    List,
    Datagrid,
    TextField,
    NumberField,
    DateField,
    EditButton,
    DeleteButton,
    ImageField,
    TopToolbar,
    CreateButton,
    ExportButton,
    FilterButton,
    TextInput,
    SelectInput,
} from 'react-admin';
import { AdminService, AdminProperty } from '@/services/AdminService.ts';

// Custom field for property image
const PropertyImageField = ({ record }: { record?: any }) => {
    if (!record?.imageUrl) {
        return (
            <div className="w-16 h-16 bg-gray-200 rounded flex items-center justify-center text-gray-500 text-xs">
                No Image
            </div>
        );
    }
    
    return (
        <img 
            src={record.imageUrl} 
            alt={record.name || 'Property'} 
            className="w-16 h-16 object-cover rounded"
            onError={(e) => {
                const target = e.currentTarget as HTMLImageElement;
                target.style.display = 'none';
                const nextElement = target.nextElementSibling as HTMLElement;
                if (nextElement) {
                    nextElement.style.display = 'flex';
                }   
            }}
        />
    );
};


// Top toolbar with actions
const ListActions = () => (
    <TopToolbar>
        <FilterButton />
        <CreateButton />
        <ExportButton />
    </TopToolbar>
);



export default function PropertiesList() {

    return (
        <List
            title="Properties Management"
            actions={<ListActions />}
            filters={PropertyFilters}
        >
            <Datagrid >
                <ImageField source="imageUrl" label="Image" />
                <TextField source="name" label="Property Name" />
                <TextField source="subscriptionStatus" label="Subscription Status" />
                <TextField source="phoneAllocationStatus" label="Phone allocation" />
                <TextField source="userEmail" label="User Email" />
                <TextField source="userName" label="User Name" />
                <TextField source="address" label="Address" />
                <TextField source="totalCredits" label="Total Credits ($)" />
                <TextField source="currentCycleCredits" label="Current Cycle Credits ($)" />
                <DateField source="lastActivity" label="Last Activity" />
                <NumberField source="sessionsCount" label="Sessions Count" />
                <TextField source="totalSessionTime" label="Total Session Time (s)" />
                <DateField source="createdAt" label="Created" showTime />
                <EditButton />
                <DeleteButton />
            </Datagrid>
        </List>
    )
};


// Filter components
const PropertyFilters = [
    <TextInput source="search" label="Search" alwaysOn />,
    <SelectInput 
        source="subscriptionStatus" 
        label="Subscription Status" 
        choices={[
            { id: 'active', name: 'Active' },
            { id: 'inactive', name: 'Inactive' },
            { id: 'expired', name: 'Expired' },
        ]} 
    />
];