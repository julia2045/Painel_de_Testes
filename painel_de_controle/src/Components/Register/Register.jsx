import React from 'react'
import Checkbox from '../../assets/CheckPainel.svg?react'
import Painel from '../../assets/Painel.png'
import InfoPainel from '../../assets/InfoPainel.png'
import Input from '../Forms/InputForms'
import Styles from './Register.module.css'
import { register } from '../../Services/Api'
import useForm from '../../Hooks/UseForm'
import {validateRequired, validateName, validatePhone, validatePassword} from '../../Utils/validators'


const Register = () => {
  const {values, handleChange} = useForm({name:'', username:'', email:'', phone:'', password:''})
  const [errors, setErrors] = React.useState({})
  const [apiError, setApiError] = React.useState('')

    async function handleSubmit(event) {
      event.preventDefault()
      const newErrors = {
        name: validateName(values.name),
        username: validateRequired(values.username, 'Username'),
        email: validateRequired(values.email, 'Email'),
        phone: validatePhone(values.phone),
        password: validatePassword(values.password)
      }
      setErrors(newErrors)
     if (Object.values(newErrors).some(Boolean)) return
      try{
        setApiError('')
        const dados = await register(values)   
        console.log('Registro bem-sucedido:', dados)

      } catch (error) {
        console.log(error.message)
        setApiError(error.message)
      }
    }
  return (
    <section className={Styles.register}>
      <div className={Styles.registerInfo}>
        <div className={Styles.logo}>
          <img src={Checkbox} alt="checkBox" /> 
          <p>Painel de Testes</p>
        </div>
        <div className={Styles.registerForm}>
          <h1>
            Criar Conta
          </h1>
          <p>Crie sua conta e acesse seus projetos.</p>
          <form onSubmit={handleSubmit}>
            <Input 
              label='Nome'
              type='text' 
              placeholder='Seu nome' 
              name='name'
              value={values.name}
              onChange={handleChange}
              error={errors.name}
            />
            <Input 
              label='Username'
              type='text' 
              placeholder='Seu username' 
              name='username'
              value={values.username}
              onChange={handleChange}
              error={errors.username}
            />
            <Input 
              label='Email'
              type='email' 
              placeholder='email@email.com' 
              name='email'
              value={values.email}
              onChange={handleChange}
              error={errors.email}
            />
            <Input 
              label='Celular'
              type='tel' 
              placeholder='0000000-0000' 
              name='phone'
              value={values.phone}
              onChange={handleChange}
              error={errors.phone}
            />
            <Input 
              label='Senha'
              type='password' 
              placeholder='Sua senha' 
              name='password'
              value={values.password}
              onChange={handleChange}
              error={errors.password}
            />
            {apiError && <p className={Styles.apiError}>{apiError}</p>}   {/* só aparece se houver erro da API */}
            <button className='buttonBlue' type='submit'>Criar Conta</button>
          </form>
        </div>
        <div className={Styles.loginLinks}>
          <p>Já tem uma conta? <a href="#">Entrar</a></p>
        </div>
      </div>
      <div className={Styles.loginImage}>
        <div className={Styles.text}>
          <h2>
            Veja a saúde da sua suíte de testes ao longo do tempo.
          </h2>
          <p>
            Envie os resultados do Playwright e descubra quais testes falham, quais são instáveis e como a taxa de sucesso evolui a cada execução.
          </p>
        </div>
        <div className={Styles.image}>
          <img src={Painel} alt="" />
          <img src={InfoPainel} alt="" />
        </div>

      </div>
    </section>
  )
}

export default Register
