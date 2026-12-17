<script lang="ts">
  import { entrarConGoogle, estado } from './estado.svelte'

  // El formulario de prueba existe solo en modo qa: en producción esta rama no queda en el build.
  const formularioQa = import.meta.env.MODE === 'qa' ? import('./FormularioQa.svelte') : null
</script>

<section>
  {#if estado.avisoDeEntrada}
    <p class="aviso" role="alert">{estado.avisoDeEntrada}</p>
  {/if}
  <button class="primario" type="button" onclick={entrarConGoogle}>Entrar con Google</button>
  {#if formularioQa}
    {#await formularioQa then { default: FormularioQa }}
      <FormularioQa />
    {/await}
  {/if}
</section>
