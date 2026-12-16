import { axioslogin } from 'src/views/Axios/Axios';
import { Actiontypes } from '../constants/action.type'

const {
    FETCH_EMP_PROFILE_DATA,
    FETCH_EMP_RECORD_LIST,
    FETCH_EMP_PERSONAL_INFOM,
    FETCH_ACADEMIC_DATA,
    FETCH_EXPERIENCE_DATA,
    FETCH_LEAVE_AVAIL_LIST,
    FETCH_NOTIFYDETL,
    FETCH_JOB_DESCRIPTION,
    FETCH_CONTRACT_DETL,
    FETCH_SALARY_DETL
} = Actiontypes;

export const setProfileData = (id) => async (dispatch) => {
    const result = await axioslogin.get(`common/getEmpProfileInform/${id}`);
    const { data, success } = result.data;
    if (success === 1) {
        dispatch({ type: FETCH_EMP_PROFILE_DATA, payload: data[0] })
    } else {
        dispatch({ type: FETCH_EMP_PROFILE_DATA, payload: [] })
    }
}

export const setEmployeeList = (emprecord) => {
    return (dispatch) => {
        return dispatch({ type: FETCH_EMP_RECORD_LIST, payload: emprecord })
    }
}

export const setPersonalData = (id) => {
    return async (dispatch) => {
        const result = await axioslogin.get(`common/getEmpProfileInform/${id}`);
        const { data, success } = result.data;
        if (success === 1) {
            dispatch({ type: FETCH_EMP_PERSONAL_INFOM, payload: data[0], status: true })
        } else {
            dispatch({ type: FETCH_EMP_PERSONAL_INFOM, payload: [], status: false })
        }
    }
}

export const setAccademicData = (no) => {
    return async (dispatch) => {
        const result = await axioslogin.get(`qualify/${no}`);
        const { data, success } = result.data;
        if (success === 1) {
            dispatch({ type: FETCH_ACADEMIC_DATA, payload: data, status: true })
        } else {
            dispatch({ type: FETCH_ACADEMIC_DATA, payload: [], status: false })
        }
    }
}

export const setExperienceData = (no) => {
    return async (dispatch) => {
        const result = await axioslogin.get(`experience/select/${no}`);
        const { data, success } = result.data;
        if (success === 1) {
            dispatch({ type: FETCH_EXPERIENCE_DATA, payload: data, status: true })
        } else {
            dispatch({ type: FETCH_EXPERIENCE_DATA, payload: [], status: false })
        }
    }
}
    export const getannualleave = (postData) => {
        return async (dispatch) => {
            if (!postData) {
                dispatch({ type: FETCH_LEAVE_AVAIL_LIST, payload: [] })
                return
            }
            const payload = typeof postData === 'object' && postData !== null ? postData : { em_id: postData }
            const result = await axioslogin.post(`/leaveRequestType/leavesetdata`, payload)
            const { success, data } = result.data
            if (success === 1) {
                const leaveRows = Array.isArray(data?.[0]) ? data[0] : data
                dispatch({ type: FETCH_LEAVE_AVAIL_LIST, payload: leaveRows || [] })
            } else {
                dispatch({ type: FETCH_LEAVE_AVAIL_LIST, payload: [] })
            }
        }
    }

    export const notify = (no) => {
        return async (dispatch) => {
            const result = await axioslogin.get(`/common/getnotifydata/${no}`)
            const { success, data } = result.data
            if (success === 1) {
                dispatch({ type: FETCH_NOTIFYDETL, payload: data[0] })
            } else {
                dispatch({ type: FETCH_NOTIFYDETL, payload: [] })
            }
        }
    }

    export const jondescription = (postData) => {
        return async (dispatch) => {
            const result = await axioslogin.post('/jobdescription/jobdesc', postData)
            const { success, data } = result.data
            if (success === 1) {
                dispatch({ type: FETCH_JOB_DESCRIPTION, payload: data })
            } else {
                dispatch({ type: FETCH_JOB_DESCRIPTION, payload: [] })
            }
        }
    }

    export const getContractDetlEmp = (id) => {
        return async (dispatch) => {
            const result = await axioslogin.get(`/common/getcontract/detl/${id}`)
            const { success, data } = result.data
            if (success === 1) {
                dispatch({ type: FETCH_CONTRACT_DETL, payload: data })
            } else {
                dispatch({ type: FETCH_CONTRACT_DETL, payload: [] })
            }
        }
    }

    export const getSalaryInformation = (postData2) => {
        return async (dispatch) => {
            const result = await axioslogin.post('/empearndeduction/getwage', postData2)
            const { success, data } = result.data
            if (success === 1) {
                dispatch({ type: FETCH_SALARY_DETL, payload: data[0] })
            } else {
                dispatch({ type: FETCH_SALARY_DETL, payload: [] })
            }
        }
    }

