// permite usuarios sin contraseña (los que entran con Google), la verificación del correo y los campos del código enviado por correo, sin borrar nada de la base
db = db.getSiblingDB("cms_blogs");

db.runCommand({
  collMod: "users",
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["name", "username", "email", "role", "status", "createdAt"],
      properties: {
        name: { bsonType: "string", minLength: 2, maxLength: 80 },
        username: { bsonType: "string" },
        email: { bsonType: "string" },
        passwordHash: { bsonType: "string" },
        googleId: { bsonType: "string" },
        emailVerified: { bsonType: "bool" },
        codeHash: { bsonType: "string" },
        codeExpires: { bsonType: "date" },
        codeAttempts: { bsonType: "number" },
        role: { enum: ["author", "admin"] },
        bio: { bsonType: "string", maxLength: 160 },
        avatarUrl: { bsonType: "string" },
        status: { enum: ["active", "inactive"] },
        createdAt: { bsonType: "date" },
        updatedAt: { bsonType: "date" }
      }
    }
  }
});

print("Validación de users actualizada");
