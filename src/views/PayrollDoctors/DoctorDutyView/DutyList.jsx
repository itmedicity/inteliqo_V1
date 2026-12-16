import React, { memo, useMemo, useState } from 'react'
import { Paper } from '@mui/material'
import {
  Box,
  Button,
  Chip,
  IconButton,
  Input,
  Option,
  Select,
  Sheet,
  Table,
  Tooltip,
  Typography,
} from '@mui/joy'
import { DatePicker, LocalizationProvider } from '@mui/x-date-pickers'
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns'
import SearchIcon from '@mui/icons-material/Search'
import ClearIcon from '@mui/icons-material/Clear'
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth'
import DownloadForOfflineIcon from '@mui/icons-material/DownloadForOffline'
import { format, isValid } from 'date-fns'
import { ToastContainer } from 'react-toastify'
import { axioslogin } from 'src/views/Axios/Axios'
import CustomLayout from 'src/views/Component/MuiCustomComponent/CustomLayout'
import CustomBackDrop from 'src/views/Component/MuiCustomComponent/CustomBackDrop'
import { errorNofity, infoNofity, warningNofity } from 'src/views/CommonCode/Commonfunc'
import { screenInnerHeight } from 'src/views/Constant/Constant'
import { pdfDoctordownlod } from 'src/views/HrReports/DoctorsReport/PDFViewDoctorDutyList'

