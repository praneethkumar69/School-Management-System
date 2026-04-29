import {
  Drawer, List, ListItem, ListItemButton,
  ListItemText, Box, Toolbar, Typography, Divider,
} from '@mui/material';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const DRAWER_WIDTH = 232;

const menuItems = {
  admin: [
    { label: 'Dashboard',  path: '/admin' },
    { label: 'Students',   path: '/admin/students' },
    { label: 'Teachers',   path: '/admin/teachers' },
    { label: 'Classes',    path: '/admin/classes' },
    { label: 'Subjects',   path: '/admin/subjects' },
    { label: 'Marks',      path: '/admin/marks' },
  ],
  teacher: [
    { label: 'Dashboard',  path: '/teacher' },
    { label: 'My Students', path: '/teacher/students' },
    { label: 'Attendance', path: '/teacher/attendance' },
    { label: 'Marks',      path: '/teacher/marks' },
    { label: 'Messages',   path: '/teacher/messages' },
  ],
  student: [
    { label: 'Dashboard',  path: '/student' },
    { label: 'Attendance', path: '/student/attendance' },
    { label: 'Marks',      path: '/student/marks' },
    { label: 'Messages',   path: '/student/messages' },
  ],
};

const roleLabel = { admin: 'Administration', teacher: 'Teaching', student: 'Student' };
const roleAccent = { admin: '#6366f1', teacher: '#0ea5e9', student: '#10b981' };

const Sidebar = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const items = menuItems[user?.role] || [];
  const accent = roleAccent[user?.role] || '#4f46e5';

  return (
    <Drawer
      variant="permanent"
      sx={{
        width: DRAWER_WIDTH,
        flexShrink: 0,
        '& .MuiDrawer-paper': {
          width: DRAWER_WIDTH,
          boxSizing: 'border-box',
          background: '#0f172a',
          borderRight: 'none',
          color: '#fff',
        },
      }}
    >
      <Toolbar />

      {/* Role badge */}
      <Box sx={{ px: 2.5, pt: 2.5, pb: 2 }}>
        <Box
          sx={{
            display: 'inline-flex',
            alignItems: 'center',
            px: 1.5,
            py: 0.5,
            borderRadius: '20px',
            background: `${accent}22`,
            border: `1px solid ${accent}44`,
          }}
        >
          <Box
            sx={{
              width: 6, height: 6, borderRadius: '50%',
              background: accent, mr: 1, flexShrink: 0,
            }}
          />
          <Typography
            variant="caption"
            sx={{ color: accent, fontWeight: 600, letterSpacing: 0.5 }}
          >
            {roleLabel[user?.role] || 'Portal'}
          </Typography>
        </Box>
      </Box>

      <Divider sx={{ borderColor: 'rgba(255,255,255,0.06)', mx: 2 }} />

      {/* Navigation label */}
      <Box sx={{ px: 2.5, pt: 2, pb: 0.5 }}>
        <Typography
          variant="caption"
          sx={{ color: 'rgba(255,255,255,0.3)', letterSpacing: '1px', textTransform: 'uppercase', fontSize: '0.65rem' }}
        >
          Navigation
        </Typography>
      </Box>

      <List sx={{ px: 1.5, pt: 0.5 }}>
        {items.map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <ListItem key={item.path} disablePadding sx={{ mb: 0.5 }}>
              <ListItemButton
                onClick={() => navigate(item.path)}
                sx={{
                  borderRadius: 2,
                  py: 1,
                  px: 1.5,
                  background: isActive ? `${accent}20` : 'transparent',
                  borderLeft: isActive ? `3px solid ${accent}` : '3px solid transparent',
                  '&:hover': {
                    background: 'rgba(255,255,255,0.06)',
                  },
                  transition: 'all 0.15s ease',
                }}
              >
                <ListItemText
                  primary={item.label}
                  primaryTypographyProps={{
                    fontSize: '0.875rem',
                    fontWeight: isActive ? 600 : 400,
                    color: isActive ? '#fff' : 'rgba(255,255,255,0.55)',
                    letterSpacing: isActive ? 0 : 0.1,
                  }}
                />
              </ListItemButton>
            </ListItem>
          );
        })}
      </List>
    </Drawer>
  );
};

export default Sidebar;
