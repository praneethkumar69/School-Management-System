import { useEffect, useState } from 'react';
import {
  Box, Typography, Paper, Table, TableHead, TableRow, TableCell,
  TableBody, Chip, CircularProgress, Grid,
} from '@mui/material';
import API from '../../api/axios';

const STATUS_COLORS = { present: 'success', absent: 'error', late: 'warning' };

const ViewAttendance = () => {
  const [records, setRecords] = useState([]);
  const [summary, setSummary] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      try {
        const { data } = await API.get('/student/attendance');
        setRecords(data.records || []);
        setSummary(data.summary || []);
      } catch { console.error('Error'); }
      finally { setLoading(false); }
    };
    fetch();
  }, []);

  if (loading) return <Box display="flex" justifyContent="center" mt={6}><CircularProgress /></Box>;

  return (
    <Box>
      <Typography variant="h4" fontWeight={800} mb={1}>My Attendance</Typography>
      <Typography variant="body2" color="text.secondary" mb={4}>View your attendance records by subject.</Typography>

      {/* Per-subject summary */}
      {summary.length > 0 && (
        <Grid container spacing={2} mb={4}>
          {summary.map((s) => {
            const pct = s.total ? ((s.present / s.total) * 100).toFixed(0) : 0;
            return (
              <Grid item xs={12} sm={6} md={4} key={s.subject?._id}>
                <Paper elevation={0} sx={{ p: 3, borderRadius: 3, border: '1px solid', borderColor: 'divider' }}>
                  <Typography variant="subtitle1" fontWeight={700} mb={0.5}>
                    {s.subject?.name}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">{s.subject?.code}</Typography>
                  <Box sx={{ mt: 2, display: 'flex', justifyContent: 'space-between' }}>
                    <Box sx={{ textAlign: 'center' }}>
                      <Typography variant="h5" fontWeight={700} color="success.main">{s.present}</Typography>
                      <Typography variant="caption">Present</Typography>
                    </Box>
                    <Box sx={{ textAlign: 'center' }}>
                      <Typography variant="h5" fontWeight={700} color="error.main">{s.absent}</Typography>
                      <Typography variant="caption">Absent</Typography>
                    </Box>
                    <Box sx={{ textAlign: 'center' }}>
                      <Typography variant="h5" fontWeight={700} color={Number(pct) >= 75 ? 'success.main' : 'error.main'}>
                        {pct}%
                      </Typography>
                      <Typography variant="caption">Rate</Typography>
                    </Box>
                  </Box>
                </Paper>
              </Grid>
            );
          })}
        </Grid>
      )}

      <Paper elevation={0} sx={{ borderRadius: 3, border: '1px solid', borderColor: 'divider', overflow: 'hidden' }}>
        <Box sx={{ p: 3, borderBottom: '1px solid', borderColor: 'divider' }}>
          <Typography variant="h6" fontWeight={600}>Detailed Records</Typography>
        </Box>
        <Table>
          <TableHead sx={{ bgcolor: '#f8f9fa' }}>
            <TableRow>
              {['Date', 'Subject', 'Status', 'Marked By'].map((h) => (
                <TableCell key={h} sx={{ fontWeight: 700 }}>{h}</TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {records.map((r) => (
              <TableRow key={r._id} hover>
                <TableCell>{new Date(r.date).toLocaleDateString()}</TableCell>
                <TableCell>
                  <Typography variant="body2" fontWeight={600}>{r.subject?.name}</Typography>
                  <Typography variant="caption" color="text.secondary">{r.subject?.code}</Typography>
                </TableCell>
                <TableCell>
                  <Chip label={r.status} color={STATUS_COLORS[r.status]} size="small" sx={{ textTransform: 'capitalize' }} />
                </TableCell>
                <TableCell>{r.markedBy?.name || '—'}</TableCell>
              </TableRow>
            ))}
            {records.length === 0 && (
              <TableRow><TableCell colSpan={4} align="center" sx={{ py: 6, color: 'text.secondary' }}>No records yet</TableCell></TableRow>
            )}
          </TableBody>
        </Table>
      </Paper>
    </Box>
  );
};

export default ViewAttendance;
