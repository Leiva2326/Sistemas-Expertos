// cambia las portadas al azar por las imágenes del proyecto, sin borrar nada de la base
db = db.getSiblingDB("cms_blogs");

const blogs = [
  { slug: "sabores-catrachos", coverUrl: "/assets/img/ejemplos/blog-ana.jpg" },
  { slug: "codigo-limpio", coverUrl: "/assets/img/ejemplos/cat-tecnologia.jpg" },
  { slug: "mochila-al-hombro", coverUrl: "/assets/img/ejemplos/blog-lucia.jpg" },
  { slug: "blog-de-luis", coverUrl: "/assets/img/ejemplos/cat-personal.jpg" }
];

const publicaciones = [
  { slug: "como-hacer-baleadas-a1b2", coverUrl: "/assets/img/ejemplos/baleadas-perfectas-la-masa-lo-es-todo.jpg" },
  { slug: "sopa-de-caracol-casera-c3d4", coverUrl: "/assets/img/ejemplos/sopa-de-caracol-en-casa.jpg" },
  { slug: "postres-para-diciembre-e5f6", coverUrl: "/assets/img/ejemplos/cat-cocina.jpg" },
  { slug: "receta-antigua-de-tamales-g7h8", coverUrl: "/assets/img/ejemplos/cat-cocina.jpg" },
  { slug: "introduccion-a-express-i9j0", coverUrl: "/assets/img/ejemplos/lo-que-aprendi-migrando-a-express-5.jpg" },
  { slug: "async-await-sin-miedo-k1l2", coverUrl: "/assets/img/ejemplos/cat-personal.jpg" },
  { slug: "modelando-datos-en-mongodb-m3n4", coverUrl: "/assets/img/ejemplos/mis-apuntes-de-2025.jpg" },
  { slug: "autenticacion-con-jwt-en-express-y5z6", coverUrl: "/assets/img/landing/auth-aprender.jpg" },
  { slug: "gana-dinero-rapido-o5p6", coverUrl: "/assets/img/ejemplos/cat-tecnologia.jpg" },
  { slug: "un-fin-de-semana-en-copan-q7r8", coverUrl: "/assets/img/ejemplos/tres-dias-en-copan-sin-prisa.jpg" },
  { slug: "roatan-con-poco-presupuesto-s9t0", coverUrl: "/assets/img/ejemplos/mi-primera-vez-en-tela.jpg" },
  { slug: "habitos-para-viajar-ligero-u1v2", coverUrl: "/assets/img/landing/auth-aventuras.jpg" },
  { slug: "post-de-un-blog-desactivado-w3x4", coverUrl: "/assets/img/ejemplos/cat-personal.jpg" },
  { slug: "por-que-el-pan-sube-a7b8", coverUrl: "/assets/img/ejemplos/por-que-el-pan-sube.jpg" },
  { slug: "que-es-un-indice-en-mongodb-c9d1", coverUrl: "/assets/img/ejemplos/que-es-un-indice-compuesto.jpg" },
  { slug: "subir-la-tigra-en-un-dia-e2f3", coverUrl: "/assets/img/ejemplos/subir-la-tigra-en-un-dia.jpg" },
  { slug: "cafe-de-olla-para-las-tardes-frias-g4h5", coverUrl: "/assets/img/ejemplos/mi-ruta-de-cafes-en-santa-rosa.jpg" },
  { slug: "cinco-libros-para-leer-en-un-viaje-i6j7", coverUrl: "/assets/img/ejemplos/cinco-libros-para-diciembre.jpg" },
  { slug: "mi-primer-error-en-produccion-k8l9", coverUrl: "/assets/img/ejemplos/blog-jose.jpg" },
  { slug: "lo-que-aprendi-viajando-sola-m1n2", coverUrl: "/assets/img/ejemplos/lo-que-nadie-te-dice-de-viajar-solo.jpg" },
  { slug: "libros-que-me-ayudaron-a-programar-mejor-o3p4", coverUrl: "/assets/img/ejemplos/cat-arte.jpg" },
  { slug: "que-pasa-cuando-caramelizas-azucar-q5r6", coverUrl: "/assets/img/ejemplos/cat-ciencia.jpg" },
  { slug: "tela-en-temporada-baja-s7t8", coverUrl: "/assets/img/ejemplos/tela-en-temporada-baja.jpg" }
];

let total = 0;

// solo cambia las que todavía tienen la imagen al azar
for (let blog of blogs) {
  const resultado = db.blogs.updateOne(
    { slug: blog.slug, coverUrl: /picsum/ },
    { $set: { coverUrl: blog.coverUrl } }
  );

  total = total + resultado.modifiedCount;
}

for (let publicacion of publicaciones) {
  const resultado = db.posts.updateOne(
    { slug: publicacion.slug, coverUrl: /picsum/ },
    { $set: { coverUrl: publicacion.coverUrl } }
  );

  total = total + resultado.modifiedCount;
}

print("Portadas actualizadas: " + total);
