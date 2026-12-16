import React, { useCallback, useEffect, useMemo, memo, useState } from 'react'
import { useHistory } from 'react-router'
import { axioslogin } from 'src/views/Axios/Axios'
import SessionCheck from 'src/views/Axios/SessionCheck'
import { employeeIdNumber, screenInnerHeight } from 'src/views/Constant/Constant'
import {
    errorNofity,
    succesNofity,
} from 'src/views/CommonCode/Commonfunc'
import { ToastContainer } from 'react-toastify'
import CustomLayout from 'src/views/Component/MuiCustomComponent/CustomLayout'
import {
    Box,
    Button,
    Card,
    Checkbox,
    CssVarsProvider,
    Divider,
    FormControl,
    FormLabel,
    Grid,
    Input,
    Option,
    Select,
    Sheet,
    Stack,
    Tooltip,
    Typography,
} from '@mui/joy'
import SaveIcon from '@mui/icons-material/Save';
import PreviewIcon from '@mui/icons-material/Preview';
import PersonOutlineRoundedIcon from '@mui/icons-material/PersonOutlineRounded';
import WorkOutlineRoundedIcon from '@mui/icons-material/WorkOutlineRounded';
import JoyRegion from 'src/views/MuiComponents/JoyComponent/JoyRegion'
import JoyGender from 'src/views/MuiComponents/JoyComponent/JoyGender'
import JoyBloodGroup from 'src/views/MuiComponents/JoyComponent/JoyBloodGroup'
import JoyReligion from 'src/views/MuiComponents/JoyComponent/JoyReligion'
import JoyBranchSelect from 'src/views/MuiComponents/JoyComponent/JoyBranchSelect'
import JoyInstitutionSelect from 'src/views/MuiComponents/JoyComponent/JoyInstitutionSelect'
import JoyDesignationSelect from 'src/views/MuiComponents/JoyComponent/JoyDesignationSelect'
import JoyGradeSelect from 'src/views/MuiComponents/JoyComponent/JoyGradeSelect'
import JoyDoctorTypeSelect from 'src/views/MuiComponents/JoyComponent/JoyDoctorTypeSelect'
import { addDays, addYears, differenceInYears, endOfMonth, format, isValid } from 'date-fns'
import { useDispatch, useSelector } from 'react-redux'
import _ from 'underscore'
import JoyDepartment from 'src/views/MuiComponents/JoyComponent/JoyDepartment'
import JoyDepartmentSection from 'src/views/MuiComponents/JoyComponent/JoyDepartmentSection'
import { setDepartment } from 'src/redux/actions/Department.action'
import { getDepartmentSection } from 'src/redux/actions/Common.Action'
import JoyClicnicalType from 'src/views/MuiComponents/JoyComponent/JoyClicnicalType'
import DoctorsCategory from './DoctorsCategory'

const FormField = ({ label, xs = 12, sm = 6, md = 3, children }) => (
    <Grid xs={xs} sm={sm} md={md}>
        <FormControl
            size="sm"
            sx={{
                width: '100%',
                '& .MuiSelect-root, & .MuiInput-root, & .MuiAutocomplete-root': {
                    width: '100%',
                    minHeight: '36px',
                    '--Input-minHeight': '36px',
                    '--Select-minHeight': '36px',
                    fontSize: '0.84rem',
                },
            }}
        >
            {label && (
                <FormLabel sx={{ fontSize: '0.72rem', fontWeight: 600, mb: 0.35 }}>
                    {label}
                </FormLabel>
            )}
            {children}
        </FormControl>
    </Grid>
)

const DateInputField = ({ value, onChange }) => {
    const formattedValue = value && isValid(new Date(value)) ? format(new Date(value), 'yyyy-MM-dd') : ''
    const maxDate = format(new Date(), 'yyyy-MM-dd')

    return (
        <Input
            type="date"
            size="sm"
            fullWidth
            value={formattedValue}
            slotProps={{ input: { max: maxDate } }}
            onChange={(e) => {
                const nextVal = e.target.value
                if (nextVal) {
                    onChange(new Date(`${nextVal}T00:00:00`))
                }
            }}
        />
    )
}

