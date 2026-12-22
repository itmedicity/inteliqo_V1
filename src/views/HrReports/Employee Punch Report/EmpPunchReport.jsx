import { Box, IconButton, Tooltip, Typography } from '@mui/joy'
import React, { lazy, memo, useCallback, useEffect, useMemo, useState } from 'react'
import { ToastContainer } from 'react-toastify'
import { Paper, } from '@mui/material';
import { useDispatch } from 'react-redux'
import InputComponent from 'src/views/MuiComponents/JoyComponent/InputComponent';
import PublishedWithChangesIcon from '@mui/icons-material/PublishedWithChanges';
import { warningNofity } from 'src/views/CommonCode/Commonfunc';
import { addDays, format } from 'date-fns';
import moment from 'moment';
import DownloadForOfflineIcon from '@mui/icons-material/DownloadForOffline'
import { pdfdownlod } from './PunchReport'
import { setDepartment } from 'src/redux/actions/Department.action';
import { axioslogin } from 'src/views/Axios/Axios';
import JoyDepartment from 'src/views/MuiComponents/JoyComponent/JoyDepartment';
import JoyDepartmentSection from 'src/views/MuiComponents/JoyComponent/JoyDepartmentSection';
import { getDepartmentSection } from 'src/redux/actions/Common.Action';
import ReportWithoutDownload from '../ReportComponent/ReportWithoutDownload'
import CustomBackDrop from 'src/views/Component/MuiCustomComponent/CustomBackDrop';


const PunchTable = lazy(() => import('./PunchTable'))

