
import { Button, Checkbox, IconButton, Input, Sheet, Textarea, Tooltip, Typography } from '@mui/joy'
import { Box, Paper } from '@mui/material'
import { DatePicker, LocalizationProvider } from '@mui/x-date-pickers'
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns'
import { addDays, addHours, addMinutes, format, isAfter, isBefore, isSameMinute, isEqual, lastDayOfMonth, startOfMonth, subDays, subHours } from 'date-fns'
import React, { lazy, memo, useCallback, useEffect, useMemo, useState } from 'react'
import { useSelector } from 'react-redux'
import { getCommonSettings, getEmployeeInformationLimited, getInchargeHodAuthorization, getLeaveReqApprovalLevel, getSelectedEmpInformation } from 'src/redux/reduxFun/reduxHelperFun'
import { axioslogin } from 'src/views/Axios/Axios'
import { errorNofity, succesNofity, warningNofity } from 'src/views/CommonCode/Commonfunc'
import CommonAgGrid from 'src/views/Component/CommonAgGrid'
import BeenhereIcon from '@mui/icons-material/Beenhere';
import DeleteIcon from '@mui/icons-material/Delete';
import CustomBackDrop from 'src/views/Component/MuiCustomComponent/CustomBackDrop'

const OneHour = lazy(() => import('./OneHourCancelModal'))

