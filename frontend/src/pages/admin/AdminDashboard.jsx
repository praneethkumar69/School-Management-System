import { useEffect, useState } from 'react';
import {
  Grid, Typography, Box, CircularProgress,
  Paper, Table, TableHead, TableRow, TableCell,
  TableBody, Avatar, Chip,
} from '@mui/material';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
} from 'recharts';
import API from '../../api/axios';
import StatCard from '../../components/StatCard';
import ChartCard from '../../components/ChartCard';

const STAT_CARDS = [
  { key: 'totalStudents', title: 'Total Students', accentColor: '#4f46e5' },
  { key: 'totalTeachers', title: 'Total Teachers', accentColor: '#0ea5e9' },
  { key: 'totalClasses',  title: 'Total Classes',  accentColor: '#10b981' },
  { key: 'totalSubjects', title: 'Total Subjects', accentColor: '#f59e0b' },
];

const PIE_COLORS = ['#4f46e5', '#0ea5e9', '#10b981'];

const AdminDashboard = () => {
  const [data, setData]     = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    API.get('/admin/stats')
      .then(({ data }) => setData(data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="60vh">
        <CircularProgress size={48} sx={{ color: '#4f46e5' }} />
      </Box>
    );
  }

  const { stats, recentStudents, classData } = data || {};

  const pieData = [
    { name: 'Students', value: stats?.totalStudents || 0 },
    { name: 'Teachers', value: stats?.totalTeachers || 0 },
    { name: 'Classes',  value: stats?.totalClasses  || 0 },
  ];

  return (
    <Box>
      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" fontWeight={700} gutterBottom>
          Dashboard
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Here's an overview of your school today.
        </Typography>
      </Box>

      {/* Stat Cards */}
      <Grid container spacing={2.5} mb={4}>
        {STAT_CARDS.map((card) => (
          <Grid item xs={12} sm={6} lg={3} key={card.key}>
            <StatCard
              title={card.title}
              value={stats?.[card.key] ?? 0}
              accentColor={card.accentColor}
            />
          </Grid>
        ))}
      </Grid>

      {/* Charts */}
      <Grid container spacing={2.5} mb={4}>
        <Grid item xs={12} lg={8}>
          <ChartCard title="Students per Class">
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={classData} barSize={32} barCategoryGap="40%">
                <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 12, fill: '#9ca3af' }} axisLine={false} tickLine={false} allowDecimals={false} />
                <Tooltip
                  contentStyle={{
                    borderRadius: 8,
                    border: '1px solid #e5e7eb',
                    boxShadow: '0 4px 16px rgba(0,0,0,0.08)',
                    fontSize: 13,
                  }}
                  cursor={{ fill: '#f9fafb' }}
                />
                <Bar dataKey="students" fill="#4f46e5" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>
        </Grid>
        <Grid item xs={12} lg={4}>
          <ChartCard title="School Overview">
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="45%"
                  innerRadius={65}
                  outerRadius={100}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {pieData.map((_, index) => (
                    <Cell key={index} fill={PIE_COLORS[index % PIE_COLORS.length]} stroke="none" />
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
      </Grid>

      {/* Recent Students */}
      <Paper
        elevation={0}
        sx={{ borderRadius: 3, border: '1px solid #e5e7eb', overflow: 'hidden', bgcolor: '#fff' }}
      >
        <Box sx={{ px: 3, py: 2, borderBottom: '1px solid #f3f4f6' }}>
          <Typography variant="body1" fontWeight={600}>Recently Added Students</Typography>
        </Box>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Student</TableCell>
              <TableCell>Roll No.</TableCell>
              <TableCell>Class</TableCell>
              <TableCell>Status</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {recentStudents?.map((s) => (
              <TableRow key={s._id}>
                <TableCell>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                    <Avatar
                      sx={{
                        width: 34, height: 34,
                        bgcolor: '#eef2ff', color: '#4f46e5',
                        fontSize: 13, fontWeight: 700,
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
                  <Typography variant="body2" sx={{ fontFamily: 'monospace', fontWeight: 600, color: '#4f46e5' }}>
                    {s.rollNumber || '—'}
                  </Typography>
                </TableCell>
                <TableCell>
                  <Typography variant="body2" color="text.secondary">
                    {s.class ? `${s.class.name}-${s.class.section}` : '—'}
                  </Typography>
                </TableCell>
                <TableCell>
                  <Chip
                    label={s.isActive ? 'Active' : 'Inactive'}
                    color={s.isActive ? 'success' : 'error'}
                    size="small"
                    variant="outlined"
                  />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Paper>
    </Box>
  );
};

export default AdminDashboard;
