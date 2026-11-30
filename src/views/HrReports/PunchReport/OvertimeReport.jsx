import { Box, IconButton, CssVarsProvider, Typography, Input } from '@mui/joy'
import React, { memo, useState } from 'react'
import { ToastContainer } from 'react-toastify'
import ReportLayout from '../ReportComponent/ReportLayout'
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns'
import { DatePicker } from '@mui/x-date-pickers/DatePicker'
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider'
import { Paper } from '@mui/material'
import CustomAgGridRptFormatOne from 'src/views/Component/CustomAgGridRptFormatOne'
import PublishedWithChangesIcon from '@mui/icons-material/PublishedWithChanges'
import { warningNofity } from 'src/views/CommonCode/Commonfunc'
import moment from 'moment'
import { differenceInMinutes, format, isValid, startOfMonth, endOfMonth } from 'date-fns'
import CustomBackDrop from 'src/views/Component/MuiCustomComponent/CustomBackDrop'
import { getEmployeeDetlDutyPlanBased } from 'src/views/Attendance/DutyPlan/DutyPlanFun/DutyPlanFun'
import { employeePunch } from './Function'
import DeptSelectByRedux from 'src/views/MuiComponents/DeptSelectByRedux'
import DeptSecSelectByRedux from 'src/views/MuiComponents/DeptSecSelectByRedux'

