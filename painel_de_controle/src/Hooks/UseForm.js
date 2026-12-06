import react from 'react'

export default function useForm(initialValues){
    const [values,setValues] = react.useState(initialValues)
    function handleChange(e){
        const {name , value } = e.target
        setValues((prev) => ({...prev,[name]:value}))
    }
    function resetForm(){
        setValues(initialValues)
    }
    return { values, handleChange, resetForm }
} 