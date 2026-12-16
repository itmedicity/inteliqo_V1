import React, { memo, useCallback, useEffect, useRef, useState } from 'react'
import {
  Box,
  Button,
  Chip,
  CircularProgress,
  Divider,
  IconButton,
  Modal,
  ModalClose,
  ModalDialog,
  Tooltip,
  Typography,
} from '@mui/joy'
import { QRCodeSVG } from 'qrcode.react'
import QrCode2Icon from '@mui/icons-material/QrCode2'
import CloudUploadIcon from '@mui/icons-material/CloudUpload'
import RefreshIcon from '@mui/icons-material/Refresh'
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline'
import OpenInNewIcon from '@mui/icons-material/OpenInNew'
import ContentCopyIcon from '@mui/icons-material/ContentCopy'
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline'
import PictureAsPdfIcon from '@mui/icons-material/PictureAsPdf'
import ImageIcon from '@mui/icons-material/Image'
import InsertDriveFileIcon from '@mui/icons-material/InsertDriveFile'
import { axioslogin } from 'src/views/Axios/Axios'
import { errorNofity, succesNofity, warningNofity } from 'src/views/CommonCode/Commonfunc'
import { API_URL, QR_URL } from 'src/views/Constant/Static'
import { socket } from 'src/ws/socket'

