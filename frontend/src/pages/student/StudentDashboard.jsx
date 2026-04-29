import { useEffect, useState } from 'react';
import { Grid, Box, Typography, CircularProgress, Paper } from '@mui/material';
import {
  PieChart, Pie, Cell, Legend, Tooltip, ResponsiveContainer,
} from 'recharts';
import API from '../../api/axios';
import StatCard from '../../components/StatCard';
import ChartCard from '../../components/ChartCard';

const PIE_COLORS = ['#10b981', '#ef4444', '#f59e0b'];

const StudentDashboard = () => {
  const [data,    setData]    = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    API.get('/student/dashboard')
      .then(({ data }) => setData(data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <Box display="flex" justifyContent="center" alignItems="center" minHeight="60vh">
      <CircularProgress size={48} sx={{ color: '#10b981' }} />
    </Box>
  );

  const { attendance, avgPercentage, recentMessages } = data || {};

  const pieData = [
    { name: 'Present', value: attendance?.present || 0 },
    { name: 'Absent',  value: attendance?.absent  || 0 },
    { name: 'Late',    value: attendance?.late    || 0 },
  ];

  const attendancePct = attendance?.total
    ? ((attendance.present / attendance.total) * 100).toFixed(1)
    : 0;

  const summaryRows = [
    { label: 'Total Classes', value: attendance?.total   || 0, color: '#6b7280' },
    { label: 'Present',       value: attendance?.present || 0, color: '#10b981' },
    { label: 'Absent',        value: attendance?.absent  || 0, color: '#ef4444' },
    { label: 'Late',          value: attendance?.late    || 0, color: '#f59e0b' },
  ];

  return (
    <Box>
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" fontWeight={700} gutterBottom>
          Dashboard
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Track your attendance, marks, and messages.
        </Typography>
      </Box>

      <Grid container spacing={2.5} mb={4}>
        {[
          { title: 'Attendance Rate', value: `${attendancePct}%`, accentColor: '#10b981' },
          { title: 'Average Score',   value: `${avgPercentage}%`, accentColor: '#4f46e5' },
          { title: 'New Messages',    value: recentMessages || 0,  accentColor: '#f59e0b' },
        ].map((card) => (
          <Grid item xs={12} sm={6} lg={4} key={card.title}>
            <StatCard {...card} />
          </Grid>
        ))}
      </Grid>

      <Grid container spacing={2.5}>
        <Grid item xs={12} md={5}>
          <ChartCard title="Attendance Breakdown">
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="45%"
                  innerRadius={60}
                  outerRadius={95}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {pieData.map((_, index) => (
                    <Cell key={index} fill={PIE_COLORS[index]} stroke="none" />
                  ))}
                </Pie>
                <Legend
                  iconType="circle"
                  iconSize={8}
                  formatter={(value) => (
                    <span style={{ fontSize: 12, color: '#6b7280' }}>{value}</span>
                  )}
                />
                <Tooltip
                  contentStyle={{ borderRadius: 8, border: '1px solid #e5e7eb', fontSize: 13 }}
                />
              </PieChart>
            </ResponsiveContainer>
          </ChartCard>
        </Grid>

        <Grid item xs={12} md={7}>
          <Paper
            elevation={0}
            sx={{ borderRadius: 3, border: '1px solid #e5e7eb', bgcolor: '#fff', height: '100%', overflow: 'hidden' }}
          >
            <Box sx={{ px: 3, py: 2, borderBottom: '1px solid #f3f4f6' }}>
              <Typography variant="body1" fontWeight={600}>Attendance Summary</Typography>
            </Box>
            <Box sx={{ p: 3 }}>
              {summaryRows.map((item) => (
                <Box
                  key={item.label}
                  sx={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    py: 1.5,
                    borderBottom: '1px solid #f9fafb',
                    '&:last-child': { borderBottom: 'none' },
                  }}
                >
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                    <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: item.color }} />
                    <Typography variant="body2" color="text.secondary">{item.label}</Typography>
                  </Box>
                  <Typography variant="body1" fontWeight={700} sx={{ color: item.color }}>
                    {item.value}
                  </Typography>
                </Box>
              ))}
            </Box>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
};

export default StudentDashboard;
