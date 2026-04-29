import { useEffect, useState } from 'react';
import {
  Grid, Box, Typography, CircularProgress, Paper,
  Table, TableHead, TableRow, TableCell, TableBody,
  Avatar, Chip,
} from '@mui/material';
import API from '../../api/axios';
import StatCard from '../../components/StatCard';

const TeacherDashboard = () => {
  const [data,    setData]    = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    API.get('/teacher/dashboard')
      .then(({ data }) => setData(data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <Box display="flex" justifyContent="center" alignItems="center" minHeight="60vh">
      <CircularProgress size={48} sx={{ color: '#0ea5e9' }} />
    </Box>
  );

  return (
    <Box>
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" fontWeight={700} gutterBottom>
          Dashboard
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Manage your classes, attendance, and student performance.
        </Typography>
      </Box>

      <Grid container spacing={2.5} mb={4}>
        {[
          { title: 'My Subjects',         value: data?.subjects,               accentColor: '#0ea5e9' },
          { title: 'My Students',          value: data?.totalStudents,          accentColor: '#4f46e5' },
          { title: 'Attendance Records',   value: data?.totalAttendanceMarked,  accentColor: '#10b981' },
        ].map((card) => (
          <Grid item xs={12} sm={6} lg={4} key={card.title}>
            <StatCard {...card} />
          </Grid>
        ))}
      </Grid>

      {/* Subject list */}
      <Paper
        elevation={0}
        sx={{ borderRadius: 3, border: '1px solid #e5e7eb', overflow: 'hidden', bgcolor: '#fff' }}
      >
        <Box sx={{ px: 3, py: 2, borderBottom: '1px solid #f3f4f6' }}>
          <Typography variant="body1" fontWeight={600}>My Subjects</Typography>
        </Box>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Subject</TableCell>
              <TableCell>Code</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {data?.subjectList?.map((s) => (
              <TableRow key={s._id}>
                <TableCell>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                    <Avatar
                      sx={{
                        width: 34, height: 34,
                        bgcolor: '#e0f2fe', color: '#0ea5e9',
                        fontSize: 13, fontWeight: 700,
                      }}
                    >
                      {s.name?.charAt(0)}
                    </Avatar>
                    <Typography variant="body2" fontWeight={600}>{s.name}</Typography>
                  </Box>
                </TableCell>
                <TableCell>
                  <Chip
                    label={s.code}
                    size="small"
                    sx={{
                      bgcolor: '#f0f9ff',
                      color: '#0ea5e9',
                      border: '1px solid #bae6fd',
                      fontFamily: 'monospace',
                      fontWeight: 700,
                    }}
                  />
                </TableCell>
              </TableRow>
            ))}
            {!data?.subjectList?.length && (
              <TableRow>
                <TableCell colSpan={2} align="center" sx={{ py: 5, color: 'text.secondary' }}>
                  No subjects assigned yet.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </Paper>
    </Box>
  );
};

export default TeacherDashboard;
