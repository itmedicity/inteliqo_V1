import { Box, Button, Tooltip } from '@mui/joy'
import React, { lazy, memo, useEffect, useState } from 'react'
import CustomLayout from 'src/views/Component/MuiCustomComponent/CustomLayout'
import DoctorDepartmentSection from '../DoctorDutyplan/Components/DoctorDepartmentSection'
import EmployeeRightsDepartment from '../DoctorDutyplan/Components/EmployeeRightsDepartment'
import SectionBasedDoctors from '../DoctorDutyplan/Components/SectionBasedDoctors'
import RefreshIcon from '@mui/icons-material/Refresh'
import AddCircleOutlineIcon from '@mui/icons-material/AddCircleOutline'
import { useDispatch, useSelector } from 'react-redux';
import {
    getEmployeeInformation,
    getCreditedCasualLeave, getCreitedCommonLeave,
} from 'src/redux/actions/LeaveReqst.action';
import { setCommonSetting } from 'src/redux/actions/Common.Action';
import { axioslogin } from 'src/views/Axios/Axios';
import { warningNofity } from 'src/views/CommonCode/Commonfunc'
import DoctorLeaveTypeSelect from './LeaveComponents/DoctorLeaveTypeSelect'

const COFFSelectComponent = lazy(() => import('./COFFSelectComponent'))
const LeaveSelectComponent = lazy(() => import('./LeaveSelectComponent'))
const ExaminLeave = lazy(() => import('./ExaminationLeave'))

const LeaveRequest = () => {
    const dispatch = useDispatch()
    const commonSetting = useSelector((state) => state?.getCommonSettings)
    const [dept, changeDept] = useState(0)
    const [section, changeSection] = useState(0)
    const [emply, getEmployee] = useState(0)
    const [leaveType, setLeaveType] = useState(0)
    const [requestType, setRequestType] = useState(0)

    useEffect(() => {
        dispatch(setCommonSetting())
    }, [dispatch])

    const handleProcessLeveRequest = async () => {
        if (dept === 0 || section === 0 || emply === 0) {
            warningNofity("Must Select Employee")
        } else {
            setRequestType(leaveType);
            dispatch(getEmployeeInformation(emply))
            const result = await axioslogin.get(`/common/getEmpoyeeInfomation/${emply}`);
            const { success, data } = result.data;
            if (success === 1) {
                const { em_no } = data[0]
                const leavePost = {
                    em_no: em_no,
                    leaveYear: commonSetting?.leaveyear
                }
                dispatch(getCreditedCasualLeave(leavePost)); //GET ALL CASUAL LEAVES 
                dispatch(getCreitedCommonLeave(leavePost)); //GET COMMON LEAVES
            } else {
                warningNofity("There Is No Employee Exist!")
            }
        }
    }

    const clearFunc = async () => {
        setRequestType(0)
        setLeaveType(0)
        getEmployee(0)
        changeSection(0)
        changeDept(0)
    }

    return (
        <CustomLayout title="Doctor Leave Request" displayClose={true}>
            <Box sx={{ display: 'flex', flex: 1, px: 0.8, mt: 0.3, flexDirection: 'column' }}>
                <Box sx={{ display: 'flex', flex: 1, px: 0.8, mt: 0.3 }}>
                    <Box
                        sx={{
                            display: 'flex',
                            flex: { xs: 4, sm: 4, md: 4, lg: 4, xl: 3 },
                            flexDirection: 'row',
                            px: 0.5,
                        }}
                    >
                        <EmployeeRightsDepartment value={dept} setValue={changeDept} />
                    </Box>
                    <Box
                        sx={{
                            display: 'flex',
                            flex: { xs: 4, sm: 4, md: 4, lg: 4, xl: 3 },
                            flexDirection: 'row',
                            px: 0.5,
                        }}
                    >
                        <DoctorDepartmentSection value={section} setValue={changeSection} dept={dept} />
                    </Box>
                    <Box sx={{ display: 'flex', flex: { xs: 4, sm: 4, md: 4, lg: 4, xl: 3 } }}>
                        <SectionBasedDoctors value={emply} setValue={getEmployee} sect={section} />
                    </Box>
                    <Box sx={{ display: 'flex', alignItems: 'center', width: '20%', px: 0.3 }}>
                        <DoctorLeaveTypeSelect value={leaveType} setValue={setLeaveType} />
                    </Box>
                    <Box sx={{ display: 'flex', px: 0.3 }}>
                        <Tooltip title="Process" followCursor placement="top" arrow>
                            <Button
                                aria-label="Like"
                                variant="outlined"
                                color="danger"
                                onClick={handleProcessLeveRequest}
                                size="sm"
                            >
                                <AddCircleOutlineIcon />
                            </Button>
                        </Tooltip>
                    </Box>
                    <Box sx={{ display: 'flex', px: 0.3 }}>
                        <Button
                            aria-label="Like"
                            variant="outlined"
                            color="success"
                            onClick={clearFunc}
                            size="sm"
                            className="refreshButton"
                        >
                            <RefreshIcon className="rotating-icon" />
                        </Button>
                    </Box>
                </Box>
                {
                    requestType === 1 ? <LeaveSelectComponent emply={emply} /> :
                        requestType === 2 ? <COFFSelectComponent /> :
                            requestType === 3 ? <ExaminLeave /> : null
                }
            </Box>
        </CustomLayout>
    )
}

export default memo(LeaveRequest) 
