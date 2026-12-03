# Modelo de datos MongoDB – CMS Blogs Multiusuario

Base de datos: `cms_blogs` · 7 colecciones · Extras incluidos: comentarios anidados (respuestas) y etiquetas relacionadas / recomendaciones.

**Leyenda:** *Auto* = lo genera MongoDB o Mongoose solo (`timestamps: true`). `→` = referencia a otra colección.

## 1. users — cuentas de usuario

| Campo | Tipo | Obligatorio | Qué hace |
|---|---|---|---|
| `_id` | ObjectId | Auto | Identificador único que MongoDB genera solo |
| `name` | String | Sí | Nombre visible de la persona, ej. "Ana López" |
| `username` | String (único) | Sí | Nombre de usuario para el perfil público. No se repite entre cuentas |
| `email` | String (único) | Sí | Correo con el que inicia sesión. No se repite entre cuentas |
| `passwordHash` | String | Sí | La contraseña cifrada con bcrypt. Nunca se guarda la contraseña real ni se envía al frontend |
| `role` | String | Sí | Qué puede hacer: `author` (escribe en su blog) o `admin` (gestiona todo). Por defecto `author` |
| `bio` | String | No | Descripción corta que aparece en su perfil público. Máximo 160 caracteres |
| `avatarUrl` | String | No | URL de su foto de perfil |
| `status` | String | Sí | `active` o `inactive`. Si el admin lo desactiva, no puede entrar y su contenido se oculta |
| `createdAt` | Date | Auto | Fecha de registro |
| `updatedAt` | Date | Auto | Fecha de la última modificación del perfil |

## 2. blogs — el blog de cada autor

| Campo | Tipo | Obligatorio | Qué hace |
|---|---|---|---|
| `_id` | ObjectId | Auto | Identificador único |
| `ownerId` | ObjectId → users (único) | Sí | El usuario dueño del blog. Al ser único, cada usuario tiene un solo blog |
| `name` | String | Sí | Nombre del blog, ej. "Sabores Catrachos". Máximo 60 caracteres |
| `description` | String | No | De qué trata el blog. Se muestra en su página pública. Máximo 200 caracteres |
| `slug` | String (único) | Sí | La parte de la URL del blog, ej. `/blogs/sabores-catrachos`. No se repite |
| `logoUrl` | String | No | URL de la imagen o logo del blog |
| `coverUrl` | String | No | URL de la imagen de portada del blog |
| `status` | String | Sí | `active` o `inactive`. Si está inactivo, el blog y sus artículos no se ven en público |
| `createdAt` | Date | Auto | Fecha en que se creó el blog |
| `updatedAt` | Date | Auto | Fecha de la última modificación |

## 3. posts — los artículos

| Campo | Tipo | Obligatorio | Qué hace |
|---|---|---|---|
| `_id` | ObjectId | Auto | Identificador único |
| `blogId` | ObjectId → blogs | Sí | El blog donde está publicado el artículo |
| `authorId` | ObjectId → users | Sí | Quién lo escribió. El backend lo usa para impedir que otro autor lo edite |
| `title` | String | Sí | Título del artículo. Máximo 120 caracteres |
| `slug` | String (único) | Sí | La parte de la URL del artículo, ej. `/posts/como-hacer-baleadas-x7k2`. Se genera al crearlo y no cambia aunque se edite el título |
| `excerpt` | String | No | Resumen corto que se muestra en las tarjetas del listado. Máximo 300 caracteres |
| `content` | String | Al publicar | El texto completo. Puede estar incompleto mientras es borrador |
| `coverUrl` | String | No | URL de la imagen de portada |
| `categoryId` | ObjectId → categories | No | La categoría del artículo, ej. Gastronomía. Sirve para filtrar y para las recomendaciones |
| `tags` | [String] | No | Lista de etiquetas, ej. `["recetas", "tradicional"]`, siempre en minúsculas. Sirve para buscar, para las etiquetas relacionadas y para las recomendaciones |
| `status` | String | Sí | En qué etapa está: `draft` (borrador, privado), `published` (público), `archived` (retirado por el autor) o `hidden` (ocultado por el admin). Por defecto `draft` |
| `publishedAt` | Date | No | Fecha en que se publicó por primera vez. No se borra al editar ni al despublicar |
| `createdAt` | Date | Auto | Fecha en que se creó el borrador |
| `updatedAt` | Date | Auto | Fecha de la última edición |

## 4. categories — categorías globales

| Campo | Tipo | Obligatorio | Qué hace |
|---|---|---|---|
| `_id` | ObjectId | Auto | Identificador único |
| `name` | String (único) | Sí | Nombre visible, ej. "Tecnología". Máximo 40 caracteres |
| `slug` | String (único) | Sí | Versión para URL, ej. `tecnologia`. Sirve para filtrar: `/posts?category=tecnologia` |
| `description` | String | No | Explicación de qué artículos van en esa categoría. Máximo 120 caracteres |
| `status` | String | Sí | `active` o `inactive`. Si el admin la desactiva, ya no se puede elegir en artículos nuevos |
| `createdAt` | Date | Auto | Fecha de creación |
| `updatedAt` | Date | Auto | Fecha de la última modificación |

