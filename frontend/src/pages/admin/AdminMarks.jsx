import { useEffect, useState } from 'react';
import {
  Box, Typography, Paper, Table, TableHead, TableRow, TableCell,
  TableBody, Chip, CircularProgress, MenuItem, TextField,
  InputAdornment, Grid,
} from '@mui/material';
import { Search, Grade } from '@mui/icons-material';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell,
} from 'recharts';
import API from '../../api/axios';
import ChartCard from '../../components/ChartCard';

const GRADE_COLOR = {
  'A+': '#22c55e', A: '#4ade80', 'B+': '#60a5fa', B: '#818cf8',
  'C+': '#fbbf24', C: '#fb923c', D: '#f87171', F: '#ef4444',
};
const GRADE_MUI = {
  'A+': 'success', A: 'success', 'B+': 'primary', B: 'primary',
  'C+': 'warning', C: 'warning', D: 'error', F: 'error',
};

const AdminMarks = () => {
  const [marks, setMarks]       = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading]   = useState(true);
  const [search, setSearch]     = useState('');
  const [filterSubject, setFilterSubject] = useState('');
  const [filterExam, setFilterExam]       = useState('');
  const [filterStudent, setFilterStudent] = useState('');

  useEffect(() => {
    const fetch = async () => {
      setLoading(true);
      try {
        const [markRes, subRes, studRes] = await Promise.all([
          API.get('/admin/marks'),
          API.get('/admin/subjects'),
          API.get('/admin/students'),
        ]);
        setMarks(markRes.data.marks || []);
        setSubjects(subRes.data.subjects || []);
        setStudents(studRes.data.students || []);
      } catch (err) {
        console.error('Failed to load marks', err);
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, []);

  // Apply filters
  const filtered = marks.filter((m) => {
    const matchSearch =
      m.student?.name?.toLowerCase().includes(search.toLowerCase()) ||
      m.student?.rollNumber?.toLowerCase().includes(search.toLowerCase()) ||
      m.subject?.name?.toLowerCase().includes(search.toLowerCase());
    const matchSubject = filterSubject ? m.subject?._id === filterSubject : true;
    const matchExam    = filterExam    ? m.examType === filterExam         : true;
    const matchStudent = filterStudent ? m.student?._id === filterStudent  : true;
    return matchSearch && matchSubject && matchExam && matchStudent;
  });

  // Grade distribution chart data
  const gradeCount = {};
  filtered.forEach((m) => {
    gradeCount[m.grade] = (gradeCount[m.grade] || 0) + 1;
  });
  const gradeChartData = Object.entries(gradeCount)
    .sort((a, b) => ['A+','A','B+','B','C+','C','D','F'].indexOf(a[0]) - ['A+','A','B+','B','C+','C','D','F'].indexOf(b[0]))
    .map(([grade, count]) => ({ grade, count }));

  // Summary stats
  const avgScore = filtered.length
    ? (filtered.reduce((acc, m) => acc + (m.marksObtained / m.totalMarks) * 100, 0) / filtered.length).toFixed(1)
    : 0;
  const topScore = filtered.length
    ? Math.max(...filtered.map((m) => ((m.marksObtained / m.totalMarks) * 100))).toFixed(1)
    : 0;

  return (
    <Box>
      <Box sx={{ mb: 3 }}>
        <Typography variant="h4" fontWeight={800}>Student Marks</Typography>
        <Typography variant="body2" color="text.secondary">
          View and filter all exam results across the school
        </Typography>
      </Box>

      {loading ? (
        <Box display="flex" justifyContent="center" mt={8}><CircularProgress size={60} /></Box>
      ) : (
        <>
          {/* Summary Cards */}
          <Grid container spacing={2} mb={3}>
            {[
              { label: 'Total Records', value: filtered.length, color: '#a78bfa' },
              { label: 'Average Score', value: `${avgScore}%`, color: '#60a5fa' },
              { label: 'Top Score', value: `${topScore}%`, color: '#22c55e' },
            ].map((card) => (
              <Grid item xs={12} sm={4} key={card.label}>
                <Paper elevation={0} sx={{ p: 3, borderRadius: 3, border: '1px solid', borderColor: 'divider', textAlign: 'center' }}>
                  <Typography variant="h4" fontWeight={800} sx={{ color: card.color }}>{card.value}</Typography>
                  <Typography variant="body2" color="text.secondary">{card.label}</Typography>
                </Paper>
              </Grid>
            ))}
          </Grid>

          {/* Grade Distribution Chart */}
          {gradeChartData.length > 0 && (
            <Box mb={3}>
              <ChartCard title="Grade Distribution">
                <ResponsiveContainer width="100%" height={220}>
                  <BarChart data={gradeChartData} barSize={36}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                    <XAxis dataKey="grade" />
                    <YAxis allowDecimals={false} />
                    <Tooltip formatter={(v) => [`${v} students`, 'Count']} />
                    <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                      {gradeChartData.map((entry) => (
                        <Cell key={entry.grade} fill={GRADE_COLOR[entry.grade] || '#a78bfa'} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </ChartCard>
            </Box>
          )}

          {/* Filters */}
          <Paper elevation={0} sx={{ p: 2.5, borderRadius: 3, border: '1px solid', borderColor: 'divider', mb: 3 }}>
            <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', alignItems: 'center' }}>
              <TextField
                placeholder="Search name or roll no..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                size="small"
                sx={{ minWidth: 220 }}
                InputProps={{ startAdornment: <InputAdornment position="start"><Search fontSize="small" /></InputAdornment> }}
              />
              <TextField select label="Student" value={filterStudent} onChange={(e) => setFilterStudent(e.target.value)} size="small" sx={{ minWidth: 180 }}>
                <MenuItem value="">All Students</MenuItem>
                {students.map((s) => <MenuItem key={s._id} value={s._id}>{s.name} ({s.rollNumber})</MenuItem>)}
              </TextField>
              <TextField select label="Subject" value={filterSubject} onChange={(e) => setFilterSubject(e.target.value)} size="small" sx={{ minWidth: 160 }}>
                <MenuItem value="">All Subjects</MenuItem>
                {subjects.map((s) => <MenuItem key={s._id} value={s._id}>{s.name}</MenuItem>)}
              </TextField>
              <TextField select label="Exam Type" value={filterExam} onChange={(e) => setFilterExam(e.target.value)} size="small" sx={{ minWidth: 140 }}>
                <MenuItem value="">All Types</MenuItem>
                {['quiz', 'midterm', 'final', 'assignment'].map((t) => (
                  <MenuItem key={t} value={t} sx={{ textTransform: 'capitalize' }}>{t}</MenuItem>
                ))}
              </TextField>
            </Box>
          </Paper>

          {/* Marks Table */}
          <Paper elevation={0} sx={{ borderRadius: 3, border: '1px solid', borderColor: 'divider', overflow: 'hidden' }}>
            <Table>
              <TableHead sx={{ bgcolor: '#f8f9fa' }}>
                <TableRow>
                  {['Student', 'Roll No.', 'Subject', 'Exam Type', 'Marks', '%', 'Grade', 'Marked By'].map((h) => (
                    <TableCell key={h} sx={{ fontWeight: 700 }}>{h}</TableCell>
                  ))}
                </TableRow>
              </TableHead>
              <TableBody>
                {filtered.map((m) => {
                  const pct = ((m.marksObtained / m.totalMarks) * 100).toFixed(1);
                  return (
                    <TableRow key={m._id} hover>
                      <TableCell>
                        <Typography variant="body2" fontWeight={600}>{m.student?.name}</Typography>
                      </TableCell>
                      <TableCell>
                        <Chip label={m.student?.rollNumber || '—'} size="small"
                          sx={{ fontFamily: 'monospace', fontWeight: 700, fontSize: 11 }} />
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" fontWeight={600}>{m.subject?.name}</Typography>
                        <Typography variant="caption" color="text.secondary">{m.subject?.code}</Typography>
                      </TableCell>
                      <TableCell>
                        <Chip label={m.examType} size="small" variant="outlined" sx={{ textTransform: 'capitalize' }} />
                      </TableCell>
                      <TableCell fontWeight={600}>
                        <Typography variant="body2" fontWeight={700}>
                          {m.marksObtained} / {m.totalMarks}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" fontWeight={700}
                          sx={{ color: Number(pct) >= 75 ? '#22c55e' : Number(pct) >= 50 ? '#f59e0b' : '#ef4444' }}>
                          {pct}%
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Chip label={m.grade} color={GRADE_MUI[m.grade] || 'default'}
                          size="small" icon={<Grade sx={{ fontSize: '14px !important' }} />} />
                      </TableCell>
                      <TableCell>
                        <Typography variant="caption">{m.markedBy?.name || '—'}</Typography>
                      </TableCell>
                    </TableRow>
                  );
                })}
                {filtered.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={8} align="center" sx={{ py: 6, color: 'text.secondary' }}>
                      No marks found
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </Paper>
        </>
      )}
    </Box>
  );
};

export default AdminMarks;
