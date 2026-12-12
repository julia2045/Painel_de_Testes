import React from 'react'
import Checkbox from '../../assets/CheckPainel.svg?react'
import Painel from '../../assets/Painel.png'
import InfoPainel from '../../assets/InfoPainel.png'
import Input from '../Forms/InputForms'
import Styles from './Login.module.css'
import { login } from '../../Services/Api'
import useForm from '../../Hooks/UseForm'
import {validateRequired} from '../../Utils/validators'
import { useNavigate } from 'react-router-dom'

const Login = () => {
  const {values, handleChange} = useForm({email:'', password:''})
  const [errors, setErrors] = React.useState({})
  const [apiError, setApiError] = React.useState('')
  const navigate = useNavigate()  // Hook do react-router-dom para navegação programática

    async function handleSubmit(event) {
      event.preventDefault()
      const newErrors = {
        email: validateRequired(values.email, 'Email'),
        password: validateRequired(values.password, 'Senha')
      }
      setErrors(newErrors)
      if(newErrors.email || newErrors.password) return
      try{
        setApiError('')
        const dados = await login(values.email, values.password)   
        console.log('Login bem-sucedido:', dados)
        localStorage.setItem('token', dados.token)
        navigate('/projetos')  // Redireciona para a página de projetos após o login bem-sucedido 
      } catch (error) {
        console.log(error.message)
        setApiError(error.message)
      }
    }
  return (
    <section className={Styles.login}>
      <div className={Styles.loginInfo}>
        <div className={Styles.logo}>
          <img src={Checkbox} alt="checkBox" /> 
          <p>Painel de Testes</p>
        </div>
        <div className={Styles.loginForm}>
          <h1>Entrar</h1>
          <p>Acesse seus projetos e acompanhe cada execução.</p>
          <form onSubmit={handleSubmit}>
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
              label='Senha'
              type='password' 
              placeholder='Sua senha' 
              name='password'
              value={values.password}
              onChange={handleChange}
              error={errors.password}
            />
            {apiError && <p className={Styles.apiError}>{apiError}</p>}   {/* só aparece se houver erro da API */}
            <button className='buttonBlue' type='submit'>Entrar</button>
          </form>
        </div>
        <div className={Styles.loginLinks}>
          <p>Não tem uma conta? <a href="#">criar conta</a></p>
          <a href="">Esqueci a senha</a>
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

export default Login
