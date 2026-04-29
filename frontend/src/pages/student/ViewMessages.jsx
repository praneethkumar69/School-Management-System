import { useEffect, useState } from 'react';
import {
  Box, Typography, Paper, CircularProgress, Chip,
} from '@mui/material';
import { Mail } from '@mui/icons-material';
import API from '../../api/axios';

const PRIORITY_COLORS = { low: 'success', medium: 'warning', high: 'error' };

const ViewMessages = () => {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      try {
        const { data } = await API.get('/student/messages');
        setMessages(data.messages || []);
      } catch { console.error('Error'); }
      finally { setLoading(false); }
    };
    fetch();
  }, []);

  if (loading) return <Box display="flex" justifyContent="center" mt={6}><CircularProgress /></Box>;

  return (
    <Box>
      <Typography variant="h4" fontWeight={800} mb={1}>My Messages</Typography>
      <Typography variant="body2" color="text.secondary" mb={4}>
        Announcements and messages from your teachers.
      </Typography>

      {messages.length === 0 ? (
        <Paper elevation={0} sx={{ p: 6, borderRadius: 3, border: '1px solid', borderColor: 'divider', textAlign: 'center' }}>
          <Mail sx={{ fontSize: 60, color: 'text.disabled', mb: 2 }} />
          <Typography color="text.secondary">No messages yet</Typography>
        </Paper>
      ) : (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          {messages.map((m) => (
            <Paper key={m._id} elevation={0}
              sx={{ borderRadius: 3, border: '1px solid', borderColor: 'divider', overflow: 'hidden' }}>
              <Box sx={{
                p: 0.5,
                background: m.priority === 'high'
                  ? 'linear-gradient(90deg,#f5576c,#f093fb)'
                  : m.priority === 'medium'
                  ? 'linear-gradient(90deg,#f7971e,#ffd200)'
                  : 'linear-gradient(90deg,#43e97b,#38f9d7)',
              }} />
              <Box sx={{ p: 3 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1.5 }}>
                  <Box>
                    <Typography variant="h6" fontWeight={700}>{m.subject}</Typography>
                    <Typography variant="caption" color="text.secondary">
                      From: {m.from?.name} ({m.from?.role})
                    </Typography>
                  </Box>
                  <Box sx={{ display: 'flex', gap: 1, flexDirection: 'column', alignItems: 'flex-end' }}>
                    <Chip label={m.priority} color={PRIORITY_COLORS[m.priority]} size="small" />
                    <Typography variant="caption" color="text.secondary">
                      {new Date(m.createdAt).toLocaleDateString()}
                    </Typography>
                  </Box>
                </Box>
                <Typography variant="body2">{m.content}</Typography>
              </Box>
            </Paper>
          ))}
        </Box>
      )}
    </Box>
  );
};

export default ViewMessages;