const DoctorRegistration = () => {

    const history = useHistory();
    const dispatch = useDispatch()
    const [salutation, setSalutation] = useState(4)
    const [empname, setEmpname] = useState('')
    const [empno, setEmpno] = useState('')

    const [addressPermnt1, setaddressPermnt1] = useState('')
    const [addressPermnt2, setaddressPermnt2] = useState('')
    const [permantPin, setPermantPin] = useState('')
    const [region1, setRegion1] = useState(0)

    const [addressPresent1, setaddressPresent1] = useState('')
    const [addressPresent2, setaddressPresent2] = useState('')
    const [presentPin, setPresentPin] = useState('')
    const [region2, setRegion2] = useState(0)
    const [gender, setGender] = useState(0)
    const [mobileno, setMobileno] = useState('')
    const [landphone, setLandphone] = useState('')
    const [email, setEmail] = useState('')
    const [bloodgrp, setBloodgrp] = useState(0)
    const [religion, setReligion] = useState(0)
    const [dateofbirth, setdateofbirth] = useState(new Date())
    const [dept, setDept] = useState(0)
    const [deptSect, setDeptSect] = useState(0)
    const [institute, setInstitute] = useState(0)
    const [designation, setDesignation] = useState(0)
    const [category, setCategory] = useState(0)
    const [Salary, setSalary] = useState('')
    const [empstatus, setempstatus] = useState(true)
    const [branch, setBranch] = useState(0)
    const [grade, setGrade] = useState(0)

    const [dateofjoining, setDateofJoining] = useState(new Date())
    const [doctortype, setDoctortype] = useState(true)
    const [doct, setDoct] = useState(0)
    const [retirementyear, setretirementyear] = useState(new Date())
    const [cont_gracedate, setcont_gracedate] = useState(new Date())
    const [probationendDate, setProbationEndDate] = useState(new Date())
    const [cont_perioddate, setcont_perioddate] = useState(new Date())
    const [contractflag, setcontractflag] = useState(0)
    const [prob_status, setProb_status] = useState(0)
    const [clinictype, setClinictype] = useState(0)
    // const [doctor, setDoctor] = useState(true)
    const [leaveprocesstype, setLeaveprocesstype] = useState(0)
    const [nmc_regno, setNmc_regno] = useState('')
    // usestate for age
    const [agestate, agesetstate] = useState({
        yearage: 0,
        mnthage: 0,
        dayge: 0,
    })
    const { yearage, mnthage, dayge } = agestate

    useEffect(() => {
        dispatch(setDepartment());

        if (dept !== 0) {
            dispatch(getDepartmentSection(dept))
        }
    }, [dispatch, dept])

    const state = useSelector((state) => state?.getCommonSettings, _.isEqual)

    const getBirthDate = useCallback((date) => {
        setdateofbirth(date)
        const age_now = differenceInYears(new Date(), new Date(date))
        var today = new Date()
        var birthDate = new Date(date) // create a date object directly from `dateofbirth` argument
        var dayage
        var monthage

        if (birthDate.getDate() > today.getDate()) {
            dayage = birthDate.getDate() - today.getDate()
        } else {
            dayage = today.getDate() - birthDate.getDate()
        }
        if (birthDate.getMonth() > today.getMonth()) {
            monthage = birthDate.getMonth() - today.getMonth()
        } else {
            monthage = today.getMonth() - birthDate.getMonth()
        }
        const agefromnaw = {
            yearage: age_now,
            mnthage: monthage,
            dayge: dayage,
        }
        agesetstate(agefromnaw)

        const retirementyear = addYears(birthDate, 56)
        setretirementyear(retirementyear)
    }, [])

    useEffect(() => {
        // employee category details when a selected
        if (category !== 0) {
            const getcategorydata = async () => {
                const result = await axioslogin.get(`/empcat/${category}`)
                const { data } = result.data
                var today = new Date(dateofjoining)
                var cont_grace = data[0].cont_grace
                var ecat_cont_period = data[0].ecat_cont_period
                var ecat_prob_period = data[0].ecat_prob_period
                if (ecat_cont_period > 0) {
                    setcont_perioddate(addDays(new Date(today), new Date(ecat_cont_period)))
                    setcontractflag(1)
                } else {
                    setcont_perioddate(new Date('0000:00:00'))
                    setcontractflag(0)
                }
                if (cont_grace > 0) {
                    setcont_gracedate(addDays(new Date(today), new Date(cont_grace)))
                } else {
                    setcont_gracedate(new Date('0000:00:00'))
                }
                if (ecat_prob_period > 0) {
                    setProbationEndDate(addDays(new Date(today), new Date(ecat_prob_period)))
                    setProb_status(1)
                } else {
                    setProbationEndDate(new Date('0000:00:00'))
                    setProb_status(0)
                }
            }
            getcategorydata()
        }
    }, [category, dateofjoining])

    // data for sumbimssion
    const submitdata = useMemo(() => {
        return {
            em_no: empno,
            em_salutation: salutation,
            em_name: empname,
            em_gender: gender,
            em_dob: format(new Date(dateofbirth), 'yyyy-MM-dd'),
            em_age_year: yearage,
            em_doj: format(new Date(dateofjoining), 'yyyy-MM-dd'),
            em_mobile: mobileno,
            em_phone: landphone,
            em_email: email,
            em_branch: branch,
            em_department: dept,
            em_dept_section: deptSect,
            em_institution_type: institute,
            em_designation: designation,
            em_doc_type: doctortype === true ? doct : null,
            em_category: category,
            em_prob_end_date: format(endOfMonth(new Date(probationendDate)), 'yyyy-MM-dd'),
            em_conf_end_date: format(endOfMonth(new Date(cont_gracedate)), 'yyyy-MM-dd'),
            em_retirement_date: format(endOfMonth(new Date(retirementyear)), 'yyyy-MM-dd'),
            em_contract_end_date: format(endOfMonth(new Date(cont_perioddate)), 'yyyy-MM-dd'),
            em_status: empstatus === true ? 1 : 0,
            create_user: employeeIdNumber(),
            addressPermnt1: addressPermnt1,
            addressPermnt2: addressPermnt2,
            perPincode: permantPin,
            em_region: region1,
            addressPresent1: addressPresent1,
            addressPresent2: addressPresent2,
            presPincode: presentPin,
            hrm_region2: region2,
            blood_slno: bloodgrp,
            em_age_month: mnthage,
            em_age_day: dayge,
            hrm_religion: religion,
            contractflag: contractflag,
            probation_status: prob_status,
            gross_salary: Salary,
            recomend_salary: Salary,
            clinicaltype: clinictype,
            doctor_status: 1,
            leaveprocess_type: leaveprocesstype,
            nmc_regno: nmc_regno
        }
    }, [
        empno, salutation, empname, gender, dateofbirth, branch, dept, deptSect, institute, doct, region2,
        cont_gracedate, dateofjoining, category, retirementyear, cont_perioddate, permantPin, region1,
        yearage, mobileno, landphone, email, designation, bloodgrp, presentPin, mnthage, dayge, religion,
        Salary, empstatus, addressPermnt1, addressPermnt2, addressPresent1, addressPresent2, doctortype,
        probationendDate, prob_status, contractflag, clinictype, leaveprocesstype, nmc_regno
    ])

    const clearForm = useCallback(() => {
        setEmpno('')
        setEmpname('')
        setGender(0)
        setdateofbirth(new Date())
        setDateofJoining(new Date())
        setSalary('')
        setaddressPermnt1('')
        setaddressPermnt2('')
        setaddressPresent1('')
        setaddressPresent2('')
        setPermantPin('')
        setPresentPin('')
        setLandphone('')
        setMobileno('')
        setEmail('')
        agesetstate(0)
        setDept(0)
        setGrade(0)
        setRegion1(0)
        setCategory(0)
        setBloodgrp(0)
        setDoct(0)
        setSalutation(0)
        setBranch(0)
        setDeptSect(0)
        setInstitute(0)
        setDesignation(0)
        setReligion(0)
        setRegion2(0)
        setcont_perioddate(new Date())
        setProbationEndDate(new Date())
        setretirementyear(new Date())
        setcont_gracedate(new Date())
        setClinictype(0)
        //setDoctor(false)
        setcontractflag(0)
        setProb_status(0)
    }, [])

    // for submition
    const submitemployeerecord = useCallback(
        (e) => {
            e.preventDefault()
            const contractEmployee = async () => {
                const result = await axioslogin.post('/empmast', submitdata)
                const { success, message } = result.data
                if (success === 1) {
                    const result = await axioslogin.get(`/empmast/${empno}`)
                    const { success, data, message } = result.data
                    if (success === 1) {
                        const { em_id } = data[0]
                        const submitemployee = {
                            emp_no: empno,
                            emp_id: em_id,
                            emp_status: empstatus === true ? 1 : 0,
                            emp_email: email,
                            emp_username: empno,
                            emp_password: empno,
                            create_user: employeeIdNumber(),
                        }
                        // update hrm_employee table
                        const resultemployee = await axioslogin.post('/employee', submitemployee)
                        const { success, message } = resultemployee.data
                        if (success === 1) {
                            const postdataverify = {
                                em_id: em_id,
                                verification_required: state?.verification_level === 1 || state?.verification_level === 2 ? 1 : 0,
                                second_level_required: state?.verification_level === 2 ? 1 : 0,
                            }
                            //inserting details hrm_emp_verification table
                            const result = await axioslogin.post('/empVerification', postdataverify)
                            const { success } = result.data
                            if (success === 1) {
                                const postContractDetl = {
                                    em_id: em_id,
                                    em_no: empno,
                                    em_cont_start: format(new Date(dateofjoining), 'yyyy-MM-dd'),
                                    em_cont_end: format(endOfMonth(new Date(cont_perioddate)), 'yyyy-MM-dd'),
                                    em_prob_end_date: format(endOfMonth(new Date(probationendDate)), 'yyyy-MM-dd'),
                                    em_conf_end_date: format(endOfMonth(new Date(cont_gracedate)), 'yyyy-MM-dd'),
                                    status: 0
                                }
                                const result = await axioslogin.post('/empmast/createContract', postContractDetl)
                                const { success, message } = result.data
                                if (success === 1) {
                                    const result = await axioslogin.post('/Vaccination/vaccinentry', submitemployee)
                                    const { success, message } = result.data
                                    if (success === 1) {
                                        const TrainingEntry = {
                                            em_id: em_id,
                                            em_no: empno,
                                            joining_date: format(new Date(dateofjoining), 'yyyy-MM-dd'),
                                            assign_status: 0,
                                            create_user: employeeIdNumber()
                                        }
                                        const result2 = await axioslogin.post('/TrainingAfterJoining/insertTrainingMaster', TrainingEntry)
                                        const { success, message } = result2.data
                                        if (success === 1) {
                                            clearForm()
                                            history.push(`/Home/Prfle/${empno}/${em_id}`)
                                            succesNofity(message)
                                        }
                                        else {
                                            errorNofity(message + 'Contact IT')
                                        }
                                    } else {
                                        errorNofity(message + 'Contact IT')
                                    }
                                } else {
                                    errorNofity(message + 'Contact IT')
                                }
                            } else {
                                errorNofity(message + 'Contact IT')
                            }
                        } else {
                            errorNofity(message + 'Contact IT')
                        }
                    } else {
                        errorNofity(message + 'Contact IT')
                    }
                } else {
                    errorNofity(message + 'Contact IT!')
                }
            }

            const permanentEmployee = async () => {
                const result = await axioslogin.post('/empmast', submitdata)
                const { success, message } = result.data
                if (success === 1) {
                    const result = await axioslogin.get(`/empmast/${empno}`)
                    const { success, data } = result.data
                    if (success === 1) {
                        const { em_id } = data[0]
                        const submitemployee = {
                            emp_no: empno,
                            emp_id: em_id,
                            emp_status: empstatus === true ? 1 : 0,
                            emp_email: email,
                            emp_username: empno,
                            emp_password: empno,
                            create_user: employeeIdNumber(),
                        }
                        // update hrm_employee table
                        const resultemployee = await axioslogin.post('/employee', submitemployee)
                        const { success } = resultemployee.data
                        if (success === 1) {
                            const postdataverify = {
                                em_id: em_id,
                                verification_required: state?.verification_level === 1 || state?.verification_level === 2 ? 1 : 0,
                                second_level_required: state?.verification_level === 2 ? 1 : 0,
                            }
                            const result = await axioslogin.post('/empVerification', postdataverify)
                            const { success, message } = result.data
                            if (success === 1) {
                                const result = await axioslogin.post('/Vaccination/vaccinentry', submitemployee)
                                const { success, message } = result.data
                                if (success === 1) {
                                    const TrainingEntry = {
                                        em_id: em_id,
                                        em_no: empno,
                                        joining_date: format(new Date(dateofjoining), 'yyyy-MM-dd'),
                                        assign_status: 0,
                                        create_user: employeeIdNumber()
                                    }
                                    const result2 = await axioslogin.post('/TrainingAfterJoining/insertTrainingMaster', TrainingEntry)
                                    const { success, message } = result2.data
                                    if (success === 1) {
                                        clearForm()
                                        history.push(`/Home/Prfle/${empno}/${em_id}`)
                                        succesNofity(message)
                                    }
                                    else {
                                        errorNofity(message + 'Contact IT')
                                    }
                                } else {
                                    errorNofity(message)
                                }
                            } else {
                                errorNofity(message)
                            }
                        } else if (success === 0) {
                            errorNofity(message + 'Contact IT')
                        }
                    } else {
                        errorNofity(message + 'Contact IT')
                    }
                } else {
                    errorNofity(message + 'Contact IT')
                }
            }

            if (contractflag === 1) {
                contractEmployee(submitdata)
            } else {
                permanentEmployee(submitdata)
            }
        }, [submitdata, empno, probationendDate, cont_perioddate, dateofjoining, cont_gracedate, contractflag,
        clearForm, email, empstatus, history, state])

    const toTable = useCallback(() => {
        history.push('/Home/DoctorRegisterTable')
    }, [history])


    return (
        <>
            <SessionCheck />
            <ToastContainer />
            <CustomLayout title="Doctor Register" displayClose={true} >
                <CssVarsProvider>
                    <Box
                        sx={{
                            width: '100%',
                            flex: 1,
                            height: screenInnerHeight - 128,
                            display: 'flex',
                            flexDirection: 'column',
                            overflow: 'hidden',
                            bgcolor: 'background.level1',
                        }}
                    >
                        {/* Scrollable Form Body */}
                        <Stack
                            spacing={1.25}
                            sx={{
                                flex: 1,
                                overflowY: 'auto',
                                p: { xs: 1, sm: 1.5 },
                            }}
                        >
                            {/* Personal Details Card */}
                            <Card
                                variant="outlined"
                                sx={{
                                    p: { xs: 1.25, sm: 1.75 },
                                    borderRadius: 'md',
                                    bgcolor: 'background.surface',
                                    boxShadow: 'xs',
                                }}
                            >
                                <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 0.75 }}>
                                    <Sheet
                                        variant="soft"
                                        color="primary"
                                        sx={{
                                            width: 28,
                                            height: 28,
                                            borderRadius: 'sm',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                        }}
                                    >
                                        <PersonOutlineRoundedIcon fontSize="small" />
                                    </Sheet>
                                    <Typography level="title-sm" fontWeight={700}>
                                        Personal Details
                                    </Typography>
                                </Stack>
                                <Divider sx={{ mb: 1.25 }} />

                                <Grid container spacing={1.15}>
                                    {/* Row 1: Identity */}
                                    <FormField label="Salutation" xs={4} sm={3} md={2}>
                                        <Select
                                            value={salutation}
                                            onChange={(event, newValue) => {
                                                setSalutation(newValue);
                                            }}
                                            size="sm"
                                            variant="outlined"
                                            disabled
                                        >
                                            <Option disabled value={salutation}>Dr</Option>
                                        </Select>
                                    </FormField>

                                    <FormField label="Doctor Name" xs={8} sm={9} md={6}>
                                        <Input
                                            type="text"
                                            size="sm"
                                            fullWidth
                                            autoComplete="off"
                                            placeholder="Employee Name"
                                            name="empname"
                                            value={empname}
                                            onChange={(e) => setEmpname(e.target.value)}
                                        />
                                    </FormField>

                                    <FormField label="Employee Number" xs={12} sm={6} md={4}>
                                        <Input
                                            type="text"
                                            size="sm"
                                            fullWidth
                                            autoComplete="off"
                                            placeholder="Employee Number"
                                            name="empno"
                                            value={empno}
                                            onChange={(e) => setEmpno(e.target.value)}
                                        />
                                    </FormField>

                                    {/* Row 2: Permanent Address */}
                                    <FormField label="Permanent House Name" xs={12} sm={6} md={3}>
                                        <Input
                                            type="text"
                                            size="sm"
                                            fullWidth
                                            autoComplete="off"
                                            placeholder="Permanent House Name"
                                            name="addressPermnt1"
                                            value={addressPermnt1}
                                            onChange={(e) => setaddressPermnt1(e.target.value)}
                                        />
                                    </FormField>

                                    <FormField label="Permanent Street / Place" xs={12} sm={6} md={4}>
                                        <Input
                                            type="text"
                                            size="sm"
                                            fullWidth
                                            autoComplete="off"
                                            placeholder="Permanent Street Name"
                                            name="addressPermnt2"
                                            value={addressPermnt2}
                                            onChange={(e) => setaddressPermnt2(e.target.value)}
                                        />
                                    </FormField>

                                    <FormField label="Permanent Pincode" xs={12} sm={6} md={2}>
                                        <Input
                                            type="text"
                                            size="sm"
                                            fullWidth
                                            autoComplete="off"
                                            placeholder="Pincode"
                                            name="permantPin"
                                            value={permantPin}
                                            onChange={(e) => setPermantPin(e.target.value)}
                                        />
                                    </FormField>

                                    <FormField label="Permanent Region" xs={12} sm={6} md={3}>
                                        <JoyRegion regValue={region1} getRegion={setRegion1} />
                                    </FormField>

                                    {/* Row 3: Present Address */}
                                    <FormField label="Present House Name" xs={12} sm={6} md={3}>
                                        <Input
                                            type="text"
                                            size="sm"
                                            fullWidth
                                            autoComplete="off"
                                            placeholder="Present House Name"
                                            name="addressPresent1"
                                            value={addressPresent1}
                                            onChange={(e) => setaddressPresent1(e.target.value)}
                                        />
                                    </FormField>

                                    <FormField label="Present Street / Place" xs={12} sm={6} md={4}>
                                        <Input
                                            type="text"
                                            size="sm"
                                            fullWidth
                                            autoComplete="off"
                                            placeholder="Present Street Name"
                                            name="addressPresent2"
                                            value={addressPresent2}
                                            onChange={(e) => setaddressPresent2(e.target.value)}
                                        />
                                    </FormField>

                                    <FormField label="Present Pincode" xs={12} sm={6} md={2}>
                                        <Input
                                            type="text"
                                            size="sm"
                                            fullWidth
                                            autoComplete="off"
                                            placeholder="Pincode"
                                            name="presentPin"
                                            value={presentPin}
                                            onChange={(e) => setPresentPin(e.target.value)}
                                        />
                                    </FormField>

                                    <FormField label="Present Region" xs={12} sm={6} md={3}>
                                        <JoyRegion regValue={region2} getRegion={setRegion2} />
                                    </FormField>

                                    {/* Row 4: Contact Info */}
                                    <FormField label="Gender" xs={12} sm={6} md={3}>
                                        <JoyGender value={gender} setValue={setGender} />
                                    </FormField>

                                    <FormField label="Mobile Number" xs={12} sm={6} md={3}>
                                        <Input
                                            type="text"
                                            size="sm"
                                            fullWidth
                                            autoComplete="off"
                                            placeholder="Mobile Number"
                                            name="mobileno"
                                            value={mobileno}
                                            onChange={(e) => setMobileno(e.target.value)}
                                        />
                                    </FormField>

                                    <FormField label="Landline Number" xs={12} sm={6} md={3}>
                                        <Input
                                            type="text"
                                            size="sm"
                                            fullWidth
                                            autoComplete="off"
                                            placeholder="Land Phone"
                                            name="landphone"
                                            value={landphone}
                                            onChange={(e) => setLandphone(e.target.value)}
                                        />
                                    </FormField>

                                    <FormField label="Email Address" xs={12} sm={6} md={3}>
                                        <Input
                                            type="email"
                                            size="sm"
                                            fullWidth
                                            autoComplete="off"
                                            placeholder="Email"
                                            name="email"
                                            value={email}
                                            onChange={(e) => setEmail(e.target.value)}
                                        />
                                    </FormField>

                                    {/* Row 5: Demographics & Birth Date */}
                                    <FormField label="Blood Group" xs={12} sm={6} md={3}>
                                        <JoyBloodGroup value={bloodgrp} setValue={setBloodgrp} />
                                    </FormField>

                                    <FormField label="Religion" xs={12} sm={6} md={3}>
                                        <JoyReligion value={religion} setValue={setReligion} />
                                    </FormField>

                                    <FormField label="Date of Birth" xs={12} sm={6} md={3}>
                                        <DateInputField value={dateofbirth} onChange={getBirthDate} />
                                    </FormField>

                                    <FormField label="Age (Years / Months / Days)" xs={12} sm={6} md={3}>
                                        <Grid container spacing={0.75}>
                                            <Grid xs={4}>
                                                <Input
                                                    type="text"
                                                    size="sm"
                                                    fullWidth
                                                    placeholder="Y"
                                                    name="yearage"
                                                    value={yearage}
                                                    disabled
                                                />
                                            </Grid>
                                            <Grid xs={4}>
                                                <Input
                                                    type="text"
                                                    size="sm"
                                                    fullWidth
                                                    placeholder="M"
                                                    name="mnthage"
                                                    value={mnthage}
                                                    disabled
                                                />
                                            </Grid>
                                            <Grid xs={4}>
                                                <Input
                                                    type="text"
                                                    size="sm"
                                                    fullWidth
                                                    placeholder="D"
                                                    name="dayge"
                                                    value={dayge}
                                                    disabled
                                                />
                                            </Grid>
                                        </Grid>
                                    </FormField>
                                </Grid>
                            </Card>

                            {/* Official Details Card */}
                            <Card
                                variant="outlined"
                                sx={{
                                    p: { xs: 1.25, sm: 1.75 },
                                    borderRadius: 'md',
                                    bgcolor: 'background.surface',
                                    boxShadow: 'xs',
                                }}
                            >
                                <Stack
                                    direction="row"
                                    alignItems="center"
                                    justifyContent="space-between"
                                    flexWrap="wrap"
                                    gap={1}
                                    sx={{ mb: 0.75 }}
                                >
                                    <Stack direction="row" alignItems="center" spacing={1}>
                                        <Sheet
                                            variant="soft"
                                            color="success"
                                            sx={{
                                                width: 28,
                                                height: 28,
                                                borderRadius: 'sm',
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                            }}
                                        >
                                            <WorkOutlineRoundedIcon fontSize="small" />
                                        </Sheet>
                                        <Typography level="title-sm" fontWeight={700}>
                                            Official Details
                                        </Typography>
                                    </Stack>

                                    <Stack direction="row" alignItems="center" spacing={2} flexWrap="wrap">
                                        <Checkbox
                                            size="sm"
                                            label="Doctor Type"
                                            name="doctortype"
                                            checked={doctortype}
                                            onChange={(e) => setDoctortype(e.target.checked)}
                                        />
                                        <Checkbox
                                            size="sm"
                                            label="Employee Status"
                                            name="empstatus"
                                            checked={empstatus}
                                            onChange={(e) => setempstatus(e.target.checked)}
                                        />
                                    </Stack>
                                </Stack>
                                <Divider sx={{ mb: 1.25 }} />

                                <Grid container spacing={1.15}>
                                    {/* Row 1 */}
                                    <FormField label="Date of Joining" xs={12} sm={6} md={3}>
                                        <DateInputField value={dateofjoining} onChange={(date) => setDateofJoining(date)} />
                                    </FormField>

                                    <FormField label="Grade" xs={12} sm={6} md={3}>
                                        <JoyGradeSelect value={grade} setValue={setGrade} />
                                    </FormField>

                                    <FormField label="Doctor Type" xs={12} sm={6} md={3}>
                                        <JoyDoctorTypeSelect value={doct} setValue={setDoct} disabled={doctortype === true ? false : true} />
                                    </FormField>

                                    <FormField label="Branch" xs={12} sm={6} md={3}>
                                        <JoyBranchSelect value={branch} setValue={setBranch} />
                                    </FormField>

                                    {/* Row 2 */}
                                    <FormField label="Department" xs={12} sm={6} md={3}>
                                        <JoyDepartment deptValue={dept} getDept={setDept} />
                                    </FormField>

                                    <FormField label="Department Section" xs={12} sm={6} md={3}>
                                        <JoyDepartmentSection sectValues={deptSect} getSection={setDeptSect} dept={dept} />
                                    </FormField>

                                    <FormField label="Institution Type" xs={12} sm={6} md={3}>
                                        <JoyInstitutionSelect value={institute} setValue={setInstitute} />
                                    </FormField>

                                    <FormField label="Designation" xs={12} sm={6} md={3}>
                                        <JoyDesignationSelect desgValue={designation} getDesg={setDesignation} />
                                    </FormField>

                                    {/* Row 3 */}
                                    <FormField label="Doctor Category" xs={12} sm={6} md={3}>
                                        <DoctorsCategory value={category} setValue={setCategory} />
                                    </FormField>

                                    <FormField label="Clinical Type" xs={12} sm={6} md={3}>
                                        <JoyClicnicalType value={clinictype} setValue={setClinictype} disabled={true} />
                                    </FormField>

                                    <FormField label="Employee Holiday Type" xs={12} sm={6} md={3}>
                                        <Select
                                            value={leaveprocesstype}
                                            onChange={(event, newValue) => {
                                                setLeaveprocesstype(newValue);
                                            }}
                                            size="sm"
                                            variant="outlined"
                                        >
                                            <Option value={0} disabled>Select Holiday Type</Option>
                                            <Option value={1}>General</Option>
                                            <Option value={2}>Accademic</Option>
                                        </Select>
                                    </FormField>

                                    <FormField label="Proposed Salary" xs={12} sm={6} md={3}>
                                        <Input
                                            type="text"
                                            size="sm"
                                            fullWidth
                                            autoComplete="off"
                                            placeholder="Proposed Salary"
                                            name="Salary"
                                            value={Salary}
                                            onChange={(e) => setSalary(e.target.value)}
                                        />
                                    </FormField>

                                    {/* Row 4 */}
                                    <FormField label="NMC Attendance ID" xs={12} sm={6} md={3}>
                                        <Input
                                            type="text"
                                            size="sm"
                                            fullWidth
                                            autoComplete="off"
                                            placeholder="NMC Attendance Id"
                                            name="nmc_regno"
                                            value={nmc_regno}
                                            onChange={(e) => setNmc_regno(e.target.value)}
                                        />
                                    </FormField>
                                </Grid>
                            </Card>
                        </Stack>

                        {/* Sticky Bottom Action Bar */}
                        <Sheet
                            variant="outlined"
                            sx={{
                                px: { xs: 1.5, sm: 2 },
                                py: 1,
                                borderBottom: 'none',
                                borderLeft: 'none',
                                borderRight: 'none',
                                bgcolor: 'background.surface',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'flex-end',
                                gap: 1.25,
                                flexShrink: 0,
                            }}
                        >
                            <Tooltip title="View Registered Doctors" placement="top" arrow>
                                <Button
                                    variant="outlined"
                                    size="sm"
                                    color="neutral"
                                    startDecorator={<PreviewIcon fontSize="small" />}
                                    onClick={toTable}
                                >
                                    View List
                                </Button>
                            </Tooltip>
                            <Tooltip title="Save Doctor Record" placement="top" arrow>
                                <Button
                                    variant="solid"
                                    size="sm"
                                    color="primary"
                                    startDecorator={<SaveIcon fontSize="small" />}
                                    onClick={submitemployeerecord}
                                    sx={{
                                        bgcolor: '#0f4c5c',
                                        '&:hover': { bgcolor: '#0b3a46' },
                                    }}
                                >
                                    Register Doctor
                                </Button>
                            </Tooltip>
                        </Sheet>
                    </Box>
                </CssVarsProvider>
            </CustomLayout>
        </>

    )
}

export default memo(DoctorRegistration)