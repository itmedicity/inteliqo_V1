import React, { memo, useMemo, useState } from 'react'
import ReportWithoutDownload from '../ReportComponent/ReportWithoutDownload'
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
import DownloadForOfflineIcon from '@mui/icons-material/DownloadForOffline'
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth'
import ExpandMoreIcon from '@mui/icons-material/ExpandMore'
import ExpandLessIcon from '@mui/icons-material/ExpandLess'
import UnfoldLessIcon from '@mui/icons-material/UnfoldLess'
import UnfoldMoreIcon from '@mui/icons-material/UnfoldMore'
import SaveIcon from '@mui/icons-material/Save'
import { axioslogin } from 'src/views/Axios/Axios'
import { format, isValid } from 'date-fns'
import { errorNofity, succesNofity, warningNofity } from 'src/views/CommonCode/Commonfunc'
import { employeeIdNumber, screenInnerHeight } from 'src/views/Constant/Constant'
import CustomBackDrop from 'src/views/Component/MuiCustomComponent/CustomBackDrop'
import { ToastContainer } from 'react-toastify'
import { pdfDoctordownlod } from './PDFViewDoctorDutyList'

const DoctorsOPDList = () => {
  const [fromdate, Setfromdate] = useState(new Date())
  const [searchedDate, setSearchedDate] = useState(null)
  const [openBkDrop, setOpenBkDrop] = useState(false)
  const [tableArray, setTableArray] = useState([])
  const [clickSearch, setClickSearch] = useState(false)
  const [searchText, setSearchText] = useState('')
  const [selectedDept, setSelectedDept] = useState('ALL')
  const [collapsedDepts, setCollapsedDepts] = useState({})

  const getEmpdata = async () => {
    if (!isValid(fromdate)) {
      warningNofity('Please Select A Valid Duty Date!')
      return
    }

    setOpenBkDrop(true)
    try {
      // Fetch all active OPD doctors
      const result = await axioslogin.get('/ActiveEmpReport/allOPD/doctors')
      const { success, data: employeeData } = result.data
      if (success !== 1 || !Array.isArray(employeeData) || employeeData.length === 0) {
        warningNofity('There Is No Doctors Data!')
        setTableArray([])
        setClickSearch(false)
        return
      }

      const empIds = employeeData.map((emp) => emp.em_id)
      const uniqueDept = [...new Set(employeeData?.map((i) => i?.dept_name))]
        ?.filter(Boolean)
        ?.map((dept) => ({
          dept_name: dept,
        }))

      const dutyPayload = {
        duty_date: format(new Date(fromdate), 'yyyy-MM-dd'),
        empData: empIds,
      }

      const [dutyResponse, remarksResponse] = await Promise.all([
        axioslogin.post('/DoctorsProcess/bydate/dutyplan', dutyPayload),
        axioslogin
          .post('/DoctorsProcess/bydate/opdremarks', dutyPayload)
          .catch(() => ({ data: { success: 0, data: [] } })),
      ])

      const { success: dutySuccess, data: dutyData } = dutyResponse.data
      const { success: remarksSuccess, data: remarksData } = remarksResponse.data

      const remarksMap = new Map()
      if (remarksSuccess === 1 && Array.isArray(remarksData)) {
        remarksData.forEach((r) => {
          if (r?.doctor_emid != null) {
            remarksMap.set(r.doctor_emid, r.duty_remark || '')
          }
        })
      }

      if (dutySuccess === 1) {
        const merged = employeeData?.map((item) => {
          const match = dutyData?.find((i) => i?.emp_id === item?.em_id)
          const savedRemark = remarksMap.get(item?.em_id)
          return {
            ...item,
            ...match,
            remarks: savedRemark !== undefined ? savedRemark : match?.remarks || item?.remarks || '',
          }
        })

        const filteredArray = uniqueDept?.map((k) => ({
          ...k,
          doctors: merged?.filter((j) => j?.dept_name === k?.dept_name) || [],
        }))

        setTableArray(filteredArray)
        setSearchedDate(fromdate)
        setClickSearch(true)
        setSearchText('')
        setSelectedDept('ALL')
        setCollapsedDepts({})
      } else {
        warningNofity('No Dutyplan Updated')
        setTableArray([])
        setClickSearch(false)
      }
    } catch (err) {
      errorNofity('Failed to fetch Doctor OPD List!')
      setTableArray([])
      setClickSearch(false)
    } finally {
      setOpenBkDrop(false)
    }
  }

  const download = async () => {
    if (clickSearch === false || tableArray.length === 0) {
      warningNofity('Click Search Button!!')
    } else {
      pdfDoctordownlod(tableArray, searchedDate || fromdate)
    }
  }

  const departmentNames = useMemo(
    () => tableArray.map((dept) => dept.dept_name).filter(Boolean),
    [tableArray],
  )

  const filteredDepts = useMemo(() => {
    const query = searchText.trim().toLowerCase()
    return tableArray
      .filter((dept) => selectedDept === 'ALL' || dept.dept_name === selectedDept)
      .map((dept) => {
        if (!query) return dept
        const deptMatches = dept.dept_name?.toLowerCase().includes(query)
        if (deptMatches) return dept
        const matchingDocs = (dept.doctors || []).filter((doc) => {
          const fullName = `${doc.sal_name || ''} ${doc.em_name || ''}`.toLowerCase()
          const shift = (doc.shiftName || '').toLowerCase()
          const duty = (doc.dutyName || '').toLowerCase()
          return fullName.includes(query) || shift.includes(query) || duty.includes(query)
        })
        return { ...dept, doctors: matchingDocs }
      })
      .filter((dept) => (dept.doctors || []).length > 0)
  }, [tableArray, selectedDept, searchText])

  const summary = useMemo(() => {
    const totalDepts = filteredDepts.length
    const totalDoctors = filteredDepts.reduce((sum, d) => sum + (d.doctors?.length || 0), 0)
    return { totalDepts, totalDoctors }
  }, [filteredDepts])

  const allCollapsed = useMemo(() => {
    if (filteredDepts.length === 0) return false
    return filteredDepts.every((d) => Boolean(collapsedDepts[d.dept_name]))
  }, [filteredDepts, collapsedDepts])

  const toggleDept = (deptName) => {
    setCollapsedDepts((prev) => ({
      ...prev,
      [deptName]: !prev[deptName],
    }))
  }

  const toggleAllDepts = () => {
    if (allCollapsed) {
      setCollapsedDepts({})
    } else {
      const next = {}
      filteredDepts.forEach((d) => {
        next[d.dept_name] = true
      })
      setCollapsedDepts(next)
    }
  }

  const handleRemarkChange = (deptName, empKey, value) => {
    setTableArray((prev) =>
      prev.map((dept) => {
        if (dept.dept_name !== deptName) return dept
        return {
          ...dept,
          doctors: dept.doctors.map((doc, idx) =>
            (doc.em_id ?? idx) === empKey ? { ...doc, remarks: value } : doc,
          ),
        }
      }),
    )
  }

  const handleSubmit = async () => {
    if (clickSearch === false || tableArray.length === 0) {
      warningNofity('Click Search Button!!')
      return
    }

    const dutyDate = format(new Date(searchedDate || fromdate), 'yyyy-MM-dd')
    const userId = employeeIdNumber()
    const payload = tableArray.flatMap((dept) =>
      (dept.doctors || [])
        .filter((doc) => (doc.remarks || '').trim() !== '')
        .map((doc) => ({
          em_no: doc.em_no,
          em_id: doc.em_id ?? doc.emp_id,
          duty_date: dutyDate,
          shift_id: doc.shift_id ?? null,
          remarks: doc.remarks.trim(),
          create_user: userId,
          update_user: userId,
        })),
    )

    if (payload.length === 0) {
      warningNofity('Please enter remarks for at least one doctor!')
      return
    }

    setOpenBkDrop(true)
    try {
      const result = await axioslogin.post('/DoctorsProcess/insert/opdremarks', payload)
      const { success, message } = result.data
      if (success === 1) {
        succesNofity(message || 'OPD Remarks Submitted Successfully')
      } else {
        errorNofity(typeof message === 'string' ? message : 'Failed to submit OPD remarks!')
      }
    } catch (err) {
      errorNofity('Failed to submit OPD remarks!')
    } finally {
      setOpenBkDrop(false)
    }
  }

  return (
    <Box sx={{ width: '100%' }}>
      <ToastContainer />
      <CustomBackDrop open={openBkDrop} text="Loading Doctor OPD Schedule..." />

      <ReportWithoutDownload title="Doctor OPD Report" displayClose={true}>
        <Paper
          elevation={0}
          sx={{
            display: 'flex',
            flex: 1,
            flexDirection: 'column',
            height: screenInnerHeight - 135,
            overflow: 'hidden',
            bgcolor: '#f8fafc',
          }}
        >
          {/* Compact Top Filter & Action Toolbar */}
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
            {/* Duty Date */}
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Typography level="body-sm" sx={{ fontWeight: 600, color: '#334155', whiteSpace: 'nowrap' }}>
                Duty Date:
              </Typography>
              <LocalizationProvider dateAdapter={AdapterDateFns}>
                <DatePicker
                  views={['day']}
                  value={fromdate}
                  inputFormat="dd-MM-yyyy"
                  size="small"
                  onChange={(newValue) => {
                    Setfromdate(newValue)
                  }}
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

            {/* Search Button */}
            <Button
              aria-label="Search"
              variant="solid"
              color="primary"
              size="sm"
              onClick={getEmpdata}
              startDecorator={<SearchIcon />}
              sx={{ px: 2, height: '32px', fontWeight: 600 }}
            >
              Search
            </Button>

            {/* Quick Filters (shown when data is loaded) */}
            {clickSearch && tableArray.length > 0 && (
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
                  placeholder="Search doctor, shift or dept..."
                  startDecorator={<SearchIcon fontSize="small" sx={{ color: '#64748b' }} />}
                  endDecorator={
                    searchText ? (
                      <IconButton size="sm" variant="plain" color="neutral" onClick={() => setSearchText('')}>
                        <ClearIcon fontSize="small" />
                      </IconButton>
                    ) : null
                  }
                  sx={{ width: { xs: '100%', sm: '220px' }, bgcolor: '#ffffff' }}
                />
              </>
            )}

            {/* Right Actions & Summary */}
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, ml: 'auto' }}>
              {clickSearch && tableArray.length > 0 && (
                <>
                  <Chip variant="soft" color="primary" size="sm" sx={{ fontWeight: 600 }}>
                    {summary.totalDepts} Depts • {summary.totalDoctors} Doctors
                  </Chip>
                  <Tooltip title={allCollapsed ? 'Expand All Departments' : 'Collapse All Departments'} arrow>
                    <Button
                      variant="outlined"
                      color="neutral"
                      size="sm"
                      onClick={toggleAllDepts}
                      startDecorator={allCollapsed ? <UnfoldMoreIcon /> : <UnfoldLessIcon />}
                      sx={{ height: '32px', fontWeight: 500 }}
                    >
                      {allCollapsed ? 'Expand All' : 'Collapse All'}
                    </Button>
                  </Tooltip>
                </>
              )}

              <Tooltip title="Download OPD Schedule as PDF" followCursor placement="top" arrow>
                <Button
                  variant="outlined"
                  color="primary"
                  size="sm"
                  onClick={download}
                  startDecorator={<DownloadForOfflineIcon />}
                  sx={{ height: '32px', fontWeight: 600 }}
                >
                  Download PDF
                </Button>
              </Tooltip>

              {clickSearch && tableArray.length > 0 && (
                <Tooltip title="Submit OPD Schedule & Remarks" followCursor placement="top" arrow>
                  <Button
                    variant="solid"
                    color="success"
                    size="sm"
                    onClick={handleSubmit}
                    startDecorator={<SaveIcon />}
                    sx={{ height: '32px', fontWeight: 600 }}
                  >
                    Submit
                  </Button>
                </Tooltip>
              )}
            </Box>
          </Paper>

          {/* Scrollable Schedule Body */}
          <Box
            sx={{
              flex: 1,
              minHeight: 0,
              overflowY: 'auto',
              p: 1.5,
            }}
          >
            {!clickSearch ? (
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
                    maxWidth: '420px',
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
                    Doctor OPD Schedule
                  </Typography>
                  <Typography level="body-sm" sx={{ color: '#64748b' }}>
                    Select a duty date above and click <strong>Search</strong> to view department-wise doctor timings.
                  </Typography>
                </Sheet>
              </Box>
            ) : filteredDepts.length === 0 ? (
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
                    No Matching Doctors Found
                  </Typography>
                  <Typography level="body-xs" sx={{ color: '#64748b', mb: 1.5 }}>
                    Try clearing your search text or selecting All Departments.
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
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                {filteredDepts.map((dept, index) => {
                  const isCollapsed = Boolean(collapsedDepts[dept.dept_name])
                  return (
                    <Sheet
                      key={dept.dept_name || index}
                      variant="outlined"
                      sx={{
                        borderRadius: '10px',
                        overflow: 'hidden',
                        bgcolor: '#ffffff',
                        borderColor: '#e2e8f0',
                        boxShadow: '0 1px 2px rgba(15, 23, 42, 0.04)',
                      }}
                    >
                      {/* Department Card Header */}
                      <Box
                        onClick={() => toggleDept(dept.dept_name)}
                        sx={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          px: 2,
                          py: 1,
                          bgcolor: '#f1f5f9',
                          borderBottom: isCollapsed ? 'none' : '1px solid #e2e8f0',
                          cursor: 'pointer',
                          userSelect: 'none',
                          '&:hover': { bgcolor: '#e2e8f0' },
                        }}
                      >
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
                          <Box
                            sx={{
                              width: '4px',
                              height: '18px',
                              borderRadius: '2px',
                              bgcolor: '#2563eb',
                            }}
                          />
                          <Typography level="title-sm" sx={{ fontWeight: 700, color: '#0f172a' }}>
                            {dept.dept_name}
                          </Typography>
                          <Chip size="sm" variant="soft" color="primary" sx={{ fontWeight: 600 }}>
                            {dept.doctors?.length || 0}{' '}
                            {dept.doctors?.length === 1 ? 'Doctor' : 'Doctors'}
                          </Chip>
                        </Box>

                        <IconButton size="sm" variant="plain" color="neutral">
                          {isCollapsed ? <ExpandMoreIcon /> : <ExpandLessIcon />}
                        </IconButton>
                      </Box>

                      {/* Doctors Table */}
                      {!isCollapsed && (
                        <Table
                          size="sm"
                          hoverRow
                          sx={{
                            '--TableCell-paddingX': '16px',
                            '--TableCell-paddingY': '8px',
                            '& thead th': {
                              bgcolor: '#f8fafc',
                              color: '#475569',
                              fontWeight: 700,
                              fontSize: '0.78rem',
                              borderBottom: '1px solid #e2e8f0',
                            },
                            '& tbody td': {
                              borderBottom: '1px solid #f1f5f9',
                              fontSize: '0.84rem',
                            },
                            '& tbody tr:last-child td': {
                              borderBottom: 'none',
                            },
                          }}
                        >
                          <thead>
                            <tr>
                              <th style={{ width: '55px' }}>#</th>
                              <th style={{ width: '32%' }}>Doctor Name</th>
                              <th style={{ width: '24%' }}>Shift / Time</th>
                              <th style={{ width: '16%' }}>Duty</th>
                              <th>Remarks</th>
                            </tr>
                          </thead>
                          <tbody>
                            {dept.doctors?.map((doc, i) => {
                              const fullName = `${doc.sal_name ? `${doc.sal_name} ` : ''}${doc.em_name || ''}`.trim()
                              const empKey = doc.em_id ?? i
                              const isNotScheduled = !doc.shiftName && !doc.dutyName
                              return (
                                <tr key={empKey}>
                                  <td>
                                    <Typography level="body-xs" sx={{ color: '#64748b', fontWeight: 600 }}>
                                      {i + 1}
                                    </Typography>
                                  </td>
                                  <td>
                                    <Typography level="body-sm" sx={{ fontWeight: 600, color: '#1e293b' }}>
                                      {fullName || '-'}
                                    </Typography>
                                  </td>
                                  <td>
                                    {doc.shiftName ? (
                                      <Chip size="sm" variant="outlined" color="primary" sx={{ fontWeight: 500 }}>
                                        {doc.shiftName}
                                      </Chip>
                                    ) : (
                                      <Typography level="body-xs" sx={{ color: '#94a3b8' }}>
                                        Not Scheduled
                                      </Typography>
                                    )}
                                  </td>
                                  <td>
                                    {doc.dutyName ? (
                                      <Chip size="sm" variant="soft" color="success" sx={{ fontWeight: 600 }}>
                                        {doc.dutyName}
                                      </Chip>
                                    ) : (
                                      <Typography level="body-xs" sx={{ color: '#94a3b8' }}>
                                        -
                                      </Typography>
                                    )}
                                  </td>
                                  <td>
                                    <Input
                                      size="sm"
                                      variant="outlined"
                                      disabled={isNotScheduled}
                                      placeholder={isNotScheduled ? 'Duty not scheduled' : 'Enter remarks...'}
                                      value={doc.remarks || ''}
                                      onChange={(e) =>
                                        handleRemarkChange(dept.dept_name, empKey, e.target.value)
                                      }
                                      sx={{
                                        width: '100%',
                                        minWidth: '160px',
                                        bgcolor: isNotScheduled ? '#f1f5f9' : '#ffffff',
                                        fontSize: '0.82rem',
                                      }}
                                    />
                                  </td>
                                </tr>
                              )
                            })}
                          </tbody>
                        </Table>
                      )}
                    </Sheet>
                  )
                })}
              </Box>
            )}
          </Box>
        </Paper>
      </ReportWithoutDownload>
    </Box>
  )
}

export default memo(DoctorsOPDList)