const EmpPunchReport = () => {
    const [dept, setDept] = useState(0)
    const [deptSect, setDepartSection] = useState(0)
    const [Empno, setEmpNo] = useState(0)
    const [fromdate, Setfromdate] = useState('')
    const [todate, Settodate] = useState('')
    const [tableData, setTableData] = useState([])
    const [drop, setDropOpen] = useState(false)
    const dispatch = useDispatch()

    useEffect(() => {
        dispatch(setDepartment());

        if (dept !== 0) {
            dispatch(getDepartmentSection(dept))
        }
    }, [dispatch, dept])

    const postData = useMemo(() => {
        return {
            empno: Empno,
            fromdate: (moment(fromdate).format("YYYY-MM-DD")),
            todate: (moment(todate).format("YYYY-MM-DD 23:59:59"))
        }
    }, [Empno, fromdate, todate])

    const postDataDep = useMemo(() => {
        return {
            deptno: dept,
            deptsec: deptSect,
            fromdate: (moment(fromdate).format("YYYY-MM-DD")),
            todate: (moment(todate).format("YYYY-MM-DD 23:59:59"))
        }
    }, [dept, deptSect, fromdate, todate])

    const buildPunchReportRows = useCallback((masterData = [], punchData = []) => {
        const mapped = masterData?.map((row) => {
            const shiftIn = `${format(new Date(row.duty_day), 'yyyy-MM-dd')} ${format(new Date(row.shift_in), 'HH:mm')}`;
            const shiftOut = row.shft_cross_day === 0
                ? `${format(new Date(row.duty_day), 'yyyy-MM-dd')} ${format(new Date(row.shift_out), 'HH:mm')}`
                : `${format(addDays(new Date(row.duty_day), 1), 'yyyy-MM-dd')} ${format(new Date(row.shift_out), 'HH:mm')}`;
            return {
                dept_name: row?.dept_name,
                duty_day: row?.duty_day,
                em_id: row?.em_id ?? row?.emp_id,
                em_name: row?.em_name,
                em_no: row?.em_no,
                sect_name: row?.sect_name,
                shft_cross_day: row?.shft_cross_day,
                shift_id: row?.shift_id,
                shift_in: shiftIn,
                shift_out: shiftOut
            };
        });

        const withPunches = mapped.map((row) => {
            const correspondingPunches = punchData.filter((punch) => {
                const sameEmp = row.em_id && punch.em_id
                    ? parseInt(punch.em_id) === parseInt(row.em_id)
                    : parseInt(punch.emp_code) === parseInt(row.em_no);
                return (
                    sameEmp &&
                    new Date(punch.punch_time).toDateString() === new Date(row.duty_day).toDateString()
                );
            });
            return {
                ...row,
                new_field: correspondingPunches.map((punch) => punch.punch_time)
            };
        });

        return withPunches.sort((a, b) => new Date(a.duty_day) - new Date(b.duty_day));
    }, []);

    const getData = useCallback(async (e) => {
        e.preventDefault();
        setDropOpen(true)
        if (Number(Empno) > 0 && fromdate !== '' && todate !== '') {
            const empResult = await axioslogin.get(`/empmast/databyempno/getemid/${parseInt(Empno)}`)
            const { data: empList, success: empSuccess } = empResult.data
            const activeEmp = empSuccess === 1 && Array.isArray(empList)
                ? (empList.find((item) => item.em_status === 1) ?? empList[0])
                : null

            if (!activeEmp?.em_id) {
                setTableData([])
                warningNofity("No Employee Exist In The Employee Number")
                setDropOpen(false)
                return
            }

            const empPostData = {
                ...postData,
                em_id: activeEmp.em_id
            }
            const result = await axioslogin.post(`/ReligionReport/punchReport`, empPostData)
            const { data: firstApiData, success } = result.data
            if (success === 1) {
                setDept(0)
                setDepartSection(0)
                setEmpNo(0)
                Setfromdate('')
                Settodate('')
                const masterResult = await axioslogin.post(`/ReligionReport/punchReportmaster`, empPostData)
                const { data, success: masterSuccess } = masterResult.data
                if (masterSuccess === 1) {
                    setTableData(buildPunchReportRows(data, firstApiData))
                } else {
                    setTableData([])
                    warningNofity("No Punch Master Data Found")
                }
            } else {
                setTableData([])
                warningNofity("No Punch Data Found")
            }
            setDropOpen(false)
        }
        else if (dept !== 0 && deptSect !== 0 && fromdate !== '' && todate !== '') {
            const result = await axioslogin.post(`/ReligionReport/punchReportdep`, postDataDep)
            const { data: firstApiData, success } = result.data
            if (success === 1) {
                setDept(0)
                setDepartSection(0)
                setEmpNo(0)
                Setfromdate('')
                Settodate('')
                const masterResult = await axioslogin.post(`/ReligionReport/punchReportmasterdep`, postDataDep)
                const { data, success: masterSuccess } = masterResult.data
                if (masterSuccess === 1) {
                    setTableData(buildPunchReportRows(data, firstApiData))
                } else {
                    setTableData([])
                    warningNofity("No Punch Master Data Found")
                }
            } else {
                setTableData([])
                warningNofity("No Punch Data Found")
            }
            setDropOpen(false)
        }
        else {
            setDept(0)
            setDepartSection(0)
            setEmpNo(0)
            setTableData([])
            warningNofity("Please Enter from date and to date")
            setDropOpen(false)
        }
    }, [Empno, fromdate, todate, postData, postDataDep, dept, deptSect, buildPunchReportRows])

    const handleIconClick = useCallback(() => {
        if (tableData.length > 0) {
            pdfdownlod(tableData)
        } else {
            warningNofity("no data to show")
        }

    }, [tableData])


    return (
        <Box sx={{ display: "flex", flexGrow: 1, width: "100%", }} >
            <ToastContainer />
            <CustomBackDrop open={drop} text="Your Request Is Processing. Please Wait..." />
            <ReportWithoutDownload title="Employee Wise Punching Reports" displayClose={true} >
                <Paper sx={{ display: 'flex', flex: 1, flexDirection: 'column', }}>

                    <Box sx={{ mt: 1, ml: 0.5, display: 'flex', flex: { xs: 4, sm: 4, md: 4, lg: 4, xl: 3, }, flexDirection: 'row', }}>
                        <Box sx={{ flex: 1, mt: 0.5, px: 0.3, }} >
                            <JoyDepartment deptValue={dept} getDept={setDept} />
                        </Box>
                        <Box sx={{ flex: 1, mt: 0.5, px: 0.3, }} >
                            <JoyDepartmentSection sectValues={deptSect} getSection={setDepartSection} dept={dept} />
                        </Box>

                        <Tooltip title="Employee Number" followCursor placement='top' arrow>
                            <Box sx={{ flex: 1, mt: 0.5, px: 0.3, }}>
                                <InputComponent
                                    type="number"
                                    size="sm"
                                    placeholder="Employee Number"
                                    name="Empno"
                                    value={Empno}
                                    onchange={(e) => setEmpNo(e.target.value)}
                                />
                            </Box>
                        </Tooltip>
                        <Box sx={{ flex: 1, mt: 0.5, px: 0.3, display: "flex", flexDirection: "row", }} >
                            <Typography sx={{ p: 1 }}>From:</Typography>
                            <InputComponent
                                type="date"
                                size="sm"
                                placeholder="From Date"
                                name="Fromdate"
                                value={fromdate}
                                onchange={(e) => Setfromdate(e.target.value)}
                            />
                        </Box>
                        <Box sx={{ flex: 1, mt: 0.5, px: 0.3, display: "flex", flexDirection: "row", }} >
                            <Typography sx={{ p: 1 }}>To:</Typography>
                            <InputComponent
                                type="date"
                                size="sm"
                                placeholder="ToDate"
                                name="Todate"
                                value={todate}
                                onchange={(e) => Settodate(e.target.value)}
                            />

                        </Box>

                        <Box sx={{ ml: 1 }}>
                            <IconButton variant="outlined" size='lg' color="primary" onClick={getData} >
                                <PublishedWithChangesIcon />
                            </IconButton>
                        </Box>
                        <Box sx={{ ml: 1 }}>
                            <IconButton variant="outlined" size='lg' color="primary" onClick={handleIconClick} >
                                <DownloadForOfflineIcon />
                            </IconButton>
                        </Box>

                    </Box>

                    <Paper square elevation={0} sx={{ p: 1, mt: 0.5, display: 'flex', flexDirection: "column", height: window.innerHeight - 170, overflow: 'auto' }} >
                        <PunchTable tableData={tableData} />

                    </Paper>

                </Paper>
            </ReportWithoutDownload>
        </Box >
    )
}

export default memo(EmpPunchReport)