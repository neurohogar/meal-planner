/** S7: línea de la pantalla sin grupo. */
export const COMO_SUMARSE = 'Para sumarte a un grupo que ya existe, abrí su link de invitación.'

/** S4: la entrada con Google se canceló o falló. */
export const ENTRADA_FALLIDA = 'No se pudo entrar. Probá de nuevo.'

/** S4: falló cualquier otra acción y no cambió nada. */
export const ACCION_FALLIDA = 'Algo falló y no se cambió nada. Probá de nuevo.'

/** S8: nombre vacío o de solo espacios. */
export const ERROR_NOMBRE_VACIO = 'Poné un nombre para el grupo.'

/** S8: nombre de más de 40 caracteres. */
export const ERROR_NOMBRE_LARGO = 'El nombre puede tener hasta 40 caracteres.'

/** S21, S22: link inexistente, reemplazado o de un grupo borrado. */
export const LINK_NO_SIRVE = 'Este link de invitación ya no sirve. Pedí uno nuevo.'

/** S18: pregunta de cambio de grupo. */
export function preguntaDeCambio(actual: string, nuevo: string): string {
  return `Vas a dejar «${actual}» y pasar a «${nuevo}». ¿Seguro?`
}

/** S19: se suma a la pregunta de cambio si es la última persona. */
export function avisoDeBorradoAlCambiar(actual: string, nuevo: string): string {
  return avisoDeBorrado(actual, `pasás a «${nuevo}»`)
}

/** S29: pregunta de «Salir del grupo» cuando quedan otros miembros. */
export function preguntaDeSalir(grupo: string): string {
  return `¿Salir de «${grupo}»? Vas a quedar sin grupo y vas a poder volver solo con un link de invitación.`
}

/** S30: reemplaza a la pregunta de «Salir del grupo» si es la última persona. */
export function avisoDeBorradoAlSalir(grupo: string): string {
  return avisoDeBorrado(grupo, 'salís')
}

/** S25: pregunta de «Sacar». */
export function preguntaDeSacar(nombre: string): string {
  return `¿Sacar a «${nombre}» del grupo? Se genera un link de invitación nuevo y el anterior deja de servir. «${nombre}» solo puede volver si alguien le pasa el link nuevo.`
}

/** S27: solo para quien fue sacado con la app abierta. */
export function avisoDeSacado(grupo: string): string {
  return `Ya no estás en el grupo «${grupo}».`
}

function avisoDeBorrado(grupo: string, accion: string): string {
  return `Sos la última persona de «${grupo}». Si ${accion}, «${grupo}» y todo lo cargado se borran y no se pueden recuperar.`
}

/** S10, S13 (§7, §8): sin recetas, en Recetas sin conexión y en el buscador de una comida con texto o sin conexión. */
export const TODAVIA_NO_HAY_RECETAS = 'Todavía no hay recetas.'

/** S6 (§7): la lista de Recetas sin recetas, con conexión. */
export const RECETAS_SIN_NINGUNA = 'Todavía no hay recetas. Tocá + para agregar la primera.'

/** S13 (§8): el buscador de una comida vacío, sin recetas y con conexión. */
export const BUSCADOR_SIN_RECETAS = 'Todavía no hay recetas. Escribí un nombre para crear la primera.'

/** S7 (§7): nombre accesible del botón «+» de Recetas; también el título del formulario de receta nueva. */
export const AGREGAR_RECETA = 'Agregar receta'

/** S12 (§8): lo que dice siempre el campo para agregar una receta a un día. */
export const BUSCAR_O_CREAR_RECETA = 'Buscar o crear receta'

/** S1 (§1): destacado de la pantalla de entrada sin invitación. */
export const ENTRADA_DESTACADO = 'Elegí qué comen en el mes y sacá la lista de compras.'

/** S1 (§1): segundo texto de la pantalla de entrada sin invitación. */
export const ENTRADA_TEXTO = 'Compartilo con tu casa: todos ven y cambian el mismo menú.'

/** S2 (§1): destacado de la pantalla de entrada con una invitación pendiente. Nunca nombra el grupo. */
export const INVITACION_DESTACADO = 'Te invitaron a un grupo de Menú.'

/** S2 (§1): segundo texto de la pantalla de entrada con una invitación pendiente. */
export const INVITACION_TEXTO = 'Entrá con Google para sumarte y ver las recetas, el calendario y las compras del grupo.'

/** S4 (§2): destacado de la pista de la pantalla del grupo. */
export const GRUPO_LISTO = 'El grupo ya está listo.'

/** S4 (§2): segundo texto de la pista de la pantalla del grupo. */
export const GRUPO_LISTO_TEXTO = 'Empezá por elegir una comida, o pasale el link de invitación a quien quieras sumar.'

