import React, { Fragment, memo, useCallback, useEffect, useState } from 'react'
import { useHistory } from 'react-router'
import { IconButton } from '@mui/material'
import EditIcon from '@mui/icons-material/Edit'
import { axioslogin } from 'src/views/Axios/Axios'
import { errorNofity } from 'src/views/CommonCode/Commonfunc'
import CommonAgGrid from 'src/views/Component/CommonAgGrid'

const ShiftMasterTable = ({ update }) => {
    const history = useHistory()
    const [data, setData] = useState([])

    // getting table data for edit
    const getTableData = useCallback((rowData) => {
        const { shft_slno } = rowData || {}
        if (shft_slno) {
            history.push(`/Home/ShiftMasterEdit/${shft_slno}`)
        }
    }, [history])

    const [columnDef] = useState([
        { headerName: '#', field: 'shft_slno', width: 90 },
        { headerName: 'Shift Name', field: 'shft_desc', filter: true, width: 250 },
        { headerName: 'Shift Code', field: 'shft_code', filter: true, width: 150 },
        { headerName: 'Check In Time', field: 'shft_chkin_time', filter: true, width: 180 },
        { headerName: 'Check Out Time', field: 'shft_chkout_time', filter: true, width: 180 },
        { headerName: 'Status', field: 'shft_status', filter: true, width: 120 },
        {
            headerName: 'Action',
            cellRenderer: (params) => (
                <IconButton sx={{ paddingY: 0.5 }} onClick={() => getTableData(params.data)}>
                    <EditIcon color="primary" />
                </IconButton>
            ),
        },
    ])

    useEffect(() => {
        const getShiftData = async () => {
            const results = await axioslogin.get('/shift')
            const { success, data } = results.data
            if (success === 1) {
                setData(data)
            } else {
                errorNofity('Error Occured!!!Please Contact EDP')
            }
        }
        getShiftData()
    }, [update])

    return (
        <Fragment>
            <CommonAgGrid
                columnDefs={columnDef}
                tableData={data}
                sx={{
                    height: 400,
                    width: '100%',
                }}
                rowHeight={30}
                headerHeight={30}
            />
        </Fragment>
    )
}

export default memo(ShiftMasterTable)
