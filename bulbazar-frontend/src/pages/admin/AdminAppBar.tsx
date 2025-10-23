// components/MyAppBar.tsx
import { AppBar, Logout, TitlePortal } from 'react-admin';
import { Button } from '@mui/material';
import { useNavigate } from 'react-router-dom';

const AdminAppBar = () => {
    const navigate = useNavigate();

    return (
        <AppBar>
            <TitlePortal />
            <span style={{ flex: 1 }} />
            <Button color="inherit" onClick={() => navigate('/')}>
                Exit
            </Button>
        </AppBar>
    );
};

export default AdminAppBar;