Solo el admin crea y edita categorías; los autores eligen una de la lista.

Categorías iniciales: Viajes, Tecnología, Gastronomía, Ciencia, Literatura y Experiencias personales.

## 5. comments — comentarios y respuestas

| Campo | Tipo | Obligatorio | Qué hace |
|---|---|---|---|
| `_id` | ObjectId | Auto | Identificador único |
| `postId` | ObjectId → posts | Sí | El artículo donde se escribió el comentario |
| `authorId` | ObjectId → users | Sí | Quién lo escribió. Hay que tener sesión iniciada para comentar |
| `parentId` | ObjectId → comments | No | **(Extra)** Si es una respuesta, guarda el comentario al que responde. Si es un comentario normal, es `null`. Solo se permite un nivel de respuestas |
| `body` | String | Sí | El texto del comentario, de 1 a 1000 caracteres |
| `status` | String | Sí | `visible` o `hidden`. El autor del artículo o el admin pueden ocultarlo al moderar |
| `createdAt` | Date | Auto | Fecha en que se escribió |
| `updatedAt` | Date | Auto | Fecha de la última modificación (por ejemplo, al moderarlo) |

## 6. reactions — los "me gusta"

| Campo | Tipo | Obligatorio | Qué hace |
|---|---|---|---|
| `_id` | ObjectId | Auto | Identificador único |
| `postId` | ObjectId → posts | Sí | El artículo que recibió el "me gusta" |
| `userId` | ObjectId → users | Sí | Quién dio el "me gusta" |
| `type` | String | Sí | Tipo de reacción. Por ahora solo `like`; se deja el campo por si luego se agregan otros |
| `createdAt` | Date | Auto | Cuándo se dio el "me gusta" |

El índice único en `{ postId, userId }` impide que alguien dé dos veces "me gusta" al mismo artículo. Quitar el "me gusta" es borrar el documento.

## 7. reports — reportes de contenido

| Campo | Tipo | Obligatorio | Qué hace |
|---|---|---|---|
| `_id` | ObjectId | Auto | Identificador único |
| `targetType` | String | Sí | Qué se está reportando: `post` o `comment` |
| `targetId` | ObjectId | Sí | El `_id` del artículo o comentario reportado. Se interpreta según `targetType` |
| `reportedBy` | ObjectId → users | Sí | Quién hizo el reporte |
| `reason` | String | Sí | El motivo, ej. "Lenguaje ofensivo" |
| `status` | String | Sí | En qué va la revisión: `pending` (sin revisar), `resolved` (el admin actuó) o `dismissed` (no procedía). Por defecto `pending` |
| `reviewedBy` | ObjectId → users | No | Qué admin revisó el reporte. Vacío mientras está pendiente |
| `reviewedAt` | Date | No | Cuándo lo revisó |
| `createdAt` | Date | Auto | Cuándo se hizo el reporte |
| `updatedAt` | Date | Auto | Fecha de la última modificación |

El índice único en `{ targetType, targetId, reportedBy }` impide que el mismo usuario reporte dos veces lo mismo.

## Índices

| Colección | Índice | Único | Para qué |
|---|---|---|---|
| users | `{ email: 1 }` | Sí | Correo no repetido |
| users | `{ username: 1 }` | Sí | Username no repetido |
| blogs | `{ slug: 1 }` | Sí | URL del blog única |
| blogs | `{ ownerId: 1 }` | Sí | Un blog por usuario |
| posts | `{ slug: 1 }` | Sí | URL del artículo única |
| posts | `{ status: 1, publishedAt: -1 }` | No | Listado público ordenado por fecha |
| posts | `{ blogId: 1, status: 1, publishedAt: -1 }` | No | Artículos de un blog |
| posts | `{ authorId: 1, status: 1 }` | No | Dashboard: mis artículos por estado |
| posts | `{ categoryId: 1 }` | No | Filtro por categoría |
| posts | `{ tags: 1, status: 1, publishedAt: -1 }` | No | Filtro por etiqueta, etiquetas relacionadas y recomendaciones |
| posts | `{ title: "text" }` | No | Búsqueda por título |
| categories | `{ name: 1 }` | Sí | Categoría no repetida |
| categories | `{ slug: 1 }` | Sí | Slug no repetido |
| comments | `{ postId: 1, parentId: 1, createdAt: -1 }` | No | Comentarios principales y respuestas de un artículo |
| reactions | `{ postId: 1, userId: 1 }` | Sí | Impide "me gusta" duplicados |
| reports | `{ targetType: 1, targetId: 1, reportedBy: 1 }` | Sí | Un usuario no reporta dos veces lo mismo |
| reports | `{ status: 1, createdAt: -1 }` | No | Reportes pendientes en el panel del admin |

## Etiquetas relacionadas y recomendaciones (extra)

No necesitan campos nuevos: se calculan con `posts.tags` y `posts.categoryId`.