const OneHourRequest = () => {

    const [openBkDrop, setOpenBkDrop] = useState(false)
    const [fromDate, setFromDate] = useState(new Date())
    const [shiftDesc, setShiftDesc] = useState('Data Not Found');
    const [selectedShift, setSelectedShift] = useState(0)

    const [checkinBox, setCheckInCheck] = useState(false)
    const [checkoutBox, setCheckOutCheck] = useState(false)

    const [checkIn, setCheckin] = useState('00:00');
    const [checkOut, setCheckout] = useState('00:00');

    const [punchInTime, setPunchInTime] = useState(0);
    const [punchOutTime, setPunchOutTime] = useState(0);
    const [reason, setReason] = useState('')
    const [punchData, setPunchData] = useState([])
    const [tableData, setTableData] = useState([])
    const [count, setCount] = useState(0)
    const [disbaleCheck, setDisbaleCheck] = useState(true)
    const [deleteOpen, setDeleteOpen] = useState(false)
    const [empdata, setEmpdata] = useState({})
    const [plan_slno, setPlanslno] = useState(0)

    const selectedEmpInform = useSelector((state) => getSelectedEmpInformation(state))
    const { em_no, em_id, em_department, em_dept_section, } = selectedEmpInform;

    const empInformation = useSelector((state) => getEmployeeInformationLimited(state))
    const empInformationFromRedux = useMemo(() => empInformation, [empInformation])
    const { hod: loginHod, incharge: loginIncharge, em_id: loginEmid, groupmenu } = empInformationFromRedux;

    const apprLevel = useSelector((state) => getLeaveReqApprovalLevel(state))
    const deptApprovalLevel = useMemo(() => apprLevel, [apprLevel])

    //CHEK THE AURHORISED USER GROUP
    const [masterGroupStatus, setMasterGroupStatus] = useState(false);
    const getcommonSettings = useSelector((state) => getCommonSettings(state, groupmenu))
    const groupStatus = useMemo(() => getcommonSettings, [getcommonSettings])

    const state = useSelector((state) => state?.getCommonSettings,)
    const { cmmn_grace_period, comp_hour_count, default_shift, notapplicable_shift, week_off_day, onehour_rqst_count } = state;

    useEffect(() => {
        setMasterGroupStatus(groupStatus)
    }, [groupStatus])

    useEffect(() => {
        const getOneHour = async (em_id) => {
            const getID = {
                em_id: em_id
            }
            const result = await axioslogin.post('/CommonReqst/onhour/empwise', getID)
            const { data, success } = result.data;
            if (success === 1) {
                setCount(0)
                const array2 = data && data.filter((val) => {
                    return (val.em_id === em_id)
                })
                const newOne = array2.map((val) => {
                    return {
                        ...val,
                        typeslno: 3,
                        type: 'One Hour Request',
                        em_no: val.em_no,
                        slno: val.request_slno,
                        serialno: val.serialno,
                        empname: val.em_name,
                        sectname: val.sect_name,
                        reqDate: format(new Date(val.request_date), 'dd-MM-yyyy'),
                        dutyDate: format(new Date(val.one_hour_duty_day), 'dd-MM-yyyy'),
                        reason: val.reason,
                        inchStatus: val.incharge_approval_status,
                        hodStatus: val.hod_approval_status,
                        hrstatus: val.hr_approval_status,
                        cancelStatus: val.cancel_status,
                        status: val.cancel_status === 1 ? 'Request Cancelled' :
                            (val.incharge_req_status === 1 && val.incharge_approval_status === 0) ? 'Incharge Approval Pending' :
                                (val.incharge_req_status === 1 && val.incharge_approval_status === 2) ? 'Incharge Approved' :
                                    (val.incharge_req_status === 0 && val.incharge_approval_status === 0 && val.hod_req_status === 1 && val.hod_approval_status === 0) ? 'HOD Approval Pending' :
                                        (val.incharge_req_status === 1 && val.incharge_approval_status === 1 && val.hod_req_status === 1 && val.hod_approval_status === 0) ? 'HOD Approval Pending' :
                                            (val.incharge_req_status === 0 && val.incharge_approval_status === 0 && val.hod_req_status === 1 && val.hod_approval_status === 2) ? 'HOD Rejected' :
                                                (val.incharge_req_status === 1 && val.incharge_approval_status === 1 && val.hod_req_status === 1 && val.hod_approval_status === 2) ? 'HOD Rejected' :
                                                    (val.hod_req_status === 1 && val.hod_approval_status === 0 && val.hr_req_status === 1 && val.hr_approval_status === 1) ? 'HR Approved' :
                                                        (val.hod_req_status === 0 && val.hod_approval_status === 0 && val.hr_req_status === 1 && val.hr_approval_status === 1) ? 'HR Approved' :
                                                            (val.hod_req_status === 1 && val.hod_approval_status === 1 && val.hr_req_status === 1 && val.hr_approval_status === 1) ? 'HR Approved' :
                                                                (val.hr_req_status === 1 && val.hr_approval_status === 2) ? 'HR Reject' : 'HR Approval Pending',
                    }
                })
                setTableData(newOne)
                setCount(0)
            } else {
                setTableData([])
            }
        }
        if (em_id !== 0) {
            getOneHour(em_id)
        }

    }, [em_id, count])

    const handleChangeDate = useCallback(async (date) => {
        try {
            setFromDate(date);

            // Format selected date
            const selectedDate = new Date(date);
            const formattedDate = format(selectedDate, 'yyyy-MM-dd');

            // Fetch duty shift details
            const { data: response } = await axioslogin.post('LeaveRequest/gethafdayshift/', {
                startDate: formattedDate,
                em_id
            });

            const { success, data } = response;

            if (success !== 1) {
                warningNofity("Duty Not Planned For the Selected Date");
                return;
            }

            // Extract shift details
            const {
                shft_desc, shft_chkin_time, shft_chkout_time,
                shft_cross_day, holiday, shift_id, plan_slno
            } = data[0];

            // Validate holiday and duty shift
            if (holiday === 1) {
                warningNofity("Cannot Apply One request on Holiday");
                return;
            }

            if ([default_shift, notapplicable_shift, week_off_day].includes(shift_id)) {
                warningNofity("Selected Date Must Have A Duty Plan");
                return;
            }

            // Update selected shift details
            setSelectedShift(shift_id);
            setShiftDesc(shft_desc);
            setPlanslno(plan_slno);

            const checkIn = new Date(shft_chkin_time);
            const checkOut = new Date(shft_chkout_time);

            setCheckin(format(checkIn, 'HH:mm'));
            setCheckout(format(checkOut, 'HH:mm'));

            // Prepare punch-in and punch-out date times
            const chekIn = `${formattedDate} ${format(checkIn, 'HH:mm:ss')}`;

            const chekOutDate = shft_cross_day === 0
                ? selectedDate
                : addDays(selectedDate, 1);

            const chekOut = `${format(chekOutDate, 'yyyy-MM-dd')} ${format(checkOut, 'HH:mm:ss')}`;

            setPunchInTime(chekIn);
            setPunchOutTime(chekOut);

            // Calculate punch search time range
            const postDataForPunch = {
                date1: format(subHours(new Date(chekIn), comp_hour_count), 'yyyy-MM-dd HH:mm:ss'),
                date2: format(addHours(new Date(chekOut), comp_hour_count), 'yyyy-MM-dd HH:mm:ss'),
                em_no: String(em_no)
            };

            // Fetch employee punch details
            const { data: punchResponse } = await axioslogin.post(
                '/overtimerequest/punchdatabydate/',
                postDataForPunch
            );

            if (punchResponse.success === 1) {
                setPunchData(punchResponse.data);
                setDisbaleCheck(false);
                succesNofity('Done, Select The Punching Info');
            } else {
                setDisbaleCheck(true);
                warningNofity('Punching Data Not Found');
            }

        } catch (error) {
            // Handle API and unexpected errors
            console.error('Error fetching shift or punch details:', error);
            setDisbaleCheck(true);
            warningNofity('Something went wrong. Please try again.');
        }

    }, [em_id, comp_hour_count, em_no, default_shift, notapplicable_shift, week_off_day]);


    const handleChangeCheckInCheck = useCallback((e) => {
        if (e.target.checked === true) {
            setCheckInCheck(true)
            setCheckOutCheck(false)
        }
    }, [])

    const handleChangeCheckOutCheck = useCallback((e) => {
        if (e.target.checked === true) {
            setCheckOutCheck(true)
            setCheckInCheck(false)
        }
    }, [])

    const submitRequest = useCallback(async () => {
        setOpenBkDrop(true);

        try {
            /* ---------------------------------------------------------
               1. GET APPROVAL STATUS (Incharge / HOD)
            ---------------------------------------------------------- */
            const approveStatus = await getInchargeHodAuthorization(
                masterGroupStatus,
                deptApprovalLevel,
                loginHod,
                loginIncharge,
                loginEmid
            );

            /* ---------------------------------------------------------
               2. BASIC VALIDATIONS
            ---------------------------------------------------------- */
            if (!checkinBox && !checkoutBox) {
                warningNofity("Check In || Check Out Needs To Check");
                setOpenBkDrop(false);
                return;
            }

            if (reason === '') {
                warningNofity("Reason Is Mandatory");
                setOpenBkDrop(false);
                return;
            }

            /* ---------------------------------------------------------
               3. PREPARE POST DATA
            ---------------------------------------------------------- */
            const requestDate = format(new Date(), 'yyyy-MM-dd H:m:s');
            const dutyDate = format(new Date(fromDate), 'yyyy-MM-dd H:m:s');
            const monthStartDate = format(startOfMonth(new Date(fromDate)), 'yyyy-MM-dd');

            const postData = {
                em_id,
                em_no,
                dept_id: em_department,
                dept_sect_id: em_dept_section,
                request_date: requestDate,
                one_hour_duty_day: dutyDate,

                checkin_flag: checkinBox ? 1 : 0,
                checkout_flag: checkoutBox ? 1 : 0,
                check_in: punchInTime,
                check_out: punchOutTime,
                shift_id: selectedShift,
                reason,

                attendance_marking_month: monthStartDate,

                // Incharge Approval
                incharge_req_status: approveStatus.inc_apr,
                incharge_approval_status: approveStatus.inc_stat,
                incharge_approval_comment: approveStatus.inc_cmnt,
                incharge_approval_date: approveStatus.inc_apr_time,

                // HOD Approval
                hod_req_status: approveStatus.hod_apr,
                hod_approval_status: approveStatus.hod_stat,
                hod_approval_comment: approveStatus.hod_cmnt,
                hod_approval_date: approveStatus.hod_apr_time,

                // Others
                ceo_req_status: 0,
                hr_req_status: 1,
                incharge_empid: approveStatus.usCode_inch,
                hod_empid: approveStatus.usCode_hod,
                plan_slno,
                onehour_rqst_count
            };

            /* ---------------------------------------------------------
               4. CHECK PUNCH MARKING HR STATUS
            ---------------------------------------------------------- */
            const dateCheck = {
                month: monthStartDate,
                section: em_dept_section
            };

            const punchMarkingRes = await axioslogin.post(
                "/attendCal/checkPunchMarkingHR/",
                dateCheck
            );

            const { success, data } = punchMarkingRes.data;

            if (success !== 0 && success !== 1) {
                errorNofity("Error getting PunchMarkingHR");
                setOpenBkDrop(false);
                return;
            }

            const lastUpdateDate = data?.length === 0
                ? monthStartDate
                : format(new Date(data[0]?.last_update_date), 'yyyy-MM-dd');

            const lastDayOfMonthDate = format(
                lastDayOfMonth(new Date(fromDate)),
                'yyyy-MM-dd'
            );

            if (lastUpdateDate >= lastDayOfMonthDate) {
                warningNofity(
                    "Punch Marking Monthly Process Done !! Can't Apply No punch Request!!"
                );
                setOpenBkDrop(false);
                return;
            }

            /* ---------------------------------------------------------
               5. CHECK IN / CHECK OUT TIME VALIDATION
            ---------------------------------------------------------- */
            let isValidPunch = false;

            if (checkinBox) {
                // CHECK-IN VALIDATION
                const intimePlusOneHr = addHours(new Date(punchInTime), 1);
                const relaxTime = addMinutes(intimePlusOneHr, cmmn_grace_period);

                const firstPunch = punchData.find(val => val);

                isValidPunch =
                    (isBefore(new Date(firstPunch.punch_time), relaxTime) &&
                        isAfter(new Date(firstPunch.punch_time), new Date(punchInTime))) ||
                    isEqual(new Date(firstPunch.punch_time), new Date(punchInTime)) ||
                    isSameMinute(new Date(firstPunch.punch_time), relaxTime);
            } else {
                // CHECK-OUT VALIDATION
                const outTimeMinusOneHr = subHours(new Date(punchOutTime), 1);
                const lastPunch = punchData.findLast(val => val);

                isValidPunch =
                    (isBefore(new Date(lastPunch.punch_time), new Date(punchOutTime)) &&
                        isAfter(new Date(lastPunch.punch_time), outTimeMinusOneHr)) ||
                    isEqual(new Date(lastPunch.punch_time), outTimeMinusOneHr);
            }

            if (!isValidPunch) {
                warningNofity("Can't Apply For One Hour Request!!");
                resetForm();
                setOpenBkDrop(false);
                return;
            }

            /* ---------------------------------------------------------
               6. SUBMIT REQUEST
            ---------------------------------------------------------- */

            const response = await axioslogin.post('/CommonReqst', postData);
            const { message, success: submitSuccess } = response.data;

            if (submitSuccess === 1) {
                succesNofity(message);
                setCount(Math.random());
            } else {
                warningNofity(message);
            }

            resetForm();
            setOpenBkDrop(false);
        } catch (error) {
            console.error(error);
            errorNofity("Something went wrong");
            setOpenBkDrop(false);
        }

    }, [
        checkinBox,
        checkoutBox,
        cmmn_grace_period,
        em_dept_section,
        fromDate,
        deptApprovalLevel,
        punchData,
        punchInTime,
        punchOutTime,
        reason,
        em_department,
        em_id,
        em_no,
        loginEmid,
        loginHod,
        loginIncharge,
        masterGroupStatus,
        selectedShift,
        plan_slno,
        onehour_rqst_count
    ]);

    /* ---------------------------------------------------------
       HELPER FUNCTION TO RESET FORM
    ---------------------------------------------------------- */
    const resetForm = () => {
        setSelectedShift(0);
        setFromDate(new Date());
        setReason('');
        setPunchInTime(0);
        setPunchOutTime(0);
        setCheckInCheck(false);
        setCheckOutCheck(false);
    };


    const [columndef] = useState([
        { headerName: 'Emp ID', field: 'em_no', minWidth: 100, filter: true },
        { headerName: 'Emp Name', field: 'empname', minWidth: 200, filter: true },
        { headerName: 'Department Section ', field: 'sectname', minWidth: 250, filter: true },
        { headerName: 'Request Type ', field: 'type', minWidth: 200, filter: true },
        { headerName: 'Duty Date ', field: 'dutyDate', filter: true, minWidth: 200 },
        { headerName: 'Request Date', field: 'reqDate', filter: true, minWidth: 200 },
        { headerName: 'Reason ', field: 'reason', minWidth: 200 },
        { headerName: 'Status', field: 'status', filter: true, minWidth: 250 },
        {
            headerName: 'Action', minWidth: 100,
            cellRenderer: params => {
                if (params.data.hrstatus === 1 || params.data.inchStatus === 1 || params.data.hodStatus === 1 || params.data.cancelStatus === 1) {
                    return <IconButton
                        sx={{ paddingY: 0.5 }} >
                        <BeenhereIcon />
                    </IconButton>
                } else {
                    return <IconButton sx={{ paddingY: 0.5 }}
                        onClick={() => deleteRequest(params)}
                    >
                        <DeleteIcon color='primary' />
                    </IconButton>
                }
            }
        },
    ])

    const deleteRequest = useCallback(async (params) => {
        const data = params.data
        const { hrstatus } = data;
        if (hrstatus === 1) {
            warningNofity("HR Approval is Already done! You can't delete request")
        }
        else if (hrstatus === 2) {
            warningNofity("HR Rejected, You can't delete request")
        } else {
            setDeleteOpen(true)
            setEmpdata(data)
        }
    }, [])

    return (

        <Paper variant='outlined' sx={{ display: 'flex', flexDirection: 'column', py: 0.5 }}>
            <CustomBackDrop open={openBkDrop} text="Your Request Is Processing. Please Wait..." />
            <OneHour open={deleteOpen} setOpen={setDeleteOpen} empData={empdata} setCount={setCount} />
            <Box sx={{ display: 'flex', flex: { xs: 4, sm: 4, md: 4, lg: 4, xl: 3, }, flexDirection: 'row', width: '100%' }}>
                <Box sx={{ alignItems: 'center', display: 'flex' }} >
                    <Typography color="danger" level="title-sm" variant="plain" flexGrow={1} paddingX={2} >Duty Date</Typography>
                    <LocalizationProvider dateAdapter={AdapterDateFns}>
                        <DatePicker
                            views={['day']}
                            inputFormat="dd-MM-yyyy"
                            value={fromDate}
                            maxDate={subDays(new Date(), 1)}
                            size="small"
                            onChange={handleChangeDate}
                            renderInput={({ inputRef, inputProps, InputProps }) => (
                                <Box sx={{ display: 'flex', alignItems: 'center', }}>
                                    <Input ref={inputRef} {...inputProps} style={{ width: '80%' }} disabled={true} />
                                    {InputProps?.endAdornment}
                                </Box>
                            )}
                        />
                    </LocalizationProvider>
                </Box>
                <Box sx={{ flex: 1, px: 0.5, mt: 0.5 }} >
                    <Input
                        size="md"
                        fullWidth
                        variant="outlined"
                        value={shiftDesc}
                        disabled
                    />
                </Box>
                <Box sx={{ width: '60%', }}>
                    <Box sx={{ width: '100%', px: 0.5, alignItems: 'center', display: "flex", flexDirection: 'row', }} >
                        <Box sx={{ display: "flex", p: 0.5, flex: 1, alignItems: 'center' }} >
                            <Sheet variant="outlined" sx={{
                                display: 'flex',
                                flexDirection: 'column',
                                gap: 2,
                                flex: 1,
                                paddingX: 2,
                                paddingY: 1.15,
                                borderRadius: 5,
                                '& > div': { p: 2, boxShadow: 'sm', borderRadius: 'xs', display: 'flex' },
                            }}>
                                <Checkbox
                                    overlay
                                    label={`After : ${checkIn}`}
                                    variant="outlined"
                                    size="sm"
                                    disabled={disbaleCheck}
                                    onChange={(e) => handleChangeCheckInCheck(e)}
                                    checked={checkinBox}
                                />
                            </Sheet>
                        </Box>
                        <Box sx={{ display: "flex", p: 0.5, flex: 1, alignItems: 'center' }} >
                            <Sheet variant="outlined" sx={{
                                display: 'flex',
                                flexDirection: 'column',
                                gap: 2,
                                flex: 1,
                                paddingX: 2,
                                paddingY: 1.15,
                                borderRadius: 5,
                                '& > div': { p: 2, boxShadow: 'sm', borderRadius: 'xs', display: 'flex' },
                            }}>
                                <Checkbox
                                    overlay
                                    label={`Before : ${checkOut}`}
                                    variant="outlined"
                                    size="sm"
                                    disabled={disbaleCheck}
                                    onChange={(e) => handleChangeCheckOutCheck(e)}
                                    checked={checkoutBox}
                                />
                            </Sheet>
                        </Box>
                    </Box >
                </Box>
            </Box>
            <Box sx={{ display: 'flex', flexDirection: 'row', width: '100%', mt: 0.5 }}>
                <Box sx={{ flex: 1, px: 0.5, mt: 0.2 }}>
                    <Textarea
                        label="Outlined"
                        placeholder="Reason"
                        variant="outlined"
                        color="warning"
                        size="md"
                        minRows={1}
                        maxRows={2}
                        name='reason'
                        value={reason}
                        onChange={(e) => setReason(e.target.value)}
                        sx={{ flex: 1 }}
                    />
                </Box>
                <Box sx={{ px: 0.5, mt: 0.2 }}>
                    <Tooltip title="Save Request" variant="outlined" placement="top">
                        <Button
                            variant="outlined"
                            component="label"
                            size="md"
                            color="primary"
                            onClick={submitRequest}
                        >
                            Save Request
                        </Button>
                    </Tooltip>
                </Box>
            </Box>
            <Paper square sx={{ p: 1, mt: 0.5, display: 'flex', flexDirection: "column" }} >
                <CommonAgGrid
                    columnDefs={columndef}
                    tableData={tableData}
                    sx={{
                        height: 400,
                        width: "100%"
                    }}
                    rowHeight={30}
                    headerHeight={30}
                />
            </Paper>
        </Paper>
    )
}

export default memo(OneHourRequest) 