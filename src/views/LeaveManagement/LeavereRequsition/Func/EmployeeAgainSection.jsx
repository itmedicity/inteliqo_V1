// import { FormControl, MenuItem, Select } from '@mui/material'
import React from 'react'
import { useEffect } from 'react';
import { useState } from 'react';
import { useCallback } from 'react';
import { useMemo } from 'react';
import { memo } from 'react'
import { useDispatch, useSelector } from 'react-redux';
import {
    getCommonLeaveData, getEmployeeInformation,
    getCreditedCasualLeave, getCreitedCommonLeave, getCreitedHolidayLeave,
    getCreitedCompansatoryOffLeave, getCreditedEarnLeave,
} from 'src/redux/actions/LeaveReqst.action';
import { getannualleave } from 'src/redux/actions/Profile.action';
import _ from 'underscore';
import { Actiontypes } from 'src/redux/constants/action.type';
import Select from '@mui/joy/Select';
import Option from '@mui/joy/Option';


const EmployeeAgainSection = ({ section, employeeId, setEmployeeId, formSubmit }) => {

    const { GET_SELECTED_EMPLOYEE_LEAVE_REQUEST } = Actiontypes;

    const dispatch = useDispatch();
    const [emplList, setEmplList] = useState([]);
    const [emid, setEmid] = useState(0)
    const state = useSelector((state) => state.hodBasedSectionNameList.sectionEmployeeName, _.isEqual);
    const filterEmployeeList = useMemo(() => state, [state]);
    const commonSetting = useSelector((state) => state?.getCommonSettings);

    useEffect(() => {
        setEmployeeId(0);
        if (Object.keys(filterEmployeeList).length > 0) {
            const filterdEmpList = filterEmployeeList.filter((val) => val.em_dept_section === section)
            setEmplList(filterdEmpList)
        }
    }, [section, setEmployeeId, filterEmployeeList])

    useEffect(() => {
        const empData = { em_no: employeeId, em_id: emid }
        dispatch(getCommonLeaveData(employeeId));
        dispatch({ type: GET_SELECTED_EMPLOYEE_LEAVE_REQUEST, payload: empData })
    }, [employeeId, dispatch, emid, GET_SELECTED_EMPLOYEE_LEAVE_REQUEST])

    const getEmployeeId = useCallback((em_id, em_no) => {
        setEmid(em_id)
        const leavePost = {
            em_no: em_no,
            em_id: em_id,
            leaveYear: commonSetting?.leaveyear
        }
        dispatch(getCreditedCasualLeave(leavePost));
        dispatch(getCreitedCommonLeave(leavePost));
        dispatch(getCreitedHolidayLeave(leavePost));
        dispatch(getCreitedCompansatoryOffLeave(em_id));
        dispatch(getCreditedEarnLeave(leavePost));
        dispatch(getannualleave(leavePost))
        dispatch(getEmployeeInformation(em_id))
    }, [dispatch, commonSetting])


    const handleChange = (event, newValue) => {
        setEmployeeId(newValue)
    };

    return (
        <Select
            defaultValue={employeeId}
            onChange={handleChange}
            sx={{ width: '100%' }}
            size='sm'
        >
            <Option value={0}  >Select Employee Name</Option>
            {
                emplList && emplList.map((val, index) => {
                    return <Option key={index} value={val.em_no} onClick={() => getEmployeeId(val.em_id, val.em_no)} >{val.em_name}</Option>
                })
            }
        </Select>
    )
}

export default memo(EmployeeAgainSection) 