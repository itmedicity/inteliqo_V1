import React, { memo, useCallback, useEffect, useRef, useState } from 'react'
import { useParams } from 'react-router-dom'
import {
  Alert,
  Box,
  Button,
  Card,
  CircularProgress,
  Divider,
  IconButton,
  Sheet,
  Typography
} from '@mui/joy'
import CameraAltIcon from '@mui/icons-material/CameraAlt'
import FolderOpenIcon from '@mui/icons-material/FolderOpen'
import CloudUploadIcon from '@mui/icons-material/CloudUpload'
import CheckCircleIcon from '@mui/icons-material/CheckCircle'
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline'
import PictureAsPdfIcon from '@mui/icons-material/PictureAsPdf'
import ImageIcon from '@mui/icons-material/Image'
import InsertDriveFileIcon from '@mui/icons-material/InsertDriveFile'
import LocalHospitalIcon from '@mui/icons-material/LocalHospital'
import axios from 'axios'
import { API_URL } from 'src/views/Constant/Static'

const MobileFileUpload = () => {
  const { sessionId } = useParams()
  const [selectedFiles, setSelectedFiles] = useState([])
  const [existingFiles, setExistingFiles] = useState([])
  const [uploading, setUploading] = useState(false)
  const [uploadSuccess, setUploadSuccess] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const [loadingExisting, setLoadingExisting] = useState(true)

  const cameraInputRef = useRef(null)
  const fileInputRef = useRef(null)

  // Fetch already uploaded files for this session
  const fetchExistingFiles = useCallback(async () => {
    if (!sessionId) return
    try {
      const res = await axios.get(`${API_URL}/DoctorsProcess/getDoctorUploadedFiles/${sessionId}`)
      const { success, data } = res.data
      if (success === 1 && Array.isArray(data)) {
        setExistingFiles(data)
      }
    } catch (err) {
      console.error('Failed to fetch existing files', err)
    } finally {
      setLoadingExisting(false)
    }
  }, [sessionId])

  useEffect(() => {
    fetchExistingFiles()
  }, [fetchExistingFiles])

  // Handle files selected from camera or gallery
  const handleFilesSelected = (e) => {
    const files = e.target.files
    if (!files || files.length === 0) return

    const newArr = []
    for (let i = 0; i < files.length; i++) {
      const file = files[i]
      const preview = file.type.startsWith('image/') ? URL.createObjectURL(file) : null
      newArr.push({
        file,
        name: file.name,
        size: file.size,
        type: file.type,
        preview
      })
    }

    setSelectedFiles((prev) => [...prev, ...newArr])
    setUploadSuccess(false)
    setErrorMessage('')
    e.target.value = ''
  }

  // Remove a selected file before uploading
  const handleRemoveSelected = (index) => {
    setSelectedFiles((prev) => {
      const updated = [...prev]
      if (updated[index]?.preview) {
        URL.revokeObjectURL(updated[index].preview)
      }
      updated.splice(index, 1)
      return updated
    })
  }

  // Upload all selected files
  const handleUpload = async () => {
    if (selectedFiles.length === 0) {
      setErrorMessage('Please select or capture at least one file to upload.')
      return
    }

    setUploading(true)
    setErrorMessage('')
    setUploadSuccess(false)

    try {
      const formData = new FormData()
      formData.append('sessionId', sessionId)
      selectedFiles.forEach((item) => {
        formData.append('files', item.file)
      })

      const res = await axios.post(`${API_URL}/DoctorsProcess/uploadDoctorFiles`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      })

      const { success, message } = res.data
      if (success === 1) {
        setUploadSuccess(true)
        setSelectedFiles([])
        fetchExistingFiles()
      } else {
        setErrorMessage(message || 'Failed to upload files.')
      }
    } catch (err) {
      console.error('Upload error:', err)
      setErrorMessage('Network error while uploading. Please check connection and try again.')
    } finally {
      setUploading(false)
    }
  }

  // Delete an existing uploaded file
  const handleDeleteExisting = async (filename) => {
    try {
      const res = await axios.delete(
        `${API_URL}/DoctorsProcess/deleteDoctorUploadedFile/${sessionId}/${encodeURIComponent(filename)}`
      )
      if (res.data?.success === 1) {
        fetchExistingFiles()
      }
    } catch (err) {
      console.error('Delete error', err)
    }
  }

  const formatFileSize = (bytes) => {
    if (!bytes || bytes === 0) return '0 B'
    const k = 1024
    const sizes = ['B', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i]
  }

  return (
    <Box
      sx={{
        minHeight: '100vh',
        bgcolor: '#f0f4f8',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        p: { xs: 1.5, sm: 3 }
      }}
    >
      <Sheet
        variant="outlined"
        sx={{
          width: '100%',
          maxWidth: '520px',
          borderRadius: 'lg',
          boxShadow: 'md',
          bgcolor: '#fff',
          overflow: 'hidden'
        }}
      >
        {/* Top Header */}
        <Box
          sx={{
            bgcolor: '#1976d2',
            color: '#fff',
            p: 2,
            display: 'flex',
            alignItems: 'center',
            gap: 1.5
          }}
        >
          <LocalHospitalIcon sx={{ fontSize: 32 }} />
          <Box>
            <Typography level="title-md" textColor="#fff" fontWeight="bold">
              Doctor Document Upload
            </Typography>
            <Typography level="body-xs" textColor="#e3f2fd">
              Inteliqo HMS Document Upload Portal
            </Typography>
          </Box>
        </Box>

        <Box sx={{ p: 2 }}>
          {/* Instructions */}
          <Alert color="primary" variant="soft" sx={{ mb: 2 }}>
            <Box>
              <Typography level="body-xs" fontWeight="bold">
                Scan & Upload Session Active
              </Typography>
              <Typography level="body-xs">
                Upload your certificates, hall tickets, or leave proof documents. They will automatically link to your leave request on the computer.
              </Typography>
            </Box>
          </Alert>

          {/* Success Banner */}
          {uploadSuccess && (
            <Alert color="success" variant="solid" startDecorator={<CheckCircleIcon />} sx={{ mb: 2 }}>
              <Box>
                <Typography level="body-sm" fontWeight="bold" textColor="#fff">
                  Upload Complete!
                </Typography>
                <Typography level="body-xs" textColor="#fff">
                  Your files have been saved. You will see them appear on your computer screen.
                </Typography>
              </Box>
            </Alert>
          )}

          {/* Error Banner */}
          {errorMessage && (
            <Alert color="danger" variant="soft" sx={{ mb: 2 }}>
              {errorMessage}
            </Alert>
          )}

          {/* Capture / Select Buttons */}
          <Typography level="body-sm" fontWeight="bold" sx={{ mb: 1.5 }}>
            Select Files to Upload:
          </Typography>

          {/* Hidden inputs */}
          <input
            type="file"
            accept="image/*"
            capture="environment"
            ref={cameraInputRef}
            style={{ display: 'none' }}
            onChange={handleFilesSelected}
          />
          <input
            type="file"
            multiple
            accept="image/*,application/pdf"
            ref={fileInputRef}
            style={{ display: 'none' }}
            onChange={handleFilesSelected}
          />

          <Box sx={{ display: 'flex', gap: 1.5, mb: 2.5 }}>
            <Button
              variant="solid"
              color="primary"
              size="lg"
              fullWidth
              startDecorator={<CameraAltIcon />}
              onClick={() => cameraInputRef.current && cameraInputRef.current.click()}
              sx={{ py: 1.8, fontSize: '0.95rem' }}
            >
              Take Photo
            </Button>

            <Button
              variant="outlined"
              color="primary"
              size="lg"
              fullWidth
              startDecorator={<FolderOpenIcon />}
              onClick={() => fileInputRef.current && fileInputRef.current.click()}
              sx={{ py: 1.8, fontSize: '0.95rem' }}
            >
              Browse Files
            </Button>
          </Box>

          {/* Selected Files Preview List */}
          {selectedFiles.length > 0 && (
            <Box sx={{ mb: 2.5 }}>
              <Typography level="title-sm" fontWeight="bold" sx={{ mb: 1 }}>
                Ready to Upload ({selectedFiles.length})
              </Typography>

              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                {selectedFiles.map((item, index) => (
                  <Card
                    key={index}
                    variant="outlined"
                    sx={{
                      display: 'flex',
                      flexDirection: 'row',
                      alignItems: 'center',
                      p: 1,
                      gap: 1.5,
                      bgcolor: '#fafafa'
                    }}
                  >
                    {item.preview ? (
                      <Box
                        component="img"
                        src={item.preview}
                        alt="preview"
                        sx={{
                          width: 48,
                          height: 48,
                          objectFit: 'cover',
                          borderRadius: 'xs',
                          border: '1px solid #ddd'
                        }}
                      />
                    ) : item.type === 'application/pdf' ? (
                      <PictureAsPdfIcon sx={{ fontSize: 40, color: '#d32f2f' }} />
                    ) : (
                      <InsertDriveFileIcon sx={{ fontSize: 40, color: '#757575' }} />
                    )}

                    <Box sx={{ flex: 1, minWidth: 0 }}>
                      <Typography level="body-sm" fontWeight="md" noWrap>
                        {item.name}
                      </Typography>
                      <Typography level="body-xs" color="neutral">
                        {formatFileSize(item.size)}
                      </Typography>
                    </Box>

                    <IconButton
                      size="sm"
                      variant="plain"
                      color="danger"
                      onClick={() => handleRemoveSelected(index)}
                    >
                      <DeleteOutlineIcon />
                    </IconButton>
                  </Card>
                ))}
              </Box>

              <Button
                variant="solid"
                color="success"
                size="lg"
                fullWidth
                loading={uploading}
                startDecorator={<CloudUploadIcon />}
                onClick={handleUpload}
                sx={{ mt: 2, py: 1.5 }}
              >
                Upload {selectedFiles.length} File{selectedFiles.length > 1 ? 's' : ''} Now
              </Button>
            </Box>
          )}

          <Divider sx={{ my: 2 }} />

          {/* Already Uploaded Files Section */}
          <Typography level="title-sm" fontWeight="bold" sx={{ mb: 1 }}>
            Uploaded Documents ({existingFiles.length})
          </Typography>

          {loadingExisting ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', p: 3 }}>
              <CircularProgress size="sm" />
            </Box>
          ) : existingFiles.length === 0 ? (
            <Typography level="body-xs" color="neutral" sx={{ textAlign: 'center', py: 2 }}>
              No documents uploaded yet. Use the buttons above to add documents.
            </Typography>
          ) : (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
              {existingFiles.map((file, idx) => (
                <Card
                  key={idx}
                  variant="outlined"
                  sx={{
                    display: 'flex',
                    flexDirection: 'row',
                    alignItems: 'center',
                    p: 1,
                    gap: 1.5,
                    bgcolor: '#f9fbe7',
                    border: '1px solid #dce775'
                  }}
                >
                  {file.filename.toLowerCase().endsWith('.pdf') ? (
                    <PictureAsPdfIcon sx={{ fontSize: 36, color: '#d32f2f' }} />
                  ) : file.filename.match(/\.(jpeg|jpg|png)$/i) ? (
                    <ImageIcon sx={{ fontSize: 36, color: '#1976d2' }} />
                  ) : (
                    <InsertDriveFileIcon sx={{ fontSize: 36, color: '#757575' }} />
                  )}

                  <Box sx={{ flex: 1, minWidth: 0 }}>
                    <Typography level="body-xs" fontWeight="bold" noWrap>
                      {file.filename}
                    </Typography>
                    <Typography level="body-xs" color="neutral">
                      {formatFileSize(file.size)} • Uploaded
                    </Typography>
                  </Box>

                  <IconButton
                    size="sm"
                    variant="plain"
                    color="danger"
                    onClick={() => handleDeleteExisting(file.filename)}
                  >
                    <DeleteOutlineIcon fontSize="small" />
                  </IconButton>
                </Card>
              ))}
            </Box>
          )}
        </Box>
      </Sheet>
    </Box>
  )
}

export default memo(MobileFileUpload)
