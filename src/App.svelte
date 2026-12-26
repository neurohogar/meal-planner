<script lang="ts">
  import { onMount } from 'svelte'
  import { escucharElAtras, sincronizarElHistorial } from './adapters/historial'
  import { PESTANAS, type Pestana } from './core/pantalla'
  import Entrada from './ui/Entrada.svelte'
  import PantallaDelGrupo from './ui/PantallaDelGrupo.svelte'
  import PestanaCalendario from './ui/PestanaCalendario.svelte'
  import PestanaCompras from './ui/PestanaCompras.svelte'
  import PestanaRecetas from './ui/PestanaRecetas.svelte'
  import SinGrupo from './ui/SinGrupo.svelte'
  import { avisoSinConexion, estado, iniciar, pantalla, verElGrupo, verLaPestana } from './ui/estado.svelte'
  import { alAtras, alCambiarElLugar, estaOcupado, hayAlgoQueDeshacer, lugarActual, recordarLosToques } from './ui/lugar.svelte'

  const NOMBRE_DE_PESTANA: Record<Pestana, string> = { calendario: 'Calendario', recetas: 'Recetas', compras: 'Compras' }

  onMount(() => {
    void iniciar()
    const dejarDeRecordar = recordarLosToques()
    const dejarDeEscuchar = escucharElAtras({ hayAlgoQueDeshacer, alAtras, retener: estaOcupado })
    return () => {
      dejarDeRecordar()
      dejarDeEscuchar()
    }
  })

  // S11 a S14, S17: al cambiar lo que se ve, la altura y el foco; se lee antes de que se dibuje la pantalla nueva.
  const lugar = $derived(JSON.stringify(lugarActual()))
  $effect.pre(() => {
    alCambiarElLugar(JSON.parse(lugar))
  })
  // S19 a S26: el historial tiene la reserva de entradas mientras la app tenga algo que deshacer con el atrás.
  $effect(() => {
    // Se lee siempre, para que el efecto dependa de lo que se ve aunque el historial esté ocupado.
    // También se lee `estaOcupado()`: al terminar de guardar se sincroniza según lo que se ve.
    void estaOcupado()
    const hacenFalta = hayAlgoQueDeshacer()
    sincronizarElHistorial(hacenFalta)
  })

  const conGrupo = $derived(!estado.cargando && estado.sesion !== null && estado.grupo !== null)
  const aviso = $derived(avisoSinConexion())
  const actual = $derived(pantalla())
</script>

<header class="encabezado">
  <div class="encabezado-interior">
    <div class="marca">
      <img src="/logo.svg" alt="" class="logo" width="36" height="30" />
      <h1>Menú</h1>
    </div>

    {#if conGrupo}
      <nav class="barra" aria-label="Pestañas">
        {#each PESTANAS as pestana (pestana)}
          <button
            type="button"
            aria-current={actual === pestana ? 'page' : undefined}
            onclick={() => verLaPestana(pestana)}
          >
            {NOMBRE_DE_PESTANA[pestana]}
          </button>
        {/each}
      </nav>
    {/if}

    {#if conGrupo && estado.grupo}
      <button
        type="button"
        class="del-grupo"
        aria-current={actual === 'grupo' ? 'page' : undefined}
        onclick={verElGrupo}
      >
        {estado.grupo.nombre}
      </button>
    {/if}
  </div>
  {#if aviso}
    <!-- S13: debajo del encabezado y dentro de él, así en pantalla ancha va con el encabezado fijo y no tapa nada. -->
    <p class="sin-conexion" role="status">{aviso}</p>
  {/if}
</header>

<main class:con-barra={conGrupo} class:ancho={actual === 'calendario'}>
  {#if estado.cargando}
    <p class="suave" role="status">Cargando…</p>
  {:else if actual === 'solo-aviso'}
    <!-- S15: con sesión y nada guardado, sin conexión se ve solo el aviso de arriba. -->
  {:else if actual === 'entrada'}
    <Entrada />
  {:else if actual === 'sin-grupo'}
    <SinGrupo />
  {:else if actual === 'calendario'}
    <PestanaCalendario />
  {:else if actual === 'recetas'}
    <PestanaRecetas />
  {:else if actual === 'compras'}
    <PestanaCompras />
  {:else}
    <PantallaDelGrupo />
  {/if}
</main>
