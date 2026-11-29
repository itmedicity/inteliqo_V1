import React, { memo, useCallback, useMemo, useState } from 'react'
import {
  Box,
  Button,
  Chip,
  CircularProgress,
  IconButton,
  Input,
  Modal,
  ModalClose,
  ModalDialog,
  Tooltip,
  Typography,
} from '@mui/joy'
import { Paper } from '@mui/material'
import CustomLayout from 'src/views/Component/MuiCustomComponent/CustomLayout'
import DoctorDepartment from '../DoctorDutyplan/Components/DoctorDepartment'
import DoctorDepartmentSection from '../DoctorDutyplan/Components/DoctorDepartmentSection'
import SectionBasedDoctors from '../DoctorDutyplan/Components/SectionBasedDoctors'
import DoctorLeaveTypeSelect from '../DoctorLeaveRequest/LeaveComponents/DoctorLeaveTypeSelect'
import { DatePicker, LocalizationProvider } from '@mui/x-date-pickers'
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns'
import moment from 'moment'
import { format } from 'date-fns'
import HourglassEmptyOutlinedIcon from '@mui/icons-material/HourglassEmptyOutlined'
import AttachFileIcon from '@mui/icons-material/AttachFile'
import OpenInNewIcon from '@mui/icons-material/OpenInNew'
import FileDownloadIcon from '@mui/icons-material/FileDownload'
import PictureAsPdfIcon from '@mui/icons-material/PictureAsPdf'
import ImageIcon from '@mui/icons-material/Image'
import InsertDriveFileIcon from '@mui/icons-material/InsertDriveFile'
import CommonAgGrid from 'src/views/Component/CommonAgGrid'
import { infoNofity, warningNofity } from 'src/views/CommonCode/Commonfunc'
import { ToastContainer } from 'react-toastify'
import { axioslogin } from 'src/views/Axios/Axios'
import { API_URL } from 'src/views/Constant/Static'
import {
  getDoctorWiseLeaveReport,
  getDoctorWiseCoffReport,
  getDoctorWiseAccademicReport,
} from './LeaveReportDoctorFunc'

