<script lang="ts">
  import { onMount } from 'svelte'
  import Entrada from './ui/Entrada.svelte'
  import PantallaDelGrupo from './ui/PantallaDelGrupo.svelte'
  import SinGrupo from './ui/SinGrupo.svelte'
  import { estado, iniciar, pantalla } from './ui/estado.svelte'

  onMount(() => {
    void iniciar()
  })
</script>

<main>
  <h1>Menú</h1>
  {#if estado.cargando}
    <p class="suave" role="status">Cargando…</p>
  {:else if pantalla() === 'entrada'}
    <Entrada />
  {:else if pantalla() === 'sin-grupo'}
    <SinGrupo />
  {:else}
    <PantallaDelGrupo />
  {/if}
</main>
