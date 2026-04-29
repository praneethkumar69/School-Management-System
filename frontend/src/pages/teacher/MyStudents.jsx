import { useEffect, useState } from 'react';
import {
  Box, Typography, Paper, Table, TableHead, TableRow, TableCell,
  TableBody, Avatar, Chip, CircularProgress, TextField, MenuItem,
  InputAdornment,
} from '@mui/material';
import { Search, People } from '@mui/icons-material';
import API from '../../api/axios';

const MyStudents = () => {
  const [students, setStudents] = useState([]);
  const [classes, setClasses]   = useState([]);
  const [loading, setLoading]   = useState(true);
  const [search, setSearch]     = useState('');
  const [filterClass, setFilterClass] = useState('');

  useEffect(() => {
    const fetch = async () => {
      try {
        const [studRes, classRes] = await Promise.all([
          API.get('/teacher/students'),        // all students across teacher's subjects
          API.get('/teacher/classes'),         // teacher's own classes
        ]);
        setStudents(studRes.data.students || []);
        setClasses(classRes.data.classes || []);
      } catch (err) {
        console.error('Failed to load students', err);
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, []);

  // Filter by class
  const handleClassFilter = async (classId) => {
    setFilterClass(classId);
    setLoading(true);
    try {
      const url = classId ? `/teacher/students?classId=${classId}` : '/teacher/students';
      const { data } = await API.get(url);
      setStudents(data.students || []);
    } catch { console.error('filter error'); }
    finally { setLoading(false); }
  };

  const filtered = students.filter(
    (s) =>
      s.name?.toLowerCase().includes(search.toLowerCase()) ||
      s.email?.toLowerCase().includes(search.toLowerCase()) ||
      s.rollNumber?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <Box>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Box>
          <Typography variant="h4" fontWeight={800}>My Students</Typography>
          <Typography variant="body2" color="text.secondary">
            Students enrolled in your classes
          </Typography>
        </Box>
        <Chip
          icon={<People />}
          label={`${filtered.length} students`}
          color="primary"
          sx={{ fontWeight: 700, px: 1 }}
        />
      </Box>

      {/* Filters */}
      <Box sx={{ display: 'flex', gap: 2, mb: 3, flexWrap: 'wrap' }}>
        <TextField
          placeholder="Search by name, email or roll no..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          sx={{ flex: 1, minWidth: 220 }}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start"><Search /></InputAdornment>
            ),
          }}
        />
        <TextField
          select
          label="Filter by Class"
          value={filterClass}
          onChange={(e) => handleClassFilter(e.target.value)}
          sx={{ minWidth: 180 }}
        >
          <MenuItem value="">All My Classes</MenuItem>
          {classes.map((c) => (
            <MenuItem key={c._id} value={c._id}>
              {c.name}-{c.section} ({c.students?.length || 0} students)
            </MenuItem>
          ))}
        </TextField>
      </Box>

      {/* Table */}
      {loading ? (
        <Box display="flex" justifyContent="center" mt={6}>
          <CircularProgress />
        </Box>
      ) : (
        <Paper elevation={0} sx={{ borderRadius: 3, border: '1px solid', borderColor: 'divider', overflow: 'hidden' }}>
          <Table>
            <TableHead sx={{ bgcolor: '#f8f9fa' }}>
              <TableRow>
                <TableCell sx={{ fontWeight: 700 }}>#</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Student</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Roll No.</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Class</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Gender</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Status</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filtered.map((s, idx) => (
                <TableRow key={s._id} hover>
                  <TableCell sx={{ color: 'text.secondary', fontWeight: 600 }}>{idx + 1}</TableCell>
                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                      <Avatar
                        sx={{
                          width: 36, height: 36,
                          background: 'linear-gradient(135deg, #a78bfa, #60a5fa)',
                          fontSize: 15, fontWeight: 700,
                        }}
                      >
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
                          fontFamily: 'monospace', fontWeight: 700, fontSize: 11,
                          background: 'linear-gradient(90deg,#a78bfa22,#60a5fa22)',
                          border: '1px solid #a78bfa55', color: '#7c3aed',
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
                  <TableCell>
                    <Chip
                      label={s.isActive ? 'Active' : 'Inactive'}
                      color={s.isActive ? 'success' : 'error'}
                      size="small"
                    />
                  </TableCell>
                </TableRow>
              ))}
              {filtered.length === 0 && (
                <TableRow>
                  <TableCell colSpan={6} align="center" sx={{ py: 6, color: 'text.secondary' }}>
                    {search ? 'No students match your search.' : 'No students found in your classes.'}
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </Paper>
      )}
    </Box>
  );
};

export default MyStudents;
