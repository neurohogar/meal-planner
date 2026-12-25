<script lang="ts">
  import { onMount, untrack } from 'svelte'
  import { alCambiarElAncho, enPantallaAncha } from '../adapters/navegador'
  import { hoy as hoyDelDispositivo } from '../adapters/reloj'
  import { pistaDelCalendario } from '../core/pistas'
  import { diaDondeArrancaLaLista, diaMarcado, diasDelMes, nombreDelDiaEnLaLista, semanasDelMes, tituloDelMes, titulosDeColumnas, type Fecha } from '../core/mes'
  import { abrirElDia, calendarioEstado, diaDelCalendario, irAlMesAnterior, irAlMesSiguiente, mensajeDelMesQueSeMira } from './calendario.svelte'
  import ComidasDelDia from './ComidasDelDia.svelte'
  import { recetasConocidas } from './recetas.svelte'

  /** Hoy es la fecha del dispositivo en el momento de abrir la pestaña (S13). */
  const hoy = hoyDelDispositivo()

  let ancha = $state(enPantallaAncha())
  onMount(() => alCambiarElAncho((esAncha) => (ancha = esAncha)))

  const mes = $derived(calendarioEstado.mes)
  const sinGuardar = $derived(mensajeDelMesQueSeMira())
  // S11: el mes sin guardar solo se da sin conexión, y sin conexión `core` no da pista: ahí no hay días ni pista.
  const pista = $derived(pistaDelCalendario(recetasConocidas()))
  const marcado = $derived(diaMarcado(mes, hoy))
  const semanas = $derived(semanasDelMes(mes))
  const dias = $derived(diasDelMes(mes))
  const arranque = $derived(diaDondeArrancaLaLista(mes, hoy))
  const columnas = titulosDeColumnas()

  function abrir(fecha: Fecha) {
    abrirElDia(fecha, window.scrollY)
  }

  // S18: la lista arranca mostrando hoy en el mes actual; al volver de un día, donde estaba.
  $effect(() => {
    void mes
    if (ancha) return
    // sin suscribirse: borrarlo acá volvería a correr el efecto, que ya sin posición guardada saltaría a hoy
    const guardado = untrack(() => calendarioEstado.desplazamiento)
    calendarioEstado.desplazamiento = null
    queueMicrotask(() => {
      const hoyEnLaLista = document.querySelector('[data-arranque]')
      if (guardado !== null) window.scrollTo(0, guardado)
      else if (hoyEnLaLista) hoyEnLaLista.scrollIntoView({ block: 'start' })
      else window.scrollTo(0, 0)
    })
  })

  // S11: la pista puede llegar después de la lista (cuando se saben las recetas) y agranda lo fijo de arriba. Si hoy está
  // ahí cerca, se vuelve a acomodar para que no quede tapado; si la persona ya se movió a otra parte, no se la mueve.
  let conPistaAntes = untrack(() => pista !== null)
  $effect(() => {
    const recienLlega = pista !== null && !conPistaAntes
    conPistaAntes = pista !== null
    if (!recienLlega || ancha) return
    const hoyEnLaLista = document.querySelector('[data-arranque]')
    const fijo = document.querySelector('.mes-cabecera')
    if (!hoyEnLaLista || !fijo) return
    const arriba = hoyEnLaLista.getBoundingClientRect().top
    if (arriba >= 0 && arriba < 2 * fijo.getBoundingClientRect().height) hoyEnLaLista.scrollIntoView({ block: 'start' })
  })
</script>

<section class="mes" class:con-pista={pista !== null}>
  <div class="mes-cabecera">
    <div class="mes-encabezado">
      <button type="button" class="chico" onclick={irAlMesAnterior}>◀</button>
      <h2>{tituloDelMes(mes)}</h2>
      <button type="button" class="chico" onclick={irAlMesSiguiente}>▶</button>
    </div>
    {#if pista}
      <p class="pista-del-calendario">{pista}</p>
    {/if}
  </div>

  {#if sinGuardar}
    <p class="suave" role="status" data-testid="mes-sin-guardar">{sinGuardar}</p>
  {:else if ancha}
    <div class="grilla" role="grid" aria-label={tituloDelMes(mes)}>
      <div class="semana" role="row">
        {#each columnas as nombre, i (i)}
          <div class="titulo-de-columna" role="columnheader">{nombre}</div>
        {/each}
      </div>
      {#each semanas as semana, s (s)}
        <div class="semana" role="row">
          {#each semana as numero, i (i)}
            {#if numero === null}
              <div class="celda vacia" role="gridcell"></div>
            {:else}
              {@const fecha = { ...mes, dia: numero }}
              <div class="celda" role="gridcell">
                <button type="button" class="dia" aria-current={numero === marcado ? 'date' : undefined} onclick={() => abrir(fecha)}>
                  <span class="numero">{numero}</span>
                  <ComidasDelDia dia={diaDelCalendario(fecha)} />
                </button>
              </div>
            {/if}
          {/each}
        </div>
      {/each}
    </div>
  {:else}
    <ol class="lista-de-dias">
      {#each dias as fecha (fecha.dia)}
        <li data-arranque={fecha.dia === arranque ? '' : undefined}>
          <button type="button" class="dia" aria-current={fecha.dia === marcado ? 'date' : undefined} onclick={() => abrir(fecha)}>
            <span class="nombre-del-dia">{nombreDelDiaEnLaLista(fecha)}</span>
            <ComidasDelDia dia={diaDelCalendario(fecha)} />
          </button>
        </li>
      {/each}
    </ol>
  {/if}
</section>
