import React, { memo, useState, useEffect } from 'react'
import Modal from '@mui/joy/Modal'
import {
  Button,
  ModalClose,
  ModalDialog,
  Textarea,
  Typography,
  Box,
  Avatar,
  Chip,
  CircularProgress,
  Tooltip,
  IconButton,
} from '@mui/joy'
import { format, eachDayOfInterval } from 'date-fns'
import { employeeIdNumber } from 'src/views/Constant/Constant'
import CustomBackDrop from 'src/views/Component/MuiCustomComponent/CustomBackDrop'
import { errorNofity, infoNofity, succesNofity } from 'src/views/CommonCode/Commonfunc'
import { axioslogin } from 'src/views/Axios/Axios'
import { API_URL } from 'src/views/Constant/Static'
import PictureAsPdfIcon from '@mui/icons-material/PictureAsPdf'
import ImageIcon from '@mui/icons-material/Image'
import InsertDriveFileIcon from '@mui/icons-material/InsertDriveFile'
import VisibilityIcon from '@mui/icons-material/Visibility'
import OpenInNewIcon from '@mui/icons-material/OpenInNew'
import AttachFileIcon from '@mui/icons-material/AttachFile'

const AccademicApproval = ({ open, setOpen, accData, setCount }) => {
  const [remark, setRemark] = useState('')
  const [openBkDrop, setOpenBkDrop] = useState(false)
  const [attachedFiles, setAttachedFiles] = useState([])
  const [filesLoading, setFilesLoading] = useState(false)
  const [previewFile, setPreviewFile] = useState(null)
  const [previewOpen, setPreviewOpen] = useState(false)

  // Fetch attached files whenever modal opens or leave_slno changes
  useEffect(() => {
    const fetchAttachedFiles = async () => {
      if (!open || !accData?.leave_slno) {
        setAttachedFiles([])
        return
      }
      setFilesLoading(true)
      try {
        const res = await axioslogin.get(
          `/DoctorsProcess/getDoctorUploadedFiles/${accData.leave_slno}?em_no=${accData.em_no || ''}`,
        )
        const { success, data } = res.data
        if (success === 1 && Array.isArray(data)) {
          setAttachedFiles(data)
        } else {
          setAttachedFiles([])
        }
      } catch (err) {
        console.error('Error fetching attached files:', err)
        setAttachedFiles([])
      } finally {
        setFilesLoading(false)
      }
    }

    fetchAttachedFiles()
  }, [open, accData?.leave_slno, accData?.em_no])

  const handleRequest = async (status) => {
    setOpenBkDrop(true)

    if (!remark?.trim()) {
      setOpenBkDrop(false)
      infoNofity('Please Add Remarks!')
      return
    }

    try {
      const commonData = {
        leave_slno: accData?.leave_slno,
        remark,
        date: format(new Date(), 'yyyy-MM-dd HH:mm:ss'),
        emid: employeeIdNumber(),
      }

      let url
      let requestData

      if (accData?.approvalType === 1) {
        url = '/DoctorsProcess/hodAcc/status'

        requestData = {
          hod_approval_status: status,
          hod_approval_comment: commonData.remark,
          hod_approval_date: commonData.date,
          hod_emid: commonData.emid,
          leave_slno: commonData.leave_slno,
        }
      } else if (accData?.approvalType === 2) {
        url = '/DoctorsProcess/dmsAcc/status'

        requestData = {
          dms_approval_status: status,
          dms_approval_comment: commonData.remark,
          dms_approval_date: commonData.date,
          dms_emid: commonData.emid,
          leave_slno: commonData.leave_slno,
        }
      } else if (accData?.approvalType === 3) {
        requestData = {
          ms_approval_status: status,
          ms_approval_comment: commonData.remark,
          ms_approval_date: commonData.date,
          ms_emid: commonData.emid,
          leave_slno: commonData.leave_slno,
        }

        if (status === 1) {
          const dateDifference = eachDayOfInterval({
            start: new Date(accData?.leave_fromdate),
            end: new Date(accData?.leave_todate),
          })

          const leaveDoctormast = dateDifference.map((date) => ({
            date: format(date, 'yyyy-MM-dd'),
            lvereq_desc: 'EML',
            duty_desc: 'EML',
            em_no: accData?.em_no,
          }))

          requestData = {
            punchmastLeave: leaveDoctormast,
            tableLeave: requestData,
          }

          url = '/DoctorsProcess/msAcc/approve'
        } else {
          url = '/DoctorsProcess/msAcc/reject'
        }
      }

      if (!url) return

      const { data } = await axioslogin.patch(url, requestData)
      const { message, success } = data

      setOpenBkDrop(false)
      setOpen(false)
      setCount(Math.random())

      success === 1 ? succesNofity(message) : errorNofity(message)
    } catch (error) {
      setOpenBkDrop(false)
      errorNofity('Something went wrong')
    }
  }

  const handleApproverequest = () => handleRequest(1)
  const handleRejectRequest = () => handleRequest(2)

  const close = async () => {
    setOpen(false)
    setOpenBkDrop(false)
    setPreviewOpen(false)
  }

  // Format file size helper
  const formatFileSize = (bytes) => {
    if (!bytes || bytes === 0) return ''
    const k = 1024
    const sizes = ['B', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`
  }

  // File type detection helpers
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

  const getFileUrl = (file) => {
    if (!file) return ''
    if (file.url) {
      return `${API_URL}${file.url}`
    }
    const cleanSessionId = file.sessionId || accData?.leave_slno
    return `${API_URL}/DoctorsProcess/viewDoctorFile/${cleanSessionId}/${encodeURIComponent(file.filename)}`
  }

  const cleanReason = accData?.leave_reason
    ? accData.leave_reason.replace(/\s*\[Attached Files:[^\]]*\]/i, '').trim() || accData.leave_reason
    : 'NIL'

  return (
    <>
      <CustomBackDrop
        open={openBkDrop}
        text="Please wait !. Leave Detailed information Updation In Process"
      />

      {/* Main Approval Modal */}
      <Modal
        aria-labelledby="modal-title"
        aria-describedby="modal-desc"
        open={open}
        onClose={close}
        sx={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
        }}
      >
        <ModalDialog size="lg" sx={{ p: 0, minWidth: '550px', maxWidth: '650px' }}>
          <ModalClose
            sx={{
              top: 'calc(-1/4 * var(--IconButton-size))',
              right: 'calc(-1/4 * var(--IconButton-size))',
              boxShadow: '0 2px 12px 0 rgba(0 0 0 / 0.2)',
              borderRadius: '50%',
              bgcolor: 'background.body',
            }}
          />
          <Box
            sx={{
              p: 1,
              width: '100%',
              display: 'flex',
              borderRadius: 0,
              flex: 1,
              bgcolor: '#E0FBE2',
            }}
          >
            <Box sx={{ flex: 1, width: '100%' }}>
              <Typography sx={{ fontWeight: 600 }}>
                {accData?.approvalType === 1
                  ? 'HOD APPROVAL'
                  : accData?.approvalType === 2
                  ? 'DMS APPROVAL'
                  : accData?.approvalType === 3
                  ? 'MS approval'
                  : 'NIL'}
              </Typography>
            </Box>
          </Box>
          <Box sx={{ display: 'flex', p: 1 }}>
            <Box
              sx={{
                display: 'flex',
                justifyContent: 'end',
                alignItems: 'center',
                pr: 2,
                '--Avatar-size': '60px',
                '--Avatar-ringSize': '8px',
              }}
            >
              <Avatar src="" size="sm" />
            </Box>

            <Box sx={{ display: 'flex', flexDirection: 'column', justifyContent: 'flex-end' }}>
              <Box sx={{ display: 'flex' }}>
                <Box sx={{ display: 'flex', flexDirection: 'row', gap: 2 }}>
                  <Typography level="title-lg">{accData?.em_name}</Typography>
                  <Typography level="title-lg">Employee No # {accData?.em_no}</Typography>
                </Box>
              </Box>
              <Box
                sx={{
                  display: 'flex',
                  flexDirection: 'row',
                  flexWrap: 'wrap',
                  alignItems: 'center',
                }}
              >
                <Typography level="body-sm" fontFamily="monospace">
                  Department Section
                </Typography>
                <Typography
                  level="body-sm"
                  color="primary"
                  variant="plain"
                  noWrap
                  sx={{ mx: 0.5 }}
                >
                  {accData?.sect_name}
                </Typography>
              </Box>
            </Box>
          </Box>
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              px: 1,
              borderBlockStyle: 'outset',
              flexDirection: 'column',
              gap: 0.5,
              py: 0.5,
            }}
          >
            <Box sx={{ flex: 1, display: 'flex', width: '100%' }}>
              <Box sx={{ flex: 1 }}>
                <Typography fontSize="sm" fontWeight="lg">
                  Request Date
                </Typography>
              </Box>
              <Box sx={{ flex: 1 }}>
                <Typography fontSize="sm" fontWeight="lg" sx={{ flex: 1, pl: 2 }}>
                  :{accData?.requestDate}
                </Typography>
              </Box>
            </Box>

            <Box sx={{ flex: 1, display: 'flex', width: '100%' }}>
              <Box
                sx={{
                  display: 'flex',
                  flexDirection: 'row',
                  justifyContent: 'space-between',
                  flex: 1,
                }}
              >
                <Typography fontSize="sm" fontWeight="lg">
                  Leave From Date
                </Typography>
              </Box>
              <Box
                sx={{
                  display: 'flex',
                  flexDirection: 'row',
                  justifyContent: 'space-between',
                  flex: 1,
                }}
              >
                <Typography fontSize="sm" fontWeight="lg" sx={{ flex: 1, pl: 2 }}>
                  :{accData?.leaveFrom}
                </Typography>
              </Box>
            </Box>

            <Box sx={{ flex: 1, display: 'flex', width: '100%' }}>
              <Box
                sx={{
                  display: 'flex',
                  flexDirection: 'row',
                  justifyContent: 'space-between',
                  flex: 1,
                }}
              >
                <Typography fontSize="sm" fontWeight="lg">
                  Leave To Date
                </Typography>
              </Box>
              <Box
                sx={{
                  display: 'flex',
                  flexDirection: 'row',
                  justifyContent: 'space-between',
                  flex: 1,
                }}
              >
                <Typography fontSize="sm" fontWeight="lg" sx={{ flex: 1, pl: 2 }}>
                  :{accData?.leaveTo}
                </Typography>
              </Box>
            </Box>

            <Box sx={{ flex: 1, display: 'flex', width: '100%' }}>
              <Box
                sx={{
                  display: 'flex',
                  flexDirection: 'row',
                  justifyContent: 'space-between',
                  flex: 1,
                }}
              >
                <Typography fontSize="sm" fontWeight="lg">
                  Leave Reason
                </Typography>
              </Box>
              <Box
                sx={{
                  display: 'flex',
                  flexDirection: 'row',
                  justifyContent: 'space-between',
                  flex: 1,
                }}
              >
                <Typography fontSize="sm" fontWeight="lg" sx={{ flex: 1, pl: 2 }}>
                  :{cleanReason}
                </Typography>
              </Box>
            </Box>

            {/* Attached Files Section */}
            <Box sx={{ flex: 1, display: 'flex', width: '100%', py: 0.5, alignItems: 'flex-start' }}>
              <Box
                sx={{
                  display: 'flex',
                  flexDirection: 'row',
                  justifyContent: 'space-between',
                  flex: 1,
                }}
              >
                <Typography
                  fontSize="sm"
                  fontWeight="lg"
                  sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}
                >
                  <AttachFileIcon fontSize="small" sx={{ color: '#1976d2' }} />
                  Attached Files
                </Typography>
              </Box>
              <Box
                sx={{
                  flex: 1,
                  pl: 2,
                  display: 'flex',
                  flexDirection: 'row',
                  flexWrap: 'wrap',
                  gap: 0.8,
                  alignItems: 'center',
                }}
              >
                {filesLoading ? (
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <CircularProgress size="sm" />
                    <Typography level="body-xs">Loading files...</Typography>
                  </Box>
                ) : attachedFiles.length > 0 ? (
                  attachedFiles.map((file, idx) => (
                    <Chip
                      key={idx}
                      variant="soft"
                      color="primary"
                      size="sm"
                      startDecorator={getFileIcon(file.filename)}
                      endDecorator={
                        <Tooltip title="Preview / Open document" arrow>
                          <IconButton
                            size="xs"
                            variant="plain"
                            color="primary"
                            onClick={(e) => {
                              e.stopPropagation()
                              setPreviewFile(file)
                              setPreviewOpen(true)
                            }}
                          >
                            <VisibilityIcon sx={{ fontSize: '15px' }} />
                          </IconButton>
                        </Tooltip>
                      }
                      sx={{
                        cursor: 'pointer',
                        py: 0.4,
                        px: 0.8,
                        '&:hover': { bgcolor: '#e3f2fd' },
                      }}
                      onClick={() => {
                        setPreviewFile(file)
                        setPreviewOpen(true)
                      }}
                    >
                      <Typography
                        level="body-xs"
                        fontWeight="md"
                        noWrap
                        sx={{ maxWidth: '140px' }}
                      >
                        {file.filename}
                      </Typography>
                      {file.size > 0 && (
                        <Typography
                          level="body-xs"
                          color="neutral"
                          sx={{ fontSize: '10px', ml: 0.5 }}
                        >
                          ({formatFileSize(file.size)})
                        </Typography>
                      )}
                    </Chip>
                  ))
                ) : (
                  <Typography fontSize="sm" color="neutral" sx={{ fontStyle: 'italic' }}>
                    :No files attached
                  </Typography>
                )}
              </Box>
            </Box>

            {accData?.approvalType === 1 ? null : (
              <Box sx={{ flex: 1, display: 'flex', width: '100%' }}>
                <Box
                  sx={{
                    display: 'flex',
                    flexDirection: 'row',
                    justifyContent: 'space-between',
                    flex: 1,
                  }}
                >
                  <Typography fontSize="sm" fontWeight="lg">
                    HOD Comment
                  </Typography>
                </Box>
                <Box
                  sx={{
                    display: 'flex',
                    flexDirection: 'row',
                    justifyContent: 'space-between',
                    flex: 1,
                  }}
                >
                  <Typography fontSize="sm" fontWeight="lg" sx={{ flex: 1, pl: 2 }}>
                    :{accData?.hod_approval_comment === null ? 'NIL' : accData?.hod_approval_comment}
                  </Typography>
                </Box>
              </Box>
            )}

            {accData?.approvalType === 2 ? null : (
              <Box sx={{ flex: 1, display: 'flex', width: '100%' }}>
                <Box
                  sx={{
                    display: 'flex',
                    flexDirection: 'row',
                    justifyContent: 'space-between',
                    flex: 1,
                  }}
                >
                  <Typography fontSize="sm" fontWeight="lg">
                    DMS Comment
                  </Typography>
                </Box>
                <Box
                  sx={{
                    display: 'flex',
                    flexDirection: 'row',
                    justifyContent: 'space-between',
                    flex: 1,
                  }}
                >
                  <Typography fontSize="sm" fontWeight="lg" sx={{ flex: 1, pl: 2 }}>
                    :{accData?.dms_approval_comment === null ? 'NIL' : accData?.dms_approval_comment}
                  </Typography>
                </Box>
              </Box>
            )}
          </Box>

          <Box sx={{ p: 1 }}>
            <Textarea
              name="Outlined"
              placeholder="Reason For Cancel The Request here…"
              variant="outlined"
              onChange={(e) => setRemark(e.target.value)}
            />
            <Box
              sx={{
                display: 'flex',
                gap: 1,
                justifyContent: 'space-between',
                px: 2,
                py: 2,
                mb: 1,
              }}
            >
              <Button variant="solid" color="success" onClick={handleApproverequest}>
                Approve
              </Button>
              <Button variant="solid" color="danger" onClick={handleRejectRequest}>
                Reject
              </Button>
            </Box>
          </Box>
        </ModalDialog>
      </Modal>

      {/* Attached File Preview Modal */}
      <Modal
        open={previewOpen}
        onClose={() => setPreviewOpen(false)}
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
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              pb: 1.5,
              borderBottom: '1px solid #e0e0e0',
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, minWidth: 0, flex: 1 }}>
              {getFileIcon(previewFile?.filename)}
              <Typography level="title-md" fontWeight="bold" noWrap sx={{ maxWidth: '600px' }}>
                {previewFile?.filename}
              </Typography>
              {previewFile?.size > 0 && (
                <Typography level="body-xs" color="neutral">
                  ({formatFileSize(previewFile.size)})
                </Typography>
              )}
            </Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Button
                size="sm"
                variant="outlined"
                color="primary"
                startDecorator={<OpenInNewIcon fontSize="small" />}
                onClick={() => {
                  const url = getFileUrl(previewFile)
                  if (url) window.open(url, '_blank')
                }}
              >
                Open in New Tab
              </Button>
              <ModalClose sx={{ position: 'static' }} onClick={() => setPreviewOpen(false)} />
            </Box>
          </Box>

          <Box
            sx={{
              flex: 1,
              minHeight: 0,
              mt: 1.5,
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
                src={getFileUrl(previewFile)}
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
                  src={getFileUrl(previewFile)}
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
                  Preview not available for this file type.
                </Typography>
                <Typography level="body-sm" color="neutral" sx={{ mb: 2 }}>
                  Please click below to download or view the file in a new tab.
                </Typography>
                <Button
                  variant="solid"
                  color="primary"
                  startDecorator={<OpenInNewIcon />}
                  onClick={() => {
                    const url = getFileUrl(previewFile)
                    if (url) window.open(url, '_blank')
                  }}
                >
                  Open / Download File
                </Button>
              </Box>
            )}
          </Box>
        </ModalDialog>
      </Modal>
    </>
  )
}

export default memo(AccademicApproval)