/** S4 (§2): botón de la pista de la pantalla del grupo; abre la pestaña Calendario. */
export const ELEGIR_LA_PRIMERA_COMIDA = 'Elegir la primera comida'

/** S11 (§8): la pista del calendario, arriba de los días. */
export const PISTA_DEL_CALENDARIO = 'Tocá un día para elegir el almuerzo y la cena.'

/** S15: la búsqueda no encontró nada; `buscado` es lo escrito en el buscador. */
export function noHayRecetasCon(buscado: string): string {
  return `No hay recetas con «${buscado}».`
}

/** S8: `nombre` es el de la receta que ya existe, tal como está guardado. */
export function yaHayUnaReceta(nombre: string): string {
  return `Ya hay una receta «${nombre}».`
}

/** S18, S49: «Cancelar» con cambios de quien edita. */
export const PREGUNTA_DESCARTAR = '¿Descartar los cambios?'

/** S19: confirmación de «Borrar». */
export function preguntaDeBorrarReceta(nombre: string): string {
  return `¿Borrar «${nombre}»? También se quita de los días del calendario donde está. No se puede deshacer.`
}

/** S22: otro miembro borró la receta que se veía o se editaba. */
export const RECETA_BORRADA = 'Esta receta se borró.'

/** S47: arriba del formulario, cuando lo que guardó otro miembro cambió algo de lo que se ve. */
export const OTRO_MIEMBRO_CAMBIO = 'Otro miembro cambió esta receta.'

/** S4, S28: nombre de la receta vacío o de solo espacios. */
export const ERROR_NOMBRE_DE_RECETA_VACIO = 'Poné un nombre para la receta.'

/** S4, S28 */
export const ERROR_NOMBRE_DE_RECETA_LARGO = 'El nombre puede tener hasta 80 caracteres.'

/** S6: fila con cantidad o unidad pero sin nombre. */
export const ERROR_INGREDIENTE_SIN_NOMBRE = 'Poné el nombre del ingrediente.'

/** S4, S32 */
export const ERROR_INGREDIENTE_LARGO = 'El ingrediente puede tener hasta 60 caracteres.'

/** S4, S33 */
export const ERROR_CANTIDAD = 'La cantidad tiene que ser un número mayor que cero.'

/** S4, S34 */
export const ERROR_UNIDAD_LARGA = 'La unidad puede tener hasta 20 caracteres.'

/** S4, S35, S36 */
export const ERROR_PORCIONES = 'Las porciones tienen que ser un número entero de 1 a 50.'

/** S4, S30 */
export const ERROR_CARBOHIDRATOS_POR_PORCION = 'Los carbohidratos por porción tienen que ser un número entero de 0 o más.'

/** S4, S31 */
export const ERROR_NOTA_LARGA = 'La nota puede tener hasta 1000 caracteres.'

/** S31 (§8): Personas que no es un número entero de 1 a 50. */
export const ERROR_PERSONAS = 'Las personas tienen que ser un número entero de 1 a 50.'

/** S27 (§8): la opción del buscador de una comida; `buscado` es lo escrito, tal como se escribió. */
export function crearReceta(buscado: string): string {
  return `Crear «${buscado}»`
}

/** S12 (§9): «Elegir fechas» con la fecha de fin anterior a la de inicio. */
export const ERROR_FECHAS_AL_REVES = 'La fecha de fin no puede ser anterior a la de inicio.'

/** S14 (§9): el rango no tiene ítems y ninguna comida de sus días tiene recetas. */
export const SIN_COMIDAS_EN_EL_RANGO =
  'No hay comidas en estas fechas. Elegilas en el Calendario y acá aparece lo que hay que comprar.'

/** S14 (§9): el rango no tiene ítems pero alguna comida de sus días tiene recetas. */
export const RECETAS_SIN_INGREDIENTES =
  'Las recetas de estas fechas no tienen ingredientes. Agregalos en Recetas y aparecen acá.'

/** S23 (§9): va después de la cantidad cuando el ítem también aparece sin cantidad. */
export const Y_MAS = 'y más'

/** S13 (§10): el aviso fijo de arriba, debajo del encabezado, mientras dure la falta de conexión. */
export const AVISO_SIN_CONEXION = 'Sin conexión. Se ve lo último que se cargó y solo se puede tildar en Compras.'

/** S9 (§10): en lugar de los días de un mes que no está guardado. */
export const MES_SIN_GUARDAR = 'Sin conexión no se puede ver este mes.'

/** S10 (§10): en lugar de la lista de un rango con algún día sin guardar. */
export const RANGO_SIN_GUARDAR = 'Sin conexión no se puede ver la lista de estas fechas.'
