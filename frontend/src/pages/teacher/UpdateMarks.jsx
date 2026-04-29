import { useEffect, useState } from 'react';
import {
  Box, Typography, Paper, Table, TableHead, TableRow, TableCell,
  TableBody, TextField, MenuItem, Button, CircularProgress, Alert,
  Dialog, DialogTitle, DialogContent, DialogActions, FormControl,
  InputLabel, Select, Chip,
} from '@mui/material';
import { Add } from '@mui/icons-material';
import { useForm } from 'react-hook-form';
import API from '../../api/axios';

const GRADE_COLORS = {
  'A+': 'success', A: 'success', 'B+': 'primary', B: 'primary',
  'C+': 'warning', C: 'warning', D: 'error', F: 'error',
};

const UpdateMarks = () => {
  const [marks, setMarks] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [students, setStudents] = useState([]);
  const [selectedSubject, setSelectedSubject] = useState('');
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [alert, setAlert] = useState({ show: false, msg: '', type: 'success' });
  const { register, handleSubmit, reset, formState: { errors } } = useForm();

  const fetchData = async () => {
    setLoading(true);
    try {
      const [dash, marksRes, studRes] = await Promise.all([
        API.get('/teacher/dashboard'),
        API.get('/teacher/marks'),
        API.get('/teacher/students'),
      ]);
      setSubjects(dash.data.subjectList || []);
      setMarks(marksRes.data.marks || []);
      setStudents(studRes.data.students || []);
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
      await API.post('/teacher/marks', formData);
      showAlert('Marks saved!');
      setOpen(false);
      reset();
      fetchData();
    } catch (err) {
      showAlert(err.response?.data?.message || 'Failed', 'error');
    }
  };

  const filteredMarks = selectedSubject
    ? marks.filter((m) => m.subject?._id === selectedSubject)
    : marks;

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Box>
          <Typography variant="h4" fontWeight={800}>Update Marks</Typography>
          <Typography variant="body2" color="text.secondary">Add and manage student marks</Typography>
        </Box>
        <Button variant="contained" startIcon={<Add />} onClick={() => { reset(); setOpen(true); }}
          sx={{ background: 'linear-gradient(90deg, #a78bfa, #60a5fa)', borderRadius: 2, fontWeight: 600, px: 3 }}>
          Add Marks
        </Button>
      </Box>

      {alert.show && <Alert severity={alert.type} sx={{ mb: 2, borderRadius: 2 }}>{alert.msg}</Alert>}

      <Box sx={{ mb: 3, maxWidth: 280 }}>
        <FormControl fullWidth>
          <InputLabel>Filter by Subject</InputLabel>
          <Select value={selectedSubject} label="Filter by Subject" onChange={(e) => setSelectedSubject(e.target.value)}>
            <MenuItem value="">All Subjects</MenuItem>
            {subjects.map((s) => <MenuItem key={s._id} value={s._id}>{s.name}</MenuItem>)}
          </Select>
        </FormControl>
      </Box>

      {loading ? (
        <Box display="flex" justifyContent="center" mt={6}><CircularProgress /></Box>
      ) : (
        <Paper elevation={0} sx={{ borderRadius: 3, border: '1px solid', borderColor: 'divider', overflow: 'hidden' }}>
          <Table>
            <TableHead sx={{ bgcolor: '#f8f9fa' }}>
              <TableRow>
                {['Student', 'Subject', 'Exam', 'Marks', 'Percentage', 'Grade', 'Remarks'].map((h) => (
                  <TableCell key={h} sx={{ fontWeight: 700 }}>{h}</TableCell>
                ))}
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredMarks.map((m) => (
                <TableRow key={m._id} hover>
                  <TableCell>
                    <Typography variant="body2" fontWeight={600}>{m.student?.name}</Typography>
                    <Typography variant="caption" color="text.secondary">{m.student?.rollNumber}</Typography>
                  </TableCell>
                  <TableCell>{m.subject?.name}</TableCell>
                  <TableCell><Chip label={m.examType} size="small" /></TableCell>
                  <TableCell>{m.marksObtained} / {m.totalMarks}</TableCell>
                  <TableCell>{((m.marksObtained / m.totalMarks) * 100).toFixed(1)}%</TableCell>
                  <TableCell><Chip label={m.grade} color={GRADE_COLORS[m.grade] || 'default'} size="small" /></TableCell>
                  <TableCell>{m.remarks || '—'}</TableCell>
                </TableRow>
              ))}
              {filteredMarks.length === 0 && (
                <TableRow><TableCell colSpan={7} align="center" sx={{ py: 6, color: 'text.secondary' }}>No marks found</TableCell></TableRow>
              )}
            </TableBody>
          </Table>
        </Paper>
      )}

      <Dialog open={open} onClose={() => setOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle fontWeight={700}>Add Student Marks</DialogTitle>
        <form onSubmit={handleSubmit(onSubmit)}>
          <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 2 }}>
            <TextField label="Student" fullWidth select defaultValue=""
              {...register('studentId', { required: 'Required' })} error={!!errors.studentId} helperText={errors.studentId?.message}>
              <MenuItem value="">Select Student</MenuItem>
              {students.map((s) => <MenuItem key={s._id} value={s._id}>{s.name} ({s.rollNumber})</MenuItem>)}
            </TextField>
            <TextField label="Subject" fullWidth select defaultValue=""
              {...register('subjectId', { required: 'Required' })} error={!!errors.subjectId} helperText={errors.subjectId?.message}>
              <MenuItem value="">Select Subject</MenuItem>
              {subjects.map((s) => <MenuItem key={s._id} value={s._id}>{s.name}</MenuItem>)}
            </TextField>
            <TextField label="Exam Type" fullWidth select defaultValue=""
              {...register('examType', { required: 'Required' })} error={!!errors.examType} helperText={errors.examType?.message}>
              {['quiz', 'midterm', 'final', 'assignment'].map((t) => (
                <MenuItem key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</MenuItem>
              ))}
            </TextField>
            <Box sx={{ display: 'flex', gap: 2 }}>
              <TextField label="Marks Obtained" type="number" fullWidth
                {...register('marksObtained', { required: 'Required', min: { value: 0, message: 'Min 0' } })}
                error={!!errors.marksObtained} helperText={errors.marksObtained?.message} />
              <TextField label="Total Marks" type="number" fullWidth
                {...register('totalMarks', { required: 'Required', min: { value: 1, message: 'Min 1' } })}
                error={!!errors.totalMarks} helperText={errors.totalMarks?.message} />
            </Box>
            <TextField label="Remarks" fullWidth multiline rows={2} {...register('remarks')} />
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 3 }}>
            <Button onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit" variant="contained"
              sx={{ background: 'linear-gradient(90deg, #a78bfa, #60a5fa)', borderRadius: 2 }}>
              Save Marks
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </Box>
  );
};

export default UpdateMarks;
