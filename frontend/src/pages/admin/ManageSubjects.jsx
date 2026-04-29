import { useEffect, useState } from 'react';
import {
  Box, Typography, Button, Paper, Table, TableHead, TableRow, TableCell,
  TableBody, Chip, Dialog, DialogTitle, DialogContent, DialogActions,
  TextField, MenuItem, IconButton, Tooltip, CircularProgress, Alert,
} from '@mui/material';
import { Add, Edit, Delete } from '@mui/icons-material';
import { useForm } from 'react-hook-form';
import API from '../../api/axios';

const ManageSubjects = () => {
  const [subjects, setSubjects] = useState([]);
  const [classes, setClasses] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [editSubject, setEditSubject] = useState(null);
  const [alert, setAlert] = useState({ show: false, msg: '', type: 'success' });

  const { register, handleSubmit, reset, setValue, formState: { errors } } = useForm();

  const fetchData = async () => {
    setLoading(true);
    try {
      const [subRes, classRes, teachRes] = await Promise.all([
        API.get('/admin/subjects'),
        API.get('/admin/classes'),
        API.get('/admin/teachers'),
      ]);
      setSubjects(subRes.data.subjects);
      setClasses(classRes.data.classes);
      setTeachers(teachRes.data.teachers);
    } catch { showAlert('Failed to load', 'error'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchData(); }, []);

  const showAlert = (msg, type = 'success') => {
    setAlert({ show: true, msg, type });
    setTimeout(() => setAlert({ show: false, msg: '', type: 'success' }), 3000);
  };

  const openCreate = () => { setEditSubject(null); reset(); setOpen(true); };
  const openEdit = (s) => {
    setEditSubject(s);
    setValue('name', s.name);
    setValue('code', s.code);
    setValue('classId', s.class?._id || '');
    setValue('teacherId', s.teacher?._id || '');
    setValue('description', s.description || '');
    setOpen(true);
  };

  const onSubmit = async (formData) => {
    try {
      if (editSubject) {
        await API.put(`/admin/subjects/${editSubject._id}`, formData);
        showAlert('Subject updated');
      } else {
        await API.post('/admin/subjects', formData);
        showAlert('Subject created');
      }
      setOpen(false);
      fetchData();
    } catch (err) {
      showAlert(err.response?.data?.message || 'Failed', 'error');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this subject?')) return;
    try {
      await API.delete(`/admin/subjects/${id}`);
      showAlert('Subject deleted');
      fetchData();
    } catch { showAlert('Delete failed', 'error'); }
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Box>
          <Typography variant="h4" fontWeight={800}>Manage Subjects</Typography>
          <Typography variant="body2" color="text.secondary">{subjects.length} subjects offered</Typography>
        </Box>
        <Button
          variant="contained"
          startIcon={<Add />}
          onClick={openCreate}
          sx={{ background: 'linear-gradient(90deg, #43e97b, #38f9d7)', color: '#fff', borderRadius: 2, fontWeight: 600, px: 3 }}
        >
          Add Subject
        </Button>
      </Box>

      {alert.show && <Alert severity={alert.type} sx={{ mb: 2, borderRadius: 2 }}>{alert.msg}</Alert>}

      {loading ? (
        <Box display="flex" justifyContent="center" mt={6}><CircularProgress /></Box>
      ) : (
        <Paper elevation={0} sx={{ borderRadius: 3, border: '1px solid', borderColor: 'divider', overflow: 'hidden' }}>
          <Table>
            <TableHead sx={{ bgcolor: '#f8f9fa' }}>
              <TableRow>
                <TableCell sx={{ fontWeight: 700 }}>Subject</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Code</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Class</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Teacher</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Description</TableCell>
                <TableCell sx={{ fontWeight: 700 }} align="right">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {subjects.map((s) => (
                <TableRow key={s._id} hover>
                  <TableCell><Typography fontWeight={600}>{s.name}</Typography></TableCell>
                  <TableCell><Chip label={s.code} size="small" color="success" /></TableCell>
                  <TableCell>{s.class ? `${s.class.name}-${s.class.section}` : '—'}</TableCell>
                  <TableCell>{s.teacher?.name || '—'}</TableCell>
                  <TableCell>{s.description || '—'}</TableCell>
                  <TableCell align="right">
                    <Tooltip title="Edit">
                      <IconButton onClick={() => openEdit(s)} size="small" sx={{ color: '#43e97b', mr: 1 }}>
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
              {subjects.length === 0 && (
                <TableRow>
                  <TableCell colSpan={6} align="center" sx={{ py: 6, color: 'text.secondary' }}>No subjects found</TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </Paper>
      )}

      <Dialog open={open} onClose={() => setOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle fontWeight={700}>{editSubject ? 'Edit Subject' : 'Add New Subject'}</DialogTitle>
        <form onSubmit={handleSubmit(onSubmit)}>
          <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 2 }}>
            <TextField label="Subject Name" fullWidth {...register('name', { required: 'Required' })} error={!!errors.name} helperText={errors.name?.message} />
            <TextField label="Subject Code (e.g. MATH10)" fullWidth {...register('code', { required: 'Required' })} error={!!errors.code} helperText={errors.code?.message} />
            <TextField label="Class" fullWidth select defaultValue="" {...register('classId', { required: 'Required' })} error={!!errors.classId} helperText={errors.classId?.message}>
              <MenuItem value="">Select Class</MenuItem>
              {classes.map((c) => <MenuItem key={c._id} value={c._id}>{c.name}-{c.section}</MenuItem>)}
            </TextField>
            <TextField label="Assigned Teacher" fullWidth select defaultValue="" {...register('teacherId')}>
              <MenuItem value="">None</MenuItem>
              {teachers.map((t) => <MenuItem key={t._id} value={t._id}>{t.name}</MenuItem>)}
            </TextField>
            <TextField label="Description" fullWidth multiline rows={2} {...register('description')} />
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 3 }}>
            <Button onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit" variant="contained" sx={{ background: 'linear-gradient(90deg, #43e97b, #38f9d7)', color: '#fff', borderRadius: 2 }}>
              {editSubject ? 'Update' : 'Create'}
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </Box>
  );
};

export default ManageSubjects;
