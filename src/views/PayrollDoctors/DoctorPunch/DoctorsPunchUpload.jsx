import * as React from 'react'
import { Box, Typography, Button, Card, Sheet, Chip, Divider } from '@mui/joy'
import CheckCircleRoundedIcon from '@mui/icons-material/CheckCircleRounded'
import CloudUploadRoundedIcon from '@mui/icons-material/CloudUploadRounded'
import ScheduleRoundedIcon from '@mui/icons-material/ScheduleRounded'
import PersonOutlineRoundedIcon from '@mui/icons-material/PersonOutlineRounded'
import ErrorOutlineRoundedIcon from '@mui/icons-material/ErrorOutlineRounded'
import InsertDriveFileOutlinedIcon from '@mui/icons-material/InsertDriveFileOutlined'
import { RiFileExcel2Fill } from 'react-icons/ri'
import * as XLSX from 'xlsx'
import { useState, useRef, useCallback, useMemo } from 'react'
import { axioslogin } from 'src/views/Axios/Axios'
import { errorNofity, succesNofity, warningNofity } from 'src/views/CommonCode/Commonfunc'
import { format, isValid } from 'date-fns'
import { employeeIdNumber, screenInnerHeight } from 'src/views/Constant/Constant'
import { useQuery, useQueryClient } from 'react-query'
import { getDoctorPunchLog } from 'src/redux/reduxFun/useQueryFunctions'
import CustomLayout from 'src/views/Component/MuiCustomComponent/CustomLayout'

const normalizePunchTime = (val) => {
  if (val === undefined || val === null || val === '') return null
  if (typeof val === 'number') {
    if (val === 0) return null
    const date = XLSX.SSF.parse_date_code(val)
    if (date && date.y > 0) {
      return `${date.y}-${String(date.m).padStart(2, '0')}-${String(date.d).padStart(
        2,
        '0',
      )} ${String(date.H).padStart(2, '0')}:${String(date.M).padStart(2, '0')}`
    }
    return null
  }
  const trimmed = String(val).trim()
  if (!trimmed || trimmed.startsWith('0000-00-00')) return null
  return trimmed
}

const resolvePunchStatus = (inTime, outTime) => (inTime !== null && outTime !== null ? 'P' : 'A')

