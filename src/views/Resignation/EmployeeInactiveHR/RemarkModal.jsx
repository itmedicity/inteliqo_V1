import { Box, Button, Chip, Divider, Input, Modal, ModalClose, ModalDialog, Textarea, Typography } from '@mui/joy'
import { Paper } from '@mui/material'
import React, { memo, useCallback, useEffect, useMemo, useState } from 'react'
import { axioslogin } from 'src/views/Axios/Axios';
import { errorNofity, infoNofity, succesNofity, } from 'src/views/CommonCode/Commonfunc';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import EmojiEmotionsOutlinedIcon from '@mui/icons-material/EmojiEmotionsOutlined';
import MappingCheckbox from 'src/views/MuiComponents/MappingCheckbox';
import { format, isValid } from 'date-fns';
import { getEmployeeInformationLimited } from 'src/redux/reduxFun/reduxHelperFun';
import { useSelector } from 'react-redux';
import CustomBackDrop from 'src/views/Component/MuiCustomComponent/CustomBackDrop';

const RemarkModal = ({ open, setOpen, data, setCount, dueDepartment }) => {

    const [reason, setReason] = useState('')
    const [details, setDetails] = useState(
        {
            emno: '',
            name: '',
            section: '',
            emid: 0,
            dept_id: 0,
            sect_id: 0
        }
    )
    const { emno, name, section, emid } = details;
    const [selectValue, setSelectValue] = useState(0)
    const [absentDate, setAbsentDate] = useState(null)
    const [resignDate, setResigndate] = useState(null)
    const [openBkDrop, setOpenBkDrop] = useState(false)


    const confirmationArray = [
        { serialno: 1, name: 'Unauthorized Absent' },
        { serialno: 2, name: 'Inactive ' },
    ]

    const empInformation = useSelector((state) => getEmployeeInformationLimited(state))
    const empInformationFromRedux = useMemo(() => empInformation, [empInformation])
    const { em_id: loginEmid } = empInformationFromRedux;

    useEffect(() => {
        if (Object.keys(data).length !== 0) {
            const { sect_name, em_name, em_no, em_id, dept_id, sect_id } = data[0]
            const details = {
                emno: em_no,
                name: em_name,
                section: sect_name,
                emid: em_id,
                dept_id: dept_id,
                sect_id: sect_id
            }
            setDetails(details)
        }
        else {
            setDetails({})
        }
    }, [data])

    const saveData = useCallback(async () => {
        if (selectValue === 0) {
            infoNofity("Please Select Unauthorized Absent or Inactive!")
            return
        }
        if (selectValue === 1 && (!absentDate || !isValid(new Date(absentDate)))) {
            infoNofity("Please Select Unauthorized Absent Date!")
            return
        }
        if (selectValue === 2 && (!resignDate || !isValid(new Date(resignDate)))) {
            infoNofity("Please Select Inactive Date!")
            return
        }
        if (!reason || reason.trim() === '') {
            infoNofity("Please Add Remark!")
            return
        }

        const postData = {
            em_id: emid,
            em_no: emno,
            resign_status: selectValue === 2 ? 1 : 0,
            em_status: 0,
            unauthorized_absent_status: selectValue === 1 ? 1 : 0,
            unauthorised_absent_date: selectValue === 1 ? format(new Date(absentDate), 'yyyy-MM-dd') : null,
        }

        const inactivedata = {
            em_id: emid,
            em_no: emno,
            remark: reason,
            resign_status: selectValue === 2 ? 1 : 0,
            resign_date: selectValue === 2 ? format(new Date(resignDate), 'yyyy-MM-dd') : null,
            unauthorized_absent_status: selectValue === 1 ? 1 : 0,
            unauthorised_absent_date: selectValue === 1 ? format(new Date(absentDate), 'yyyy-MM-dd') : null,
            create_user: loginEmid
        }

        const resetFields = () => {
            setSelectValue(0)
            setResigndate(null)
            setAbsentDate(null)
            setReason('')
        }

        setOpenBkDrop(true)
        try {
            const duedeptdetl = dueDepartment.map((val) => {
                return { deptcode: val.deptcode, deptname: val.deptdesc, emp_id: emid }
            })
            //inactive employee
            const result = await axioslogin.post('/dueclearence', duedeptdetl)
            const { success } = result.data
            if (success === 1) {
                const result = await axioslogin.patch('/Resignation/Inactiveemp', postData)
                const { success } = result.data
                if (success === 2) {
                    const result = await axioslogin.post('/empmast/insert/inactive', inactivedata)
                    const { success } = result.data
                    if (success === 1) {
                        setOpen(false)
                        succesNofity("Employee Inactivated")
                        setCount(Math.random())
                        resetFields()
                    } else {
                        errorNofity("Error While Inactive Log List ")
                        resetFields()
                    }
                } else {
                    setOpen(false)
                    errorNofity("Error while Inactive Employee")
                    resetFields()
                }
            } else {
                setOpen(false)
                errorNofity("Add Due Clearence Department to this Department Section")
                resetFields()
            }
        } finally {
            setOpenBkDrop(false)
        }
    }, [emid, reason, emno, setCount, setOpen, dueDepartment, selectValue,
        absentDate, loginEmid, resignDate])

    const CloseModel = useCallback(() => {
        setOpen(false)
    }, [setOpen])

    return (
        <>
            <CustomBackDrop
                open={openBkDrop}
                text="Please wait !. Inactivation Updation In Process"
            />
            <Modal
                aria-labelledby="modal-title"
                aria-describedby="modal-desc"
                open={open}
                onClose={CloseModel}
                sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}
            >
                <ModalDialog size="lg" sx={{ width: 540, maxWidth: '95vw' }}>
                    <ModalClose
                        variant="outlined"
                        sx={{
                            top: 'calc(-1/4 * var(--IconButton-size))',
                            right: 'calc(-1/4 * var(--IconButton-size))',
                            boxShadow: '0 2px 12px 0 rgba(0 0 0 / 0.2)',
                            borderRadius: '50%',
                            bgcolor: 'background.body',
                        }}
                    />
                    <Box sx={{ display: 'flex', flex: 1, alignContent: 'center', alignItems: 'center', flexWrap: 'wrap' }}>
                        <Typography
                            fontSize="xl2"
                            lineHeight={1}
                            startDecorator={<EmojiEmotionsOutlinedIcon sx={{ color: 'green' }} />}
                            sx={{ display: 'flex', alignItems: 'flex-start', mr: 2, textTransform: 'capitalize' }}
                        >
                            {name?.toLocaleLowerCase()}
                        </Typography>
                        <Typography
                            lineHeight={1}
                            component="h3"
                            id="modal-title"
                            level="h5"
                            textColor="inherit"
                            fontWeight="md"
                            endDecorator={
                                <Typography
                                    level="h6"
                                    justifyContent="center"
                                    alignItems="center"
                                    alignContent="center"
                                    lineHeight={1}
                                >
                                    {emno}
                                </Typography>
                            }
                            sx={{ color: 'neutral.400', display: 'flex' }}
                        >
                            {'employee ID#'}
                        </Typography>
                        <Typography level="body1" sx={{ px: 1, textTransform: 'lowercase' }}>
                            {section}
                        </Typography>
                    </Box>

                    <Paper variant="outlined" square sx={{ p: 1, mb: 0.8 }}>
                        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, px: 0.5 }}>
                            <Box sx={{ display: 'flex', flexDirection: 'row', gap: 2, flexWrap: 'wrap' }}>
                                {confirmationArray?.map((val, idx) => (
                                    <Box sx={{ display: 'flex', flex: 1, minWidth: 160 }} key={idx}>
                                        <MappingCheckbox
                                            label={val.name}
                                            name={val.name}
                                            value={val.serialno}
                                            onChange={setSelectValue}
                                            checkedValue={selectValue}
                                        />
                                    </Box>
                                ))}
                            </Box>

                            {selectValue === 1 && (
                                <Box sx={{ display: 'flex', width: '100%', alignItems: 'center', pt: 0.5 }}>
                                    <Box sx={{ flex: 1 }}>
                                        <Typography fontSize="sm" fontWeight="lg" color="danger">
                                            Unauthorized Absent Date *
                                        </Typography>
                                    </Box>
                                    <Box sx={{ flex: 1, display: 'flex', alignItems: 'center', pl: 2 }}>
                                        <LocalizationProvider dateAdapter={AdapterDateFns}>
                                            <DatePicker
                                                views={['day']}
                                                inputFormat="dd-MM-yyyy"
                                                value={absentDate}
                                                size="small"
                                                onChange={setAbsentDate}
                                                renderInput={({ inputRef, inputProps, InputProps }) => (
                                                    <Input
                                                        ref={inputRef}
                                                        {...inputProps}
                                                        size="sm"
                                                        fullWidth
                                                        placeholder="Select Date"
                                                        disabled={true}
                                                        endDecorator={InputProps?.endAdornment}
                                                    />
                                                )}
                                            />
                                        </LocalizationProvider>
                                    </Box>
                                </Box>
                            )}

                            {selectValue === 2 && (
                                <Box sx={{ display: 'flex', width: '100%', alignItems: 'center', pt: 0.5 }}>
                                    <Box sx={{ flex: 1 }}>
                                        <Typography fontSize="sm" fontWeight="lg" color="danger">
                                            Inactive Date *
                                        </Typography>
                                    </Box>
                                    <Box sx={{ flex: 1, display: 'flex', alignItems: 'center', pl: 2 }}>
                                        <LocalizationProvider dateAdapter={AdapterDateFns}>
                                            <DatePicker
                                                views={['day']}
                                                maxDate={new Date()}
                                                value={resignDate}
                                                inputFormat="dd-MM-yyyy"
                                                size="small"
                                                onChange={(newValue) => setResigndate(newValue)}
                                                renderInput={({ inputRef, inputProps, InputProps }) => (
                                                    <Input
                                                        ref={inputRef}
                                                        {...inputProps}
                                                        size="sm"
                                                        fullWidth
                                                        placeholder="Select Date"
                                                        disabled={true}
                                                        endDecorator={InputProps?.endAdornment}
                                                    />
                                                )}
                                            />
                                        </LocalizationProvider>
                                    </Box>
                                </Box>
                            )}
                        </Box>
                    </Paper>

                    <Divider>
                        <Chip variant="outlined" color="info" size="sm">
                            HR Use Only
                        </Chip>
                    </Divider>

                    <Box sx={{ pt: 0.5 }}>
                        <Textarea
                            name="Outlined"
                            required
                            minRows={3}
                            sx={{ width: '100%' }}
                            placeholder="Reason for Inactive / Resignation"
                            variant="outlined"
                            value={reason}
                            onChange={(e) => setReason(e.target.value)}
                        />
                        <Box sx={{ display: 'flex', gap: 1, justifyContent: 'flex-end', pt: 2 }}>
                            <Button variant="solid" color="success" onClick={saveData}>
                                Save
                            </Button>
                            <Button variant="solid" color="danger" onClick={CloseModel}>
                                Cancel
                            </Button>
                        </Box>
                    </Box>
                </ModalDialog>
            </Modal>
        </>
    )
}

export default memo(RemarkModal) 