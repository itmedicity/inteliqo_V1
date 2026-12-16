import React, { useCallback, useEffect, useMemo, memo, useState } from 'react'
import { useHistory, useParams } from 'react-router'
import moment from 'moment'
import { axioslogin } from 'src/views/Axios/Axios'
import SessionCheck from 'src/views/Axios/SessionCheck'
import { employeeIdNumber, screenInnerHeight } from 'src/views/Constant/Constant'
import {
  errorNofity,
  infoNofity,
  succesNofity,
  warningNofity,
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
import JoySalutation from 'src/views/MuiComponents/JoyComponent/JoySalutation'
import SaveIcon from '@mui/icons-material/Save'
import PreviewIcon from '@mui/icons-material/Preview'
import PersonOutlineRoundedIcon from '@mui/icons-material/PersonOutlineRounded'
import WorkOutlineRoundedIcon from '@mui/icons-material/WorkOutlineRounded'
import JoyRegion from 'src/views/MuiComponents/JoyComponent/JoyRegion'
import JoyGender from 'src/views/MuiComponents/JoyComponent/JoyGender'
import JoyBloodGroup from 'src/views/MuiComponents/JoyComponent/JoyBloodGroup'
import JoyReligion from 'src/views/MuiComponents/JoyComponent/JoyReligion'
import JoyBranchSelect from 'src/views/MuiComponents/JoyComponent/JoyBranchSelect'
import JoyInstitutionSelect from 'src/views/MuiComponents/JoyComponent/JoyInstitutionSelect'
import JoyDesignationSelect from 'src/views/MuiComponents/JoyComponent/JoyDesignationSelect'
import JoyGradeSelect from 'src/views/MuiComponents/JoyComponent/JoyGradeSelect'
import JoyDoctorTypeSelect from 'src/views/MuiComponents/JoyComponent/JoyDoctorTypeSelect'
import { addDays, addYears, endOfMonth, isBefore } from 'date-fns'
import CloseIcon from '@mui/icons-material/Close'
import JoyDepartment from 'src/views/MuiComponents/JoyComponent/JoyDepartment'
import JoyDepartmentSection from 'src/views/MuiComponents/JoyComponent/JoyDepartmentSection'
import { setDepartment } from 'src/redux/actions/Department.action'
import { useDispatch } from 'react-redux'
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

const DoctorRegistrationEdit = () => {
  const { id, no } = useParams()
  const history = useHistory()
  const dispatch = useDispatch()

  const [salutation, setSalutation] = useState(0)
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
  const [dateofbirth, setdateofbirth] = useState('')
  const [dept, setDept] = useState(0)
  const [deptSect, setDeptSect] = useState(0)
  const [institute, setInstitute] = useState(0)
  const [designation, setDesignation] = useState(0)
  const [category, setCategory] = useState(0)
  const [Salary, setSalary] = useState('')
  const [empstatus, setempstatus] = useState(true)
  const [branch, setBranch] = useState(0)
  const [grade, setGrade] = useState(0)

  const [dateofjoining, setDateofJoining] = useState('')
  const [doctortype, setDoctortype] = useState(false)
  const [doct, setDoct] = useState(0)
  const [retirementyear, setretirementyear] = useState('')
  const [cont_gracedate, setcont_gracedate] = useState('')
  const [probationendDate, setProbationEndDate] = useState('')
  const [cont_perioddate, setcont_perioddate] = useState('')
  const [contractflag, setcontractflag] = useState(0)
  const [prob_status, setProb_status] = useState(0)

  const [oldCategory, setOldCategory] = useState(0)
  const [oldContract_Status, setOldContract_Status] = useState(0)
  const [oldprob_end_date, setOldprob_end_date] = useState(moment(new Date()).format('YYYY-MM-DD'))
  const [old_cont_end_date, setOld_cont_end_date] = useState(
    moment(new Date()).format('YYYY-MM-DD'),
  )
  const [oldDoj, setOldDoj] = useState('')
  //const [oldprob_status, setOld_prob_Status] = useState(0)

  const [clinictype, setClinictype] = useState(0)
  const [doctor, setDoctor] = useState(false)
  const [leaveprocesstype, setLeaveprocesstype] = useState(0)
  const [nmc_regno, setNmc_regno] = useState('')

  useEffect(() => {
    dispatch(setDepartment())

    if (dept !== 0) {
      dispatch(getDepartmentSection(dept))
    }
  }, [dispatch, dept])

  // usestate for age
  const [agestate, agesetstate] = useState({
    yearage: 0,
    mnthage: 0,
    dayge: 0,
  })
  const { yearage, mnthage, dayge } = agestate

  const getBirthDate = useCallback((e) => {
    setdateofbirth(e.target.value)
    var dateofbirth = e.target.value
    var today = new Date()
    var birthDate = new Date(dateofbirth) // create a date object directly from `dateofbirth` argument
    var age_now = today.getFullYear() - birthDate.getFullYear()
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

    var retirementyear = addYears(birthDate, 56)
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
          setcont_perioddate(addDays(today, ecat_cont_period))
          setcontractflag(1)
        } else {
          setcont_perioddate(new Date('0000:00:00'))
          setcontractflag(0)
        }
        if (cont_grace > 0) {
          setcont_gracedate(addDays(today, cont_grace))
        } else {
          setcont_gracedate(new Date('0000:00:00'))
        }
        if (ecat_prob_period > 0) {
          setProbationEndDate(addDays(today, ecat_prob_period))
          setProb_status(1)
        } else {
          setProbationEndDate(new Date('0000:00:00'))
          setProb_status(0)
        }
      }
      getcategorydata()
    }

    if (oldCategory !== 0) {
      const getOldContractDetail = async () => {
        const result = await axioslogin.get(`/empcat/${oldCategory}`)
        const { data, success } = result.data
        if (success === 1) {
          const { ecat_cont } = data[0]
          setOldContract_Status(ecat_cont)
        } else {
          setOldContract_Status(0)
        }
      }
      getOldContractDetail()
    }
  }, [category, dateofjoining, oldCategory])

  useEffect(() => {
    const getEmployeedetails = async () => {
      const result = await axioslogin.get(`/empmast/${id}`)
      const { success, data } = result.data
      if (success === 1) {
        const {
          addressPermnt1,
          addressPermnt2,
          addressPresent1,
          addressPresent2,
          hrm_pin1,
          em_phone,
          em_mobile,
          em_email,
          em_no,
          em_name,
          em_doc_type,
          em_gender,
          em_dob,
          em_doj,
          hrm_pin2,
          em_department,
          em_region,
          em_category,
          blood_slno,
          hrm_religion,
          em_age_month,
          em_age_year,
          em_age_day,
          em_salutation,
          em_branch,
          em_dept_section,
          em_institution_type,
          em_designation,
          hrm_region2,
          em_conf_end_date,
          em_contract_end_date,
          em_prob_end_date,
          em_retirement_date,
          clinicaltype,
          gross_salary,
          doctor_status,
          holiday_type,
          nmc_regno,
        } = data[0]
        const age = {
          yearage: em_age_year,
          mnthage: em_age_month,
          dayge: em_age_day,
        }
        setNmc_regno(nmc_regno===null?0:nmc_regno)
        setEmpno(em_no)
        setEmpname(em_name)
        setGender(em_gender)
        setdateofbirth(em_dob)
        setDateofJoining(em_doj)
        setOldDoj(em_doj)
        setSalary(gross_salary === null ? 0 : gross_salary)
        setaddressPermnt1(addressPermnt1)
        setaddressPermnt2(addressPermnt2)
        setaddressPresent1(addressPresent1)
        setaddressPresent2(addressPresent2)
        setPermantPin(hrm_pin1)
        setPresentPin(hrm_pin2)
        setLandphone(em_phone)
        setMobileno(em_mobile)
        setEmail(em_email)
        agesetstate(age)
        setDept(em_department)
        setRegion1(em_region)
        setCategory(em_category)
        setOldCategory(em_category)
        setBloodgrp(blood_slno)
        setDoct(em_doc_type === null ? 0 : em_doc_type)
        setSalutation(em_salutation)
        setBranch(em_branch)
        setDeptSect(em_dept_section)
        setInstitute(em_institution_type)
        setDesignation(em_designation)
        setReligion(hrm_religion)
        setRegion2(hrm_region2)
        setcont_perioddate(em_contract_end_date)
        setProbationEndDate(em_prob_end_date)
        setretirementyear(em_retirement_date)
        setcont_gracedate(em_conf_end_date)
        //setOldCategory(em_category)//setting category to old
        // setOldContract_Status(contract_status)//setting old contract status
        setOldprob_end_date(em_prob_end_date) //old probation end date
        setOld_cont_end_date(em_contract_end_date) //old contract end date
        // setOld_prob_Status(probation_status)//setting old
        setClinictype(clinicaltype === 0 ? 0 : clinicaltype)
        setDoctor(doctor_status === 1 ? true : false)
        setLeaveprocesstype(holiday_type)
      }
    }
    getEmployeedetails()
  }, [id])

  const toTable = useCallback(() => {
    history.push('/Home/DoctorRegisterTable')
  }, [history])

  // data for sumbimssion
  const submitdata = useMemo(() => {
    return {
      em_salutation: salutation,
      em_name: empname,
      em_gender: gender,
      em_dob: dateofbirth,
      em_age_year: yearage,
      em_doj: dateofjoining,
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
      em_prob_end_date: moment(endOfMonth(new Date(probationendDate))).format('YYYY-MM-DD'),
      em_conf_end_date: moment(endOfMonth(new Date(cont_gracedate))).format('YYYY-MM-DD'),
      em_retirement_date: moment(endOfMonth(new Date(retirementyear))).format('YYYY-MM-DD'),
      em_contract_end_date: moment(endOfMonth(new Date(cont_perioddate))).format('YYYY-MM-DD'),
      em_status: empstatus === true ? 1 : 0,
      edit_user: employeeIdNumber(),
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
      doctor_status: doctor === true ? 1 : 0,
      em_no: parseInt(empno),
      holiday_type: leaveprocesstype,
      actual_doj: oldDoj === dateofjoining ? oldDoj : dateofjoining,
      nmc_regno: nmc_regno
    }
  }, [
    empno,
    salutation,
    empname,
    gender,
    dateofbirth,
    branch,
    dept,
    deptSect,
    institute,
    doct,
    region2,
    cont_gracedate,
    dateofjoining,
    category,
    retirementyear,
    cont_perioddate,
    permantPin,
    region1,
    yearage,
    mobileno,
    landphone,
    email,
    designation,
    bloodgrp,
    presentPin,
    mnthage,
    dayge,
    religion,
    Salary,
    empstatus,
    addressPermnt1,
    addressPermnt2,
    addressPresent1,
    addressPresent2,
    doctortype,
    probationendDate,
    prob_status,
    contractflag,
    clinictype,
    doctor,
    leaveprocesstype,
    oldDoj,
    nmc_regno
  ])

  const clearForm = useCallback(() => {
    setEmpno('')
    setEmpname('')
    setGender(0)
    setdateofbirth('')
    setDateofJoining('')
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
    setcont_perioddate('')
    setProbationEndDate('')
    setretirementyear('')
    setcont_gracedate('')
    setClinictype(0)
    setDoctor(false)
  }, [])

  const submitemployeerecord = useCallback(() => {
    const probdate = moment(oldprob_end_date).format('YYYY-MM-DD')
    const cont_date = moment(old_cont_end_date).format('YYYY-MM-DD')

    const updateContractEmp = async (submitdata) => {
      const result = await axioslogin.patch('/empmast/empregister/Edit', submitdata)
      const { success, message } = result.data
      if (success === 1) {
        const result = await axioslogin.get(`/empmast/${id}`)
        const { success } = result.data
        if (success === 1) {
          const postContractDetl = {
            em_id: no,
            em_no: id,
            em_cont_start: dateofjoining,
            em_cont_end: moment(endOfMonth(new Date(cont_perioddate))).format('YYYY-MM-DD'),
            em_prob_end_date: moment(endOfMonth(new Date(probationendDate))).format('YYYY-MM-DD'),
            em_conf_end_date: moment(cont_gracedate).format('YYYY-MM-DD'),
            status: contractflag === 1 ? 0 : 1,
          }
          if (oldDoj !== dateofjoining) {
            const result = await axioslogin.post('/empcontract/registerUpdate', postContractDetl)
            const { success, message } = result.data
            if (success === 2) {
              succesNofity('Data Updated Successfully!')
              history.push('/Home/EmployeeRecord')
              clearForm()
            } else {
              warningNofity(message)
            }
          } else {
            succesNofity('Data Updated Successfully!')
            history.push('/Home/EmployeeRecord')
            clearForm()
          }
        } else {
          errorNofity('Error Occured!!Please Contact EDP')
        }
      } else if (success === 0) {
        infoNofity(message.sqlMessage)
      } else if (success === 2) {
        infoNofity(message)
      } else {
        infoNofity(message)
      }
    }

    const updateFunction = async (submitdata) => {
      const result = await axioslogin.patch('/empmast/empregister/Edit', submitdata)
      const { success, message } = result.data
      if (success === 1) {
        const result = await axioslogin.get(`/empmast/${id}`)
        const { success, message } = result.data
        if (success === 1) {
          succesNofity(message)
          clearForm()
          succesNofity('Data Updated Successfully!')
          history.push('/Home/EmployeeRecord')
        } else {
          errorNofity('Error Occured!!Please Contact EDP')
        }
      } else if (success === 0) {
        infoNofity(message.sqlMessage)
      } else if (success === 2) {
        infoNofity(message)
      } else {
        infoNofity(message)
      }
    }

    if (contractflag === 0 && oldContract_Status === 1) {
      warningNofity("You Can't Edit Contract Employee to Permanent, Please Close Contract First!!")
    } else if (contractflag === 1 && oldContract_Status === 1) {
      if (isBefore(new Date(cont_date), new Date()) && cont_date !== '2000-01-31') {
        infoNofity(
          'Employee Contract Date Already Exceeded, You Can Edit This Employee Through Contract Renewal Process!',
        )
      } else {
        updateContractEmp(submitdata)
      }
    } else if (contractflag === 1 && oldContract_Status === 0) {
      warningNofity("You Can't Edit Employee Permanent to Any Contract")
    } else {
      if (isBefore(new Date(probdate), new Date()) && probdate !== '2000-01-31') {
        infoNofity(
          'Employee Probation date already Exceeded!!You Can Edit This Employee Through Company Information!',
        )
      } else {
        updateFunction(submitdata)
      }
    }
  }, [
    submitdata,
    oldprob_end_date,
    old_cont_end_date,
    id,
    clearForm,
    cont_gracedate,
    cont_perioddate,
    oldDoj,
    contractflag,
    dateofjoining,
    no,
    probationendDate,
    history,
    oldContract_Status,
  ])

  const toView = async () => {
    history.push('/Home/DoctorRegisterTable')
  }

  return (
    <>
      <SessionCheck />
      <ToastContainer />
      <CustomLayout title="Doctor Register Edit" displayClose={true}>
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
                    <JoySalutation value={salutation} setValue={setSalutation} />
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
                      disabled={true}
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
                    <Input
                      type="date"
                      size="sm"
                      fullWidth
                      name="dateofbirth"
                      value={dateofbirth ? moment(dateofbirth).format('YYYY-MM-DD') : ''}
                      onChange={(e) => getBirthDate(e)}
                    />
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
                      label="Check If Doctor"
                      name="doctor"
                      checked={doctor}
                      disabled={clinictype === 1 ? false : true}
                      onChange={(e) => setDoctor(e.target.checked)}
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
                    <Input
                      type="date"
                      size="sm"
                      fullWidth
                      name="dateofjoining"
                      value={dateofjoining ? moment(dateofjoining).format('YYYY-MM-DD') : ''}
                      onChange={(e) => setDateofJoining(e.target.value)}
                    />
                  </FormField>

                  <FormField label="Grade" xs={12} sm={6} md={3}>
                    <JoyGradeSelect value={grade} setValue={setGrade} />
                  </FormField>

                  <FormField label="Doctor Type" xs={12} sm={6} md={3}>
                    <JoyDoctorTypeSelect
                      value={doct}
                      setValue={setDoct}
                      disabled={doctortype === true ? false : true}
                    />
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
                    <JoyClicnicalType value={clinictype} setValue={setClinictype} />
                  </FormField>

                  <FormField label="Employee Holiday Type" xs={12} sm={6} md={3}>
                    <Select
                      value={leaveprocesstype}
                      onChange={(event, newValue) => {
                        setLeaveprocesstype(newValue)
                      }}
                      size="sm"
                      variant="outlined"
                    >
                      <Option value={0} disabled>
                        Select Holiday Type
                      </Option>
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
              <Tooltip title="Close" placement="top" arrow>
                <Button
                  variant="outlined"
                  size="sm"
                  color="danger"
                  startDecorator={<CloseIcon fontSize="small" />}
                  onClick={toTable}
                >
                  Close
                </Button>
              </Tooltip>
              <Tooltip title="View Registered Doctors" placement="top" arrow>
                <Button
                  variant="outlined"
                  size="sm"
                  color="neutral"
                  startDecorator={<PreviewIcon fontSize="small" />}
                  onClick={toView}
                >
                  View List
                </Button>
              </Tooltip>
              <Tooltip title="Update Doctor Record" placement="top" arrow>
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
                  Update Doctor
                </Button>
              </Tooltip>
            </Sheet>
          </Box>
        </CssVarsProvider>
      </CustomLayout>
    </>
  )
}

export default memo(DoctorRegistrationEdit)
