import { Paper, Typography, Box } from '@mui/material';

/**
 * Clean chart wrapper card with a subtle title and divider.
 */
const ChartCard = ({ title, children, action }) => {
  return (
    <Paper
      elevation={0}
      sx={{
        borderRadius: 3,
        border: '1px solid #e5e7eb',
        background: '#fff',
        height: '100%',
        overflow: 'hidden',
      }}
    >
      <Box
        sx={{
          px: 3,
          py: 2,
          borderBottom: '1px solid #f3f4f6',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <Typography variant="body1" fontWeight={600} color="text.primary">
          {title}
        </Typography>
        {action}
      </Box>
      <Box sx={{ p: 3 }}>{children}</Box>
    </Paper>
  );
};

export default ChartCard;
