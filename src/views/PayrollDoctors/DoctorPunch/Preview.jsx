import React, { memo } from 'react'
import { Table, Typography, Sheet, Box, Tooltip, Chip } from '@mui/joy'
import { screenInnerHeight } from 'src/views/Constant/Constant'

// Get day number (e.g., 02)
const getDay = (dateString) => {
  const date = new Date(dateString)
  return date.getDate().toString().padStart(2, '0')
}

// Get weekday (e.g., Mon)
const getWeekday = (dateString) => {
  return new Date(dateString).toLocaleDateString('en-US', { weekday: 'short' })
}

const Preview = ({ empData }) => {
  if (!Array.isArray(empData) || empData.length === 0) {
    return <Typography level="body-md">No employee data available.</Typography>
  }

  // Get all unique sorted dates
  const allDates = Array.from(
    new Set(
      empData.flatMap((employee) =>
        (employee.punchMaster || []).map((entry) => entry.attDate),
      ),
    ),
  ).sort()

  const empColWidth = { xs: 145, sm: 185, md: 220 }
  const summaryColWidth = 68

  return (
    <Box
      sx={{
        display: 'flex',
        width: '100%',
        maxWidth: '100%',
        minWidth: 0,
        flexDirection: 'column',
        gap: 1,
      }}
    >
      {/* Compact Info & Legend Bar */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 1,
          px: 0.5,
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
          <Chip size="sm" variant="soft" color="primary">
            Doctors: {empData.length}
          </Chip>
          <Chip size="sm" variant="soft" color="neutral">
            Days: {allDates.length}
          </Chip>
        </Box>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flexWrap: 'wrap' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.6 }}>
            <Box sx={{ width: 12, height: 12, borderRadius: '3px', bgcolor: '#b7e4c7' }} />
            <Typography level="body-xs" textColor="text.secondary">
              Punch Recorded (Left: Hospital Punch | Right: NMC Punch)
            </Typography>
          </Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.6 }}>
            <Box sx={{ width: 12, height: 12, borderRadius: '3px', bgcolor: '#e28080' }} />
            <Typography level="body-xs" textColor="text.secondary">
              Missing Punch (Top: In | Bottom: Out)
            </Typography>
          </Box>
        </Box>
      </Box>

      {/* Responsive Scrollable Table Container */}
      <Sheet
        variant="outlined"
        sx={{
          '--TableRow-stripeBackground': 'rgba(0 0 0 / 0.03)',
          '--TableRow-hoverBackground': 'rgba(15, 76, 92, 0.06)',
          width: '100%',
          maxWidth: '100%',
          maxHeight: Math.max(screenInnerHeight - 235, 280),
          overflow: 'auto',
          borderRadius: 'md',
          bgcolor: 'background.surface',
          '&::-webkit-scrollbar': {
            height: 8,
            width: 8,
          },
          '&::-webkit-scrollbar-thumb': {
            backgroundColor: '#cbd5e1',
            borderRadius: '4px',
          },
          '&::-webkit-scrollbar-track': {
            backgroundColor: '#f8fafc',
          },
        }}
      >
        <Table
          borderAxis="bothBetween"
          stripe="odd"
          hoverRow
          stickyHeader
          size="sm"
          sx={{
            width: 'max-content',
            minWidth: '100%',
            tableLayout: 'fixed',
            '& thead th': {
              bgcolor: '#f8fafc',
              fontWeight: 700,
              fontSize: { xs: '0.72rem', sm: '0.78rem' },
              py: 0.6,
              px: 0.5,
            },
            '& thead tr:first-of-type th': {
              top: 0,
              height: 32,
              zIndex: 3,
            },
            '& thead tr:nth-of-type(2) th': {
              top: 32,
              height: 32,
              zIndex: 3,
            },
            '& tbody td': {
              py: 0.5,
              px: 0.5,
            },
            '& tr > *:first-of-type': {
              position: 'sticky',
              left: 0,
              width: empColWidth,
              minWidth: empColWidth,
              maxWidth: empColWidth,
              boxShadow: '2px 0 5px -2px rgba(0,0,0,0.12)',
              bgcolor: 'background.surface',
              zIndex: 2,
            },
            '& thead tr > *:first-of-type': {
              bgcolor: '#f8fafc',
              zIndex: 5,
            },
          }}
        >
          <thead>
            <tr>
              <th style={{ textAlign: 'left', paddingLeft: 12 }}>Employee</th>
              {allDates?.map((date) => (
                <th
                  key={`day-${date}`}
                  style={{ width: 82, minWidth: 82, textAlign: 'center' }}
                >
                  {getDay(date)}
                </th>
              ))}
              <th
                style={{
                  width: summaryColWidth,
                  minWidth: summaryColWidth,
                  backgroundColor: '#f8fafc',
                }}
              />
              <th
                style={{
                  width: summaryColWidth,
                  minWidth: summaryColWidth,
                  backgroundColor: '#f8fafc',
                }}
              />
              <th
                style={{
                  width: summaryColWidth,
                  minWidth: summaryColWidth,
                  backgroundColor: '#f8fafc',
                }}
              />
            </tr>
            <tr>
              <th style={{ textAlign: 'left', paddingLeft: 12 }}>Days</th>
              {allDates?.map((date) => (
                <th
                  key={`weekday-${date}`}
                  style={{ width: 82, minWidth: 82, textAlign: 'center' }}
                >
                  {getWeekday(date)}
                </th>
              ))}
              <th
                style={{
                  width: summaryColWidth,
                  minWidth: summaryColWidth,
                  textAlign: 'center',
                  backgroundColor: '#f8fafc',
                  color: '#0f4c5c',
                }}
              >
                TMC - P
              </th>
              <th
                style={{
                  width: summaryColWidth,
                  minWidth: summaryColWidth,
                  textAlign: 'center',
                  backgroundColor: '#f8fafc',
                  color: '#0f4c5c',
                }}
              >
                NMC - P
              </th>
              <th
                style={{
                  width: summaryColWidth,
                  minWidth: summaryColWidth,
                  textAlign: 'center',
                  backgroundColor: '#f8fafc',
                  color: '#0f4c5c',
                }}
              >
                Tot. Days
              </th>
            </tr>
          </thead>
          <tbody>
            {empData?.map((employee, index) => {
              const { emName, em_no, punchMaster } = employee

              const statusByDate = punchMaster?.reduce((acc, entry) => {
                acc[entry.attDate] = entry?.duty_desc
                return acc
              }, {})

              const punch_in = punchMaster?.reduce((acc, entry) => {
                acc[entry.attDate] = entry?.punch_in
                return acc
              }, {})

              const punch_out = punchMaster?.reduce((acc, entry) => {
                acc[entry.attDate] = entry?.punch_out
                return acc
              }, {})

              const nmcStatus = punchMaster?.reduce((acc, entry) => {
                acc[entry.attDate] = entry?.nmc_punch_status
                return acc
              }, {})

              const nmcPunchin = punchMaster?.reduce((acc, entry) => {
                acc[entry.attDate] = entry?.nmc_punchin
                return acc
              }, {})

              const nmcPunchout = punchMaster?.reduce((acc, entry) => {
                acc[entry.attDate] = entry?.nmc_punchout
                return acc
              }, {})

              return (
                <tr key={em_no ?? index}>
                  <td
                    style={{
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      padding: '0 10px',
                    }}
                  >
                    <Tooltip title={`${emName} (${em_no})`} placement="right" arrow>
                      <Box
                        sx={{
                          display: 'flex',
                          alignItems: 'center',
                          width: '100%',
                          fontSize: { xs: '0.74rem', sm: '0.8rem' },
                          fontWeight: 600,
                          color: '#1e293b',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                        }}
                      >
                        <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          {emName} ({em_no})
                        </span>
                      </Box>
                    </Tooltip>
                  </td>

                  {allDates?.map((date) => (
                    <td key={`status-${index}-${date}`}>
                      <Box
                        sx={{
                          width: '100%',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        <Box
                          sx={{
                            display: 'flex',
                            alignItems: 'stretch',
                            borderRadius: '999px',
                            overflow: 'hidden',
                            border: '1px solid rgba(0,0,0,0.08)',
                          }}
                        >
                          <Tooltip title="H Punch" followCursor placement="top" arrow>
                            <Box
                              sx={{
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                minWidth: { xs: 28, sm: 32 },
                                px: 0.75,
                                py: 0.35,
                                background: `linear-gradient(
                                  to bottom,
                                  ${punch_in[date] === null ? '#e28080' : '#b7e4c7'} 50%,
                                  ${punch_out[date] === null ? '#e28080' : '#b7e4c7'} 50%
                                )`,
                              }}
                            >
                              <Typography sx={{ fontWeight: 700, fontSize: '0.74rem', lineHeight: 1.2 }}>
                                {statusByDate[date] || ''}
                              </Typography>
                            </Box>
                          </Tooltip>
                          <Tooltip title="N Punch" followCursor placement="top" arrow>
                            <Box
                              sx={{
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                minWidth: { xs: 28, sm: 32 },
                                px: 0.75,
                                py: 0.35,
                                borderLeft: '1px solid rgba(0,0,0,0.12)',
                                background: `linear-gradient(
                                  to bottom,
                                  ${nmcPunchin[date] === null ? '#e28080' : '#b7e4c7'} 50%,
                                  ${nmcPunchout[date] === null ? '#e28080' : '#b7e4c7'} 50%
                                )`,
                              }}
                            >
                              <Typography sx={{ fontWeight: 700, fontSize: '0.74rem', lineHeight: 1.2 }}>
                                {nmcStatus[date] || ''}
                              </Typography>
                            </Box>
                          </Tooltip>
                        </Box>
                      </Box>
                    </td>
                  ))}
                  <td
                    style={{
                      textAlign: 'center',
                      color: '#344767',
                      fontWeight: 800,
                      fontSize: '0.8rem',
                    }}
                  >
                    {employee?.totalP}
                  </td>
                  <td
                    style={{
                      textAlign: 'center',
                      color: '#344767',
                      fontWeight: 800,
                      fontSize: '0.8rem',
                    }}
                  >
                    {employee?.totalNMCP}
                  </td>
                  <td
                    style={{
                      textAlign: 'center',
                      color: '#344767',
                      fontWeight: 800,
                      fontSize: '0.8rem',
                    }}
                  >
                    {employee?.totalDays}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </Table>
      </Sheet>
    </Box>
  )
}

export default memo(Preview)
