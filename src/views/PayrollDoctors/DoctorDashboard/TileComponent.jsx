import React, { memo } from 'react'
import { Box, Typography, Card, CardContent } from '@mui/joy'
import ArrowForwardIosIcon from '@mui/icons-material/ArrowForwardIos'

const defaultThemes = {
  1: {
    // Total Doctors
    accentColor: '#2563eb',
    accentGradient: 'linear-gradient(90deg, #1d4ed8, #3b82f6)',
    iconBg: '#eff6ff',
    iconColor: '#1d4ed8',
    badgeBg: '#eff6ff',
    badgeColor: '#1e40af',
    badgeBorder: '#bfdbfe',
    badgeLabel: 'Total Workforce',
    tagline: 'All registered physicians & consultants',
  },
  2: {
    // Academic Doctors
    accentColor: '#6366f1',
    accentGradient: 'linear-gradient(90deg, #4338ca, #6366f1)',
    iconBg: '#f5f3ff',
    iconColor: '#4f46e5',
    badgeBg: '#f5f3ff',
    badgeColor: '#4338ca',
    badgeBorder: '#ddd6fe',
    badgeLabel: 'Faculty & Academic',
    tagline: 'Teaching faculty & research doctors',
  },
  3: {
    // Clinical Doctors
    accentColor: '#0d9488',
    accentGradient: 'linear-gradient(90deg, #0f766e, #14b8a6)',
    iconBg: '#f0fdfa',
    iconColor: '#0f766e',
    badgeBg: '#f0fdfa',
    badgeColor: '#115e59',
    badgeBorder: '#99f6e4',
    badgeLabel: 'Clinical Practice',
    tagline: 'Active hospital care, IPD & OPD practice',
  },
  4: {
    // Today Present Doctors
    accentColor: '#059669',
    accentGradient: 'linear-gradient(90deg, #047857, #10b981)',
    iconBg: '#ecfdf5',
    iconColor: '#047857',
    badgeBg: '#ecfdf5',
    badgeColor: '#065f46',
    badgeBorder: '#a7f3d0',
    badgeLabel: 'Active On Duty',
    tagline: 'Physicians present & marked duty today',
  },
  5: {
    // TMC Punched Doctors
    accentColor: '#ea580c',
    accentGradient: 'linear-gradient(90deg, #c2410c, #f97316)',
    iconBg: '#fff7ed',
    iconColor: '#c2410c',
    badgeBg: '#fff7ed',
    badgeColor: '#9a3412',
    badgeBorder: '#fed7aa',
    badgeLabel: 'TMC Biometric',
    tagline: 'State council biometric verification',
  },
  6: {
    // NMC Punched Doctors
    accentColor: '#0284c7',
    accentGradient: 'linear-gradient(90deg, #0369a1, #38bdf8)',
    iconBg: '#f0f9ff',
    iconColor: '#0369a1',
    badgeBg: '#f0f9ff',
    badgeColor: '#075985',
    badgeBorder: '#bae6fd',
    badgeLabel: 'NMC Biometric',
    tagline: 'National Medical Commission attendance',
  },
}

