import { useEffect, useState } from 'react';
import {
  Box, Typography, Paper, Table, TableHead, TableRow, TableCell,
  TableBody, MenuItem, Button, CircularProgress,
  Alert, Chip, FormControl, InputLabel, Select, TextField,
} from '@mui/material';
import { CheckCircle, Cancel, AccessTime, Save } from '@mui/icons-material';
import API from '../../api/axios';

const STATUS_OPTIONS = [
  { value: 'present', label: 'Present', color: 'success', icon: <CheckCircle fontSize="small" /> },
  { value: 'absent',  label: 'Absent',  color: 'error',   icon: <Cancel fontSize="small" /> },
  { value: 'late',    label: 'Late',    color: 'warning',  icon: <AccessTime fontSize="small" /> },
];

const MarkAttendance = () => {
  const [myClasses, setMyClasses]       = useState([]);   // teacher's classes
  const [mySubjects, setMySubjects]     = useState([]);   // teacher's subjects
  const [students, setStudents]         = useState([]);
  const [selectedSubject, setSelectedSubject] = useState('');
  const [selectedClass, setSelectedClass]     = useState('');
  const [date, setDate]         = useState(new Date().toISOString().split('T')[0]);
  const [attendance, setAttendance]     = useState({});
  const [loading, setLoading]           = useState(false);
  const [fetching, setFetching]         = useState(false);
  const [initialLoad, setInitialLoad]   = useState(true);
  const [alert, setAlert]               = useState({ show: false, msg: '', type: 'success' });

  // Load teacher's classes and subjects on mount
  useEffect(() => {
    const init = async () => {
      try {
        const [dashRes, classRes] = await Promise.all([
          API.get('/teacher/dashboard'),
          API.get('/teacher/classes'),         // ✅ uses teacher's own classes, not admin
        ]);
        setMySubjects(dashRes.data.subjectList || []);
        setMyClasses(classRes.data.classes || []);
      } catch (err) {
        console.error('Failed to load initial data', err);
      } finally {
        setInitialLoad(false);
      }
    };
    init();
  }, []);

  // Auto-load students when class changes
  useEffect(() => {
    if (selectedClass) loadStudents(selectedClass);
    else setStudents([]);
  }, [selectedClass]);

  const loadStudents = async (classId) => {
    setFetching(true);
    setStudents([]);
    setAttendance({});
    try {
      // ✅ Pass classId so backend returns only students of this class
      const { data } = await API.get(`/teacher/students?classId=${classId}`);
      const list = data.students || [];
      setStudents(list);
      // Default everyone to present
      const init = {};
      list.forEach((s) => { init[s._id] = 'present'; });
      setAttendance(init);
    } catch (err) {
      showAlert('Failed to load students', 'error');
    } finally {
      setFetching(false);
    }
  };

  const showAlert = (msg, type = 'success') => {
    setAlert({ show: true, msg, type });
    setTimeout(() => setAlert({ show: false, msg: '', type: 'success' }), 3500);
  };

  const handleStatusChange = (studentId, status) => {
    setAttendance((prev) => ({ ...prev, [studentId]: status }));
  };

  const handleSubmit = async () => {
    if (!selectedSubject || !selectedClass) {
      showAlert('Please select both subject and class', 'error');
      return;
    }
    if (students.length === 0) {
      showAlert('No students in this class to mark attendance', 'error');
      return;
    }
    setLoading(true);
    try {
      const records = students.map((s) => ({
        studentId: s._id,
        status: attendance[s._id] || 'present',
      }));
      await API.post('/teacher/attendance', {
        subjectId: selectedSubject,
        classId: selectedClass,
        date,
        records,
      });
      showAlert(`Attendance saved for ${students.length} students!`, 'success');
    } catch (err) {
      showAlert(err.response?.data?.message || 'Failed to save attendance', 'error');
    } finally {
      setLoading(false);
    }
  };

  const presentCount = Object.values(attendance).filter((v) => v === 'present').length;
  const absentCount  = Object.values(attendance).filter((v) => v === 'absent').length;
  const lateCount    = Object.values(attendance).filter((v) => v === 'late').length;

  // Subjects filtered by selected class
  const filteredSubjects = selectedClass
    ? mySubjects.filter((sub) => {
        const cls = myClasses.find((c) => c._id === selectedClass);
        return cls?.subjects?.some((s) => s._id === sub._id || s === sub._id);
      })
    : mySubjects;

  if (initialLoad) return <Box display="flex" justifyContent="center" mt={8}><CircularProgress /></Box>;

  return (
    <Box>
      <Typography variant="h4" fontWeight={800} mb={1}>Mark Attendance</Typography>
      <Typography variant="body2" color="text.secondary" mb={4}>
        Select a class and subject — students load automatically.
      </Typography>

      {alert.show && (
        <Alert severity={alert.type} sx={{ mb: 3, borderRadius: 2 }}>{alert.msg}</Alert>
      )}

      {/* Filter Panel */}
      <Paper elevation={0} sx={{ p: 3, borderRadius: 3, border: '1px solid', borderColor: 'divider', mb: 3 }}>
        <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', alignItems: 'center' }}>
          <TextField
            label="Date"
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            InputLabelProps={{ shrink: true }}
            sx={{ minWidth: 180 }}
          />

          <FormControl sx={{ minWidth: 200 }}>
            <InputLabel>Class</InputLabel>
            <Select
              value={selectedClass}
              label="Class"
              onChange={(e) => {
                setSelectedClass(e.target.value);
                setSelectedSubject('');  // reset subject when class changes
              }}
            >
              <MenuItem value="">Select Class</MenuItem>
              {myClasses.map((c) => (
                <MenuItem key={c._id} value={c._id}>
                  {c.name}-{c.section} ({c.students?.length || 0} students)
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          <FormControl sx={{ minWidth: 200 }} disabled={!selectedClass}>
            <InputLabel>Subject</InputLabel>
            <Select
              value={selectedSubject}
              label="Subject"
              onChange={(e) => setSelectedSubject(e.target.value)}
            >
              <MenuItem value="">Select Subject</MenuItem>
              {filteredSubjects.map((s) => (
                <MenuItem key={s._id} value={s._id}>{s.name}</MenuItem>
              ))}
            </Select>
          </FormControl>
        </Box>
      </Paper>

      {/* Summary */}
      {students.length > 0 && (
        <Box sx={{ display: 'flex', gap: 2, mb: 3, flexWrap: 'wrap' }}>
          <Chip label={`Total: ${students.length}`} sx={{ fontWeight: 600 }} />
          <Chip label={`✓ Present: ${presentCount}`} color="success" />
          <Chip label={`✗ Absent: ${absentCount}`}  color="error" />
          <Chip label={`⏱ Late: ${lateCount}`}      color="warning" />
        </Box>
      )}

      {/* Student Table */}
      {fetching ? (
        <Box display="flex" justifyContent="center" mt={4}><CircularProgress /></Box>
      ) : !selectedClass ? (
        <Paper elevation={0} sx={{ borderRadius: 3, border: '1px solid', borderColor: 'divider', p: 6, textAlign: 'center' }}>
          <Typography color="text.secondary">Select a class to load students.</Typography>
        </Paper>
      ) : students.length === 0 ? (
        <Paper elevation={0} sx={{ borderRadius: 3, border: '1px solid', borderColor: 'divider', p: 6, textAlign: 'center' }}>
          <Typography color="text.secondary">No students found in this class.</Typography>
        </Paper>
      ) : (
        <>
          <Paper elevation={0} sx={{ borderRadius: 3, border: '1px solid', borderColor: 'divider', overflow: 'hidden', mb: 3 }}>
            <Table>
              <TableHead sx={{ bgcolor: '#f8f9fa' }}>
                <TableRow>
                  <TableCell sx={{ fontWeight: 700, width: 50 }}>#</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Student</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Status</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {students.map((s, idx) => (
                  <TableRow key={s._id} sx={{ bgcolor: attendance[s._id] === 'absent' ? '#fff5f5' : attendance[s._id] === 'late' ? '#fffbf0' : 'inherit' }}>
                    <TableCell>{idx + 1}</TableCell>
                    <TableCell>
                      <Typography variant="body2" fontWeight={600}>{s.name}</Typography>
                      <Typography variant="caption" color="text.secondary">{s.rollNumber}</Typography>
                    </TableCell>
                    <TableCell>
                      <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                        {STATUS_OPTIONS.map((opt) => (
                          <Button
                            key={opt.value}
                            variant={attendance[s._id] === opt.value ? 'contained' : 'outlined'}
                            color={opt.color}
                            size="small"
                            startIcon={opt.icon}
                            onClick={() => handleStatusChange(s._id, opt.value)}
                            sx={{ borderRadius: 2, minWidth: 95 }}
                          >
                            {opt.label}
                          </Button>
                        ))}
                      </Box>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Paper>

          <Button
            variant="contained"
            startIcon={loading ? <CircularProgress size={18} sx={{ color: '#fff' }} /> : <Save />}
            onClick={handleSubmit}
            disabled={loading || !selectedSubject}
            size="large"
            sx={{
              background: 'linear-gradient(90deg, #a78bfa, #60a5fa)',
              borderRadius: 2,
              fontWeight: 700,
              px: 5,
            }}
          >
            {loading ? 'Saving...' : `Save Attendance (${students.length} students)`}
          </Button>
          {!selectedSubject && (
            <Typography variant="caption" color="error" sx={{ ml: 2 }}>
              Please select a subject before saving
            </Typography>
          )}
        </>
      )}
    </Box>
  );
};

export default MarkAttendance;
