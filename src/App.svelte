<script lang="ts">
  import { onMount } from 'svelte'
  import { PESTANAS, type Pestana } from './core/pantalla'
  import Entrada from './ui/Entrada.svelte'
  import PantallaDelGrupo from './ui/PantallaDelGrupo.svelte'
  import PestanaCalendario from './ui/PestanaCalendario.svelte'
  import PestanaCompras from './ui/PestanaCompras.svelte'
  import PestanaRecetas from './ui/PestanaRecetas.svelte'
  import SinGrupo from './ui/SinGrupo.svelte'
  import { estado, iniciar, pantalla, verElGrupo, verLaPestana } from './ui/estado.svelte'

  const NOMBRE_DE_PESTANA: Record<Pestana, string> = { calendario: 'Calendario', recetas: 'Recetas', compras: 'Compras' }

  onMount(() => {
    void iniciar()
  })

  const conGrupo = $derived(!estado.cargando && estado.sesion !== null && estado.grupo !== null)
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
            aria-current={pantalla() === pestana ? 'page' : undefined}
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
        aria-current={pantalla() === 'grupo' ? 'page' : undefined}
        onclick={verElGrupo}
      >
        {estado.grupo.nombre}
      </button>
    {/if}
  </div>
</header>

<main class:con-barra={conGrupo} class:ancho={pantalla() === 'calendario'}>
  {#if estado.cargando}
    <p class="suave" role="status">Cargando…</p>
  {:else if pantalla() === 'entrada'}
    <Entrada />
  {:else if pantalla() === 'sin-grupo'}
    <SinGrupo />
  {:else if pantalla() === 'calendario'}
    <PestanaCalendario />
  {:else if pantalla() === 'recetas'}
    <PestanaRecetas />
  {:else if pantalla() === 'compras'}
    <PestanaCompras />
  {:else}
    <PantallaDelGrupo />
  {/if}
</main>
