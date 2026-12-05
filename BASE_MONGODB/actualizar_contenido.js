// cambia el texto de relleno de las publicaciones, sin borrar nada de la base
db = db.getSiblingDB("cms_blogs");

const publicaciones = [
  {
    slug: "como-hacer-baleadas-a1b2",
    content: `Las baleadas son el desayuno, la cena y el antojo de casi cualquier hondureño. Lo mejor es que se hacen con pocos ingredientes y en menos de una hora.

Para la masa necesitas tres tazas de harina de trigo, una cucharadita de sal, un poco de manteca o aceite y una taza de agua tibia. Amasa unos diez minutos, hasta que quede suave, y forma bolitas del tamaño de un limón grande. Cúbrelas con un paño y déjalas reposar media hora. Ese descanso es el secreto para que la tortilla se estire sin romperse.

Extiende cada bolita con las manos y ponla en un comal bien caliente. Cuando aparezcan burbujas, dale vuelta. Con un minuto por lado es suficiente.

Rellénala con frijoles fritos, queso rallado y mantequilla crema, y dóblala por la mitad. Esa es la sencilla. Si quieres una especial, agrega huevo, aguacate o carne.`
  },
  {
    slug: "sopa-de-caracol-casera-c3d4",
    content: `Esta sopa me recuerda a los viajes a la costa norte. La leche de coco le da el sabor, y el caracol se agrega casi al final para que no quede duro.

Empieza sofriendo cebolla, chile dulce, ajo y un poco de apio. Agrega caldo de pescado, yuca y guineo verde en trozos, y cocina hasta que estén suaves. Después añade la leche de coco y deja que hierva a fuego bajo, moviendo de vez en cuando para que no se corte.

Golpea un poco el caracol limpio, córtalo en trozos pequeños y ponlo en la sopa durante los últimos cinco minutos. Si lo dejas más tiempo, se vuelve chicloso.

Apaga el fuego, agrega culantro picado y sírvela con limón y arroz blanco.`
  },
  {
    slug: "receta-antigua-de-tamales-g7h8",
    content: `Esta es la receta de tamales que se preparaba en mi casa cada diciembre. La masa se cocina con caldo de cerdo y manteca, y se mueve sin parar hasta que se despega de la olla.

El relleno lleva carne de cerdo, arroz, papa, garbanzos y una salsa de tomate con especias. Todo se envuelve en hoja de plátano y se cocina durante unas dos horas.

Retiré el artículo porque quiero revisar las cantidades antes de volver a publicarlo.`
  },
  {
    slug: "introduccion-a-express-i9j0",
    content: `Express es una librería de Node.js que ayuda a crear servidores con poco código. Si ya sabes lo básico de JavaScript, puedes tener tu primera API funcionando en una tarde.

Primero crea una carpeta, ejecuta npm init -y y luego npm install express. En un archivo index.js importas Express, creas la aplicación y le indicas en qué puerto va a escuchar.

Después vienen las rutas. Cada una tiene un método, una dirección y una función que responde. GET sirve para pedir datos, POST para crear, PUT para actualizar y DELETE para eliminar. Con app.get('/saludo') y una respuesta en JSON ya tienes algo que puedes probar en el navegador.

Cuando el proyecto crezca, separa las rutas, los controladores y los servicios en carpetas distintas. Al principio parece más trabajo, pero después es mucho más fácil encontrar un error.`
  },
  {
    slug: "async-await-sin-miedo-k1l2",
    content: `Hay tareas que tardan, como pedir datos a un servidor o leer un archivo. JavaScript no se detiene a esperarlas, y por eso a veces intentamos usar un dato que todavía no llega.

Una promesa es el aviso de que ese dato llegará después. Antes se manejaban con then, pero al encadenar varias el código se volvía difícil de leer.

Con async y await se escribe casi como si todo pasara en orden. La palabra async va antes de la función, y await antes de lo que hay que esperar. La siguiente línea se ejecuta hasta que la respuesta está lista.

No olvides el try y el catch. Si el servidor falla, el catch te permite mostrar un mensaje en lugar de dejar la página en blanco. El error más común al empezar es olvidar el await y recibir una promesa en vez del dato.`
  },
  {
    slug: "modelando-datos-en-mongodb-m3n4",
    content: `Cuando pasamos de una base de datos relacional a MongoDB, la primera duda es la misma: ¿guardo todo junto o lo separo?

Los documentos embebidos se guardan dentro de otro. Funcionan bien cuando los datos son pocos y siempre se consultan juntos, como la dirección de un cliente.

Las referencias guardan solo el identificador de otro documento. Convienen cuando los datos crecen mucho o se usan por separado. En un blog, por ejemplo, los comentarios pueden ser cientos, así que es mejor tenerlos en su propia colección y relacionarlos con la publicación.

Antes de decidir, piensa en las pantallas de tu aplicación. Lo que se muestra junto suele guardarse junto, y lo que crece sin límite va aparte.`
  },
  {
    slug: "autenticacion-con-jwt-en-express-y5z6",
    content: `Un JWT es un texto firmado que identifica a una persona después de iniciar sesión. El servidor lo crea, el cliente lo guarda y lo envía en cada petición.

El proceso empieza en el login. Se busca el usuario por su correo y se compara la contraseña con bcrypt. Si coincide, se genera el token con el identificador, el rol y un tiempo de vencimiento.

Para proteger una ruta se usa un middleware que revisa el token antes de continuar. Si no existe o ya venció, responde con un error 401.

Ten cuidado con dos cosas. La clave para firmar debe estar en el archivo .env y nunca en el código. Y no guardes datos privados en el token, porque está firmado, pero cualquiera que lo tenga puede leer su contenido.`
  },
  {
    slug: "gana-dinero-rapido-o5p6",
    content: `¿Cansado de trabajar? Con este método secreto puedes ganar miles de lempiras a la semana sin salir de tu casa y sin experiencia.

Solo tienes que enviar un pequeño pago de inscripción e invitar a diez amigos. ¡Los cupos son limitados, escribe hoy mismo!`
  },
  {
    slug: "un-fin-de-semana-en-copan-q7r8",
    content: `Copán Ruinas es un pueblo pequeño, de calles empedradas, que se recorre a pie. Dos días alcanzan para conocer lo principal sin correr.

El primer día lo dediqué al parque arqueológico. Conviene llegar temprano, antes de que suba el calor. La escalinata de los jeroglíficos y las estelas son impresionantes, y en la entrada casi siempre hay guacamayas rojas volando entre los árboles. Vale la pena pagar un guía, porque sin la historia solo se ven piedras.

Por la tarde caminé por el parque central, probé el café de la zona y cené en un comedor del pueblo.

El segundo día fui a las aguas termales. El camino es de tierra y toma alrededor de una hora, pero el paisaje entre montañas compensa el viaje. Lleva traje de baño, sandalias y efectivo.`
  },
  {
    slug: "roatan-con-poco-presupuesto-s9t0",
    content: `Roatán tiene fama de cara, pero se puede disfrutar sin gastar de más si planeas algunas cosas antes de salir.

Para llegar, el ferry desde La Ceiba suele ser más barato que el avión. Si te mareas con facilidad, toma algo antes de subir, porque el mar a veces está movido.

Busca hospedaje en West End. Hay hostales y cuartos sencillos, y desde ahí puedes llegar a la playa de West Bay caminando o en lancha. Para moverte por la isla usa los taxis colectivos y pregunta el precio antes de subir.

Come donde comen los locales. Un plato de pescado con tajadas cuesta mucho menos lejos de la playa. Y si llevas tu propio equipo de snorkel, puedes ver el arrecife muy cerca de la orilla sin pagar un tour.`
  },
  {
    slug: "post-de-un-blog-desactivado-w3x4",
    content: `Esta publicación pertenece a un blog que el administrador desactivó. Sirve para comprobar que su contenido deja de aparecer en Explorar, aunque sigue guardado en la base de datos.`
  }
];

let total = 0;

for (let publicacion of publicaciones) {
  // solo cambia las que todavía tienen el texto de relleno
  const resultado = db.posts.updateOne(
    { slug: publicacion.slug, content: /^Lorem ipsum/ },
    { $set: { content: publicacion.content } }
  );

  total = total + resultado.modifiedCount;
}

print("Publicaciones actualizadas: " + total);
