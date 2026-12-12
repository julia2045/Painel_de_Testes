export function validateRequired(value, fieldName) {            // confere se o campo foi preenchido
  if (!value.trim()) {                                            // qual método tira os espaços das pontas, para "   " contar como vazio?
    return `${fieldName} é obrigatório`;                         // mensagem com o nome do campo, ex.: "Senha é obrigatório"
  }                                                              // fim do if
  return '';                                                     // preenchido: sem erro
}                                                                // fim do validateRequired

export function validateEmail(email) {                           // confere o formato do email
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;                    // mesma regex do back-end
  if (!regex.test(email)) {                                      // atenção à ordem: quem chama o .test e quem vai dentro?
    return 'Email inválido';                                     // mesma mensagem do back-end
  }                                                              // fim do if
  return '';                                                     // formato certo: sem erro
}                                                                // fim do validateEmail                                                              // fim do validateName
                                                                // fim do validatePassword

export function validateName(value) {
  if (value.trim().split(' ').filter(Boolean).length < 2) return 'Informe nome e sobrenome'
  return ''
}

export function validatePhone(value) {
  if (!/^\d{10,11}$/.test(value)) return 'Use só números com DDD, ex: 11999999999'
  return ''
}

export function validatePassword(value) {
  if (!/^(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%&*]).{8,}$/.test(value)) {
    return 'Mínimo de 8 caracteres, com maiúscula, número e símbolo'
  }
  return ''
}