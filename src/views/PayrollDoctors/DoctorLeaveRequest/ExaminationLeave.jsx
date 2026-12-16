import React, { memo, useCallback, useEffect, useState } from 'react'
import { Paper } from '@mui/material'
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider'
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns'
import { DatePicker } from '@mui/x-date-pickers/DatePicker'
import {
  Box,
  Button,
  Chip,
  Input,
  Option,
  Select,
  Textarea,
  Tooltip,
  Typography
} from '@mui/joy'
import {
  addDays,
  differenceInCalendarDays,
  endOfMonth,
  format,
  isValid,
  startOfMonth,
} from 'date-fns'
import { axioslogin } from 'src/views/Axios/Axios'
import { errorNofity, succesNofity, warningNofity, infoNofity } from 'src/views/CommonCode/Commonfunc'
import { getSelectedEmpInformation } from 'src/redux/reduxFun/reduxHelperFun'
import { useSelector } from 'react-redux'
import CustomBackDrop from 'src/views/Component/MuiCustomComponent/CustomBackDrop'
import QrCode2Icon from '@mui/icons-material/QrCode2'
import AttachFileIcon from '@mui/icons-material/AttachFile'
import QRFileUploadModal from './LeaveComponents/QRFileUploadModal'

const ExaminationLeave = () => {
  const [fromDate, setFromDate] = useState(new Date())
  const [toDate, setToDate] = useState(new Date())
  const [reson, setReason] = useState('')
  const [openBkDrop, setOpenBkDrop] = useState(false)
  const [leaveType, setleaveType] = useState(0)

  const selectedEmpInform = useSelector((state) => getSelectedEmpInformation(state))
  const { em_no, em_department, em_id, em_dept_section } = selectedEmpInform ?? {}

  // Session ID for QR code document uploading
  const [sessionId, setSessionId] = useState(() => `doc_exam_${em_no || 'doc'}_${Date.now()}`)
  const [qrModalOpen, setQrModalOpen] = useState(false)
  const [uploadedFiles, setUploadedFiles] = useState([])

  // Update session ID when employee changes
  useEffect(() => {
    if (em_no) {
      setSessionId(`doc_exam_${em_no}_${Date.now()}`)
      setUploadedFiles([])
    }
  }, [em_no])

  const handleProcessLeaveRequest = async () => {
    setOpenBkDrop(true)
    if (leaveType === 0) {
      infoNofity('Select A Leave Type!')
      setOpenBkDrop(false)
    } else if (!uploadedFiles || uploadedFiles.length === 0) {
      warningNofity('Please upload at least one supporting document!')
      setOpenBkDrop(false)
    } else if (isValid(fromDate) && isValid(toDate) && fromDate <= toDate) {
      const requestFromDate = format(new Date(fromDate), 'yyyy-MM-dd HH:mm:ss')
      const requestToDate = format(new Date(toDate), 'yyyy-MM-dd HH:mm:ss')

      // TOTAL LEAVES REQUIRED COUNT
      const numberOfDays = differenceInCalendarDays(new Date(toDate), new Date(fromDate)) + 1

      // Attached files
      const attachedFileName =
        uploadedFiles.length > 0 ? uploadedFiles.map((f) => f.filename).join(', ') : ''

      // POST DATA FOR MASTER TABLE
      const postDataMasterTable = {
        leaveid: 0,
        em_id: em_id,
        em_no: em_no,
        em_department: em_department,
        em_dept_section: em_dept_section,
        leavefrom_date: requestFromDate,
        leavetodate: requestToDate,
        attendance_marking_month: format(startOfMonth(new Date(fromDate)), 'yyyy-MM-dd'),
        rejoin_date: format(addDays(new Date(toDate), 1), 'yyyy-MM-dd'),
        request_status: 1,
        resonforleave: reson,
        no_of_leave: numberOfDays,
        leavetype: leaveType,
        //lvereq_desc: leaveType === 1 ? 'ACL' : leaveType === 2 ? 'EML' : null,
        //duty_desc: leaveType === 1 ? 'ACL' : leaveType === 2 ? 'EML' : null,
        file_session_id: sessionId,
        filenameattached: attachedFileName,
      }

      try {
        const result = await axioslogin.post('/DoctorsProcess/createAccademic/request', postDataMasterTable)
        const { success, message } = result.data
        if (success === 1) {
          succesNofity('Leave Request Submitted Successfully')
          setOpenBkDrop(false)
          setFromDate(new Date())
          setToDate(new Date())
          setReason('')
          setUploadedFiles([])
          setSessionId(`doc_exam_${em_no || 'doc'}_${Date.now()}`)
        } else {
          errorNofity(`Contact IT, ${JSON.stringify(message)}`)
          setOpenBkDrop(false)
        }
      } catch (err) {
        errorNofity('Error submitting request!')
        setOpenBkDrop(false)
      }
    } else {
      warningNofity('Selected Date Is Not A Valid Date')
      setOpenBkDrop(false)
    }
  }

  return (
    <Paper variant="outlined" sx={{ mt: 0.5, p: 0.5 }}>
      <CustomBackDrop open={openBkDrop} text="Your Request Is Submitting. Please Wait..." />

      {/* QR File Upload Modal */}
      <QRFileUploadModal
        open={qrModalOpen}
        setOpen={setQrModalOpen}
        sessionId={sessionId}
        onFilesUpdated={setUploadedFiles}
      />

      <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, flexWrap: 'wrap', p: 0.5, gap: 1, alignItems: 'center' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', width: '185px' }}>
          <Select
            defaultValue={leaveType}
            value={leaveType}
            onChange={(event, newValue) => setleaveType(newValue)}
            size="sm"
            sx={{ width: '100%' }}
            variant="outlined"
            color="primary"
          >
            <Option value={0} disabled>
              Select Leave Type
            </Option>
            <Option value={1}>Accademic Leave</Option>
            <Option value={2}>Exam Leave</Option>
          </Select>
        </Box>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Typography color="danger" level="title-sm" variant="plain" sx={{ minWidth: '70px' }}>
            From Date
          </Typography>
          <LocalizationProvider dateAdapter={AdapterDateFns}>
            <DatePicker
              views={['day']}
              inputFormat="dd-MM-yyyy"
              value={fromDate}
              size="small"
              onChange={(newValue) => setFromDate(newValue)}
              renderInput={({ inputRef, inputProps, InputProps }) => (
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                  <Input
                    ref={inputRef}
                    {...inputProps}
                    style={{ width: '130px' }}
                    size="sm"
                    disabled={true}
                    color="primary"
                    variant="outlined"
                  />
                  {InputProps?.endAdornment}
                </Box>
              )}
            />
          </LocalizationProvider>
        </Box>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Typography color="danger" level="title-sm" variant="plain" sx={{ minWidth: '60px' }}>
            To Date
          </Typography>
          <LocalizationProvider dateAdapter={AdapterDateFns}>
            <DatePicker
              views={['day']}
              inputFormat="dd-MM-yyyy"
              minDate={fromDate}
              maxDate={endOfMonth(new Date(fromDate))}
              value={toDate}
              size="small"
              onChange={(newValue) => setToDate(newValue)}
              renderInput={({ inputRef, inputProps, InputProps }) => (
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                  <Input
                    ref={inputRef}
                    {...inputProps}
                    style={{ width: '130px' }}
                    size="sm"
                    disabled={true}
                    color="primary"
                  />
                  {InputProps?.endAdornment}
                </Box>
              )}
            />
          </LocalizationProvider>
        </Box>

        {/* QR Code Upload Button */}
        <Box sx={{ display: 'flex', alignItems: 'center', pl: 1 }}>
          <Tooltip title="Scan QR code with phone camera to take photo or upload certificates (Required)" arrow followCursor>
            <Button
              variant={uploadedFiles.length > 0 ? 'solid' : 'outlined'}
              color={uploadedFiles.length > 0 ? 'success' : 'primary'}
              size="sm"
              startDecorator={<QrCode2Icon />}
              onClick={() => setQrModalOpen(true)}
              sx={{ whiteSpace: 'nowrap' }}
            >
              {uploadedFiles.length > 0
                ? `${uploadedFiles.length} Document(s) Attached`
                : 'Upload via QR Code *'}
            </Button>
          </Tooltip>
        </Box>
      </Box>

      {/* Attached Files Badges (if any uploaded) */}
      {uploadedFiles.length > 0 && (
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, px: 1, py: 0.5, alignItems: 'center' }}>
          <Typography level="body-xs" fontWeight="bold" color="success">
            Attached Documents:
          </Typography>
          {uploadedFiles.map((file, i) => (
            <Chip
              key={i}
              variant="soft"
              color="success"
              size="sm"
              startDecorator={<AttachFileIcon fontSize="small" />}
              onClick={() => setQrModalOpen(true)}
            >
              {file.filename}
            </Chip>
          ))}
        </Box>
      )}
      {/* Reason and Save button */}
      <Box
        sx={{
          display: 'flex',
          flexDirection: { xs: 'column', sm: 'row' },
          p: 0.5,
          gap: { xs: 1, sm: 1.5 },
          alignItems: { xs: 'stretch', sm: 'center' },
          width: '100%',
        }}
      >
        <Box sx={{ flex: 1, width: { xs: '100%', sm: 'auto' }, minWidth: 0 }}>
          <Textarea
            color="success"
            minRows={2}
            maxRows={4}
            value={reson}
            placeholder="Leave Request Reason..."
            size="sm"
            variant="outlined"
            onChange={(e) => setReason(e.target.value)}
            sx={{
              width: '100%',
              fontSize: { xs: '0.8rem', sm: '0.875rem' },
            }}
          />
        </Box>
        <Box
          sx={{
            display: 'flex',
            width: { xs: '100%', sm: '130px', md: '140px', lg: '150px' },
            minWidth: { sm: '120px' },
            alignSelf: { xs: 'stretch', sm: 'stretch' },
          }}
        >
          <Tooltip title="Save Leave Request" variant="outlined" color="success" placement="top" followCursor arrow>
            <Button
              variant="solid"
              size="md"
              fullWidth
              color="primary"
              onClick={handleProcessLeaveRequest}
              sx={{
                height: { xs: '38px', sm: '100%' },
                minHeight: { sm: '52px' },
                fontSize: { xs: '0.8rem', sm: '0.875rem' },
                whiteSpace: 'nowrap',
              }}
            >
              Save Request
            </Button>
          </Tooltip>
        </Box>
      </Box>
    </Paper>
  )
}

export default memo(ExaminationLeave)
