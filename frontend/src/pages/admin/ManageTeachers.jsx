import { useEffect, useState } from 'react';
import {
  Box, Typography, Button, Paper, Table, TableHead, TableRow, TableCell,
  TableBody, Avatar, Chip, Dialog, DialogTitle, DialogContent, DialogActions,
  TextField, MenuItem, IconButton, Tooltip, CircularProgress, Alert,
  InputAdornment,
} from '@mui/material';
import { Add, Edit, Delete, Search, Badge } from '@mui/icons-material';
import { useForm } from 'react-hook-form';
import API from '../../api/axios';

const ManageTeachers = () => {
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [editTeacher, setEditTeacher] = useState(null);
  const [search, setSearch] = useState('');
  const [alert, setAlert] = useState({ show: false, msg: '', type: 'success' });

  const { register, handleSubmit, reset, setValue, formState: { errors } } = useForm();

  const fetchData = async () => {
    setLoading(true);
    try {
      const { data } = await API.get('/admin/teachers');
      setTeachers(data.teachers);
    } catch { showAlert('Failed to load data', 'error'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchData(); }, []);

  const showAlert = (msg, type = 'success') => {
    setAlert({ show: true, msg, type });
    setTimeout(() => setAlert({ show: false, msg: '', type: 'success' }), 3000);
  };

  const openCreate = () => { setEditTeacher(null); reset(); setOpen(true); };
  const openEdit = (t) => {
    setEditTeacher(t);
    setValue('name', t.name);
    setValue('email', t.email);
    setValue('phone', t.phone || '');
    setValue('gender', t.gender || '');
    setOpen(true);
  };

  const onSubmit = async (formData) => {
    try {
      if (editTeacher) {
        await API.put(`/admin/teachers/${editTeacher._id}`, formData);
        showAlert('Teacher updated');
      } else {
        await API.post('/admin/teachers', formData);
        showAlert('Teacher created — ID auto-assigned!');
      }
      setOpen(false);
      fetchData();
    } catch (err) {
      showAlert(err.response?.data?.message || 'Failed', 'error');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this teacher?')) return;
    try {
      await API.delete(`/admin/teachers/${id}`);
      showAlert('Teacher deleted');
      fetchData();
    } catch { showAlert('Delete failed', 'error'); }
  };

  const filtered = teachers.filter(
    (t) =>
      t.name?.toLowerCase().includes(search.toLowerCase()) ||
      t.email?.toLowerCase().includes(search.toLowerCase()) ||
      t.teacherId?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Box>
          <Typography variant="h4" fontWeight={800}>Manage Teachers</Typography>
          <Typography variant="body2" color="text.secondary">
            {teachers.length} teachers on staff · Teacher IDs are auto-assigned
          </Typography>
        </Box>
        <Button
          variant="contained"
          startIcon={<Add />}
          onClick={openCreate}
          sx={{ background: 'linear-gradient(90deg, #f093fb, #f5576c)', borderRadius: 2, fontWeight: 600, px: 3 }}
        >
          Add Teacher
        </Button>
      </Box>

      {alert.show && <Alert severity={alert.type} sx={{ mb: 2, borderRadius: 2 }}>{alert.msg}</Alert>}

      <TextField
        fullWidth
        placeholder="Search by name, email, or teacher ID..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        sx={{ mb: 3 }}
        InputProps={{ startAdornment: <InputAdornment position="start"><Search /></InputAdornment> }}
      />

      {loading ? (
        <Box display="flex" justifyContent="center" mt={6}><CircularProgress /></Box>
      ) : (
        <Paper elevation={0} sx={{ borderRadius: 3, border: '1px solid', borderColor: 'divider', overflow: 'hidden' }}>
          <Table>
            <TableHead sx={{ bgcolor: '#f8f9fa' }}>
              <TableRow>
                <TableCell sx={{ fontWeight: 700 }}>Teacher</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Teacher ID</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Gender</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Phone</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Subjects</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Status</TableCell>
                <TableCell sx={{ fontWeight: 700 }} align="right">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filtered.map((t) => (
                <TableRow key={t._id} hover>
                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                      <Avatar sx={{ background: 'linear-gradient(135deg, #f093fb, #f5576c)', width: 38, height: 38 }}>
                        {t.name?.charAt(0)}
                      </Avatar>
                      <Box>
                        <Typography variant="body2" fontWeight={600}>{t.name}</Typography>
                        <Typography variant="caption" color="text.secondary">{t.email}</Typography>
                      </Box>
                    </Box>
                  </TableCell>
                  <TableCell>
                    {t.teacherId ? (
                      <Chip
                        label={t.teacherId}
                        size="small"
                        icon={<Badge sx={{ fontSize: 14 }} />}
                        sx={{
                          fontWeight: 700,
                          fontFamily: 'monospace',
                          background: 'linear-gradient(90deg, #f093fb22, #f5576c22)',
                          border: '1px solid #f093fb66',
                          color: '#c2185b',
                        }}
                      />
                    ) : '—'}
                  </TableCell>
                  <TableCell>{t.gender || '—'}</TableCell>
                  <TableCell>{t.phone || '—'}</TableCell>
                  <TableCell>
                    {t.subjects?.length > 0
                      ? t.subjects.map((s) => (
                          <Chip key={s._id} label={s.code} size="small" sx={{ mr: 0.5, mb: 0.5 }} />
                        ))
                      : '—'}
                  </TableCell>
                  <TableCell>
                    <Chip label={t.isActive ? 'Active' : 'Inactive'} color={t.isActive ? 'success' : 'error'} size="small" />
                  </TableCell>
                  <TableCell align="right">
                    <Tooltip title="Edit">
                      <IconButton onClick={() => openEdit(t)} size="small" sx={{ color: '#f093fb', mr: 1 }}>
                        <Edit fontSize="small" />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Delete">
                      <IconButton onClick={() => handleDelete(t._id)} size="small" sx={{ color: '#ef4444' }}>
                        <Delete fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  </TableCell>
                </TableRow>
              ))}
              {filtered.length === 0 && (
                <TableRow>
                  <TableCell colSpan={7} align="center" sx={{ py: 6, color: 'text.secondary' }}>
                    No teachers found
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </Paper>
      )}

      {/* Create/Edit Dialog */}
      <Dialog open={open} onClose={() => setOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle fontWeight={700}>{editTeacher ? 'Edit Teacher' : 'Add New Teacher'}</DialogTitle>
        <form onSubmit={handleSubmit(onSubmit)}>
          <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 2 }}>
            <TextField
              label="Full Name"
              fullWidth
              {...register('name', { required: 'Required' })}
              error={!!errors.name}
              helperText={errors.name?.message}
            />
            <TextField
              label="Email"
              fullWidth
              type="email"
              {...register('email', { required: 'Required' })}
              error={!!errors.email}
              helperText={errors.email?.message}
            />
            {!editTeacher && (
              <TextField
                label="Password"
                fullWidth
                type="password"
                {...register('password', { required: 'Required', minLength: { value: 6, message: 'Min 6 chars' } })}
                error={!!errors.password}
                helperText={errors.password?.message}
              />
            )}

            {/* Teacher ID — read-only display */}
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 1.5,
                p: 1.5,
                borderRadius: 2,
                bgcolor: editTeacher ? '#f8f9fa' : '#fff5f5',
                border: `1px ${editTeacher ? 'solid #e5e7eb' : 'dashed #f093fb'}`,
              }}
            >
              <Badge sx={{ color: editTeacher ? '#9ca3af' : '#c2185b', fontSize: 22 }} />
              <Box>
                <Typography variant="caption" color="text.secondary" display="block">
                  Teacher ID
                </Typography>
                <Typography
                  variant="body2"
                  fontWeight={700}
                  sx={{ fontFamily: 'monospace', color: editTeacher ? '#374151' : '#c2185b' }}
                >
                  {editTeacher
                    ? editTeacher.teacherId || '—'
                    : 'Auto-assigned on creation (TCH001, TCH002...)'}
                </Typography>
              </Box>
            </Box>

            <TextField label="Phone" fullWidth {...register('phone')} />
            <TextField label="Gender" fullWidth select defaultValue="" {...register('gender')}>
              <MenuItem value="">Select</MenuItem>
              <MenuItem value="Male">Male</MenuItem>
              <MenuItem value="Female">Female</MenuItem>
              <MenuItem value="Other">Other</MenuItem>
            </TextField>
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 3 }}>
            <Button onClick={() => setOpen(false)}>Cancel</Button>
            <Button
              type="submit"
              variant="contained"
              sx={{ background: 'linear-gradient(90deg, #f093fb, #f5576c)', borderRadius: 2 }}
            >
              {editTeacher ? 'Update' : 'Create'}
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </Box>
  );
};

export default ManageTeachers;