const TileComponent = ({ label, value, icon, slno, handleOnClick, badge, subtitle }) => {
  const theme = defaultThemes[slno] || {
    accentColor: '#2563eb',
    accentGradient: 'linear-gradient(90deg, #1d4ed8, #3b82f6)',
    iconBg: '#eff6ff',
    iconColor: '#1d4ed8',
    badgeBg: '#eff6ff',
    badgeColor: '#1e40af',
    badgeBorder: '#bfdbfe',
    badgeLabel: 'Doctors',
    tagline: 'Medical staff directory & status',
  }

  const badgeText = badge || theme.badgeLabel
  const subtitleText = subtitle || theme.tagline

  return (
    <Card
      variant="outlined"
      role="button"
      tabIndex={0}
      onClick={() => handleOnClick(slno)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          handleOnClick(slno)
        }
      }}
      sx={{
        position: 'relative',
        overflow: 'hidden',
        minHeight: 185,
        p: { xs: 2, sm: 2.25 },
        borderRadius: '16px',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        bgcolor: '#ffffff',
        border: '1px solid #e2e8f0',
        boxShadow: '0 1px 3px rgba(0, 0, 0, 0.04), 0 6px 16px -4px rgba(15, 23, 42, 0.05)',
        cursor: 'pointer',
        userSelect: 'none',
        transition: 'all 0.25s cubic-bezier(0.4, 0, 0.2, 1)',
        '&:hover': {
          transform: 'translateY(-4px)',
          borderColor: theme.accentColor,
          boxShadow: '0 12px 28px -6px rgba(15, 23, 42, 0.09), 0 4px 12px rgba(0, 0, 0, 0.04)',
        },
        '&:hover .tile-arrow': {
          transform: 'translateX(4px)',
          background: theme.accentColor,
          color: '#ffffff',
          borderColor: theme.accentColor,
        },
        '&:hover .tile-icon': {
          transform: 'scale(1.06)',
        },
        '&:active': {
          transform: 'translateY(-1px)',
        },
      }}
    >
      {/* Top Accent Strip */}
      <Box
        sx={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: '4px',
          background: theme.accentGradient,
        }}
      />

      <CardContent sx={{ p: 0, display: 'flex', flexDirection: 'column', height: '100%', zIndex: 1 }}>
        {/* Top Header Row: Icon Badge + Pill */}
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1.5, mt: 0.5 }}>
          <Box
            className="tile-icon"
            sx={{
              width: 46,
              height: 46,
              borderRadius: '12px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 24,
              color: theme.iconColor,
              bgcolor: theme.iconBg,
              border: `1px solid ${theme.badgeBorder}`,
              transition: 'transform 0.25s ease',
            }}
          >
            {icon}
          </Box>

          <Box
            sx={{
              px: 1.2,
              py: 0.35,
              borderRadius: '20px',
              bgcolor: theme.badgeBg,
              border: `1px solid ${theme.badgeBorder}`,
              display: 'flex',
              alignItems: 'center',
              gap: 0.6,
            }}
          >
            <Box
              sx={{
                width: 6,
                height: 6,
                borderRadius: '50%',
                bgcolor: theme.accentColor,
              }}
            />
            <Typography
              sx={{
                color: theme.badgeColor,
                fontSize: '0.72rem',
                fontWeight: 700,
                letterSpacing: '0.4px',
                textTransform: 'uppercase',
              }}
            >
              {badgeText}
            </Typography>
          </Box>
        </Box>

        {/* Value and Label */}
        <Box sx={{ my: 'auto', py: 0.5 }}>
          <Typography
            sx={{
              fontSize: { xs: '2.4rem', sm: '2.7rem' },
              fontWeight: 800,
              lineHeight: 1,
              color: '#0f172a',
              letterSpacing: '-1px',
              fontFamily: 'system-ui, -apple-system, sans-serif',
            }}
          >
            {value !== undefined && value !== null ? value : 0}
          </Typography>

          <Typography
            sx={{
              fontSize: { xs: '1rem', sm: '1.05rem' },
              fontWeight: 700,
              color: '#1e293b',
              mt: 0.6,
              letterSpacing: '0.1px',
              lineHeight: 1.25,
            }}
          >
            {label}
          </Typography>

          <Typography
            sx={{
              fontSize: '0.76rem',
              color: '#64748b',
              mt: 0.3,
              lineHeight: 1.3,
              fontWeight: 400,
            }}
          >
            {subtitleText}
          </Typography>
        </Box>

        {/* Footer: Action hint with animated arrow */}
        <Box
          sx={{
            pt: 1.2,
            mt: 1.5,
            borderTop: '1px solid #f1f5f9',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <Typography
            sx={{
              fontSize: '0.78rem',
              color: '#64748b',
              fontWeight: 600,
              letterSpacing: '0.1px',
            }}
          >
            View doctors
          </Typography>

          <Box
            className="tile-arrow"
            sx={{
              width: 24,
              height: 24,
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              bgcolor: '#f1f5f9',
              color: '#64748b',
              border: '1px solid #e2e8f0',
              transition: 'all 0.25s ease',
            }}
          >
            <ArrowForwardIosIcon sx={{ fontSize: 10 }} />
          </Box>
        </Box>
      </CardContent>
    </Card>
  )
}

export default memo(TileComponent)