const LeaveReportDoctors = () => {
  const [dept, changeDept] = useState(0)
  const [section, changeSection] = useState(0)
  const [emply, getEmployee] = useState(0)
  const [leaveRequest, setleaveRequest] = useState(0)
  const [value, setValue] = useState(moment(new Date()))
  const [tabledata, setTabledata] = useState([])
  const [selectedType, setSelectedType] = useState(0)

  // State for viewing attached files
  const [fileModalOpen, setFileModalOpen] = useState(false)
  const [selectedRowData, setSelectedRowData] = useState(null)
  const [attachedFiles, setAttachedFiles] = useState([])
  const [filesLoading, setFilesLoading] = useState(false)
  const [previewFile, setPreviewFile] = useState(null)

  const handleOpenFileModal = useCallback(async (rowData) => {
    setSelectedRowData(rowData)
    setFileModalOpen(true)
    setFilesLoading(true)
    setAttachedFiles([])
    setPreviewFile(null)

    try {
      const res = await axioslogin.get(
        `/DoctorsProcess/getDoctorUploadedFiles/${rowData.leave_slno}?em_no=${rowData.em_no || ''}`,
      )
      const { success, data } = res.data
      if (success === 1 && Array.isArray(data) && data.length > 0) {
        setAttachedFiles(data)
        setPreviewFile(data[0])
      } else {
        setAttachedFiles([])
      }
    } catch (err) {
      console.error('Error fetching attached files:', err)
      setAttachedFiles([])
    } finally {
      setFilesLoading(false)
    }
  }, [])

  const getFileUrl = (file, rowData) => {
    if (!file) return ''
    if (file.url) {
      return `${API_URL}${file.url}`
    }
    const cleanSessionId = file.sessionId || rowData?.leave_slno
    return `${API_URL}/DoctorsProcess/viewDoctorFile/${cleanSessionId}/${encodeURIComponent(file.filename)}`
  }

  const handleDownloadFile = (file, rowData) => {
    if (!file) return
    try {
      const cleanSessionId = file.sessionId || rowData?.leave_slno
      const downloadUrl = `${API_URL}/DoctorsProcess/downloadDoctorFile/${cleanSessionId}/${encodeURIComponent(file.filename)}`
      const link = document.createElement('a')
      link.href = downloadUrl
      link.setAttribute('download', file.filename)
      link.target = '_blank'
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
    } catch (error) {
      console.error('Download error:', error)
      const viewUrl = getFileUrl(file, rowData)
      window.open(viewUrl, '_blank')
    }
  }

  const isPdf = (filename) => filename?.toLowerCase().endsWith('.pdf')
  const isImage = (filename) => /\.(jpg|jpeg|png|webp|gif|bmp)$/i.test(filename || '')

  const getFileIcon = (filename) => {
    if (!filename) return <InsertDriveFileIcon fontSize="small" />
    const ext = filename.split('.').pop().toLowerCase()
    if (ext === 'pdf') {
      return <PictureAsPdfIcon fontSize="small" sx={{ color: '#d32f2f' }} />
    }
    if (['jpg', 'jpeg', 'png', 'webp', 'gif'].includes(ext)) {
      return <ImageIcon fontSize="small" sx={{ color: '#1976d2' }} />
    }
    return <InsertDriveFileIcon fontSize="small" sx={{ color: '#666' }} />
  }

  const formatFileSize = (bytes) => {
    if (!bytes || bytes === 0) return ''
    const k = 1024
    const sizes = ['B', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`
  }

  const onProcessClick = useCallback(async () => {
    if (leaveRequest === 0) {
      warningNofity('Please Select Leave Request Type')
      return
    }

    setSelectedType(leaveRequest)

    const postdata = {
      em_id: emply ? emply : null,
      dept_id: dept ? dept : null,
      dept_section: section ? section : null,
      dateyear: format(new Date(value), 'yyyy-MM-dd'),
    }

    if (leaveRequest === 1) {
      getDoctorWiseLeaveReport(postdata).then((values) => {
        const { status, data } = values
        if (status === 1) {
          setTabledata(data)
        } else {
          setTabledata([])
          infoNofity('There Is No Data To Display')
        }
      })
    } else if (leaveRequest === 2) {
      getDoctorWiseCoffReport(postdata).then((values) => {
        const { status, data } = values
        if (status === 1) {
          setTabledata(data)
        } else {
          setTabledata([])
          infoNofity('There Is No Data To Display')
        }
      })
    } else if (leaveRequest === 3) {
      getDoctorWiseAccademicReport(postdata).then((values) => {
        const { status, data } = values
        if (status === 1) {
          setTabledata(data)
        } else {
          setTabledata([])
          infoNofity('There Is No Data To Display')
        }
      })
    }
  }, [leaveRequest, emply, dept, section, value])

  const [leavecolumnDef] = useState([
    { headerName: 'Emp ID', field: 'em_no', minWidth: 100, filter: true },
    { headerName: 'Name', field: 'em_name', autoHeight: true, wrapText: true, minWidth: 180, filter: true },
    { headerName: 'Department', field: 'dept_name', wrapText: true, minWidth: 180 },
    { headerName: 'Department Section', field: 'sect_name', wrapText: true, minWidth: 180 },
    { headerName: 'Request Date', field: 'reqDate', wrapText: true, minWidth: 130 },
    { headerName: 'Leave Date', field: 'lvDate', wrapText: true, minWidth: 130 },
    { headerName: 'Leave From', field: 'lvFromDate', wrapText: true, minWidth: 130 },
    { headerName: 'Leave To', field: 'lvToDate', wrapText: true, minWidth: 130 },
    { headerName: 'Rejoin Date', field: 'rejoinDate', wrapText: true, minWidth: 130 },
    { headerName: 'Leave Type', field: 'leavetype_name', minWidth: 140 },
    { headerName: 'Leave Name', field: 'leave_name', minWidth: 140 },
    { headerName: 'No. of Days', field: 'no_of_leave', minWidth: 120 },
    { headerName: 'Reason', field: 'leave_reason', minWidth: 200 },
    { headerName: 'HOD Status', field: 'hod', minWidth: 150 },
    { headerName: 'HOD Comment', field: 'hod_approval_comment', minWidth: 150 },
    { headerName: 'DMS Status', field: 'dms', minWidth: 150 },
    { headerName: 'DMS Comment', field: 'dms_approval_comment', minWidth: 150 },
    { headerName: 'MS Status', field: 'ms', minWidth: 150 },
    { headerName: 'MS Comment', field: 'ms_approval_comment', minWidth: 150 },
    { headerName: 'Overall Status', field: 'showStatus', minWidth: 150 },
    { headerName: 'Cancel Status', field: 'cancel', minWidth: 140 },
    { headerName: 'Cancel Comment', field: 'cancelComment', minWidth: 170 },
  ])

  const [coffcolumnDef] = useState([
    { headerName: 'Emp ID', field: 'em_no', minWidth: 100, filter: true },
    { headerName: 'Name', field: 'em_name', autoHeight: true, wrapText: true, minWidth: 180, filter: true },
    { headerName: 'Department', field: 'dept_name', wrapText: true, minWidth: 180 },
    { headerName: 'Department Section', field: 'sect_name', wrapText: true, minWidth: 180 },
    { headerName: 'Request Date', field: 'reqDate', wrapText: true, minWidth: 130 },
    { headerName: 'Leave Date', field: 'lvDate', wrapText: true, minWidth: 130 },
    { headerName: 'Duty Taken Date', field: 'dutyTakenDate', wrapText: true, minWidth: 140 },
    { headerName: 'Duty Type', field: 'dutyTyp', minWidth: 130 },
    { headerName: 'Special Type', field: 'specialType', minWidth: 130 },
    { headerName: 'Shift', field: 'duty_shift', minWidth: 110 },
    { headerName: 'Reason', field: 'cf_reason', minWidth: 200 },
    { headerName: 'HOD Status', field: 'hod', minWidth: 150 },
    { headerName: 'HOD Comment', field: 'hod_approval_comment', minWidth: 150 },
    { headerName: 'DMS Status', field: 'dms', minWidth: 150 },
    { headerName: 'DMS Comment', field: 'dms_approval_comment', minWidth: 150 },
    { headerName: 'MS Status', field: 'ms', minWidth: 150 },
    { headerName: 'MS Comment', field: 'ms_approval_comment', minWidth: 150 },
    { headerName: 'Overall Status', field: 'showStatus', minWidth: 150 },
    { headerName: 'Cancel Status', field: 'cancel', minWidth: 140 },
    { headerName: 'Cancel Comment', field: 'cancelComment', minWidth: 170 },
  ])

  const accademiccolumnDef = useMemo(
    () => [
      { headerName: 'Emp ID', field: 'em_no', minWidth: 100, filter: true },
      { headerName: 'Name', field: 'em_name', autoHeight: true, wrapText: true, minWidth: 180, filter: true },
      { headerName: 'Department', field: 'dept_name', wrapText: true, minWidth: 180 },
      { headerName: 'Department Section', field: 'sect_name', wrapText: true, minWidth: 180 },
      { headerName: 'Request Date', field: 'reqDate', wrapText: true, minWidth: 130 },
      { headerName: 'From Date', field: 'lvDate', wrapText: true, minWidth: 130 },
      { headerName: 'To Date', field: 'lvToDate', wrapText: true, minWidth: 130 },
      { headerName: 'Rejoin Date', field: 'rejoinDate', wrapText: true, minWidth: 130 },
      { headerName: 'No. of Days', field: 'no_of_leave', minWidth: 120 },
      { headerName: 'Reason', field: 'leave_reason', minWidth: 200 },
      {
        headerName: 'Files',
        field: 'view_files',
        minWidth: 80,
        maxWidth: 90,
        cellRenderer: (params) => {
          const hasAttachment =
            Boolean(params.data?.filenameattached) ||
            Boolean(params.data?.file_session_id) ||
            params.data?.leave_reason?.includes('[Attached Files:')
          return (
            <Tooltip title={hasAttachment ? 'View Attached Files' : 'Check / View Files'} arrow>
              <IconButton
                size="xs"
                variant={hasAttachment ? 'soft' : 'plain'}
                color={hasAttachment ? 'primary' : 'neutral'}
                onClick={() => handleOpenFileModal(params.data)}
                sx={{ p: 0.5 }}
              >
                <AttachFileIcon
                  fontSize="small"
                  sx={{ color: hasAttachment ? '#1976d2' : '#757575' }}
                />
              </IconButton>
            </Tooltip>
          )
        },
      },
      { headerName: 'HOD Status', field: 'hod', minWidth: 150 },
      { headerName: 'HOD Comment', field: 'hod_approval_comment', minWidth: 150 },
      { headerName: 'DMS Status', field: 'dms', minWidth: 150 },
      { headerName: 'DMS Comment', field: 'dms_approval_comment', minWidth: 150 },
      { headerName: 'MS Status', field: 'ms', minWidth: 150 },
      { headerName: 'MS Comment', field: 'ms_approval_comment', minWidth: 150 },
      { headerName: 'Overall Status', field: 'showStatus', minWidth: 150 },
      { headerName: 'Cancel Status', field: 'cancel', minWidth: 140 },
      { headerName: 'Cancel Comment', field: 'cancelComment', minWidth: 170 },
    ],
    [handleOpenFileModal],
  )

  return (
    <CustomLayout title="Doctor Leave Report" displayClose={true}>
      <ToastContainer />
      <Box sx={{ display: 'flex', flex: 1, px: 0.5, flexDirection: 'column' }}>
        <Paper
          square
          elevation={0}
          sx={{
            display: 'flex',
            flex: 1,
            px: 0.5,
            flexDirection: 'row',
            py: 0.3,
            gap: 1,
            alignItems: 'center',
          }}
        >
          <Box sx={{ flex: 1, px: 0.3 }}>
            <DoctorDepartment value={dept} setValue={changeDept} />
          </Box>
          <Box sx={{ flex: 1, px: 0.3 }}>
            <DoctorDepartmentSection value={section} setValue={changeSection} dept={dept} />
          </Box>
          <Box sx={{ flex: 1, px: 0.3 }}>
            <SectionBasedDoctors value={emply} setValue={getEmployee} sect={section} />
          </Box>
          <Box sx={{ flex: 1, px: 0.3 }}>
            <DoctorLeaveTypeSelect value={leaveRequest} setValue={setleaveRequest} />
          </Box>
          <Box sx={{ flex: 1, px: 0.3 }}>
            <LocalizationProvider dateAdapter={AdapterDateFns}>
              <DatePicker
                views={['year']}
                maxDate={new Date()}
                value={value}
                size="sm"
                onChange={(newValue) => {
                  setValue(newValue)
                }}
                renderInput={({ inputRef, inputProps, InputProps }) => (
                  <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    <Input
                      ref={inputRef}
                      {...inputProps}
                      style={{ width: '100%' }}
                      disabled={true}
                    />
                    {InputProps?.endAdornment}
                  </Box>
                )}
              />
            </LocalizationProvider>
          </Box>
          <Box sx={{ display: 'flex', px: 0.5, width: '15%' }}>
            <Button
              aria-label="Process"
              variant="outlined"
              color="danger"
              onClick={onProcessClick}
              fullWidth
              startDecorator={<HourglassEmptyOutlinedIcon />}
              sx={{ mx: 0.5 }}
            >
              Process
            </Button>
          </Box>
        </Paper>

        <Paper square elevation={0} sx={{ p: 1, mt: 0.5, display: 'flex', flexDirection: 'column' }}>
          <CommonAgGrid
            columnDefs={
              selectedType === 1
                ? leavecolumnDef
                : selectedType === 2
                ? coffcolumnDef
                : selectedType === 3
                ? accademiccolumnDef
                : []
            }
            tableData={tabledata}
            sx={{
              height: 600,
              width: '100%',
            }}
            rowHeight={30}
            headerHeight={30}
          />
        </Paper>
      </Box>

      {/* Attached Files Preview Modal */}
      <Modal
        open={fileModalOpen}
        onClose={() => setFileModalOpen(false)}
        sx={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          zIndex: 1400,
        }}
      >
        <ModalDialog
          layout="center"
          size="lg"
          sx={{
            width: '90vw',
            maxWidth: '1050px',
            height: '85vh',
            maxHeight: '850px',
            p: 2,
            display: 'flex',
            flexDirection: 'column',
            bgcolor: '#fff',
            borderRadius: 'md',
            boxShadow: 'lg',
          }}
        >
          {/* Modal Header */}
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              pb: 1.5,
              borderBottom: '1px solid #e0e0e0',
            }}
          >
            <Box sx={{ display: 'flex', flexDirection: 'column' }}>
              <Typography level="title-md" fontWeight="bold">
                Attached Documents - Academic Leave
              </Typography>
              <Typography level="body-xs" color="neutral">
                {selectedRowData?.em_name} ({selectedRowData?.em_no}) | From: {selectedRowData?.lvDate} To: {selectedRowData?.lvToDate}
              </Typography>
            </Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              {previewFile && (
                <>
                  <Button
                    size="sm"
                    variant="solid"
                    color="primary"
                    startDecorator={<FileDownloadIcon fontSize="small" />}
                    onClick={() => handleDownloadFile(previewFile, selectedRowData)}
                  >
                    Download
                  </Button>
                  <Button
                    size="sm"
                    variant="outlined"
                    color="neutral"
                    startDecorator={<OpenInNewIcon fontSize="small" />}
                    onClick={() => {
                      const url = getFileUrl(previewFile, selectedRowData)
                      if (url) window.open(url, '_blank')
                    }}
                  >
                    Open in New Tab
                  </Button>
                </>
              )}
              <ModalClose sx={{ position: 'static' }} onClick={() => setFileModalOpen(false)} />
            </Box>
          </Box>

          {/* Modal Content */}
          {filesLoading ? (
            <Box
              sx={{
                flex: 1,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                alignItems: 'center',
                gap: 1,
              }}
            >
              <CircularProgress size="md" />
              <Typography level="body-sm">Loading attached files...</Typography>
            </Box>
          ) : attachedFiles.length === 0 ? (
            <Box
              sx={{
                flex: 1,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                alignItems: 'center',
                gap: 1,
                p: 4,
              }}
            >
              <AttachFileIcon sx={{ fontSize: 48, color: '#bdbdbd' }} />
              <Typography level="title-sm" color="neutral">
                No attached files found for this academic leave request.
              </Typography>
            </Box>
          ) : (
            <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0, mt: 1 }}>
              {/* File selector chips if multiple files */}
              {attachedFiles.length > 1 && (
                <Box
                  sx={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    gap: 1,
                    mb: 1,
                    p: 0.5,
                    bgcolor: '#f8f9fa',
                    borderRadius: 'sm',
                  }}
                >
                  {attachedFiles.map((file, idx) => (
                    <Chip
                      key={idx}
                      variant={previewFile?.filename === file.filename ? 'solid' : 'outlined'}
                      color="primary"
                      size="sm"
                      startDecorator={getFileIcon(file.filename)}
                      endDecorator={
                        <Tooltip title="Download file" arrow placement="top">
                          <IconButton
                            size="xs"
                            variant="plain"
                            color={previewFile?.filename === file.filename ? 'neutral' : 'primary'}
                            onClick={(e) => {
                              e.stopPropagation()
                              handleDownloadFile(file, selectedRowData)
                            }}
                            sx={{ minWidth: 20, minHeight: 20, p: 0.2 }}
                          >
                            <FileDownloadIcon sx={{ fontSize: 16 }} />
                          </IconButton>
                        </Tooltip>
                      }
                      onClick={() => setPreviewFile(file)}
                      sx={{ cursor: 'pointer' }}
                    >
                      <Typography level="body-xs" noWrap sx={{ maxWidth: '180px' }}>
                        {file.filename}
                      </Typography>
                      {file.size > 0 && (
                        <Typography level="body-xs" sx={{ ml: 0.5, opacity: 0.8 }}>
                          ({formatFileSize(file.size)})
                        </Typography>
                      )}
                    </Chip>
                  ))}
                </Box>
              )}

              {/* Preview Viewer */}
              <Box
                sx={{
                  flex: 1,
                  minHeight: 0,
                  display: 'flex',
                  justifyContent: 'center',
                  alignItems: 'center',
                  bgcolor: '#f5f5f5',
                  borderRadius: 'sm',
                  overflow: 'hidden',
                }}
              >
                {previewFile && isPdf(previewFile.filename) ? (
                  <embed
                    src={getFileUrl(previewFile, selectedRowData)}
                    type="application/pdf"
                    width="100%"
                    height="100%"
                    style={{ border: 'none', minHeight: '500px' }}
                  />
                ) : previewFile && isImage(previewFile.filename) ? (
                  <Box
                    sx={{
                      width: '100%',
                      height: '100%',
                      display: 'flex',
                      justifyContent: 'center',
                      alignItems: 'center',
                      p: 1,
                      bgcolor: '#222',
                    }}
                  >
                    <img
                      src={getFileUrl(previewFile, selectedRowData)}
                      alt={previewFile?.filename}
                      style={{
                        maxWidth: '100%',
                        maxHeight: '100%',
                        objectFit: 'contain',
                        borderRadius: '4px',
                      }}
                    />
                  </Box>
                ) : (
                  <Box sx={{ p: 4, textAlign: 'center' }}>
                    <Typography level="title-md" sx={{ mb: 1 }}>
                      Preview not available for this file type ({previewFile?.filename}).
                    </Typography>
                    <Box sx={{ display: 'flex', gap: 1.5, justifyContent: 'center', mt: 2 }}>
                      <Button
                        variant="solid"
                        color="primary"
                        startDecorator={<FileDownloadIcon />}
                        onClick={() => handleDownloadFile(previewFile, selectedRowData)}
                      >
                        Download File
                      </Button>
                      <Button
                        variant="outlined"
                        color="neutral"
                        startDecorator={<OpenInNewIcon />}
                        onClick={() => {
                          const url = getFileUrl(previewFile, selectedRowData)
                          if (url) window.open(url, '_blank')
                        }}
                      >
                        Open in New Tab
                      </Button>
                    </Box>
                  </Box>
                )}
              </Box>
            </Box>
          )}
        </ModalDialog>
      </Modal>
    </CustomLayout>
  )
}

export default memo(LeaveReportDoctors)