export default function DoctorsPunchUpload() {
  const queryClient = useQueryClient()
  const fileInputRef = useRef()
  const [files, setFiles] = useState(null)
  const [insertArray, setInsertArray] = useState([])
  const [isUploading, setIsUploading] = useState(false)
  const [uploadState, setUploadState] = useState('idle') // 'idle' | 'uploading' | 'success' | 'error'
  const [isDragActive, setIsDragActive] = useState(false)

  const { data: doctorlog } = useQuery({
    queryKey: ['doctorLog'],
    queryFn: getDoctorPunchLog,
  })

  const punchSummary = useMemo(() => {
    const present = insertArray.filter((row) => row.status === 'P').length
    const absent = insertArray.length - present
    return { total: insertArray.length, present, absent }
  }, [insertArray])

  const formattedLastUpdate = useMemo(() => {
    if (!doctorlog?.last_update_date) return 'NIL'
    const parsedDate = new Date(doctorlog.last_update_date)
    return isValid(parsedDate) ? format(parsedDate, 'dd-MM-yyyy hh:mm a') : 'NIL'
  }, [doctorlog])

  const handleUploadClick = () => {
    if (isUploading) return
    fileInputRef.current?.click()
  }

  function readExcel(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader()
      const isCsv = file.name?.toLowerCase().endsWith('.csv')

      reader.onload = (e) => {
        try {
          const workbook = isCsv
            ? XLSX.read(e.target.result, { type: 'string', raw: true })
            : XLSX.read(new Uint8Array(e.target.result), { type: 'array' })
          const sheetName = workbook.SheetNames[0]
          const sheet = workbook.Sheets[sheetName]
          const rows = XLSX.utils.sheet_to_json(sheet, { defval: '' })

          const formatted = rows
            ?.map((rawRow) => {
              const row = Object.fromEntries(
                Object.entries(rawRow).map(([k, v]) => [
                  k.trim(),
                  typeof v === 'string' ? v.trim() : v,
                ]),
              )

              const rawAttendanceId =
                row['Emp Id'] ?? row['Attendance ID'] ?? row['Attendance id'] ?? ''
              const attendanceIdStr = String(rawAttendanceId).trim()
              const attendanceId = attendanceIdStr ? attendanceIdStr.padStart(8, '0') : ''

              if (!attendanceId) return null

              const inTime = normalizePunchTime(row['In Time'])
              const outTime = normalizePunchTime(row['Out Time'])

              return {
                sNo: row['Sno'] ?? row['S.No'] ?? '',
                attendanceId,
                userName: row['Name'] ?? row['User Name'] ?? '',
                designation: row["User's Designation"] ?? row['Designation'] ?? '',
                inTime,
                outTime,
                status: resolvePunchStatus(inTime, outTime),
              }
            })
            .filter(Boolean)

          resolve(formatted)
        } catch (err) {
          reject(err)
        }
      }
      reader.onerror = (err) => reject(err)

      if (isCsv) {
        reader.readAsText(file)
      } else {
        reader.readAsArrayBuffer(file)
      }
    })
  }

  const insertPunchData = useCallback(
    async (rowsToInsert) => {
      if (!rowsToInsert || rowsToInsert.length === 0) {
        warningNofity('No valid records to upload!')
        return
      }

      setIsUploading(true)
      setUploadState('uploading')
      try {
        const sanitizedInsertArray = rowsToInsert.map((item) => {
          const inTime = normalizePunchTime(item?.inTime)
          const outTime = normalizePunchTime(item?.outTime)
          return {
            ...item,
            inTime,
            outTime,
            status: resolvePunchStatus(inTime, outTime),
          }
        })

        const insertDutyPunch = await axioslogin.post('/DoctorsProcess/insert/doctorpunch', {
          insertArray: sanitizedInsertArray,
        })
        const { success: succ, message, data: doctorData } = insertDutyPunch.data

        if (succ !== 1) {
          setUploadState('error')
          warningNofity(message || 'Failed to insert doctor punch data')
          return
        }

        const newArray = sanitizedInsertArray
          .map((i) => {
            const matchedDoctor = doctorData?.find(
              (value) => value?.nmc_regno === i?.attendanceId,
            )

            if (!matchedDoctor) return null

            const dateSource = i?.inTime || i?.outTime
            const date = dateSource ? new Date(dateSource) : null

            return {
              ...i,
              emp_id: matchedDoctor.em_id,
              em_no: matchedDoctor.em_no,
              duty_day: date && isValid(date) ? format(date, 'yyyy-MM-dd') : null,
            }
          })
          .filter(Boolean)

        if (newArray.length === 0) {
          setUploadState('success')
          succesNofity('Punch uploaded, no matching active doctors found to update duty plan')
          return
        }

        const postData = {
          em_id: employeeIdNumber(),
          insertArray: newArray,
        }
        const result = await axioslogin.patch('/DoctorsProcess/nmcPunchupload', postData)
        const { success } = result.data
        if (success === 1) {
          setUploadState('success')
          succesNofity('Inserted Successfully')
          queryClient.invalidateQueries(['doctorLog'])
        } else {
          setUploadState('error')
          errorNofity('Inserting Dutyplan')
        }
      } catch (error) {
        setUploadState('error')
        errorNofity('An error occurred while inserting punch data into the database.')
      } finally {
        setIsUploading(false)
      }
    },
    [queryClient],
  )

  const processFile = useCallback(
    async (file) => {
      if (!file) {
        warningNofity('No file selected!')
        return
      }

      try {
        setFiles(file)
        const data = await readExcel(file)
        setInsertArray(data)

        if (data.length === 0) {
          setUploadState('error')
          warningNofity('No valid doctor punch rows found in the selected file.')
          return
        }

        await insertPunchData(data)
      } catch (error) {
        setUploadState('error')
        warningNofity(
          'An error occurred while processing the file. Please check the file format and try again.',
        )
      }
    },
    [insertPunchData],
  )

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    await processFile(file)
  }

  const handleDragOver = (e) => {
    e.preventDefault()
    if (!isUploading) setIsDragActive(true)
  }

  const handleDragLeave = (e) => {
    e.preventDefault()
    setIsDragActive(false)
  }

  const handleDrop = async (e) => {
    e.preventDefault()
    setIsDragActive(false)
    if (isUploading) return
    const file = e.dataTransfer.files?.[0]
    await processFile(file)
  }

  const handleSubmit = useCallback(async () => {
    await insertPunchData(insertArray)
  }, [insertArray, insertPunchData])

  return (
    <CustomLayout title="NMC Doctor Punch Upload" displayClose={true}>
      <Box
        sx={{
          width: '100%',
          flex: 1,
          height: screenInnerHeight - 130,
          overflowY: 'auto',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          px: { xs: 1.5, sm: 3 },
          py: 1.5,
        }}
      >
        <Sheet
          variant="outlined"
          sx={{
            width: '100%',
            maxWidth: 680,
            borderRadius: 'lg',
            overflow: 'hidden',
            bgcolor: 'background.surface',
            boxShadow: 'md',
            borderColor: 'neutral.outlinedBorder',
          }}
        >
          {/* Top Header */}
          <Box
            sx={{
              px: 2.5,
              py: 1.75,
              background: 'linear-gradient(135deg, #0f4c5c 0%, #1b6b7a 100%)',
              color: '#fff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: 1,
            }}
          >
            <Box>
              <Typography level="h4" sx={{ color: '#fff', fontWeight: 700, fontSize: '1.05rem' }}>
                NMC Attendance Punch Upload
              </Typography>
              <Typography level="body-xs" sx={{ color: 'rgba(255,255,255,0.82)', mt: 0.25 }}>
                Select a CSV or Excel sheet to automatically parse and sync doctor punches
              </Typography>
            </Box>
            <Box sx={{ display: 'flex', gap: 0.75 }}>
              {['CSV', 'XLSX', 'XLS'].map((ext) => (
                <Chip
                  key={ext}
                  size="sm"
                  variant="soft"
                  sx={{
                    bgcolor: 'rgba(255,255,255,0.16)',
                    color: '#fff',
                    fontWeight: 600,
                    fontSize: '0.7rem',
                  }}
                >
                  .{ext.toLowerCase()}
                </Chip>
              ))}
            </Box>
          </Box>

          {/* Body Content */}
          <Box sx={{ p: 2, display: 'flex', flexDirection: 'column', gap: 1.5 }}>
            {/* Last Update Info Strip */}
            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' },
                gap: 1.25,
                p: 1.25,
                borderRadius: 'md',
                bgcolor: 'background.level1',
                border: '1px solid',
                borderColor: 'divider',
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
                <Box
                  sx={{
                    width: 32,
                    height: 32,
                    borderRadius: 'sm',
                    bgcolor: 'primary.softBg',
                    color: 'primary.softColor',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  <ScheduleRoundedIcon fontSize="small" />
                </Box>
                <Box>
                  <Typography level="body-xs" textColor="text.tertiary">
                    Last Synced At
                  </Typography>
                  <Typography level="body-sm" fontWeight="lg">
                    {formattedLastUpdate}
                  </Typography>
                </Box>
              </Box>

              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
                <Box
                  sx={{
                    width: 32,
                    height: 32,
                    borderRadius: 'sm',
                    bgcolor: 'success.softBg',
                    color: 'success.softColor',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  <PersonOutlineRoundedIcon fontSize="small" />
                </Box>
                <Box>
                  <Typography level="body-xs" textColor="text.tertiary">
                    Last Updated By
                  </Typography>
                  <Typography
                    level="body-sm"
                    fontWeight="lg"
                    sx={{ textTransform: 'capitalize' }}
                  >
                    {doctorlog?.em_name || 'NIL'}
                  </Typography>
                </Box>
              </Box>
            </Box>

            {/* Drag & Drop / Click Upload Zone */}
            <Card
              variant="outlined"
              onClick={handleUploadClick}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              sx={{
                borderStyle: 'dashed',
                borderWidth: 2,
                borderColor: isDragActive
                  ? '#0f766e'
                  : isUploading
                  ? 'primary.outlinedBorder'
                  : 'neutral.outlinedBorder',
                bgcolor: isDragActive ? 'rgba(15, 118, 110, 0.06)' : 'background.level1',
                borderRadius: 'lg',
                py: 2.25,
                px: 2.5,
                display: 'flex',
                flexDirection: { xs: 'column', sm: 'row' },
                alignItems: 'center',
                justifyContent: 'space-between',
                textAlign: { xs: 'center', sm: 'left' },
                gap: 1.5,
                cursor: isUploading ? 'wait' : 'pointer',
                transition: 'all 0.18s ease',
                '&:hover': isUploading
                  ? {}
                  : {
                      borderColor: '#0f766e',
                      bgcolor: 'rgba(15, 118, 110, 0.04)',
                    },
              }}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".csv,.xlsx,.xls"
                hidden
                onChange={handleFileChange}
              />

              <Box
                sx={{
                  display: 'flex',
                  flexDirection: { xs: 'column', sm: 'row' },
                  alignItems: 'center',
                  gap: 1.5,
                }}
              >
                <Box
                  sx={{
                    width: 48,
                    height: 48,
                    borderRadius: '50%',
                    bgcolor: 'rgba(15, 118, 110, 0.12)',
                    color: '#0f766e',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: 24,
                    flexShrink: 0,
                  }}
                >
                  {isDragActive ? <CloudUploadRoundedIcon fontSize="inherit" /> : <RiFileExcel2Fill />}
                </Box>

                <Box>
                  <Typography level="title-sm" fontWeight="lg">
                    {isUploading
                      ? 'Uploading and inserting into database...'
                      : 'Click to choose file or drag & drop'}
                  </Typography>
                  <Typography level="body-xs" textColor="text.tertiary" mt={0.25}>
                    Auto-uploads on selection • &quot;0000-00-00&quot; saved as null
                  </Typography>
                </Box>
              </Box>

              <Button
                size="sm"
                variant="soft"
                color="primary"
                disabled={isUploading}
                startDecorator={<CloudUploadRoundedIcon fontSize="small" />}
                onClick={(e) => {
                  e.stopPropagation()
                  handleUploadClick()
                }}
                sx={{ flexShrink: 0 }}
              >
                Browse File
              </Button>
            </Card>

            {/* File Status & Parsed Summary */}
            <Sheet
              variant="soft"
              color={
                uploadState === 'success'
                  ? 'success'
                  : uploadState === 'error'
                  ? 'danger'
                  : uploadState === 'uploading'
                  ? 'primary'
                  : 'neutral'
              }
              sx={{
                p: 1.5,
                borderRadius: 'md',
                display: 'flex',
                flexDirection: 'column',
                gap: 1,
              }}
            >
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 1.5,
                  flexWrap: 'wrap',
                }}
              >
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, minWidth: 0 }}>
                  {uploadState === 'success' ? (
                    <CheckCircleRoundedIcon color="success" />
                  ) : uploadState === 'error' ? (
                    <ErrorOutlineRoundedIcon color="error" />
                  ) : (
                    <InsertDriveFileOutlinedIcon />
                  )}
                  <Box sx={{ minWidth: 0 }}>
                    <Typography
                      level="body-sm"
                      fontWeight="lg"
                      sx={{
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {files?.name || 'No file uploaded yet'}
                    </Typography>
                    <Typography level="body-xs" textColor="text.secondary">
                      {!files
                        ? 'Choose a CSV/Excel punch sheet above to begin'
                        : uploadState === 'uploading'
                        ? 'Inserting punch rows and syncing doctor duty plan...'
                        : uploadState === 'success'
                        ? `Database updated (${(files.size / 1024).toFixed(1)} KB)`
                        : uploadState === 'error'
                        ? 'Upload encountered an issue — check file or retry below'
                        : `${(files.size / 1024).toFixed(1)} KB ready`}
                    </Typography>
                  </Box>
                </Box>

                {files && (
                  <Chip
                    size="sm"
                    variant="solid"
                    color={
                      uploadState === 'success'
                        ? 'success'
                        : uploadState === 'error'
                        ? 'danger'
                        : 'primary'
                    }
                  >
                    {uploadState === 'uploading'
                      ? 'Syncing...'
                      : uploadState === 'success'
                      ? 'Synced'
                      : uploadState === 'error'
                      ? 'Failed'
                      : 'Ready'}
                  </Chip>
                )}
              </Box>

              {punchSummary.total > 0 && (
                <>
                  <Divider />
                  <Box
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 1,
                      flexWrap: 'wrap',
                    }}
                  >
                    <Chip size="sm" variant="outlined" color="neutral">
                      Total Rows: {punchSummary.total}
                    </Chip>
                    <Chip size="sm" variant="outlined" color="success">
                      Present (P): {punchSummary.present}
                    </Chip>
                    <Chip size="sm" variant="outlined" color="warning">
                      Absent / Single Punch (A): {punchSummary.absent}
                    </Chip>
                  </Box>
                </>
              )}
            </Sheet>

            {/* Manual Retry / Re-insert Action */}
            <Button
              variant="solid"
              color="primary"
              fullWidth
              disabled={insertArray.length === 0 || isUploading}
              onClick={handleSubmit}
              sx={{
                py: 1,
                fontWeight: 600,
                bgcolor: '#0f4c5c',
                '&:hover': { bgcolor: '#0b3a46' },
              }}
            >
              {isUploading ? 'Uploading Punch Data...' : 'Re-upload Parsed Records'}
            </Button>
          </Box>
        </Sheet>
      </Box>
    </CustomLayout>
  )
}