const DutyList = () => {
  const [selectedDate, setSelectedDate] = useState(new Date())
  const [searchedDate, setSearchedDate] = useState(null)
  const [openBkDrop, setOpenBkDrop] = useState(false)
  const [reportData, setReportData] = useState([])
  const [hasSearched, setHasSearched] = useState(false)
  const [selectedDept, setSelectedDept] = useState('ALL')
  const [searchText, setSearchText] = useState('')

  const handleSearch = async () => {
    if (!isValid(selectedDate)) {
      warningNofity('Please select a valid date!')
      return
    }

    setOpenBkDrop(true)
    try {
      const empRes = await axioslogin.get('/ActiveEmpReport/allOPD/doctors')
      const { success: empSuccess, data: employeeData } = empRes.data
      if (empSuccess !== 1 || !Array.isArray(employeeData) || employeeData.length === 0) {
        warningNofity('There Is No Doctors Data!')
        setReportData([])
        setHasSearched(false)
        return
      }

      // Deduplicate active doctors by em_id
      const uniqueDoctorsMap = new Map()
      employeeData.forEach((doc) => {
        if (doc?.em_id != null && !uniqueDoctorsMap.has(doc.em_id)) {
          uniqueDoctorsMap.set(doc.em_id, doc)
        }
      })
      const uniqueDoctors = Array.from(uniqueDoctorsMap.values())
      const empIds = uniqueDoctors.map((emp) => emp.em_id)
      const dutyDateStr = format(new Date(selectedDate), 'yyyy-MM-dd')

      const dutyPayload = {
        duty_date: dutyDateStr,
        empData: empIds,
      }

      const [dutyRes, remarksRes] = await Promise.all([
        axioslogin.post('/DoctorsProcess/bydate/dutyplan', dutyPayload),
        axioslogin
          .post('/DoctorsProcess/bydate/opdremarks', dutyPayload)
          .catch(() => ({ data: { success: 0, data: [] } })),
      ])

      const { success: dutySuccess, data: dutyData } = dutyRes.data
      const { success: remarksSuccess, data: remarksData } = remarksRes.data

      const dutyMap = new Map()
      if (dutySuccess === 1 && Array.isArray(dutyData)) {
        dutyData.forEach((d) => {
          if (d?.emp_id != null && !dutyMap.has(d.emp_id)) {
            dutyMap.set(d.emp_id, d)
          }
        })
      } else {
        infoNofity('No Dutyplan Updated for the selected date')
      }

      const remarksMap = new Map()
      if (remarksSuccess === 1 && Array.isArray(remarksData)) {
        remarksData.forEach((r) => {
          if (r?.doctor_emid != null) {
            remarksMap.set(r.doctor_emid, r.duty_remark || '')
          }
        })
      }

      const merged = uniqueDoctors
        .map((doc) => {
          const duty = dutyMap.get(doc.em_id)
          const savedRemark = remarksMap.get(doc.em_id)
          return {
            doctor_emno: doc.em_no,
            doctor_emid: doc.em_id,
            sal_name: doc.sal_name || '',
            em_name: doc.em_name || '',
            dept_name: doc.dept_name || '',
            sect_name: doc.sect_name || '',
            shiftName: duty?.shiftName || '',
            dutyName: duty?.dutyName || '',
            duty_remark: savedRemark !== undefined ? savedRemark : '',
            doctor_dutyday: dutyDateStr,
          }
        })
        .sort((a, b) => {
          const deptCmp = (a.dept_name || '').localeCompare(b.dept_name || '')
          if (deptCmp !== 0) return deptCmp
          return (a.em_name || '').localeCompare(b.em_name || '')
        })

      setReportData(merged)
      setSearchedDate(selectedDate)
      setHasSearched(true)
      setSelectedDept('ALL')
      setSearchText('')
    } catch (err) {
      errorNofity('Failed to fetch Doctor Duty List!')
      setReportData([])
      setHasSearched(false)
    } finally {
      setOpenBkDrop(false)
    }
  }

  const departmentNames = useMemo(
    () => [...new Set(reportData.map((row) => row.dept_name).filter(Boolean))],
    [reportData],
  )

  const filteredRows = useMemo(() => {
    const query = searchText.trim().toLowerCase()
    return reportData.filter((row) => {
      if (selectedDept !== 'ALL' && row.dept_name !== selectedDept) return false
      if (!query) return true
      const fullName = `${row.sal_name || ''} ${row.em_name || ''}`.toLowerCase()
      return (
        String(row.doctor_emno || '').toLowerCase().includes(query) ||
        fullName.includes(query) ||
        (row.dept_name || '').toLowerCase().includes(query) ||
        (row.sect_name || '').toLowerCase().includes(query) ||
        (row.shiftName || '').toLowerCase().includes(query) ||
        (row.dutyName || '').toLowerCase().includes(query) ||
        (row.duty_remark || '').toLowerCase().includes(query)
      )
    })
  }, [reportData, selectedDept, searchText])

  const departmentCount = useMemo(
    () => new Set(filteredRows.map((row) => row.dept_name).filter(Boolean)).size,
    [filteredRows],
  )

  const handleDownloadPdf = () => {
    if (!hasSearched || filteredRows.length === 0) {
      warningNofity('No report data to download!')
      return
    }

    const deptMap = new Map()
    filteredRows.forEach((row) => {
      const dept = row.dept_name || 'Unassigned'
      if (!deptMap.has(dept)) deptMap.set(dept, [])
      deptMap.get(dept).push({
        sal_name: row.sal_name || '',
        em_name: row.em_name || '',
        shiftName: row.shiftName || '',
        dutyName: row.dutyName || '',
        remarks: row.duty_remark || '',
      })
    })

    const groupedForPdf = Array.from(deptMap.entries()).map(([dept_name, doctors]) => ({
      dept_name,
      doctors,
    }))

    pdfDoctordownlod(groupedForPdf, searchedDate || selectedDate)
  }

  return (
    <Box sx={{ width: '100%', minWidth: 0 }}>
      <ToastContainer />
      <CustomBackDrop open={openBkDrop} text="Loading Doctor's duty list..." />

      <CustomLayout title="Doctor's duty list" displayClose={true}>
        <Paper
          elevation={0}
          sx={{
            display: 'flex',
            flex: 1,
            flexDirection: 'column',
            width: '100%',
            minWidth: 0,
            height: screenInnerHeight - 135,
            overflow: 'hidden',
            bgcolor: '#f8fafc',
          }}
        >
          {/* Filter & Action Toolbar */}
          <Paper
            square
            elevation={0}
            sx={{
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              gap: 1.25,
              px: 1.5,
              py: 1,
              bgcolor: '#ffffff',
              borderBottom: '1px solid #e2e8f0',
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Typography level="body-sm" sx={{ fontWeight: 600, color: '#334155', whiteSpace: 'nowrap' }}>
                Duty Date:
              </Typography>
              <LocalizationProvider dateAdapter={AdapterDateFns}>
                <DatePicker
                  views={['day']}
                  value={selectedDate}
                  inputFormat="dd-MM-yyyy"
                  size="small"
                  onChange={(newValue) => setSelectedDate(newValue)}
                  renderInput={({ inputRef, inputProps, InputProps }) => (
                    <Box sx={{ display: 'flex', alignItems: 'center', width: '145px' }}>
                      <Input
                        ref={inputRef}
                        {...inputProps}
                        disabled={true}
                        size="sm"
                        variant="outlined"
                        sx={{ width: '100%', bgcolor: '#ffffff' }}
                      />
                      {InputProps?.endAdornment}
                    </Box>
                  )}
                />
              </LocalizationProvider>
            </Box>

            <Button
              aria-label="Search"
              variant="solid"
              color="primary"
              size="sm"
              onClick={handleSearch}
              startDecorator={<SearchIcon />}
              sx={{ px: 2, height: '32px', fontWeight: 600 }}
            >
              Search
            </Button>

            {reportData.length > 0 && (
              <>
                <Select
                  size="sm"
                  value={selectedDept}
                  onChange={(_, val) => setSelectedDept(val || 'ALL')}
                  sx={{ minWidth: '185px', maxWidth: '230px', bgcolor: '#ffffff' }}
                >
                  <Option value="ALL">All Departments</Option>
                  {departmentNames.map((name) => (
                    <Option key={name} value={name}>
                      {name}
                    </Option>
                  ))}
                </Select>

                <Input
                  size="sm"
                  value={searchText}
                  onChange={(e) => setSearchText(e.target.value)}
                  placeholder="Search doctor, dept or remark..."
                  startDecorator={<SearchIcon fontSize="small" sx={{ color: '#64748b' }} />}
                  endDecorator={
                    searchText ? (
                      <IconButton size="sm" variant="plain" color="neutral" onClick={() => setSearchText('')}>
                        <ClearIcon fontSize="small" />
                      </IconButton>
                    ) : null
                  }
                  sx={{ width: { xs: '100%', sm: '230px' }, bgcolor: '#ffffff' }}
                />
              </>
            )}

            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, ml: 'auto' }}>
              {hasSearched && reportData.length > 0 && (
                <Chip variant="soft" color="primary" size="sm" sx={{ fontWeight: 600 }}>
                  {filteredRows.length} {filteredRows.length === 1 ? 'Record' : 'Records'} • {departmentCount}{' '}
                  {departmentCount === 1 ? 'Dept' : 'Depts'}
                </Chip>
              )}

              <Tooltip title="Download OPD Remarks Report as PDF" followCursor placement="top" arrow>
                <Button
                  variant="outlined"
                  color="primary"
                  size="sm"
                  onClick={handleDownloadPdf}
                  startDecorator={<DownloadForOfflineIcon />}
                  sx={{ height: '32px', fontWeight: 600 }}
                >
                  Download PDF
                </Button>
              </Tooltip>
            </Box>
          </Paper>

          {/* Report Body */}
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
              flex: 1,
              minHeight: 0,
              minWidth: 0,
              overflow: 'hidden',
              p: 1.5,
            }}
          >
            {!hasSearched ? (
              <Box
                sx={{
                  height: '100%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Sheet
                  variant="outlined"
                  sx={{
                    p: 4,
                    borderRadius: '12px',
                    textAlign: 'center',
                    maxWidth: '430px',
                    bgcolor: '#ffffff',
                    borderColor: '#e2e8f0',
                  }}
                >
                  <Box
                    sx={{
                      width: 48,
                      height: 48,
                      borderRadius: '12px',
                      bgcolor: '#eff6ff',
                      color: '#2563eb',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      mx: 'auto',
                      mb: 1.5,
                    }}
                  >
                    <CalendarMonthIcon />
                  </Box>
                  <Typography level="title-md" sx={{ fontWeight: 700, color: '#0f172a', mb: 0.5 }}>
                    Doctor&apos;s duty list
                  </Typography>
                  <Typography level="body-sm" sx={{ color: '#64748b' }}>
                    Select a duty date above and click <strong>Search</strong> to view all doctors&apos; duty plan and OPD remarks.
                  </Typography>
                </Sheet>
              </Box>
            ) : reportData.length === 0 ? (
              <Box
                sx={{
                  height: '100%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Sheet
                  variant="outlined"
                  sx={{
                    p: 3.5,
                    borderRadius: '12px',
                    textAlign: 'center',
                    maxWidth: '400px',
                    bgcolor: '#ffffff',
                    borderColor: '#e2e8f0',
                  }}
                >
                  <Typography level="title-sm" sx={{ fontWeight: 700, color: '#0f172a', mb: 0.5 }}>
                    No Saved OPD Remarks
                  </Typography>
                  <Typography level="body-xs" sx={{ color: '#64748b' }}>
                    No remarks were submitted for{' '}
                    <strong>
                      {isValid(searchedDate) ? format(new Date(searchedDate), 'dd-MM-yyyy') : ''}
                    </strong>
                    .
                  </Typography>
                </Sheet>
              </Box>
            ) : filteredRows.length === 0 ? (
              <Box
                sx={{
                  height: '100%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Sheet
                  variant="outlined"
                  sx={{
                    p: 3,
                    borderRadius: '12px',
                    textAlign: 'center',
                    maxWidth: '380px',
                    bgcolor: '#ffffff',
                    borderColor: '#e2e8f0',
                  }}
                >
                  <Typography level="title-sm" sx={{ fontWeight: 700, color: '#0f172a', mb: 0.5 }}>
                    No Matching Records Found
                  </Typography>
                  <Typography level="body-xs" sx={{ color: '#64748b', mb: 1.5 }}>
                    Try clearing the search box or choosing All Departments.
                  </Typography>
                  <Button
                    size="sm"
                    variant="soft"
                    color="primary"
                    onClick={() => {
                      setSearchText('')
                      setSelectedDept('ALL')
                    }}
                  >
                    Reset Filters
                  </Button>
                </Sheet>
              </Box>
            ) : (
              <Sheet
                variant="outlined"
                sx={{
                  borderRadius: '10px',
                  width: '100%',
                  flex: 1,
                  minHeight: 0,
                  overflowX: 'auto',
                  overflowY: 'auto',
                  bgcolor: '#ffffff',
                  borderColor: '#e2e8f0',
                  boxShadow: '0 1px 2px rgba(15, 23, 42, 0.04)',
                }}
              >
                <Table
                  size="sm"
                  hoverRow
                  stickyHeader
                  sx={{
                    width: 'max-content',
                    minWidth: '100%',
                    tableLayout: 'auto',
                    '--TableCell-paddingX': '14px',
                    '--TableCell-paddingY': '9px',
                    '& thead th': {
                      bgcolor: '#f1f5f9',
                      color: '#334155',
                      fontWeight: 700,
                      fontSize: '0.78rem',
                      whiteSpace: 'nowrap',
                      borderBottom: '1px solid #cbd5e1',
                    },
                    '& tbody td': {
                      borderBottom: '1px solid #f1f5f9',
                      fontSize: '0.83rem',
                      verticalAlign: 'middle',
                      whiteSpace: 'nowrap',
                    },
                    '& tbody tr:last-child td': {
                      borderBottom: 'none',
                    },
                  }}
                >
                  <thead>
                    <tr>
                      <th style={{ minWidth: '60px' }}>#</th>
                      <th style={{ minWidth: '110px' }}>Emp No</th>
                      <th style={{ minWidth: '240px' }}>Doctor Name</th>
                      <th style={{ minWidth: '210px' }}>Department</th>
                      <th style={{ minWidth: '200px' }}>Section</th>
                      <th style={{ minWidth: '210px' }}>Shift / Time</th>
                      <th style={{ minWidth: '140px' }}>Duty</th>
                      <th style={{ minWidth: '280px' }}>OPD Remarks</th>
                      <th style={{ minWidth: '120px' }}>Duty Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredRows.map((row, index) => {
                      const fullName = `${row.sal_name ? `${row.sal_name} ` : ''}${row.em_name || ''}`.trim()
                      const formattedDutyDay =
                        row.doctor_dutyday && isValid(new Date(row.doctor_dutyday))
                          ? format(new Date(row.doctor_dutyday), 'dd-MM-yyyy')
                          : '-'
                      return (
                        <tr key={`${row.doctor_emid || 'doc'}_${index}`}>
                          <td>
                            <Typography level="body-xs" sx={{ color: '#64748b', fontWeight: 600 }}>
                              {index + 1}
                            </Typography>
                          </td>
                          <td>
                            <Typography level="body-xs" sx={{ fontWeight: 600, color: '#475569' }}>
                              {row.doctor_emno || '-'}
                            </Typography>
                          </td>
                          <td>
                            <Typography level="body-sm" sx={{ fontWeight: 600, color: '#0f172a' }}>
                              {fullName || '-'}
                            </Typography>
                          </td>
                          <td>
                            <Typography level="body-xs" sx={{ color: '#334155', fontWeight: 500 }}>
                              {row.dept_name || '-'}
                            </Typography>
                          </td>
                          <td>
                            <Typography level="body-xs" sx={{ color: '#475569' }}>
                              {row.sect_name || '-'}
                            </Typography>
                          </td>
                          <td>
                            {row.shiftName ? (
                              <Chip size="sm" variant="outlined" color="primary" sx={{ fontWeight: 500 }}>
                                {row.shiftName}
                              </Chip>
                            ) : (
                              <Typography level="body-xs" sx={{ color: '#94a3b8' }}>
                                Not Scheduled
                              </Typography>
                            )}
                          </td>
                          <td>
                            {row.dutyName ? (
                              <Chip size="sm" variant="soft" color="success" sx={{ fontWeight: 600 }}>
                                {row.dutyName}
                              </Chip>
                            ) : (
                              <Typography level="body-xs" sx={{ color: '#94a3b8' }}>
                                -
                              </Typography>
                            )}
                          </td>
                          <td>
                            <Typography level="body-sm" sx={{ color: '#1e293b', whiteSpace: 'pre-wrap' }}>
                              {row.duty_remark || '-'}
                            </Typography>
                          </td>
                          <td>
                            <Typography level="body-xs" sx={{ color: '#475569', fontWeight: 500 }}>
                              {formattedDutyDay}
                            </Typography>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </Table>
              </Sheet>
            )}
          </Box>
        </Paper>
      </CustomLayout>
    </Box>
  )
}

export default memo(DutyList)
