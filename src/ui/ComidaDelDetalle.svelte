<script lang="ts">
  import {
    TITULO_DE_COMIDA,
    mensajeDelBuscador,
    opcionDeCrear,
    recetasDeLaComida,
    resultadosDelBuscador,
    textoDePersonas,
    type NombreDeComida,
  } from '../core/dia'
  import { soltarElFoco } from '../adapters/pantalla'
  import type { Fecha } from '../core/mes'
  import { BUSCAR_O_CREAR_RECETA } from '../core/textos'
  import {
    abrirElBuscador,
    agregarReceta,
    calendarioEstado,
    cerrarElBuscadorDeLaComida,
    crearDesdeElBuscador,
    diaDelCalendario,
    escribirEnElBuscador,
    escribirEnPersonas,
    guardarPersonas,
    quitarReceta,
  } from './calendario.svelte'
  import { sinRecetasSabido } from '../core/pistas'
  import { prendido } from './conexion.svelte'
  import { cerrarConFoco } from './lugar.svelte'
  import { abrirReceta, recetasConocidas, recetasEstado } from './recetas.svelte'

  const { comida, fecha }: { comida: NombreDeComida; fecha: Fecha } = $props()

  /** Cómo se nombra la comida en las etiquetas del campo y del buscador. */
  const DE: Record<NombreDeComida, string> = { almuerzo: 'del almuerzo', cena: 'de la cena' }

  const titulo = $derived(TITULO_DE_COMIDA[comida])
  const datos = $derived(diaDelCalendario(fecha)[comida])
  const recetas = $derived(recetasDeLaComida(datos, recetasEstado.recetas))
  const abierto = $derived(calendarioEstado.buscando === comida)
  const buscado = $derived(abierto ? calendarioEstado.buscado : '')
  const resultados = $derived(abierto ? resultadosDelBuscador(recetasEstado.recetas, datos, buscado) : [])
  const mensaje = $derived(abierto ? mensajeDelBuscador(recetasConocidas(), datos, buscado) : null)
  const crear = $derived(abierto ? opcionDeCrear(recetasEstado.recetas, datos, buscado) : null)
  const buscadorPrendido = $derived(prendido('buscador-de-comida'))
  // S10: si la conexión se corta con el buscador abierto, los resultados se van; en un grupo sin recetas queda su mensaje.
  const quedaElMensaje = $derived(!buscadorPrendido && sinRecetasSabido(recetasConocidas()))
  const conPanel = $derived(abierto && (buscadorPrendido || quedaElMensaje))
  const personas = $derived(calendarioEstado.borradorDePersonas[comida] ?? textoDePersonas(datos))
  const errorDePersonas = $derived(calendarioEstado.errorDePersonas[comida])

  /** Tocar un resultado no le saca el foco al campo: así el buscador no se cierra antes de tocarlo. */
  const conservarElFoco = (evento: MouseEvent) => evento.preventDefault()

  /** Al elegir, el buscador se cierra y el campo suelta el foco. */
  function elegir(recetaId: string) {
    soltarElFoco()
    void agregarReceta(comida, recetaId)
  }
</script>

<div class="comida">
  <h3>{titulo}</h3>

  {#if recetas.length > 0}
    <ul class="recetas-de-la-comida">
      {#each recetas as receta (receta.id)}
        <li>
          <button type="button" class="receta" data-vuelve="receta:{receta.id}:{comida}" onclick={() => abrirReceta(receta.id, { fecha, crearEn: null })}>{receta.nombre}</button>
          <button type="button" class="cruz" aria-label="Quitar {receta.nombre}" title="Quitar" disabled={!prendido('quitar-de-comida')} onclick={() => quitarReceta(comida, receta.id)}>✕</button>
        </li>
      {/each}
    </ul>
  {/if}

  <!-- svelte-ignore a11y_no_static_element_interactions -->
  <div
    class="buscador-de-comida"
    onfocusout={(evento) => {
      // Al apagarse el campo el navegador le saca el foco: eso no es salir del buscador.
      if (quedaElMensaje) return
      if (calendarioEstado.buscando === comida && !evento.currentTarget.contains(evento.relatedTarget as Node | null)) {
        cerrarElBuscadorDeLaComida()
      }
    }}
  >
    <input
      type="search"
      name="buscador-{comida}"
      data-foco="buscador:{comida}"
      aria-label="Buscador {DE[comida]}"
      placeholder={BUSCAR_O_CREAR_RECETA}
      autocomplete="off"
      disabled={!buscadorPrendido}
      value={buscado}
      onkeydown={(evento) => {
        // S7: «Escape» cierra el buscador y el foco queda en el campo (sin que el navegador vacíe el campo de búsqueda).
        if (evento.key !== 'Escape' || !abierto) return
        evento.preventDefault()
        cerrarConFoco(comida)
      }}
      onfocus={() => abrirElBuscador(comida)}
      onclick={() => abrirElBuscador(comida)}
      oninput={(evento) => {
        abrirElBuscador(comida)
        escribirEnElBuscador(evento.currentTarget.value)
      }}
    />
    {#if conPanel}
      <div class="resultados">
        {#if mensaje}
          <p class="suave">{mensaje}</p>
        {/if}
        {#if crear && buscadorPrendido}
          <button type="button" class="crear" disabled={!prendido('crear-receta')} onmousedown={conservarElFoco} onclick={() => crearDesdeElBuscador(comida, buscado)}>{crear}</button>
        {/if}
        {#if resultados.length > 0}
          <ul class="sugerencias en-linea">
            {#each resultados as receta (receta.id)}
              <li>
                <button type="button" class="sugerencia" onmousedown={conservarElFoco} onclick={() => elegir(receta.id)}>{receta.nombre}</button>
              </li>
            {/each}
          </ul>
        {/if}
      </div>
    {/if}
  </div>

  <label class="personas">
    Personas
    <input
      inputmode="numeric"
      name="personas-{comida}"
      aria-label="Personas {DE[comida]}"
      autocomplete="off"
      value={personas}
      disabled={!prendido('personas')}
      aria-invalid={errorDePersonas ? 'true' : undefined}
      oninput={(evento) => escribirEnPersonas(comida, evento.currentTarget.value)}
      onchange={(evento) => guardarPersonas(comida, evento.currentTarget.value)}
    />
  </label>
  {#if errorDePersonas}
    <p class="error" role="alert">{errorDePersonas}</p>
  {/if}
</div>
