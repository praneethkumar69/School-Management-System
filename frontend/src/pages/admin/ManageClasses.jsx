import { useEffect, useState } from 'react';
import {
  Box, Typography, Button, Paper, Table, TableHead, TableRow, TableCell,
  TableBody, Chip, Dialog, DialogTitle, DialogContent, DialogActions,
  TextField, MenuItem, IconButton, Tooltip, CircularProgress, Alert,
} from '@mui/material';
import { Add, Edit, Delete } from '@mui/icons-material';
import { useForm } from 'react-hook-form';
import API from '../../api/axios';

const ManageClasses = () => {
  const [classes, setClasses] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [editClass, setEditClass] = useState(null);
  const [alert, setAlert] = useState({ show: false, msg: '', type: 'success' });

  const { register, handleSubmit, reset, setValue, formState: { errors } } = useForm();

  const fetchData = async () => {
    setLoading(true);
    try {
      const [classRes, teachRes] = await Promise.all([
        API.get('/admin/classes'),
        API.get('/admin/teachers'),
      ]);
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

  const openCreate = () => { setEditClass(null); reset(); setOpen(true); };
  const openEdit = (c) => {
    setEditClass(c);
    setValue('name', c.name);
    setValue('section', c.section);
    setValue('classTeacher', c.classTeacher?._id || '');
    setOpen(true);
  };

  const onSubmit = async (formData) => {
    try {
      if (editClass) {
        await API.put(`/admin/classes/${editClass._id}`, formData);
        showAlert('Class updated');
      } else {
        await API.post('/admin/classes', formData);
        showAlert('Class created');
      }
      setOpen(false);
      fetchData();
    } catch (err) {
      showAlert(err.response?.data?.message || 'Failed', 'error');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this class?')) return;
    try {
      await API.delete(`/admin/classes/${id}`);
      showAlert('Class deleted');
      fetchData();
    } catch { showAlert('Delete failed', 'error'); }
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Box>
          <Typography variant="h4" fontWeight={800}>Manage Classes</Typography>
          <Typography variant="body2" color="text.secondary">{classes.length} classes total</Typography>
        </Box>
        <Button
          variant="contained"
          startIcon={<Add />}
          onClick={openCreate}
          sx={{ background: 'linear-gradient(90deg, #4facfe, #00f2fe)', borderRadius: 2, fontWeight: 600, px: 3 }}
        >
          Add Class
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
                <TableCell sx={{ fontWeight: 700 }}>Class</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Section</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Class Teacher</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Students</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Subjects</TableCell>
                <TableCell sx={{ fontWeight: 700 }} align="right">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {classes.map((c) => (
                <TableRow key={c._id} hover>
                  <TableCell><Typography fontWeight={600}>Class {c.name}</Typography></TableCell>
                  <TableCell><Chip label={c.section} size="small" /></TableCell>
                  <TableCell>{c.classTeacher?.name || '—'}</TableCell>
                  <TableCell>
                    <Chip label={`${c.students?.length || 0} students`} color="primary" size="small" />
                  </TableCell>
                  <TableCell>
                    <Chip label={`${c.subjects?.length || 0} subjects`} color="secondary" size="small" />
                  </TableCell>
                  <TableCell align="right">
                    <Tooltip title="Edit">
                      <IconButton onClick={() => openEdit(c)} size="small" sx={{ color: '#4facfe', mr: 1 }}>
                        <Edit fontSize="small" />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Delete">
                      <IconButton onClick={() => handleDelete(c._id)} size="small" sx={{ color: '#ef4444' }}>
                        <Delete fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  </TableCell>
                </TableRow>
              ))}
              {classes.length === 0 && (
                <TableRow>
                  <TableCell colSpan={6} align="center" sx={{ py: 6, color: 'text.secondary' }}>No classes found</TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </Paper>
      )}

      <Dialog open={open} onClose={() => setOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle fontWeight={700}>{editClass ? 'Edit Class' : 'Add New Class'}</DialogTitle>
        <form onSubmit={handleSubmit(onSubmit)}>
          <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 2 }}>
            <TextField label="Class Name (e.g. 10)" fullWidth {...register('name', { required: 'Required' })} error={!!errors.name} helperText={errors.name?.message} />
            <TextField label="Section (e.g. A)" fullWidth {...register('section', { required: 'Required' })} error={!!errors.section} helperText={errors.section?.message} />
            <TextField label="Class Teacher" fullWidth select defaultValue="" {...register('classTeacher')}>
              <MenuItem value="">None</MenuItem>
              {teachers.map((t) => <MenuItem key={t._id} value={t._id}>{t.name}</MenuItem>)}
            </TextField>
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 3 }}>
            <Button onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit" variant="contained" sx={{ background: 'linear-gradient(90deg, #4facfe, #00f2fe)', borderRadius: 2 }}>
              {editClass ? 'Update' : 'Create'}
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </Box>
  );
};

export default ManageClasses;
