import { useEffect, useState } from 'react';
import {
  Box, Typography, Paper, TextField, Button, MenuItem,
  CircularProgress, Alert, Chip, Card, CardContent,
  Dialog, DialogTitle, DialogContent, DialogActions,
  FormControl, InputLabel, Select,
} from '@mui/material';
import { Send } from '@mui/icons-material';
import { useForm } from 'react-hook-form';
import API from '../../api/axios';

const PRIORITY_COLORS = { low: 'success', medium: 'warning', high: 'error' };

const SendMessage = () => {
  const [messages, setMessages] = useState([]);
  const [students, setStudents] = useState([]);
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [alert, setAlert] = useState({ show: false, msg: '', type: 'success' });
  const { register, handleSubmit, reset, formState: { errors } } = useForm();

  const fetchData = async () => {
    setLoading(true);
    try {
      const [msgRes, studRes, classRes] = await Promise.all([
        API.get('/teacher/messages'),
        API.get('/teacher/students'),
        API.get('/admin/classes'),
      ]);
      setMessages(msgRes.data.messages || []);
      setStudents(studRes.data.students || []);
      setClasses(classRes.data.classes || []);
    } catch { console.error('Error'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchData(); }, []);

  const showAlert = (msg, type = 'success') => {
    setAlert({ show: true, msg, type });
    setTimeout(() => setAlert({ show: false, msg: '', type: 'success' }), 3000);
  };

  const onSubmit = async (formData) => {
    try {
      const payload = {
        subject: formData.subject,
        content: formData.content,
        priority: formData.priority || 'medium',
        classId: formData.classId || undefined,
        toStudents: formData.toStudents ? [formData.toStudents] : [],
      };
      await API.post('/teacher/messages', payload);
      showAlert('Message sent!');
      setOpen(false);
      reset();
      fetchData();
    } catch (err) {
      showAlert(err.response?.data?.message || 'Failed', 'error');
    }
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Box>
          <Typography variant="h4" fontWeight={800}>Messages</Typography>
          <Typography variant="body2" color="text.secondary">Send announcements to students</Typography>
        </Box>
        <Button variant="contained" startIcon={<Send />} onClick={() => { reset(); setOpen(true); }}
          sx={{ background: 'linear-gradient(90deg, #a78bfa, #60a5fa)', borderRadius: 2, fontWeight: 600, px: 3 }}>
          Send Message
        </Button>
      </Box>

      {alert.show && <Alert severity={alert.type} sx={{ mb: 2, borderRadius: 2 }}>{alert.msg}</Alert>}

      {loading ? (
        <Box display="flex" justifyContent="center" mt={6}><CircularProgress /></Box>
      ) : (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          {messages.map((m) => (
            <Paper key={m._id} elevation={0}
              sx={{ borderRadius: 3, border: '1px solid', borderColor: 'divider', overflow: 'hidden' }}>
              <Box sx={{ p: 0.5, background: m.priority === 'high' ? 'linear-gradient(90deg,#f5576c,#f093fb)' : m.priority === 'medium' ? 'linear-gradient(90deg,#f7971e,#ffd200)' : 'linear-gradient(90deg,#43e97b,#38f9d7)' }} />
              <CardContent sx={{ p: 3 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                  <Typography variant="h6" fontWeight={700}>{m.subject}</Typography>
                  <Chip label={m.priority} color={PRIORITY_COLORS[m.priority]} size="small" />
                </Box>
                <Typography variant="body2" color="text.secondary" mb={2}>{m.content}</Typography>
                <Box sx={{ display: 'flex', gap: 1 }}>
                  <Chip label={`To: ${m.to?.length || 0} students`} size="small" />
                  <Chip label={new Date(m.createdAt).toLocaleDateString()} size="small" variant="outlined" />
                </Box>
              </CardContent>
            </Paper>
          ))}
          {messages.length === 0 && (
            <Paper elevation={0} sx={{ p: 6, borderRadius: 3, border: '1px solid', borderColor: 'divider', textAlign: 'center' }}>
              <Typography color="text.secondary">No messages sent yet</Typography>
            </Paper>
          )}
        </Box>
      )}

      <Dialog open={open} onClose={() => setOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle fontWeight={700}>Send New Message</DialogTitle>
        <form onSubmit={handleSubmit(onSubmit)}>
          <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 2 }}>
            <TextField label="Subject" fullWidth {...register('subject', { required: 'Required' })} error={!!errors.subject} helperText={errors.subject?.message} />
            <TextField label="Content" fullWidth multiline rows={4} {...register('content', { required: 'Required' })} error={!!errors.content} helperText={errors.content?.message} />
            <TextField label="Priority" fullWidth select defaultValue="medium" {...register('priority')}>
              <MenuItem value="low">Low</MenuItem>
              <MenuItem value="medium">Medium</MenuItem>
              <MenuItem value="high">High</MenuItem>
            </TextField>
            <TextField label="Send to Student (optional)" fullWidth select defaultValue="" {...register('toStudents')}>
              <MenuItem value="">All Students (Broadcast)</MenuItem>
              {students.map((s) => <MenuItem key={s._id} value={s._id}>{s.name}</MenuItem>)}
            </TextField>
            <TextField label="Class (optional)" fullWidth select defaultValue="" {...register('classId')}>
              <MenuItem value="">No specific class</MenuItem>
              {classes.map((c) => <MenuItem key={c._id} value={c._id}>{c.name}-{c.section}</MenuItem>)}
            </TextField>
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 3 }}>
            <Button onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit" variant="contained" startIcon={<Send />}
              sx={{ background: 'linear-gradient(90deg, #a78bfa, #60a5fa)', borderRadius: 2 }}>
              Send
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </Box>
  );
};

export default SendMessage;
