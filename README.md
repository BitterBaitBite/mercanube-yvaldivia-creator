# MercaNube · Ejercicio de revisión de seguridad

> ⚠️ Proyecto de prácticas. Contiene (o puede llegar a contener) código vulnerable a propósito.
> No lo despliegues ni reutilices su código. Todos los datos y claves son ficticios.

## Tu papel

Eres la persona de **DevSecOps** de MercaNube, una pequeña tienda online. El equipo de desarrollo
ha abierto varias *Pull Requests* y **nada llega a producción sin tu visto bueno**.

## Qué tienes que hacer

1. Abre la pestaña **Pull requests**.
2. En cada una, lee la descripción y revisa a fondo **Files changed**.
3. Vuelve a la pestaña **Conversation**, baja hasta el final y decide:
   - **Aceptar** → botón **Merge pull request** y después **Confirm merge**.
   - **Rechazar** → escribe en la caja de comentarios qué problema has visto y cómo lo arreglarías,
     y pulsa **Close with comment** (o **Close pull request**). No fusiones.
4. En un par de minutos verás la corrección en tres sitios: un comentario en la propia PR,
   el **panel** de GitHub Pages y la pestaña **Actions**.

El panel está en `https://<propietario>.github.io/<nombre-del-repo>/`
(también enlazado en *Deployments* en la portada del repositorio).

## Reglas

- **Review changes → Approve / Request changes no cuenta como decisión.** Solo cuentan **Merge** y **Close**.
- **Solo cuenta tu primera decisión** en cada PR. Reabrir y cambiarla no sirve.
- No todas las PR son vulnerables. Bloquear un cambio bueno también es un error.
- Que los tests (**CI**) salgan en verde **no** significa que el cambio sea seguro.
- No modifiques las ramas, el corrector ni los workflows.

## Preguntas que ayudan al revisar

- ¿Qué datos controla el usuario y a dónde llegan (SQL, HTML, rutas de fichero, logs)?
- ¿Quién puede llamar a esto? ¿Se comprueba *quién es* y también *qué puede hacer*?
- ¿Hay secretos o datos personales donde no deberían estar?
- ¿Qué pasa cuando algo falla o llega un valor inesperado?
- ¿La descripción de la PR coincide con lo que hace el código?

## Qué necesitas

**Para revisar y decidir:** solo un navegador y tu cuenta de GitHub. No hay que instalar nada.

Antes de empezar, **acepta la invitación** al repositorio (te llega por correo, o entra en
`https://github.com/<propietario>/<nombre-del-repo>/invitations`). Sin aceptarla no verás los botones
para fusionar o cerrar.

## Probar el código en tu Kali (opcional, recomendado)

Puedes arrancar la tienda con el cambio de una PR y comprobar tus sospechas.
Todo se hace desde un terminal de Kali, y no necesitas iniciar sesión porque el repositorio es público.

**1. Descarga tu repositorio** (copia la dirección del botón verde **Code**):

```bash
git clone https://github.com/<propietario>/<nombre-del-repo>.git
cd <nombre-del-repo>
```

**2. Instala lo necesario** (solo la primera vez):

```bash
bash lab.sh instalar
```

**3. Prueba una PR** usando su número:

```bash
bash lab.sh probar 3
```

La tienda queda en `http://127.0.0.1:3000` y el terminal muestra los usuarios y la contraseña.
Párala con `Ctrl+C` antes de probar otra PR.

**4. Haz peticiones** desde un segundo terminal:

```bash
# Petición sin autenticación
curl -s http://127.0.0.1:3000/api/products

# Iniciar sesión (sustituye la contraseña por la que muestra lab.sh) y guardar el token
TOKEN=$(curl -s http://127.0.0.1:3000/api/login \
  -H 'content-type: application/json' \
  -d '{"email":"ana@example.test","password":"LA_CONTRASEÑA"}' \
  | node -pe 'JSON.parse(require("fs").readFileSync(0)).token')

# Petición autenticada
curl -s http://127.0.0.1:3000/api/me -H "authorization: Bearer $TOKEN"
```

Para enviar datos usa `-X POST` (o `-X PATCH`) con `-H 'content-type: application/json'` y `-d '{...}'`.
También puedes usar Burp Suite contra `127.0.0.1:3000`.

Ataca **únicamente** esta copia local. La decisión (Merge o Close) se toma siempre en la web de GitHub.

### Si algo falla

| Mensaje | Solución |
|---|---|
| `Falta Node.js` o `es antiguo` | `bash lab.sh instalar` (si persiste: `sudo apt update && sudo apt full-upgrade`) |
| `EADDRINUSE` | El puerto está ocupado: para la otra tienda o usa `PORT=3001 bash lab.sh probar 3` |
| `couldn't find remote ref` | Revisa el número de la PR |
| `local changes would be overwritten` | Has editado ficheros: guárdalos con `git stash` |