- **Artículos recomendados:** otros artículos publicados que comparten etiquetas o categoría con el actual, ordenados por cuántas etiquetas tienen en común y luego por fecha.
- **Etiquetas relacionadas:** las etiquetas que más aparecen junto a una etiqueta dada en los mismos artículos.
- Para que funcionen, las etiquetas se normalizan siempre (minúsculas, sin espacios extra).

## Cambios respecto al modelo sugerido de la guía

| Colección | Agregados | Quitados | Por qué |
|---|---|---|---|
| users | `updatedAt` | — | Mongoose crea `createdAt` y `updatedAt` juntos |
| blogs | `createdAt`, `updatedAt` | `theme` | `theme` es del extra de personalización, que no se implementa; las fechas son automáticas |
| posts | `createdAt`; valor `hidden` en `status` | — | Ordenar borradores; `hidden` es la moderación del admin |
| categories | `createdAt`, `updatedAt` | — | Fechas automáticas |
| comments | `parentId` | — | Extra: comentarios anidados |
| reactions | — | — | Igual a la guía |
| reports | `reviewedBy`, `reviewedAt`, `updatedAt` | — | Opcional en la guía, se incluye porque el admin modera contenido reportado (sección 3.3) |

## Cómo el modelo cumple lo que pide la guía

> *"Debe explicar cómo evita duplicados, consulta artículos por blog y garantiza que un autor no modifique contenido ajeno."* (Guía, sección 7)

### 1. Cómo evita duplicados

- **Índices únicos en la base de datos.** MongoDB rechaza el dato repetido aunque el frontend o el backend fallen:
  - `users.email` y `users.username`: no hay dos cuentas con el mismo correo o usuario.
  - `blogs.slug`, `posts.slug` y `categories.slug`: no hay dos URLs iguales.
  - `categories.name`: no hay categorías repetidas.
  - `blogs.ownerId`: un usuario no puede tener dos blogs.
  - `reactions { postId, userId }`: un usuario no puede dar dos "me gusta" al mismo artículo.
  - `reports { targetType, targetId, reportedBy }`: un usuario no puede reportar dos veces lo mismo.
- **El backend responde 409.** Si se intenta insertar un duplicado, MongoDB devuelve el error `11000` y el backend lo traduce a **409 Conflict** con un mensaje claro, por ejemplo "El correo ya está registrado".
- **Normalización antes de guardar.** Correos, usernames, etiquetas y slugs se pasan a minúsculas y sin espacios extra, así "JavaScript" y "javascript " se guardan como la misma etiqueta.
- **Los slugs de artículos llevan un sufijo corto aleatorio** (ej. `como-hacer-baleadas-x7k2`), así dos artículos con el mismo título no chocan.

### 2. Cómo consulta los artículos por blog

Cada artículo guarda `blogId`, la referencia al blog al que pertenece.

- **Página pública del blog** (`GET /api/blogs/:slug`):
  1. Busca el blog por su `slug` y verifica que esté `active`.
  2. Busca sus artículos con `posts.find({ blogId: blog._id, status: "published" })`, ordenados por `publishedAt` del más nuevo al más viejo y con paginación.
  3. El índice `{ blogId, status, publishedAt }` hace que esta consulta sea rápida.
- **Dashboard del autor** (`GET /api/me/posts`): `posts.find({ authorId: usuarioDelToken, status })`, con el índice `{ authorId, status }`. Aquí sí aparecen sus borradores y archivados, porque son suyos.
- **Los borradores nunca se filtran al público:** todas las consultas públicas llevan `status: "published"` y excluyen los blogs y autores inactivos.

### 3. Cómo garantiza que un autor no modifique contenido ajeno

1. **Middleware de autenticación:** cada ruta protegida verifica el token JWT y deja en `req.user` el `_id` y el `role` del usuario.
2. **El dueño se toma del token, nunca del formulario.** Al crear un artículo, el backend pone `authorId = req.user.id` y `blogId` = el blog cuyo `ownerId` es `req.user.id`. Si el frontend manda otro `authorId`, se ignora.
3. **Verificación de propiedad antes de cada cambio.** Para editar, publicar o archivar, el servicio busca el artículo y compara:
   - Si no existe → **404**.
   - Si `post.authorId` no es igual a `req.user.id` y el usuario no es admin → **403 Forbidden**, sin hacer ningún cambio.
4. **Campos protegidos.** Al editar solo se aceptan los campos permitidos (`title`, `content`, `excerpt`, `coverUrl`, `categoryId`, `tags`). `authorId`, `blogId` y `publishedAt` no se pueden cambiar desde la petición.
5. **La misma regla en blogs y comentarios:** un blog solo lo edita su `ownerId`, y un comentario solo lo modera el autor del artículo o un admin.

```js
// Ejemplo en el servicio de posts
const post = await Post.findById(id);
if (!post) throw new HttpError(404, "Artículo no encontrado");
if (!post.authorId.equals(req.user.id) && req.user.role !== "admin") {
  throw new HttpError(403, "No puedes modificar contenido de otro autor");
}
```

Esto se prueba en la matriz de pruebas con el caso "Autor edita publicación ajena → 403; no se realizan cambios".
