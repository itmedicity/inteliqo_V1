import React, { useCallback, useEffect, useState } from 'react'
import Timepicker from 'src/views/Component/Timepicker';
import MinutePicker from 'src/views/Component/MinutePicker';
import moment from 'moment';
import { axioslogin } from 'src/views/Axios/Axios';
import { errorNofity, getTotalShiftHours, succesNofity, warningNofity } from 'src/views/CommonCode/Commonfunc';
import { addHours, subHours } from 'date-fns';
import MasterLayout from '../MasterComponents/MasterLayout'
import { ToastContainer } from 'react-toastify';
import { Box, Button, CssVarsProvider, Grid, Option, Select, Typography } from '@mui/joy';
import { Paper } from '@mui/material';
import InputComponent from 'src/views/MuiComponents/JoyComponent/InputComponent'
import JoyCheckbox from 'src/views/MuiComponents/JoyComponent/JoyCheckbox'
import { memo } from 'react';
import SaveIcon from '@mui/icons-material/Save';
import { useMemo } from 'react';
import ShiftMasterTable from './ShiftMasterTable';
import { useHistory, useParams } from 'react-router-dom/cjs/react-router-dom';


const ShiftMasterEditPage = () => {
    const history = useHistory()
    const { id } = useParams()
    const [count, setCount] = useState(0)

    const defaultState = useMemo(() => ({
        shift_name: '',
        shift_code: '',
        crossday: '0',
        dutyday: '1',
        earlyincalculation: '1',
        earlyoutcalculation: '1',
        shift_status: true,
        nightoff: false,
        twenty_four: false,
    }), [])

    const [formData, setFormData] = useState(defaultState)
    const {
        shift_name,
        shift_code,
        crossday,
        dutyday,
        earlyincalculation,
        earlyoutcalculation,
        nightoff,
        shift_status,
        twenty_four,
    } = formData

    // Time states
    const [checkIn, setCheckIn] = useState(new Date())
    const [checkOut, setCheckOut] = useState(new Date())
    const [checkInStart, setcheckInStart] = useState(new Date())
    const [checkInEnd, setcheckInEnd] = useState(new Date())
    const [checkOutStart, setcheckOutStart] = useState(new Date())
    const [checkOutEnd, setcheckOutEnd] = useState(new Date())
    const [BreakStart, setBreakStart] = useState(new Date())
    const [Breakend, setBreakEnd] = useState(new Date())
    const [EarlyIn, setEarlyIn] = useState(new Date())
    const [EarlyOut, setEarlyOut] = useState(new Date())
    const [LateIn, setLateIn] = useState(new Date())
    const [LateOut, setLateOut] = useState(new Date())
    const [firsthalfcheckin, setfirsthalfcheckin] = useState(new Date())
    const [firsthalfcheckout, setfirsthalfcheckout] = useState(new Date())
    const [Secondhalfcheckin, setSecondhalfcheckin] = useState(new Date())
    const [Secondhalfcheckout, SetSecondhalfcheckout] = useState(new Date())

    const SetcheckInTime = useCallback((val) => {
        setCheckIn(val)
        const result = subHours(new Date(val), 8)
        setcheckInStart(result)
        const result2 = addHours(new Date(val), 4)
        setcheckInEnd(result2)
    }, [])

    const SetcheckOutTime = useCallback((val) => {
        setCheckOut(val)
        const result = subHours(new Date(val), 2)
        setcheckOutStart(result)
        const result2 = addHours(new Date(val), 8)
        setcheckOutEnd(result2)
    }, [])

    const SetBreakTimestart = useCallback((val) => {
        setBreakStart(val)
    }, [])

    const SetBreakTimeend = useCallback((val) => {
        setBreakEnd(val)
    }, [])

    const setEarlyInTime = useCallback((val) => {
        setEarlyIn(val)
    }, [])

    const setEarlyOutTime = useCallback((val) => {
        setEarlyOut(val)
    }, [])

    const setlateInTime = useCallback((val) => {
        setLateIn(val)
    }, [])

    const setlateOutTime = useCallback((val) => {
        setLateOut(val)
    }, [])

    const SetfirsthalfcheckinTime = useCallback((val) => {
        setfirsthalfcheckin(val)
    }, [])

    const SetfirsthalfcheckOutTime = useCallback((val) => {
        setfirsthalfcheckout(val)
    }, [])

    const SetSecondhalfcheckInTime = useCallback((val) => {
        setSecondhalfcheckin(val)
    }, [])

    const SetSecondhalfcheckOutTime = useCallback((val) => {
        SetSecondhalfcheckout(val)
    }, [])

    // Cross day date calculations
    const nextdate = new Date(new Date(checkOut).setDate(new Date().getDate() + 1))
    const checkoutstartcrossday = new Date(new Date(checkOutStart).setDate(new Date().getDate() + 1))
    const checkoutendcrossday = new Date(new Date(checkOutEnd).setDate(new Date().getDate() + 1))

    useEffect(() => {
        const getShiftMasterDetails = async () => {
            const result = await axioslogin.get(`/shift/${id}`)
            const { success, data } = result.data
            if (success === 1 && data && data.length > 0) {
                const {
                    shft_desc,
                    shft_code,
                    shft_chkin_time,
                    shft_chkout_time,
                    shft_cross_day,
                    shft_chkin_start,
                    shft_chkin_end,
                    shft_chkout_start,
                    shft_chkout_end,
                    shft_duty_day,
                    shft_brk_start,
                    shft_brk_end,
                    shft_early_in_criteria,
                    shft_early_in_mints,
                    shft_late_out_criteria,
                    shft_late_out_mints,
                    shft_latein_allow_time,
                    shft_earlyout_allow_time,
                    first_half_in,
                    first_half_out,
                    second_half_in,
                    second_half_out,
                    night_off_flag,
                    shft_status,
                    twenty_four,
                } = data[0]

                const frmData = {
                    shift_name: shft_desc ?? '',
                    shift_code: shft_code ?? '',
                    crossday: String(shft_cross_day ?? '0'),
                    dutyday: String(shft_duty_day ?? '1'),
                    earlyincalculation: String(shft_early_in_criteria ?? '1'),
                    earlyoutcalculation: String(shft_late_out_criteria ?? '1'),
                    nightoff: night_off_flag === 1,
                    shift_status: shft_status === 1,
                    twenty_four: twenty_four === 1,
                }

                setCheckIn(new Date(shft_chkin_time))
                setCheckOut(new Date(shft_chkout_time))
                setcheckInStart(new Date(shft_chkin_start))
                setcheckInEnd(new Date(shft_chkin_end))
                setcheckOutStart(new Date(shft_chkout_start))
                setcheckOutEnd(new Date(shft_chkout_end))
                setBreakStart(new Date(shft_brk_start))
                setBreakEnd(new Date(shft_brk_end))
                setEarlyIn(new Date(shft_early_in_mints))
                setEarlyOut(new Date(shft_late_out_mints))
                setLateIn(new Date(shft_latein_allow_time))
                setLateOut(new Date(shft_earlyout_allow_time))
                setfirsthalfcheckin(new Date(first_half_in))
                setfirsthalfcheckout(new Date(first_half_out))
                setSecondhalfcheckin(new Date(second_half_in))
                SetSecondhalfcheckout(new Date(second_half_out))
                setFormData(frmData)
            }
        }
        if (id) {
            getShiftMasterDetails()
        }
    }, [id])

    const updateShiftmasterData = useCallback((e) => {
        const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value
        setFormData((prev) => ({ ...prev, [e.target.name]: value }))
    }, [])

    // Calculating shift duration in minutes
    const x = moment(checkIn).format('YYYY-MM-DD HH:mm:ss')
    const xx = moment(x)
    const y = moment(checkOut).format('YYYY-MM-DD HH:mm:ss')
    const yy = moment(y)
    const shiftduration = getTotalShiftHours(xx, yy)

    // Shift duration in minutes if crossday is 1
    const n = moment(checkIn).format('YYYY-MM-DD HH:mm:ss')
    const nn = moment(n)
    const m = moment(nextdate).format('YYYY-MM-DD HH:mm:ss')
    const mm = moment(m)
    const shiftdurationforcrossday = getTotalShiftHours(nn, mm)

    // Converting check in and check out time to minutes
    const z = moment(new Date()).format('YYYY-MM-DD 00:00:00')
    const zz = moment(z)
    const checkinminutes = getTotalShiftHours(zz, xx)
    const checkoutinminutes = getTotalShiftHours(zz, yy)
    const checkoutminutescrossday = getTotalShiftHours(zz, mm)

    const postData = useMemo(() => {
        return {
            shft_slno: id,
            shft_desc: shift_name,
            shft_code: shift_code,
            shft_chkin_time: moment(checkIn).format('YYYY-MM-DD HH:mm:ss'),
            shft_cross_day: crossday,
            shft_chkout_time:
                crossday === '1'
                    ? moment(nextdate).format('YYYY-MM-DD HH:mm:ss')
                    : moment(checkOut).format('YYYY-MM-DD HH:mm:ss'),
            shft_chkin_start: moment(checkInStart).format('YYYY-MM-DD HH:mm:ss'),
            shft_chkin_end: moment(checkInEnd).format('YYYY-MM-DD HH:mm:ss'),
            shft_chkout_start:
                crossday === '1'
                    ? moment(checkoutstartcrossday).format('YYYY-MM-DD HH:mm:ss')
                    : moment(checkOutStart).format('YYYY-MM-DD HH:mm:ss'),
            shft_chkout_end:
                crossday === '1'
                    ? moment(checkoutendcrossday).format('YYYY-MM-DD HH:mm:ss')
                    : moment(checkOutEnd).format('YYYY-MM-DD HH:mm:ss'),
            shft_duty_day: dutyday,
            shft_brk_start: moment(BreakStart).format('YYYY-MM-DD HH:mm:ss'),
            shft_brk_end: moment(Breakend).format('YYYY-MM-DD HH:mm:ss'),
            shft_early_in_criteria: earlyincalculation,
            shft_early_in_mints: moment(EarlyIn).format('YYYY-MM-DD HH:mm:ss'),
            shft_late_out_criteria: earlyoutcalculation,
            shft_late_out_mints: moment(EarlyOut).format('YYYY-MM-DD HH:mm:ss'),
            shft_latein_allow_time: moment(LateIn).format('YYYY-MM-DD HH:mm:ss'),
            shft_earlyout_allow_time: moment(LateOut).format('YYYY-MM-DD HH:mm:ss'),
            first_half_in: moment(firsthalfcheckin).format('YYYY-MM-DD HH:mm:ss'),
            first_half_out: moment(firsthalfcheckout).format('YYYY-MM-DD HH:mm:ss'),
            second_half_in: moment(Secondhalfcheckin).format('YYYY-MM-DD HH:mm:ss'),
            second_half_out: moment(Secondhalfcheckout).format('YYYY-MM-DD HH:mm:ss'),
            shift_duration_in_min: crossday === '1' ? shiftdurationforcrossday : shiftduration,
            shift_start_in_min: checkinminutes,
            shift_end_in_min: crossday === '1' ? checkoutminutescrossday : checkoutinminutes,
            night_off_flag: nightoff === false ? 0 : 1,
            shft_status: shift_status === true ? 1 : 0,
            twenty_four: twenty_four === true ? 1 : 0,
        }
    }, [
        BreakStart,
        Breakend,
        EarlyIn,
        EarlyOut,
        LateIn,
        LateOut,
        Secondhalfcheckin,
        Secondhalfcheckout,
        checkIn,
        checkInEnd,
        checkInStart,
        checkOut,
        checkOutEnd,
        checkOutStart,
        checkinminutes,
        checkoutendcrossday,
        checkoutinminutes,
        checkoutminutescrossday,
        checkoutstartcrossday,
        crossday,
        dutyday,
        earlyincalculation,
        earlyoutcalculation,
        firsthalfcheckin,
        firsthalfcheckout,
        id,
        nextdate,
        nightoff,
        shift_code,
        shift_name,
        shift_status,
        shiftduration,
        shiftdurationforcrossday,
        twenty_four,
    ])

    const resetTimeStates = useCallback(() => {
        const now = new Date()
        setCheckIn(now)
        setCheckOut(now)
        setcheckInStart(now)
        setcheckInEnd(now)
        setcheckOutStart(now)
        setcheckOutEnd(now)
        setBreakStart(now)
        setBreakEnd(now)
        setEarlyIn(now)
        setEarlyOut(now)
        setLateIn(now)
        setLateOut(now)
        setfirsthalfcheckin(now)
        setfirsthalfcheckout(now)
        setSecondhalfcheckin(now)
        SetSecondhalfcheckout(now)
    }, [])

    const submitFormData = useCallback(
        async (e) => {
            e.preventDefault()
            const result = await axioslogin.patch('/shift', postData)
            const { success, message } = result.data
            if (success === 2) {
                setFormData(defaultState)
                resetTimeStates()
                setCount((prev) => prev + 1)
                history.push('/Home/ShiftMaster')
                succesNofity(message)
            } else {
                errorNofity('Errror Occured!!!!Please Contact EDP')
            }
        },
        [postData, defaultState, resetTimeStates, history],
    )

    return (
      <>
                <MasterLayout title="Shift Master" displayClose={true} >
                    <ToastContainer />
                    <Box sx={{ width: "100%" }} >
                        <Grid container spacing={1} sx={{ display: 'flex', flexDirection: 'column' }}>
                            <Grid sx={{ flex: 1 }}>
                                <Paper square elevation={0} sx={{ p: 1, }}   >
                                    <Box sx={{ width: "100%", display: 'flex', flexDirection: "row" }}>
                                        <Box sx={{ width: "70%", mt: 1 }}>
                                            <InputComponent
                                                placeholder={'Shift Name'}
                                                type="text"
                                                size="sm"
                                                name="shift_name"
                                                value={shift_name}
                                                onchange={(e) => updateShiftmasterData(e)}
                                            />
                                        </Box>
                                        <Box sx={{ width: "30%", mt: 1, ml: 0.5 }}>
                                            <InputComponent
                                                placeholder={'Shift Code'}
                                                type="text"
                                                size="sm"
                                                name="shift_code"
                                                value={shift_code}
                                                onchange={(e) => updateShiftmasterData(e)}
                                            />
                                        </Box>
                                    </Box>
                                    <Box sx={{ width: "100%", display: 'flex', flexDirection: "row", mt: 0.5 }}>
                                        <Box sx={{ flex: 1 }}>
                                            <Box sx={{ width: "100%", display: 'flex', flexDirection: "row" }}>
                                                <Box sx={{ flex: 1, mt: 1, ml: 1 }}>
                                                    <Typography level="body1">Check In</Typography>
                                                </Box>
                                                <Box sx={{ flex: 1, }}>
                                                    <Timepicker
                                                        value={checkIn}
                                                        changetextvalue={(e) => SetcheckInTime(e)}
                                                    />
                                                </Box>
                                            </Box>
                                        </Box>
                                        <Box sx={{ flex: 1, ml: 0.5 }}>
                                            <Box sx={{ width: "100%", display: 'flex', flexDirection: "row" }}>
                                                <Box sx={{ flex: 1, mt: 1, ml: 1 }}>
                                                    <Typography level="body1">  Check Out</Typography>
                                                </Box>
                                                <Box sx={{ flex: 1, }}>
                                                    <Timepicker
                                                        value={checkOut}
                                                        changetextvalue={(e) => SetcheckOutTime(e)}
                                                    />
                                                </Box>
                                            </Box>
                                        </Box>
                                    </Box>
                                    <Box sx={{ width: "100%", display: 'flex', flexDirection: "row", mt: 0.5 }}>
                                        <Box sx={{ flex: 1 }}>
                                            <Box sx={{ width: "100%", display: 'flex', flexDirection: "row" }}>
                                                <Box sx={{ flex: 1, mt: 1, ml: 1 }}>
                                                    <Typography level="body1"> Check In Start</Typography>
                                                </Box>
                                                <Box sx={{ flex: 1, }}>
                                                    <Timepicker
                                                        value={checkInStart}
                                                        changetextvalue={(e) => setcheckInStart(e)}
                                                    />
                                                </Box>
                                            </Box>
                                        </Box>
                                        <Box sx={{ flex: 1, ml: 0.5 }}>
                                            <Box sx={{ width: "100%", display: 'flex', flexDirection: "row" }}>
                                                <Box sx={{ flex: 1, mt: 1, ml: 1 }}>
                                                    <Typography level="body1">  Check In End</Typography>
                                                </Box>
                                                <Box sx={{ flex: 1, }}>
                                                    <Timepicker
                                                        value={checkInEnd}
                                                        changetextvalue={(e) => setcheckInEnd(e)}
                                                    />
                                                </Box>
                                            </Box>
                                        </Box>
                                    </Box>
                                    <Box sx={{ width: "100%", display: 'flex', flexDirection: "row", mt: 0.5 }}>
                                        <Box sx={{ flex: 1 }}>
                                            <Box sx={{ width: "100%", display: 'flex', flexDirection: "row" }}>
                                                <Box sx={{ flex: 1, mt: 1, ml: 1 }}>
                                                    <Typography level="body1"> Check Out Start</Typography>
                                                </Box>
                                                <Box sx={{ flex: 1, }}>
                                                    <Timepicker
                                                        value={checkOutStart}
                                                        changetextvalue={(e) => setcheckOutStart(e)}
                                                    />
                                                </Box>
                                            </Box>
                                        </Box>
                                        <Box sx={{ flex: 1, ml: 0.5 }}>
                                            <Box sx={{ width: "100%", display: 'flex', flexDirection: "row" }}>
                                                <Box sx={{ flex: 1, mt: 1, ml: 1 }}>
                                                    <Typography level="body1"> Check Out End</Typography>
                                                </Box>
                                                <Box sx={{ flex: 1, }}>
                                                    <Timepicker
                                                        value={checkOutEnd}
                                                        changetextvalue={(e) => setcheckOutEnd(e)}
                                                    />
                                                </Box>
                                            </Box>
                                        </Box>
                                    </Box>
                                    <Box sx={{ width: "100%", display: 'flex', flexDirection: "row", mt: 0.5 }}>
                                        <Box sx={{ flex: 1 }}>
                                            <Box sx={{ width: "100%", display: 'flex', flexDirection: "row" }}>
                                                <Box sx={{ flex: 1, mt: 1, ml: 1 }}>
                                                    <Typography level="body1">Cross Day</Typography>
                                                </Box>
                                                <Box sx={{ flex: 1 }}>
                                                    <Select
                                                        value={crossday}
                                                        onChange={(event, newValue) => {
                                                            if (newValue !== null) {
                                                                setFormData((prev) => ({ ...prev, crossday: newValue }))
                                                            }
                                                        }}
                                                        size='sm'
                                                        variant='outlined'
                                                    >
                                                        <Option value="0">0</Option>
                                                        <Option value="1">1</Option>
                                                        <Option value="2">2</Option>
                                                    </Select>
                                                </Box>
                                            </Box>
                                        </Box>
                                        <Box sx={{ flex: 1, ml: 0.5 }}>
                                            <Box sx={{ width: "100%", display: 'flex', flexDirection: "row" }}>
                                                <Box sx={{ flex: 1, mt: 1, ml: 1 }}>
                                                    <Typography level="body1"> Duty Day</Typography>
                                                </Box>
                                                <Box sx={{ flex: 1, }}>
                                                    <Select
                                                        value={dutyday}
                                                        onChange={(event, newValue) => {
                                                            if (newValue !== null) {
                                                                setFormData((prev) => ({ ...prev, dutyday: newValue }))
                                                            }
                                                        }}
                                                        size='sm'
                                                        variant='outlined'
                                                    >
                                                        <Option value="1">1</Option>
                                                        <Option value="2">2</Option>
                                                        <Option value="3">3</Option>
                                                    </Select>
                                                </Box>
                                            </Box>
                                        </Box>
                                    </Box>
                                    <Box sx={{ width: "100%", display: 'flex', flexDirection: "row", mt: 0.5 }}>
                                        <Box sx={{ flex: 1 }}>
                                            <Box sx={{ width: "100%", display: 'flex', flexDirection: "row" }}>
                                                <Box sx={{ flex: 1, mt: 1, ml: 1 }}>
                                                    <Typography level="body1">Break Start</Typography>
                                                </Box>
                                                <Box sx={{ flex: 1, }}>
                                                    <Timepicker
                                                        value={BreakStart}
                                                        changetextvalue={(e) => SetBreakTimestart(e)}
                                                    />
                                                </Box>
                                            </Box>
                                        </Box>
                                        <Box sx={{ flex: 1, ml: 0.5 }}>
                                            <Box sx={{ width: "100%", display: 'flex', flexDirection: "row" }}>
                                                <Box sx={{ flex: 1, mt: 1, ml: 1 }}>
                                                    <Typography level="body1">Break End</Typography>
                                                </Box>
                                                <Box sx={{ flex: 1, }}>
                                                    <Timepicker
                                                        value={Breakend}
                                                        changetextvalue={(e) => SetBreakTimeend(e)}
                                                    />
                                                </Box>
                                            </Box>
                                        </Box>
                                    </Box>
                                    <Box sx={{ width: "100%", display: 'flex', flexDirection: "row", mt: 0.5 }}>
                                        <Box sx={{ flex: 1 }}>
                                            <Box sx={{ width: "100%", display: 'flex', flexDirection: "row" }}>
                                                <Box sx={{ flex: 1, mt: 1, ml: 1 }}>
                                                    <Typography level="body1"> Early In Calculation</Typography>
                                                </Box>
                                                <Box sx={{ flex: 1, }}>
                                                    <Select
                                                        value={earlyincalculation}
                                                        onChange={(event, newValue) => {
                                                            if (newValue !== null) {
                                                                setFormData((prev) => ({ ...prev, earlyincalculation: newValue }))
                                                            }
                                                        }}
                                                        size='sm'
                                                        variant='outlined'
                                                    >
                                                        <Option value="1">Calculate As Normal Work Day</Option>
                                                        <Option value="2">Calculate As Over Time</Option>
                                                        <Option value="3">Calculate As Weekend Over Time</Option>
                                                    </Select>
                                                </Box>
                                                <Box sx={{ ml: 0.5 }}>
                                                    <MinutePicker
                                                        value={EarlyIn}
                                                        changeMinuteValue={(e) => setEarlyInTime(e)}
                                                    />
                                                </Box>
                                            </Box>
                                        </Box>
                                        <Box sx={{ flex: 1, ml: 0.5 }}>
                                            <Box sx={{ width: "100%", display: 'flex', flexDirection: "row" }}>
                                                <Box sx={{ flex: 1, mt: 1, ml: 1 }}>
                                                    <Typography level="body1"> Early Out Calculation</Typography>
                                                </Box>
                                                <Box sx={{ flex: 1, }}>
                                                    <Select
                                                        value={earlyoutcalculation}
                                                        onChange={(event, newValue) => {
                                                            if (newValue !== null) {
                                                                setFormData((prev) => ({ ...prev, earlyoutcalculation: newValue }))
                                                            }
                                                        }}
                                                        size='sm'
                                                        variant='outlined'
                                                    >
                                                        <Option value="1">Calculate As Normal Work Day</Option>
                                                        <Option value="2">Calculate As Over Time</Option>
                                                        <Option value="3">Calculate As Weekend Over Time</Option>
                                                    </Select>
                                                </Box>
                                                <Box sx={{ ml: 0.5 }}>
                                                    <MinutePicker
                                                        value={EarlyOut}
                                                        changeMinuteValue={(e) => setEarlyOutTime(e)}
                                                    />
                                                </Box>
                                            </Box>
                                        </Box>
                                    </Box>
                                    <Box sx={{ width: "100%", display: 'flex', flexDirection: "row", mt: 0.5 }}>
                                        <Box sx={{ flex: 1 }}>
                                            <Box sx={{ width: "100%", display: 'flex', flexDirection: "row" }}>
                                                <Box sx={{ flex: 1, mt: 1, ml: 1 }}>
                                                    <Typography level="body1"> Allowed Late In</Typography>
                                                </Box>
                                                <Box sx={{ flex: 1, }}>
                                                    <MinutePicker
                                                        value={LateIn}
                                                        changeMinuteValue={(e) => setlateInTime(e)}
                                                    />
                                                </Box>
                                            </Box>
                                        </Box>
                                        <Box sx={{ flex: 1, ml: 0.5 }}>
                                            <Box sx={{ width: "100%", display: 'flex', flexDirection: "row" }}>
                                                <Box sx={{ flex: 1, mt: 1, ml: 1 }}>
                                                    <Typography level="body1"> Allowed Late Out</Typography>
                                                </Box>
                                                <Box sx={{ flex: 1, }}>
                                                    <MinutePicker
                                                        value={LateOut}
                                                        changeMinuteValue={(e) => setlateOutTime(e)}
                                                    />
                                                </Box>
                                            </Box>
                                        </Box>
                                    </Box>
                                    <Box sx={{ width: "100%", display: 'flex', flexDirection: "row", mt: 0.5 }}>
                                        <Box sx={{ flex: 1 }}>
                                            <Box sx={{ width: "100%", display: 'flex', flexDirection: "row" }}>
                                                <Box sx={{ flex: 1, mt: 1, ml: 1 }}>
                                                    <Typography level="body1">First Half Check In Time</Typography>
                                                </Box>
                                                <Box sx={{ flex: 1, }}>
                                                    <Timepicker
                                                        value={firsthalfcheckin}
                                                        changetextvalue={(e) => SetfirsthalfcheckinTime(e)} />
                                                </Box>
                                            </Box>
                                        </Box>
                                        <Box sx={{ flex: 1, ml: 0.5 }}>
                                            <Box sx={{ width: "100%", display: 'flex', flexDirection: "row" }}>
                                                <Box sx={{ flex: 1, mt: 1, ml: 1 }}>
                                                    <Typography level="body1">  First Half Check Out Time</Typography>
                                                </Box>
                                                <Box sx={{ flex: 1, }}>
                                                    <Timepicker
                                                        value={firsthalfcheckout}
                                                        changetextvalue={(e) => SetfirsthalfcheckOutTime(e)}
                                                    />
                                                </Box>
                                            </Box>
                                        </Box>
                                    </Box>
                                    <Box sx={{ width: "100%", display: 'flex', flexDirection: "row", mt: 0.5 }}>
                                        <Box sx={{ flex: 1 }}>
                                            <Box sx={{ width: "100%", display: 'flex', flexDirection: "row" }}>
                                                <Box sx={{ flex: 1, mt: 1, ml: 1 }}>
                                                    <Typography level="body1">Second Half Check In Time</Typography>
                                                </Box>
                                                <Box sx={{ flex: 1, }}>
                                                    <Timepicker
                                                        value={Secondhalfcheckin}
                                                        changetextvalue={(e) => SetSecondhalfcheckInTime(e)}
                                                    />
                                                </Box>
                                            </Box>
                                        </Box>
                                        <Box sx={{ flex: 1, ml: 0.5 }}>
                                            <Box sx={{ width: "100%", display: 'flex', flexDirection: "row" }}>
                                                <Box sx={{ flex: 1, mt: 1, ml: 1 }}>
                                                    <Typography level="body1">  Second Half Check Out Time</Typography>
                                                </Box>
                                                <Box sx={{ flex: 1, }}>
                                                    <Timepicker
                                                        value={Secondhalfcheckout}
                                                        changetextvalue={(e) => SetSecondhalfcheckOutTime(e)}
                                                    />
                                                </Box>
                                            </Box>
                                        </Box>
                                    </Box>
                                    <Box sx={{ width: "100%", display: 'flex', flexDirection: "row", mt: 1 }}>
                                        <Box sx={{}}>
                                            <JoyCheckbox
                                                label='Night Off'
                                                checked={nightoff}
                                                name="nightoff"
                                                onchange={(e) => updateShiftmasterData(e)}
                                            />
                                        </Box>
                                        <Box sx={{ ml: 0.5 }}>
                                            <JoyCheckbox
                                                label='Shift Status'
                                                checked={shift_status}
                                                name="shift_status"
                                                onchange={(e) => updateShiftmasterData(e)}
                                            />
                                        </Box>
                                        <Box sx={{ ml: 0.5 }}>
                                            <JoyCheckbox
                                                label='24 Hr Shift'
                                                checked={twenty_four}
                                                name="twenty_four"
                                                onchange={(e) => updateShiftmasterData(e)}
                                            />
                                        </Box>
                                    </Box>
                                    <Box sx={{ width: "100%", display: 'flex', flexDirection: "row", mt: 1 }}>
                                        <Button
                                            variant="outlined"
                                            component="label"
                                            size="md"
                                            color="primary"
                                            onClick={submitFormData}
                                        >
                                            <SaveIcon />
                                        </Button>
                                    </Box>
                                </Paper>
                            </Grid>
                            <Grid sx={{ flex: 1 }}>
                                <Paper square elevation={0} sx={{ p: 1 }}>
                                    <ShiftMasterTable update={count} />
                                </Paper>
    
                            </Grid>
                        </Grid>
                    </Box>
                </MasterLayout>
            </>
    )
}

export default memo(ShiftMasterEditPage)
