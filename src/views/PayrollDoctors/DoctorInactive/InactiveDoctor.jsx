import React, { Fragment, useState, useEffect, memo, useCallback } from 'react'
import { warningNofity } from 'src/views/CommonCode/Commonfunc'
import { axioslogin } from 'src/views/Axios/Axios'
import CustomLayout from 'src/views/Component/MuiCustomComponent/CustomLayout'
import { ToastContainer } from 'react-toastify'
import { Box, IconButton, Paper, Tooltip } from '@mui/material'
import { Button, CssVarsProvider } from '@mui/joy'
import CommonAgGrid from 'src/views/Component/CommonAgGrid'
import RemarkModal from 'src/views/Resignation/EmployeeInactiveHR/RemarkModal'
import ToggleOffOutlinedIcon from '@mui/icons-material/ToggleOffOutlined'
import { screenInnerHeight } from 'src/views/Constant/Constant'
import PersonSearchIcon from '@mui/icons-material/PersonSearch'
import JoyBranchSelect from 'src/views/MuiComponents/JoyComponent/JoyBranchSelect'
import DoctorDepartment from '../DoctorDutyplan/Components/DoctorDepartment'
import DoctorDepartmentSection from '../DoctorDutyplan/Components/DoctorDepartmentSection'

const InactiveDoctor = () => {
  const [count, setCount] = useState(0)
  const [branch, setBranch] = useState(0)
  const [dept, setDept] = useState(0)
  const [deptSect, setDeptSect] = useState(0)
  const [empData, setEmpData] = useState([])
  const [flag, setFlag] = useState(false)
  const [details, setDetails] = useState([])
  const [dueDepartment, setDueDepartment] = useState([])
  const [hasSearched, setHasSearched] = useState(false)

  useEffect(() => {
    setDeptSect(0)
  }, [dept])

  const fetchDoctorsList = useCallback(async () => {
    const useBranchFilter = branch !== 0
    const endpoint = useBranchFilter ? '/empmast/docyors/list' : '/empmast/doctors/bysection'
    const postData = useBranchFilter
      ? { branch_slno: branch, dept_id: dept, sect_id: deptSect }
      : { dept_id: dept, sect_id: deptSect }

    const result = await axioslogin.post(endpoint, postData)
    const { success, data } = result.data
    if (success === 1 && Array.isArray(data) && data.length > 0) {
      const normalized = data.map((row) => ({
        ...row,
        em_name: row.em_name ?? row.emp_name ?? '',
        dept_id: row.dept_id ?? dept,
        sect_id: row.sect_id ?? deptSect,
      }))
      setEmpData(normalized)
    } else {
      setEmpData([])
      warningNofity('There is No Doctors In This Department And Department Section')
    }
  }, [branch, dept, deptSect])

  useEffect(() => {
    if (hasSearched && count !== 0 && dept !== 0 && deptSect !== 0) {
      fetchDoctorsList()
    }
  }, [count, hasSearched, dept, deptSect, fetchDoctorsList])

  const getDoctorDetails = useCallback(async () => {
    if (dept === 0 || deptSect === 0) {
      warningNofity('Please Select Department and Department Section')
      return
    }

    setHasSearched(true)
    await fetchDoctorsList()

    const postDeptData = {
      dept_id: dept,
      sect_id: deptSect,
    }
    const results = await axioslogin.post('/Duedepartment/duedept', postDeptData)
    const { success1, data1 } = results.data
    if (success1 === 1 && data1?.length > 0) {
      const { due_dept_code } = data1[0]
      const duedepartment = JSON.parse(due_dept_code)
      setDueDepartment(duedepartment)
    } else {
      setDueDepartment([])
    }
  }, [dept, deptSect, fetchDoctorsList])

  const InactiveDoc = useCallback((params) => {
    const selected = params.api.getSelectedRows()
    const target = selected?.length > 0 ? selected : [params.data]
    setDetails(target)
    setFlag(true)
  }, [])

  const [column] = useState([
    { headerName: 'Emp ID', field: 'em_no', filter: true },
    { headerName: 'Doctor Name', field: 'em_name', filter: true },
    { headerName: 'Designation', field: 'desg_name', filter: true },
    { headerName: 'Date of Join', field: 'em_doj', filter: true },
    {
      headerName: 'Action',
      cellRenderer: (params) => (
        <Fragment>
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'left',
              alignItems: 'center',
            }}
          >
            <Tooltip
              title="Click Here to Inactive the Selected Doctor"
              followCursor
              placement="top"
              arrow
            >
              <IconButton onClick={() => InactiveDoc(params)} sx={{ p: 0, fontSize: 30 }}>
                <ToggleOffOutlinedIcon color="error" fontSize="inherit" />
              </IconButton>
            </Tooltip>
          </Box>
        </Fragment>
      ),
    },
  ])

  return (
    <CustomLayout title="Doctor Inactive" displayClose={true}>
      <ToastContainer />
      <Box sx={{ display: 'flex', flexDirection: 'column', width: '100%', m: 1 }}>
     
          <Paper
            variant="outlined"
            sx={{ width: '100%', p: 0.5, display: 'flex', flexDirection: 'row' }}
          >
            <Box sx={{ flex: 1, mt: 0.5, px: 0.3 }}>
              <JoyBranchSelect value={branch} setValue={setBranch} />
            </Box>
            <Box sx={{ flex: 1, mt: 0.5, px: 0.3 }}>
              <DoctorDepartment value={dept} setValue={setDept} />
            </Box>
            <Box sx={{ flex: 1, mt: 0.5, px: 0.3 }}>
              <DoctorDepartmentSection dept={dept} value={deptSect} setValue={setDeptSect} />
            </Box>
            <Box sx={{ mt: 0.5, px: 0.3 }}>
              <Button
                aria-label="Search Doctors"
                variant="outlined"
                color="primary"
                onClick={getDoctorDetails}
                endDecorator={<Box>Search</Box>}
              >
                <PersonSearchIcon />
              </Button>
            </Box>
          </Paper>
        <Paper square sx={{ pt: 1, mt: 0.5, display: 'flex', flexDirection: 'column' }}>
          <CommonAgGrid
            columnDefs={column}
            tableData={empData}
            sx={{
              height: screenInnerHeight - 200,
              width: '100%',
            }}
            rowHeight={30}
            headerHeight={30}
          />
        </Paper>
          <RemarkModal
            open={flag}
            setOpen={setFlag}
            data={details}
            setCount={setCount}
            dueDepartment={dueDepartment}
          />
      </Box>
    </CustomLayout>
  )
}

export default memo(InactiveDoctor)
