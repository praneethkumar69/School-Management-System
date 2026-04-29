import { Paper, Box, Typography } from '@mui/material';

/**
 * Clean stat card — white background, subtle accent left-border,
 * no gradient fill. Accent color passed as `accentColor`.
 */
const StatCard = ({ title, value, accentColor = '#4f46e5' }) => {
  return (
    <Paper
      elevation={0}
      sx={{
        p: 3,
        borderRadius: 3,
        background: '#fff',
        border: '1px solid #e5e7eb',
        borderLeft: `4px solid ${accentColor}`,
        transition: 'box-shadow 0.2s, transform 0.2s',
        '&:hover': {
          boxShadow: '0 8px 24px rgba(0,0,0,0.08)',
          transform: 'translateY(-2px)',
        },
      }}
    >
      <Typography
        variant="h3"
        fontWeight={700}
        sx={{ color: accentColor, lineHeight: 1, mb: 0.5 }}
      >
        {value ?? '—'}
      </Typography>
      <Typography variant="body2" color="text.secondary" fontWeight={500}>
        {title}
      </Typography>
    </Paper>
  );
};

export default StatCard;
