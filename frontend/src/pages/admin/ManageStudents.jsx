import { useEffect, useState } from 'react';
import {
  Box, Typography, Button, Paper, Table, TableHead,
  TableRow, TableCell, TableBody, Avatar, Chip,
  Dialog, DialogTitle, DialogContent, DialogActions,
  TextField, MenuItem, IconButton, Tooltip, CircularProgress, Alert,
  InputAdornment,
} from '@mui/material';
import { Add, Edit, Delete, Search, AutoAwesome } from '@mui/icons-material';
import { useForm } from 'react-hook-form';
import API from '../../api/axios';

const ManageStudents = () => {
  const [students, setStudents] = useState([]);
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [editStudent, setEditStudent] = useState(null);
  const [search, setSearch] = useState('');
  const [alert, setAlert] = useState({ show: false, msg: '', type: 'success' });

  const { register, handleSubmit, reset, setValue, watch, formState: { errors } } = useForm();

  // Watch the selected classId to show roll number preview
  const watchedClassId = watch('classId');

  const fetchData = async () => {
    setLoading(true);
    try {
      const [studRes, classRes] = await Promise.all([
        API.get('/admin/students'),
        API.get('/admin/classes'),
      ]);
      setStudents(studRes.data.students);
      setClasses(classRes.data.classes);
    } catch (err) {
      showAlert('Failed to load data', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const showAlert = (msg, type = 'success') => {
    setAlert({ show: true, msg, type });
    setTimeout(() => setAlert({ show: false, msg: '', type: 'success' }), 3000);
  };

  const openCreate = () => { setEditStudent(null); reset(); setOpen(true); };
  const openEdit = (s) => {
    setEditStudent(s);
    setValue('name', s.name);
    setValue('email', s.email);
    setValue('classId', s.class?._id || '');
    setValue('gender', s.gender || '');
    setValue('phone', s.phone || '');
    setOpen(true);
  };

  const onSubmit = async (formData) => {
    try {
      if (editStudent) {
        await API.put(`/admin/students/${editStudent._id}`, formData);
        showAlert('Student updated successfully');
      } else {
        await API.post('/admin/students', formData);
        showAlert('Student created — roll number auto-assigned!');
      }
      setOpen(false);
      fetchData();
    } catch (err) {
      showAlert(err.response?.data?.message || 'Operation failed', 'error');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this student?')) return;
    try {
      await API.delete(`/admin/students/${id}`);
      showAlert('Student deleted');
      fetchData();
    } catch (err) {
      showAlert('Delete failed', 'error');
    }
  };

  const filtered = students.filter(
    (s) =>
      s.name?.toLowerCase().includes(search.toLowerCase()) ||
      s.email?.toLowerCase().includes(search.toLowerCase()) ||
      s.rollNumber?.toLowerCase().includes(search.toLowerCase())
  );

  // Get the selected class object to show roll number preview
  const selectedClass = classes.find((c) => c._id === watchedClassId);
  const rollPreview = selectedClass
    ? `${selectedClass.name}${selectedClass.section}###`
    : null;

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Box>
          <Typography variant="h4" fontWeight={800}>Manage Students</Typography>
          <Typography variant="body2" color="text.secondary">
            {students.length} students enrolled · Roll numbers are auto-assigned by class
          </Typography>
        </Box>
        <Button
          variant="contained"
          startIcon={<Add />}
          onClick={openCreate}
          sx={{
            background: 'linear-gradient(90deg, #a78bfa, #60a5fa)',
            borderRadius: 2,
            fontWeight: 600,
            px: 3,
          }}
        >
          Add Student
        </Button>
      </Box>

      {alert.show && (
        <Alert severity={alert.type} sx={{ mb: 2, borderRadius: 2 }}>{alert.msg}</Alert>
      )}

      {/* Search */}
      <TextField
        fullWidth
        placeholder="Search by name, email, or roll number..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        sx={{ mb: 3 }}
        InputProps={{
          startAdornment: <InputAdornment position="start"><Search /></InputAdornment>,
        }}
      />

      {loading ? (
        <Box display="flex" justifyContent="center" mt={6}><CircularProgress /></Box>
      ) : (
        <Paper elevation={0} sx={{ borderRadius: 3, border: '1px solid', borderColor: 'divider', overflow: 'hidden' }}>
          <Table>
            <TableHead sx={{ bgcolor: '#f8f9fa' }}>
              <TableRow>
                <TableCell sx={{ fontWeight: 700 }}>Student</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Roll No.</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Class</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Gender</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Phone</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Status</TableCell>
                <TableCell sx={{ fontWeight: 700 }} align="right">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filtered.map((s) => (
                <TableRow key={s._id} hover>
                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                      <Avatar sx={{ background: 'linear-gradient(135deg, #a78bfa, #60a5fa)', width: 38, height: 38 }}>
                        {s.name?.charAt(0)}
                      </Avatar>
                      <Box>
                        <Typography variant="body2" fontWeight={600}>{s.name}</Typography>
                        <Typography variant="caption" color="text.secondary">{s.email}</Typography>
                      </Box>
                    </Box>
                  </TableCell>
                  <TableCell>
                    {s.rollNumber ? (
                      <Chip
                        label={s.rollNumber}
                        size="small"
                        sx={{
                          fontWeight: 700,
                          fontFamily: 'monospace',
                          background: 'linear-gradient(90deg, #a78bfa22, #60a5fa22)',
                          border: '1px solid #a78bfa55',
                          color: '#7c3aed',
                        }}
                      />
                    ) : '—'}
                  </TableCell>
                  <TableCell>
                    {s.class ? (
                      <Chip label={`${s.class.name}-${s.class.section}`} size="small" variant="outlined" />
                    ) : '—'}
                  </TableCell>
                  <TableCell>{s.gender || '—'}</TableCell>
                  <TableCell>{s.phone || '—'}</TableCell>
                  <TableCell>
                    <Chip label={s.isActive ? 'Active' : 'Inactive'} color={s.isActive ? 'success' : 'error'} size="small" />
                  </TableCell>
                  <TableCell align="right">
                    <Tooltip title="Edit">
                      <IconButton onClick={() => openEdit(s)} size="small" sx={{ color: '#a78bfa', mr: 1 }}>
                        <Edit fontSize="small" />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Delete">
                      <IconButton onClick={() => handleDelete(s._id)} size="small" sx={{ color: '#ef4444' }}>
                        <Delete fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  </TableCell>
                </TableRow>
              ))}
              {filtered.length === 0 && (
                <TableRow>
                  <TableCell colSpan={7} align="center" sx={{ py: 6, color: 'text.secondary' }}>
                    No students found
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </Paper>
      )}

      {/* Create/Edit Dialog */}
      <Dialog open={open} onClose={() => setOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle fontWeight={700}>
          {editStudent ? 'Edit Student' : 'Add New Student'}
        </DialogTitle>
        <form onSubmit={handleSubmit(onSubmit)}>
          <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 2 }}>
            <TextField
              label="Full Name"
              fullWidth
              {...register('name', { required: 'Name is required' })}
              error={!!errors.name}
              helperText={errors.name?.message}
            />
            <TextField
              label="Email"
              fullWidth
              type="email"
              {...register('email', { required: 'Email is required' })}
              error={!!errors.email}
              helperText={errors.email?.message}
            />
            {!editStudent && (
              <TextField
                label="Password"
                fullWidth
                type="password"
                {...register('password', {
                  required: 'Password is required',
                  minLength: { value: 6, message: 'Min 6 chars' },
                })}
                error={!!errors.password}
                helperText={errors.password?.message}
              />
            )}

            {/* Class selector */}
            <TextField
              label="Class"
              fullWidth
              select
              defaultValue=""
              {...register('classId')}
            >
              <MenuItem value="">None</MenuItem>
              {classes.map((c) => (
                <MenuItem key={c._id} value={c._id}>{c.name}-{c.section}</MenuItem>
              ))}
            </TextField>

            {/* Roll number display */}
            {!editStudent ? (
              /* Create mode — show preview of what will be assigned */
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1.5,
                  p: 1.5,
                  borderRadius: 2,
                  bgcolor: '#f5f3ff',
                  border: '1px dashed #a78bfa',
                }}
              >
                <AutoAwesome sx={{ color: '#7c3aed', fontSize: 20 }} />
                <Box>
                  <Typography variant="caption" color="text.secondary" display="block">
                    Roll Number
                  </Typography>
                  <Typography variant="body2" fontWeight={700} sx={{ fontFamily: 'monospace', color: '#7c3aed' }}>
                    {selectedClass
                      ? `${selectedClass.name}${selectedClass.section}001 (next available)`
                      : 'Auto-assigned when you select a class'}
                  </Typography>
                </Box>
              </Box>
            ) : (
              /* Edit mode — show current roll number as read-only */
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1.5,
                  p: 1.5,
                  borderRadius: 2,
                  bgcolor: '#f8f9fa',
                  border: '1px solid #e5e7eb',
                }}
              >
                <AutoAwesome sx={{ color: '#9ca3af', fontSize: 20 }} />
                <Box>
                  <Typography variant="caption" color="text.secondary" display="block">
                    Current Roll Number
                  </Typography>
                  <Typography variant="body2" fontWeight={700} sx={{ fontFamily: 'monospace', color: '#374151' }}>
                    {editStudent?.rollNumber || '—'}
                    {watchedClassId && watchedClassId !== editStudent?.class?._id
                      ? ' → New number will be assigned'
                      : ''}
                  </Typography>
                </Box>
              </Box>
            )}

            <TextField
              label="Gender"
              fullWidth
              select
              defaultValue=""
              {...register('gender')}
            >
              <MenuItem value="">Select</MenuItem>
              <MenuItem value="Male">Male</MenuItem>
              <MenuItem value="Female">Female</MenuItem>
              <MenuItem value="Other">Other</MenuItem>
            </TextField>
            <TextField label="Phone" fullWidth {...register('phone')} />
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 3 }}>
            <Button onClick={() => setOpen(false)}>Cancel</Button>
            <Button
              type="submit"
              variant="contained"
              sx={{ background: 'linear-gradient(90deg, #a78bfa, #60a5fa)', borderRadius: 2 }}
            >
              {editStudent ? 'Update' : 'Create'}
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </Box>
  );
};

export default ManageStudents;