const QRFileUploadModal = ({ open, setOpen, sessionId, onFilesUpdated }) => {
  const [files, setFiles] = useState([])
  const [loading, setLoading] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [copied, setCopied] = useState(false)
  const fileInputRef = useRef(null)

  // Construct mobile upload URL
  // const mobileUrl = `${window.location.protocol}//${window.location.host}/test/MobileFileUpload/${sessionId}`;
  const mobileUrl = `${QR_URL}/MobileFileUpload/${sessionId}`;

  // Fetch already uploaded files for this session
  const fetchUploadedFiles = useCallback(
    async (quiet = false) => {
      if (!sessionId) return
      if (!quiet) setLoading(true)
      try {
        const res = await axioslogin.get(`/DoctorsProcess/getDoctorUploadedFiles/${sessionId}`)
        const { success, data } = res.data
        if (success === 1 && Array.isArray(data)) {
          setFiles(data)
          if (onFilesUpdated) onFilesUpdated(data)
        }
      } catch (err) {
        console.error('Error fetching uploaded files:', err)
      } finally {
        if (!quiet) setLoading(false)
      }
    },
    [sessionId, onFilesUpdated],
  )

  // Listen for mobile and desktop file upload events
  useEffect(() => {
    if (!open || !sessionId) return

    const handleDoctorFilesUploaded = (response) => {
      if (response?.success === 1) {

        // Fetch updated files for this session
        fetchUploadedFiles(true)

        succesNofity('New files uploaded successfully')
      }
    }

    socket.on('doctorFilesUploaded', handleDoctorFilesUploaded)

    // Initial fetch when modal opens
    fetchUploadedFiles()

    return () => {
      socket.off('doctorFilesUploaded', handleDoctorFilesUploaded)
    }
  }, [open, sessionId, fetchUploadedFiles])

  // Poll for new mobile uploads while modal is open
  // useEffect(() => {
  //   if (!open || !sessionId) return
  //   fetchUploadedFiles()
  //   const interval = setInterval(() => {
  //     fetchUploadedFiles(true)
  //   }, 3000)
  //   return () => clearInterval(interval)
  // }, [open, sessionId, fetchUploadedFiles])

  // Desktop direct upload handler
  const handleDesktopUpload = async (e) => {
    const selectedFiles = e.target.files
    if (!selectedFiles || selectedFiles.length === 0) return

    setUploading(true)
    const formData = new FormData()
    formData.append('sessionId', sessionId)
    for (let i = 0; i < selectedFiles.length; i++) {
      formData.append('files', selectedFiles[i])
    }

    try {
      const res = await axioslogin.post('/DoctorsProcess/uploadDoctorFiles', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      const { success, message } = res.data
      if (success === 1) {
        succesNofity(message || 'Files uploaded successfully')
        fetchUploadedFiles()
      } else {
        errorNofity(message || 'Failed to upload files')
      }
    } catch (err) {
      errorNofity('Error uploading files from computer')
    } finally {
      setUploading(false)
      if (fileInputRef.current) fileInputRef.current.value = ''
    }
  }

  // Delete a specific file
  const handleDeleteFile = async (filename) => {
    try {
      const res = await axioslogin.delete(
        `/DoctorsProcess/deleteDoctorUploadedFile/${sessionId}/${encodeURIComponent(filename)}`,
      )
      const { success, message } = res.data
      if (success === 1) {
        succesNofity('File deleted')
        fetchUploadedFiles()
      } else {
        errorNofity(message || 'Failed to delete file')
      }
    } catch (err) {
      errorNofity('Error deleting file')
    }
  }

  // Copy mobile link to clipboard
  const handleCopyLink = () => {
    navigator.clipboard.writeText(mobileUrl)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const formatFileSize = (bytes) => {
    if (!bytes || bytes === 0) return '0 B'
    const k = 1024
    const sizes = ['B', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i]
  }

  const getFileIcon = (filename) => {
    const lower = filename.toLowerCase()
    if (lower.endsWith('.pdf')) {
      return <PictureAsPdfIcon sx={{ color: '#d32f2f' }} />
    } else if (lower.endsWith('.png') || lower.endsWith('.jpg') || lower.endsWith('.jpeg')) {
      return <ImageIcon sx={{ color: '#1976d2' }} />
    }
    return <InsertDriveFileIcon sx={{ color: '#757575' }} />
  }

  return (
    <Modal
      open={open}
      onClose={() => setOpen(false)}
      sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', p: 1 }}
    >
      <ModalDialog
        size="lg"
        sx={{
          width: { xs: '95vw', sm: '620px' },
          maxWidth: '640px',
          overflow: 'hidden',
          p: 2,
          borderRadius: 'md',
          boxShadow: 'lg',
          '&::-webkit-scrollbar': { display: 'none' },
          scrollbarWidth: 'none',
        }}
      >
        <ModalClose variant="outlined" sx={{ top: 10, right: 10 }} />

        {/* Title */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
          <QrCode2Icon color="primary" sx={{ fontSize: 24 }} />
          <Typography level="title-md" fontWeight="bold">
            Scan QR Code to Upload Documents
          </Typography>
        </Box>

        <Typography level="body-xs" color="neutral" sx={{ mb: 1 }}>
          Scan the QR code below using your mobile phone camera or QR scanner to capture photos or
          upload files directly.
        </Typography>

        <Divider />

        <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, gap: 2, my: 1.5 }}>
          {/* QR Code Container */}
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              p: 1.5,
              bgcolor: '#f9fbfd',
              border: '1px solid #e0e0e0',
              borderRadius: 'md',
              minWidth: '200px',
            }}
          >
            <Box
              sx={{
                p: 1,
                bgcolor: '#fff',
                borderRadius: 'sm',
                boxShadow: '0 1px 4px rgba(0,0,0,0.08)',
              }}
            >
              <QRCodeSVG value={mobileUrl} size={160} level="H" includeMargin={true} />
            </Box>

            <Typography
              level="body-xs"
              fontWeight="md"
              sx={{ mt: 1, textAlign: 'center', color: '#555' }}
            >
              Point your phone camera here
            </Typography>

            <Box sx={{ display: 'flex', gap: 1, mt: 1 }}>
              <Tooltip title={copied ? 'Copied!' : 'Copy Upload Link'} arrow>
                <IconButton
                  size="sm"
                  variant="outlined"
                  color={copied ? 'success' : 'neutral'}
                  onClick={handleCopyLink}
                >
                  {copied ? (
                    <CheckCircleOutlineIcon fontSize="small" />
                  ) : (
                    <ContentCopyIcon fontSize="small" />
                  )}
                </IconButton>
              </Tooltip>

              <Tooltip title="Open upload page in new tab" arrow>
                <IconButton
                  size="sm"
                  variant="outlined"
                  color="primary"
                  onClick={() => window.open(mobileUrl, '_blank')}
                >
                  <OpenInNewIcon fontSize="small" />
                </IconButton>
              </Tooltip>

              <Tooltip title="Fetch the Uploaded Files">
                <IconButton
                  size="sm"
                  variant="outlined"
                  color="primary"
                  onClick={fetchUploadedFiles}
                >
                  <RefreshIcon fontSize="small" />
                </IconButton>
              </Tooltip>
            </Box>
          </Box>

          {/* Right column: Desktop upload and uploaded files */}
          <Box sx={{ display: 'flex', flexDirection: 'column', flex: 1, minWidth: 0 }}>
            {/* Desktop Upload Option */}
            <Box sx={{ p: 1, bgcolor: '#f4f6f8', borderRadius: 'sm', mb: 1 }}>
              <Typography level="body-xs" fontWeight="bold" sx={{ mb: 0.5 }}>
                OR UPLOAD FROM THIS COMPUTER
              </Typography>
              <input
                type="file"
                multiple
                accept="image/*,application/pdf"
                ref={fileInputRef}
                style={{ display: 'none' }}
                onChange={handleDesktopUpload}
              />
              <Button
                variant="outlined"
                color="primary"
                size="sm"
                fullWidth
                loading={uploading}
                startDecorator={<CloudUploadIcon />}
                onClick={() => fileInputRef.current && fileInputRef.current.click()}
              >
                Choose Files from Computer
              </Button>
            </Box>

            {/* Uploaded Files Section */}
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                mb: 0.5,
              }}
            >
              <Typography level="title-sm" fontWeight="bold">
                Uploaded Files ({files.length})
              </Typography>
              <IconButton
                size="xs"
                variant="plain"
                color="neutral"
                onClick={() => fetchUploadedFiles()}
              >
                <RefreshIcon fontSize="small" />
              </IconButton>
            </Box>

            <Box
              sx={{
                flex: 1,
                height: '145px',
                maxHeight: '145px',
                overflowY: 'auto',
                border: '1px solid #e0e0e0',
                borderRadius: 'sm',
                p: 0.8,
                bgcolor: '#fff',
                '&::-webkit-scrollbar': { display: 'none' },
                scrollbarWidth: 'none',
              }}
            >
              {loading && files.length === 0 ? (
                <Box
                  sx={{
                    display: 'flex',
                    justifyContent: 'center',
                    alignItems: 'center',
                    height: '100%',
                  }}
                >
                  <CircularProgress size="sm" />
                </Box>
              ) : files.length === 0 ? (
                <Box
                  sx={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    height: '100%',
                    py: 1,
                  }}
                >
                  <Typography level="body-xs" color="neutral">
                    No files uploaded yet.
                  </Typography>
                  <Typography level="body-xs" color="neutral" sx={{ mt: 0.5 }}>
                    Scan QR code with mobile to start uploading.
                  </Typography>
                </Box>
              ) : (
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.8 }}>
                  {files.map((file, idx) => (
                    <Box
                      key={idx}
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        p: 0.6,
                        borderRadius: 'xs',
                        bgcolor: '#fafafa',
                        border: '1px solid #eee',
                      }}
                    >
                      <Box
                        sx={{ display: 'flex', alignItems: 'center', gap: 1, minWidth: 0, flex: 1 }}
                      >
                        {getFileIcon(file.filename)}
                        <Box sx={{ minWidth: 0, flex: 1 }}>
                          <Typography level="body-xs" fontWeight="md" noWrap title={file.filename}>
                            {file.filename}
                          </Typography>
                          <Typography level="body-xs" color="neutral">
                            {formatFileSize(file.size)}
                          </Typography>
                        </Box>
                      </Box>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                        <IconButton
                          size="xs"
                          variant="plain"
                          color="primary"
                          onClick={() => {
                            const viewUrl = `${API_URL}/DoctorsProcess/viewDoctorFile/${sessionId}/${encodeURIComponent(
                              file.filename,
                            )}`
                            window.open(viewUrl, '_blank')
                          }}
                        >
                          <OpenInNewIcon fontSize="small" />
                        </IconButton>
                        <IconButton
                          size="xs"
                          variant="plain"
                          color="danger"
                          onClick={() => handleDeleteFile(file.filename)}
                        >
                          <DeleteOutlineIcon fontSize="small" />
                        </IconButton>
                      </Box>
                    </Box>
                  ))}
                </Box>
              )}
            </Box>
          </Box>
        </Box>

        <Divider />

        <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1, mt: 1.5 }}>
          <Button variant="solid" color="primary" size="sm" onClick={() => setOpen(false)}>
            Done ({files.length} attached)
          </Button>
        </Box>
      </ModalDialog>
    </Modal>
  )
}

export default memo(QRFileUploadModal)
