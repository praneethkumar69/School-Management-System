import {
  AppBar, Toolbar, Typography, Avatar,
  Menu, MenuItem, Box, Chip, Divider,
  ListItemText,
} from '@mui/material';
import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const roleConfig = {
  admin:   { label: 'Admin',   color: '#6366f1', bg: '#eef2ff' },
  teacher: { label: 'Teacher', color: '#0ea5e9', bg: '#e0f2fe' },
  student: { label: 'Student', color: '#10b981', bg: '#d1fae5' },
};

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [anchorEl, setAnchorEl] = useState(null);

  const handleMenu  = (e) => setAnchorEl(e.currentTarget);
  const handleClose = () => setAnchorEl(null);
  const handleLogout = () => { logout(); navigate('/login'); };

  const rc = roleConfig[user?.role] || roleConfig.student;

  return (
    <AppBar
      position="fixed"
      elevation={0}
      sx={{
        zIndex: (theme) => theme.zIndex.drawer + 1,
        background: '#0f172a',
        borderBottom: '1px solid rgba(255,255,255,0.07)',
      }}
    >
      <Toolbar sx={{ minHeight: '60px !important' }}>
        {/* Logo */}
        <Box sx={{ flexGrow: 1, display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <Box
            sx={{
              width: 28, height: 28, borderRadius: '8px',
              background: '#4f46e5',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}
          >
            <Typography sx={{ color: '#fff', fontWeight: 800, fontSize: 14, lineHeight: 1 }}>
              E
            </Typography>
          </Box>
          <Typography
            variant="body1"
            fontWeight={700}
            sx={{ color: '#fff', letterSpacing: '-0.3px' }}
          >
            EduManage
            <Typography component="span" sx={{ color: '#818cf8', fontWeight: 700 }}> Pro</Typography>
          </Typography>
        </Box>

        {/* Right side */}
        {user && (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            {/* Role badge */}
            <Box
              sx={{
                px: 1.5, py: 0.5, borderRadius: '20px',
                background: `${rc.color}22`,
                border: `1px solid ${rc.color}44`,
              }}
            >
              <Typography variant="caption" sx={{ color: rc.color, fontWeight: 600 }}>
                {rc.label}
              </Typography>
            </Box>

            {/* Avatar */}
            <Avatar
              onClick={handleMenu}
              sx={{
                width: 34, height: 34,
                bgcolor: '#4f46e5',
                fontSize: 14, fontWeight: 700,
                cursor: 'pointer',
                '&:hover': { opacity: 0.9 },
                transition: 'opacity 0.15s',
              }}
            >
              {user.name?.charAt(0)}
            </Avatar>

            <Menu
              anchorEl={anchorEl}
              open={Boolean(anchorEl)}
              onClose={handleClose}
              PaperProps={{
                sx: {
                  mt: 1.5,
                  minWidth: 200,
                  borderRadius: 2,
                  border: '1px solid #e5e7eb',
                  boxShadow: '0 10px 30px rgba(0,0,0,0.1)',
                  overflow: 'hidden',
                },
              }}
              transformOrigin={{ horizontal: 'right', vertical: 'top' }}
              anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
            >
              <Box sx={{ px: 2, py: 1.5 }}>
                <Typography variant="body2" fontWeight={600}>{user.name}</Typography>
                <Typography variant="caption" color="text.secondary">{user.email}</Typography>
              </Box>
              <Divider />
              <MenuItem
                onClick={handleLogout}
                sx={{
                  color: '#ef4444',
                  fontWeight: 500,
                  fontSize: '0.875rem',
                  py: 1.2,
                  '&:hover': { background: '#fff5f5' },
                }}
              >
                Sign out
              </MenuItem>
            </Menu>
          </Box>
        )}
      </Toolbar>
    </AppBar>
  );
};

export default Navbar;
