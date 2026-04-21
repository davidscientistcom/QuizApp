# Quiz App — SOM SMR

Aplicación de preguntas tipo test para repasar el temario de Sistemas Operativos Monopuesto (SOM) del ciclo SMR.

Construida con Next.js 14, Prisma y SQLite.

---

## Comandos disponibles

| Comando | Descripción |
|---------|-------------|
| `npm run init` | **Borra la base de datos y recarga todas las preguntas desde `data/`** |
| `npm run seed` | Carga preguntas de forma incremental (no borra, salta duplicados) |
| `npm run dev` | Servidor de desarrollo en `http://localhost:3000` |
| `npm run build` | Compila la aplicación para producción |
| `npm start` | Inicia el servidor de producción |
| `npm test` | Ejecuta los tests |
| `npm run test:watch` | Tests en modo watch (mientras desarrollas) |
| `npm run test:coverage` | Tests con informe de cobertura |

---

## Instalación desde cero (Linux/Mac)

```bash
# 1. Instala dependencias
npm install

# 2. Resetea la DB y carga todas las preguntas
npm run init
```

Eso es todo. Abre `http://localhost:3000`.

> Si no tienes Node.js instalado, usa el script `./setup.sh` que lo detecta e instala:
> ```bash
> chmod +x setup.sh && ./setup.sh
> ```

## Instalación desde cero (Windows)

```powershell
npm install
npm run init
```

> Sin Node.js: `.\setup.ps1` lo instala automáticamente via winget/Chocolatey.

---

## Estructura de preguntas (`data/`)

Cada fichero `.json` en `data/` contiene un array de preguntas con esta estructura:

```json
[
  {
    "supertopic": "Fundamentos de Sistemas Operativos",
    "topic": "Conceptos Básicos",
    "difficulty": 1,
    "question": "¿Cuál es el propósito principal de un Sistema Operativo?",
    "answer": "Actuar como intermediario entre el usuario y el hardware.",
    "distractors": ["Proteger contra virus", "Crear documentos", "Acelerar el procesador"]
  }
]
```

- `difficulty`: 1 (fácil), 2 (medio), 3 (difícil)
- `distractors`: mínimo 2 opciones incorrectas
- Puedes añadir `"id": "mi-id-unico"` para control explícito de duplicados

**Para añadir preguntas:** coloca el JSON en `data/` y ejecuta `npm run init` (recarga todo) o `npm run seed` (solo añade las nuevas).

---

## Base de datos

SQLite en `prisma/dev.db`. No requiere servidor externo.

`npm run init` = `prisma db push --force-reset` + carga completa desde `data/`.

---

## Tests

```bash
npm test
```

Los tests cubren:
- Lógica de `buildExternalId` (detección de duplicados)
- Validación de ficheros JSON (campos obligatorios, tipos, array)
- Integridad de todos los ficheros reales en `data/` (sin duplicados, sin campos vacíos)
