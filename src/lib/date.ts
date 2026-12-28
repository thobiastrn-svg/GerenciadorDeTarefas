// "Hoje" tem que ser a data local do aparelho, não a data UTC. Perto da
// meia-noite (e em todo o Brasil, UTC-3, isso já vale a partir de ~21h),
// `new Date().toISOString()` devolve a data UTC, que já virou o dia
// seguinte — o que fazia tarefas de amanhã aparecerem em "Hoje" à noite.
export function todayLocal() {
  const d = new Date()
  const year = d.getFullYear()
  const month = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}
