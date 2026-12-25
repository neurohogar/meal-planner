<script lang="ts">
  import { invitacionPendiente } from '../adapters/invitacion'
  import { textosDeLaEntrada } from '../core/pistas'
  import { entrarConGoogle, estado } from './estado.svelte'

  // El formulario de prueba existe solo en modo qa: en producción esta rama no queda en el build.
  const formularioQa = import.meta.env.MODE === 'qa' ? import('./FormularioQa.svelte') : null

  // S2, S3: con o sin aviso de entrada fallida, los textos dependen solo de si hay una invitación pendiente; nunca nombran el grupo.
  const textos = textosDeLaEntrada(invitacionPendiente() !== null)
</script>

<section class="entrada">
  {#if estado.avisoDeEntrada}
    <p class="aviso" role="alert">{estado.avisoDeEntrada}</p>
  {/if}
  <h2 class="entrada-titulo">{textos.destacado}</h2>
  <p class="entrada-texto">{textos.texto}</p>
  <button class="primario entrada-boton" type="button" onclick={entrarConGoogle}>Entrar con Google</button>
  {#if formularioQa}
    {#await formularioQa then { default: FormularioQa }}
      <FormularioQa />
    {/await}
  {/if}
</section>
