import React from 'react';
import {
    Admin,
    Resource,
    fetchUtils,
    bwLightTheme,
    Layout,
} from 'react-admin';
import PropertiesList from './resources/PropertiesList';
import TicketsList from './resources/TicketsList';
import {UserIcon, BuildingIcon, TicketIcon, PhoneIcon, MailIcon} from 'lucide-react';
import PhoneNumbersList from "@/pages/admin/resources/PhoneNumbersList.tsx";
import simpleRestProvider from 'ra-data-simple-rest';
import UsersList from "@/pages/admin/resources/UsersList.tsx";
import InvitationCodesList from "@/pages/admin/resources/invitation/InvitationCodesList.tsx";
import {InvitationCodeCreate} from "@/pages/admin/resources/invitation/InvitationCodeCreate.tsx";
import AdminAppBar from "@/pages/admin/AdminAppBar.tsx";
import {PhoneNumberCreate} from "@/pages/admin/resources/phone-numbers/PhoneNumberCreate.tsx";
import {env} from "../../../env.ts";


const customFetchJson = async (url: string, options: any = {}) => {
    const token = localStorage.getItem('token');

    if (!options.headers) {
        options.headers = new Headers({ Accept: 'application/json' });
    }

    if (token) {
        options.headers.set('Authorization', `Bearer ${token}`);
    }

    let response = await fetchUtils.fetchJson(url, options);
    return response;
};

const dataProvider = simpleRestProvider(env.VITE_API_URL + '/admin', customFetchJson);

const AdminLayout = (props: any) => <Layout {...props} appBar={AdminAppBar} />;

const AdminDashboard = () => {
    return (
        <>
            <style>
                {`
                    /* Target Material-UI AppBar classes for React-Admin header */
                    .MuiAppBar-root.MuiAppBar-positionFixed {
                        position: absolute !important;
                    }
                    
                    /* Target React-Admin specific AppBar */
                    .css-m96m1e-MuiPaper-root-MuiAppBar-root-RaAppBar-root {
                        position: absolute !important;
                    }

                    
                    /* Additional Material-UI overrides */
                    .MuiAppBar-root {
                        position: absolute !important;
                    }
                `}
            </style>
            <Admin dataProvider={dataProvider} basename="/admin/dashboard" theme={bwLightTheme} darkTheme={null} layout={AdminLayout}>
                <Resource
                    name="users"
                    list={UsersList}
                    icon={UserIcon}
                />
                <Resource
                    name="properties"
                    list={PropertiesList}
                    icon={BuildingIcon}
                />
                <Resource
                    name="tickets"
                    list={TicketsList}
                    icon={TicketIcon}
                />
                <Resource
                    name="phone-numbers"
                    list={PhoneNumbersList}
                    create={PhoneNumberCreate}
                    icon={PhoneIcon}
                />
                <Resource
                    name="invitations"
                    list={InvitationCodesList}
                    create={InvitationCodeCreate}
                    icon={MailIcon}
                />
            </Admin>
        </>
    );
};

export default AdminDashboard; 