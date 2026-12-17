<script lang="ts">
  import { entrarConClave } from './estado.svelte'

  let email = $state('')
  let clave = $state('')
</script>

<form
  class="qa"
  onsubmit={(e) => {
    e.preventDefault()
    void entrarConClave(email, clave)
  }}
>
  <p class="suave">Solo para pruebas</p>
  <label>Mail <input type="email" name="email" autocomplete="username" bind:value={email} required /></label>
  <label>Contraseña <input type="password" name="clave" autocomplete="current-password" bind:value={clave} required /></label>
  <button type="submit">Entrar con mail</button>
</form>