const OvertimeReport = () => {
  const [dept, setDepartment] = useState(0)
  const [deptSect, setDepartSection] = useState(0)
  const [tableData, setTableData] = useState([])
  const [openBkDrop, setOpenBkDrop] = useState(false)
  const [value, setValue] = useState(moment(new Date()))

  // const getAttendanceData = async () => {
  //     setOpenBkDrop(true)
  //     if (dept === 0 || deptSect === 0) {
  //         warningNofity('Check The Department || Department Section Feild');

  //     } else {
  //         const getEmpData = {
  //             em_department: dept,
  //             em_dept_section: deptSect,
  //         }
  //         getEmployeeDetlDutyPlanBased(getEmpData).then((emplyDataArray) => {
  //             const { status, data } = emplyDataArray;
  //             if (status === 1) {
  //                 const arr = data?.map((val) => {
  //                     return val.em_id
  //                 })
  //                 const postdata = {
  //                     emp_id: arr,
  //                     from: format(startOfMonth(new Date(value)), 'yyyy-MM-dd'),
  //                     to: format(endOfMonth(new Date(value)), 'yyyy-MM-dd')
  //                 }
  //                 employeePunch(postdata).then((dataObj) => {
  //                     const { status, punchdata } = dataObj
  //                     if (status === 1) {
  //                         const combinedArray = data.map((item1) => {
  //                             const puncharray = Array.isArray(punchdata)
  //                                 ? punchdata.filter(
  //                                     (item2) => item2.emp_id === item1.em_id
  //                                 )
  //                                 : [];

  //                             const overtime = puncharray.reduce((sum, item) => {
  //                                 const outTime = moment(item.shift_out).format('HH:mm:ss');
  //                                 const chekOut = item?.shft_cross_day === 1 ? `${moment(item.duty_day).add(1, 'days').format('YYYY-MM-DD')} ${outTime}` : `${moment(item.duty_day).format('YYYY-MM-DD')} ${outTime}`;

  //                                 if (
  //                                     item.punch_out &&
  //                                     chekOut &&
  //                                     isValid(new Date(item.punch_out)) &&
  //                                     isValid(new Date(chekOut))
  //                                 ) {
  //                                     const diff = differenceInMinutes(
  //                                         new Date(item.punch_out),
  //                                         new Date(chekOut)
  //                                     );

  //                                     return sum + (diff >59 ? diff : 0);
  //                                 }
  //                                 return sum;
  //                             }, 0);

  //                             const totalHrsWorked = puncharray.reduce(
  //                                 (sum, item) => sum + (Number(item.hrs_worked) || 0),
  //                                 0
  //                             );

  //                             const totalleavecount = puncharray.filter((item) =>
  //                                 ['CL', 'EL', 'SL'].includes(item.duty_desc)
  //                             ).length;

  //                             const totalOffcount = puncharray.filter((item) =>
  //                                 ['NOFF', 'DOFF', 'WOFF', 'COFF'].includes(item.duty_desc)
  //                             ).length;
  //                             const totalHours = totalHrsWorked / 60;
  //                             const remhour = totalHours - 208

  //                             const shiftCountList = Object.values(
  //                                 puncharray.reduce((acc, item) => {
  //                                     const key = `${item.shift_id}_${item.shft_desc}`;

  //                                     acc[key] = acc[key] || {
  //                                         //shift_id: item.shift_id,
  //                                         shft_desc: item.shft_desc,
  //                                         count: 0,
  //                                     };

  //                                     acc[key].count++;

  //                                     return acc;
  //                                 }, {})
  //                             );

  //                             const otHours = Math.floor(overtime / 60);
  //                             const otMinutes = overtime % 60;

  //                             return {
  //                                 ...item1,
  //                                 puncharray,
  //                                 actualhour: 208,
  //                                 workedInMinutes: totalHrsWorked,
  //                                 totalHours: Number(totalHours.toFixed(2)),
  //                                 remHours: remhour <= 0 ? 0 : Number(remhour.toFixed(2)),
  //                                 totalleavecount: totalleavecount,
  //                                 totalOffcount: totalOffcount,
  //                                 shiftCountList: shiftCountList,
  //                                 overtime: `${otHours} hrs ${otMinutes} mins`
  //                             };
  //                         });
  //                         setTableData(combinedArray);
  //                         setOpenBkDrop(false)
  //                     } else {
  //                         warningNofity("Duty Plan Not Done for this Department!!")
  //                         setOpenBkDrop(false)
  //                     }
  //                 })
  //             } else {
  //                 warningNofity("No Employees Under This Department!!")
  //                 setOpenBkDrop(false)
  //             }
  //         })
  //     }
  // }

  const getAttendanceData = async () => {
    // Open the backdrop loader while fetching attendance data
    setOpenBkDrop(true)

    // Validate whether Department and Department Section are selected
    if (dept === 0 || deptSect === 0) {
      // Show warning if Department or Department Section is not selected
      warningNofity('Check The Department || Department Section Feild')
    } else {
      // Prepare Department and Department Section details
      // to fetch employees assigned to the selected duty plan
      const getEmpData = {
        em_department: dept,
        em_dept_section: deptSect,
      }

      // Fetch employee details based on Department and Section
      getEmployeeDetlDutyPlanBased(getEmpData).then((emplyDataArray) => {
        // Extract API response status and employee data
        const { status, data } = emplyDataArray

        if (status === 1) {
          // Extract employee IDs from the employee details
          // These IDs will be used to fetch punch details
          const arr = data?.map((val) => {
            return val.em_id
          })

          // Prepare attendance request payload
          // from = First day of the selected month
          // to   = Last day of the selected month
          const postdata = {
            emp_id: arr,
            from: format(startOfMonth(new Date(value)), 'yyyy-MM-dd'),
            to: format(endOfMonth(new Date(value)), 'yyyy-MM-dd'),
          }

          // Fetch employee punch details for the selected month
          employeePunch(postdata).then((dataObj) => {
            // Extract API response status and punch records
            const { status, punchdata } = dataObj

            if (status === 1) {
              // Combine employee details with their corresponding
              // attendance and punch information
              const combinedArray = data.map((item1) => {
                // Filter punch records belonging to the current employee
                // If punchdata is not an array, assign an empty array
                const puncharray = Array.isArray(punchdata)
                  ? punchdata.filter((item2) => item2.emp_id === item1.em_id && item2.lvereq_desc!=='A')
                  : []

                // Calculate total overtime in minutes
                // Overtime is calculated by comparing actual punch-out
                // time with the scheduled shift-out time
                const overtime = puncharray.reduce((sum, item) => {
                  // Convert scheduled shift-out time into HH:mm:ss format
                  const outTime = moment(item.shift_out).format('HH:mm:ss')

                  // Determine the scheduled shift-out date and time
                  // If the shift crosses midnight, add one day
                  // to the duty date before calculating shift-out
                  const chekOut =
                    item?.shft_cross_day === 1
                      ? `${moment(item.duty_day).add(1, 'days').format('YYYY-MM-DD')} ${outTime}`
                      : `${moment(item.duty_day).format('YYYY-MM-DD')} ${outTime}`

                  // Check whether actual punch-out and scheduled
                  // shift-out values are valid dates
                  if (
                    item.punch_out &&
                    chekOut &&
                    isValid(new Date(item.punch_out)) &&
                    isValid(new Date(chekOut))
                  ) {
                    // Calculate the difference between
                    // actual punch-out and scheduled shift-out
                    const diff = differenceInMinutes(new Date(item.punch_out), new Date(chekOut))

                    // Add overtime only when it exceeds 59 minutes
                    return sum + (diff > 59 ? diff : 0)
                  }

                  // If punch-out or shift-out is invalid,
                  // do not add anything to overtime
                  return sum
                }, 0)

                // Calculate total worked minutes by adding
                // the hrs_worked value from all punch records
                const totalHrsWorked = puncharray.reduce(
                  (sum, item) => sum + (Number(item.hrs_worked) || 0),
                  0,
                )

                // Count total leave days
                // CL = Casual Leave
                // EL = Earned Leave
                // SL = Sick Leave
                const totalleavecount = puncharray.filter((item) =>
                  ['CL', 'EL', 'SL'].includes(item.duty_desc),
                ).length

                // Count total weekly off / holiday records
                // NOFF, DOFF, WOFF and COFF are considered off days
                const totalOffcount = puncharray.filter((item) =>
                  ['NOFF', 'DOFF', 'WOFF', 'COFF'].includes(item.duty_desc),
                ).length

                // Convert total worked minutes into hours
                const totalHours = totalHrsWorked / 60

                // Calculate remaining hours against the monthly
                // standard working-hour target of 208 hours
                const remhour = totalHours - 208

                // Group punch records by Shift ID and Shift Description
                // Count how many times each shift was assigned
                const shiftCountList = Object.values(
                  puncharray.reduce((acc, item) => {
                    // Create a unique key using Shift ID and Description
                    const key = `${item.shift_id}_${item.shft_desc}`

                    // Initialize the shift entry if it does not exist
                    acc[key] = acc[key] || {
                      // shift_id: item.shift_id,
                      shft_desc: item.shft_desc,
                      count: 0,
                    }

                    // Increment the count for the current shift
                    acc[key].count++

                    return acc
                  }, {}),
                )

                // Convert total overtime minutes into hours
                const otHours = Math.floor(overtime / 60)

                // Get the remaining overtime minutes
                const otMinutes = overtime % 60

                // Return employee details along with calculated
                // attendance summary and punch information
                return {
                  ...item1,

                  // Complete punch details of the employee
                  puncharray,

                  // Monthly standard working hours
                  actualhour: 208,

                  // Total worked minutes
                  workedInMinutes: totalHrsWorked,

                  // Total worked hours (rounded to 2 decimal places)
                  totalHours: Number(totalHours.toFixed(2)),

                  // Remaining hours:
                  // If worked hours are below 208, show 0
                  // Otherwise, show the excess hours
                  remHours: remhour <= 0 ? 0 : Number(remhour.toFixed(2)),

                  // Total leave count
                  totalleavecount: totalleavecount,

                  // Total off-day count
                  totalOffcount: totalOffcount,

                  // Shift-wise attendance count
                  shiftCountList: shiftCountList,

                  // Overtime displayed in hours and minutes
                  overtime: `${otHours} hrs ${otMinutes} mins`,
                }
              })

              // Update the table with the combined employee
              // attendance and calculated summary data
              setTableData(combinedArray)

              // Close the backdrop loader after successful processing
              setOpenBkDrop(false)
            } else {
              // Show warning if duty plan or punch details are unavailable
              warningNofity('Duty Plan Not Done for this Department!!')

              // Close the loader
              setOpenBkDrop(false)
            }
          })
        } else {
          // Show warning if no employees are found
          // under the selected Department and Section
          warningNofity('No Employees Under This Department!!')

          // Close the loader
          setOpenBkDrop(false)
        }
      })
    }
  }

  const [columnDef] = useState([
    { headerName: 'Em Id', field: 'em_no', minWidth: 100, filter: true },
    { headerName: 'Name', field: 'em_name', minWidth: 100, filter: true },
    { headerName: 'Dept Name', field: 'dept_name', minWidth: 100, filter: true },
    { headerName: 'Sect Name', field: 'sect_name', minWidth: 100, filter: true },
    { headerName: 'Designation', field: 'desg_name', minWidth: 100, filter: true },
    { headerName: 'Gross Salary', field: 'gross_salary', minWidth: 100, filter: true },
    { headerName: 'Total Leave', field: 'totalleavecount', minWidth: 100, filter: true },
    { headerName: 'Total OFF', field: 'totalOffcount', minWidth: 100, filter: true },
    { headerName: 'Actual Hours', field: 'actualhour', wrapText: true, minWidth: 200 },
    { headerName: 'TIme in Hours', field: 'totalHours', wrapText: true, minWidth: 200 },
    { headerName: 'Remaining Hours for OT', field: 'remHours', wrapText: true, minWidth: 200 },
    { headerName: 'Over Time', field: 'overtime', wrapText: true, minWidth: 150, filter: true },
    {
      headerName: 'Shift Count',
      field: 'shiftCountList',
      minWidth: 250,
      autoHeight: true,
      wrapText: true,
      cellRenderer: (params) => {
        return (
          <div>
            {params.value?.map((item, index) => (
              <div key={index}>
                {item.shft_desc}: {item.count}
              </div>
            ))}
          </div>
        )
      },
      exportValueGetter: (params) => {
        return (
          params.data?.shiftCountList
            ?.map((item) => `${item.shft_desc}: ${item.count}`)
            .join(', ') || ''
        )
      },
    },
  ])

  return (
    <Box sx={{ display: 'flex', flexGrow: 1, width: '100%' }}>
      <ToastContainer />
      <CustomBackDrop open={openBkDrop} text="Please wait !.. Processing Data... " />
      <ReportLayout title="OverTime Report" displayClose={true} data={tableData}>
        <Paper sx={{ display: 'flex', flex: 1, flexDirection: 'column' }}>
          <Box
            sx={{
              mt: 1,
              ml: 0.5,
              display: 'flex',
              flex: { xs: 4, sm: 4, md: 4, lg: 4, xl: 3 },
              flexDirection: 'row',
            }}
          >
            <Box sx={{ flex: 1, mt: 1, px: 0.3 }}>
              <DeptSelectByRedux setValue={setDepartment} value={dept} />
            </Box>
            <Box sx={{ flex: 1, mt: 1, px: 0.3 }}>
              <DeptSecSelectByRedux dept={dept} setValue={setDepartSection} value={deptSect} />
            </Box>
            <Box sx={{ flex: 1, px: 0.5, display: 'flex', flexDirection: 'row' }}>
              <Typography sx={{ p: 1 }}>Select Month</Typography>
              <LocalizationProvider dateAdapter={AdapterDateFns}>
                <DatePicker
                  views={['year', 'month']}
                  value={value}
                  size="small"
                  onChange={(newValue) => {
                    setValue(newValue)
                  }}
                  renderInput={({ inputRef, inputProps, InputProps }) => (
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                      <CssVarsProvider>
                        <Input
                          ref={inputRef}
                          {...inputProps}
                          disabled={true}
                          style={{ width: '100%' }}
                        />
                      </CssVarsProvider>
                      {InputProps?.endAdornment}
                    </Box>
                  )}
                />
              </LocalizationProvider>
            </Box>
            <Box sx={{ px: 0.5, mr: 1, mt: 0.5 }}>
              <IconButton variant="outlined" size="sm" color="primary" onClick={getAttendanceData}>
                <PublishedWithChangesIcon />
              </IconButton>
            </Box>
          </Box>
          <Paper
            square
            elevation={0}
            sx={{ p: 1, mt: 0.5, display: 'flex', flexDirection: 'column', width: '100%' }}
          >
            <CustomAgGridRptFormatOne tableDataMain={tableData} columnDefMain={columnDef} />
          </Paper>
        </Paper>
      </ReportLayout>
    </Box>
  )
}

export default memo(OvertimeReport)
