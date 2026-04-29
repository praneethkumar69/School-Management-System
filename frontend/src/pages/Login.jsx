import { useState } from 'react';
import {
  Box, Paper, Typography, TextField, Button,
  Alert, CircularProgress,
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useForm } from 'react-hook-form';

const DEMO_CREDENTIALS = [
  { role: 'admin',   email: 'admin@school.com',    password: 'admin123',   label: 'Admin' },
  { role: 'teacher', email: 'teacher1@school.com', password: 'teacher123', label: 'Teacher' },
  { role: 'student', email: 'student1@school.com', password: 'student123', label: 'Student' },
];

const Login = () => {
  const { login, loading, error } = useAuth();
  const navigate = useNavigate();
  const [activeDemo, setActiveDemo] = useState(null);
  const { register, handleSubmit, setValue, formState: { errors } } = useForm();

  const onSubmit = async ({ email, password }) => {
    const result = await login(email, password);
    if (result.success) {
      const dashMap = { admin: '/admin', teacher: '/teacher', student: '/student' };
      navigate(dashMap[result.role]);
    }
  };

  const fillDemo = (idx) => {
    setActiveDemo(idx);
    setValue('email',    DEMO_CREDENTIALS[idx].email);
    setValue('password', DEMO_CREDENTIALS[idx].password);
  };

  return (
    <Box
      className="login-bg"
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        p: 2,
        gap: 6,
      }}
    >
      {/* Left brand panel — hidden on small screens */}
      <Box sx={{ display: { xs: 'none', lg: 'block' }, maxWidth: 400, color: '#fff' }}>
        <Box
          sx={{
            width: 48, height: 48, borderRadius: '12px',
            background: '#4f46e5',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            mb: 3,
          }}
        >
          <Typography sx={{ color: '#fff', fontWeight: 800, fontSize: 24 }}>E</Typography>
        </Box>
        <Typography variant="h3" fontWeight={800} sx={{ lineHeight: 1.2, mb: 2, letterSpacing: '-1px' }}>
          EduManage<br />
          <Typography component="span" variant="h3" fontWeight={800} sx={{ color: '#818cf8' }}>
            Pro
          </Typography>
        </Typography>
        <Typography sx={{ color: 'rgba(255,255,255,0.5)', fontSize: '1rem', lineHeight: 1.7, mb: 4 }}>
          A complete school management platform for admins, teachers, and students.
          Attendance, marks, announcements — all in one place.
        </Typography>

        {/* Feature list */}
        {[
          'Attendance tracking across classes',
          'Marks & grade management',
          'Teacher-to-student messaging',
        ].map((f) => (
          <Box key={f} sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 1.5 }}>
            <Box sx={{ width: 6, height: 6, borderRadius: '50%', bgcolor: '#4f46e5', flexShrink: 0 }} />
            <Typography sx={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.9rem' }}>{f}</Typography>
          </Box>
        ))}
      </Box>

      {/* Login Card */}
      <Paper
        elevation={0}
        sx={{
          p: { xs: 4, sm: 5 },
          borderRadius: '20px',
          width: '100%',
          maxWidth: 420,
          background: 'rgba(255,255,255,0.04)',
          backdropFilter: 'blur(24px)',
          border: '1px solid rgba(255,255,255,0.1)',
          boxShadow: '0 25px 60px rgba(0,0,0,0.35)',
        }}
      >
        {/* Header */}
        <Box sx={{ mb: 4 }}>
          <Typography variant="h5" fontWeight={700} sx={{ color: '#fff', mb: 0.5 }}>
            Sign in
          </Typography>
          <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.4)' }}>
            Use your school credentials to continue
          </Typography>
        </Box>

        {/* Quick demo */}
        <Box sx={{ mb: 3.5 }}>
          <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.35)', mb: 1, display: 'block', letterSpacing: '0.5px' }}>
            QUICK DEMO
          </Typography>
          <Box sx={{ display: 'flex', gap: 1 }}>
            {DEMO_CREDENTIALS.map((d, i) => (
              <Button
                key={d.role}
                variant="outlined"
                size="small"
                onClick={() => fillDemo(i)}
                sx={{
                  flex: 1,
                  borderRadius: 2,
                  fontSize: '0.78rem',
                  fontWeight: 600,
                  borderColor: activeDemo === i ? '#4f46e5' : 'rgba(255,255,255,0.15)',
                  color: activeDemo === i ? '#fff' : 'rgba(255,255,255,0.45)',
                  background: activeDemo === i ? '#4f46e5' : 'transparent',
                  '&:hover': {
                    borderColor: '#4f46e5',
                    color: '#fff',
                    background: activeDemo === i ? '#4338ca' : 'rgba(79,70,229,0.1)',
                  },
                }}
              >
                {d.label}
              </Button>
            ))}
          </Box>
        </Box>

        {/* Form */}
        <form onSubmit={handleSubmit(onSubmit)} noValidate>
          <TextField
            fullWidth
            label="Email address"
            type="email"
            {...register('email', {
              required: 'Email is required',
              pattern: { value: /\S+@\S+\.\S+/, message: 'Invalid email address' },
            })}
            error={!!errors.email}
            helperText={errors.email?.message}
            sx={{
              mb: 2,
              '& .MuiOutlinedInput-root': {
                color: '#fff',
                '& fieldset': { borderColor: 'rgba(255,255,255,0.15)' },
                '&:hover fieldset': { borderColor: 'rgba(255,255,255,0.35)' },
                '&.Mui-focused fieldset': { borderColor: '#4f46e5' },
              },
              '& .MuiInputLabel-root': { color: 'rgba(255,255,255,0.4)' },
              '& .MuiInputLabel-root.Mui-focused': { color: '#818cf8' },
              '& .MuiFormHelperText-root': { color: '#f87171' },
            }}
          />
          <TextField
            fullWidth
            label="Password"
            type="password"
            {...register('password', { required: 'Password is required' })}
            error={!!errors.password}
            helperText={errors.password?.message}
            sx={{
              mb: 3,
              '& .MuiOutlinedInput-root': {
                color: '#fff',
                '& fieldset': { borderColor: 'rgba(255,255,255,0.15)' },
                '&:hover fieldset': { borderColor: 'rgba(255,255,255,0.35)' },
                '&.Mui-focused fieldset': { borderColor: '#4f46e5' },
              },
              '& .MuiInputLabel-root': { color: 'rgba(255,255,255,0.4)' },
              '& .MuiInputLabel-root.Mui-focused': { color: '#818cf8' },
              '& .MuiFormHelperText-root': { color: '#f87171' },
            }}
          />

          {error && (
            <Alert severity="error" sx={{ mb: 2.5, borderRadius: 2 }}>{error}</Alert>
          )}

          <Button
            type="submit"
            fullWidth
            variant="contained"
            size="large"
            disabled={loading}
            sx={{
              py: 1.4,
              borderRadius: 2,
              fontWeight: 700,
              fontSize: '0.95rem',
              background: '#4f46e5',
              '&:hover': { background: '#4338ca' },
              '&:disabled': { background: '#374151' },
            }}
          >
            {loading ? <CircularProgress size={22} sx={{ color: '#fff' }} /> : 'Sign in'}
          </Button>
        </form>

        <Typography
          variant="caption"
          sx={{ display: 'block', textAlign: 'center', mt: 3, color: 'rgba(255,255,255,0.25)' }}
        >
          EduManage Pro · School Management System
        </Typography>
      </Paper>
    </Box>
  );
};

export default Login;
