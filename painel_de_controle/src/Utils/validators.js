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
}                                                                // fim do validateEmail

export function validateName(name) {                             // confere nome e sobrenome
  const palavras = name.trim().split(' ').filter(Boolean);       // separa por espaço e descarta pedaços vazios
  if (palavras.length < 2) {                                     // quantas palavras, no mínimo?
    return 'Informe nome e sobrenome';                           // mensagem de erro
  }                                                              // fim do if
  return '';                                                     // certo: sem erro
}                                                                // fim do validateName

export function validateUsername(username) {                     // confere o tamanho do username
  if (username.length < 3 || username.length > 30) {              // mínimo e máximo, iguais aos do back-end
    return 'O username precisa ter de 3 a 30 caracteres';        // mensagem de erro
  }                                                              // fim do if
  return '';                                                     // certo: sem erro
}                                                                // fim do validateUsername

export function validatePhone(phone) {                           // confere o formato do telefone
  const regex = /^\(\d{2}\) \d{5}-\d{4}$/;                       // formato (11) 99999-9999, igual ao back-end
  if (!regex.test(phone)) {                                      // testa o telefone com a regex
    return 'Use o formato (11) 99999-9999';                      // mensagem de erro
  }                                                              // fim do if
  return '';                                                     // certo: sem erro
}                                                                // fim do validatePhone

export function validatePassword(password) {                     // confere a força da senha (usada no cadastro)
  const regex = /^(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%&*]).{8,}$/;     // 8+ caracteres, maiúscula, número e símbolo: igual ao back-end
  if (!regex.test(password)) {                                   // escreva a condição inteira: quando a senha NÃO passa na regex?
    return 'A senha precisa de 8 caracteres, uma maiúscula, um número e um símbolo'; // mensagem de erro
  }                                                              // fim do if
  return '';                                                     // certo: sem erro
}                                                                // fim do validatePassword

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