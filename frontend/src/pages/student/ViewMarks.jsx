import { useEffect, useState } from 'react';
import {
  Box, Typography, Paper, Table, TableHead, TableRow, TableCell,
  TableBody, Chip, CircularProgress,
} from '@mui/material';
import {
  RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
  ResponsiveContainer, Tooltip,
} from 'recharts';
import API from '../../api/axios';
import ChartCard from '../../components/ChartCard';

const GRADE_COLORS = {
  'A+': 'success', A: 'success', 'B+': 'primary', B: 'primary',
  'C+': 'warning', C: 'warning', D: 'error', F: 'error',
};

const ViewMarks = () => {
  const [marks, setMarks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      try {
        const { data } = await API.get('/student/marks');
        setMarks(data.marks || []);
      } catch { console.error('Error'); }
      finally { setLoading(false); }
    };
    fetch();
  }, []);

  const radarData = marks.map((m) => ({
    subject: m.subject?.code || m.subject?.name,
    score: Math.round((m.marksObtained / m.totalMarks) * 100),
  }));

  if (loading) return <Box display="flex" justifyContent="center" mt={6}><CircularProgress /></Box>;

  return (
    <Box>
      <Typography variant="h4" fontWeight={800} mb={1}>My Marks</Typography>
      <Typography variant="body2" color="text.secondary" mb={4}>View your performance across all subjects and exams.</Typography>

      {radarData.length > 0 && (
        <Box mb={4}>
          <ChartCard title="Performance Radar">
            <ResponsiveContainer width="100%" height={300}>
              <RadarChart data={radarData}>
                <PolarGrid />
                <PolarAngleAxis dataKey="subject" />
                <PolarRadiusAxis angle={30} domain={[0, 100]} />
                <Radar name="Score %" dataKey="score" stroke="#a78bfa" fill="#a78bfa" fillOpacity={0.4} />
                <Tooltip />
              </RadarChart>
            </ResponsiveContainer>
          </ChartCard>
        </Box>
      )}

      <Paper elevation={0} sx={{ borderRadius: 3, border: '1px solid', borderColor: 'divider', overflow: 'hidden' }}>
        <Table>
          <TableHead sx={{ bgcolor: '#f8f9fa' }}>
            <TableRow>
              {['Subject', 'Exam Type', 'Marks', 'Percentage', 'Grade', 'Remarks'].map((h) => (
                <TableCell key={h} sx={{ fontWeight: 700 }}>{h}</TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {marks.map((m) => (
              <TableRow key={m._id} hover>
                <TableCell>
                  <Typography variant="body2" fontWeight={600}>{m.subject?.name}</Typography>
                  <Typography variant="caption" color="text.secondary">{m.subject?.code}</Typography>
                </TableCell>
                <TableCell><Chip label={m.examType} size="small" /></TableCell>
                <TableCell>{m.marksObtained} / {m.totalMarks}</TableCell>
                <TableCell>{((m.marksObtained / m.totalMarks) * 100).toFixed(1)}%</TableCell>
                <TableCell><Chip label={m.grade} color={GRADE_COLORS[m.grade] || 'default'} size="small" /></TableCell>
                <TableCell>{m.remarks || '—'}</TableCell>
              </TableRow>
            ))}
            {marks.length === 0 && (
              <TableRow><TableCell colSpan={6} align="center" sx={{ py: 6, color: 'text.secondary' }}>No marks recorded yet</TableCell></TableRow>
            )}
          </TableBody>
        </Table>
      </Paper>
    </Box>
  );
};

export default ViewMarks;
