/* Hora de Guatemala en la cabecera ("GT 14:22"), como el sello de hora de una redacción. Se actualiza cada 20 s. */
const el = document.getElementById('hora');
if (el) {
  const fmt = new Intl.DateTimeFormat('es-GT', { timeZone: 'America/Guatemala', hour: '2-digit', minute: '2-digit', hour12: false });
  const poner = () => { el.textContent = 'GT ' + fmt.format(new Date()); };
  poner(); setInterval(() => { if (!document.hidden) poner(); }, 20000);
}
