# 🎵 MusicTheory - Interactive Music Learning Application

Una aplicación web interactiva para aprender teoría musical con Firebase backend.

## ✨ Características

- 🔐 **Autenticación Segura** con Firebase Authentication
- 📊 **Base de Datos en la Nube** con Firestore
- 🎼 **5 Lecciones Interactivas**: Notas, Intervalos, Acordes, Escalas, Ritmo
- 🎹 **Piano Virtual** con 2 octavas y audio en tiempo real
- 📈 **Seguimiento de Progreso** sincronizado entre dispositivos
- 🌓 **Tema Claro/Oscuro** con animaciones suaves
- 📱 **Diseño Responsivo** para móvil y desktop
- ⚡ **Actualizaciones en Tiempo Real** con Firestore

## 🚀 Configuración de Firebase

### Paso 1: Crear Proyecto Firebase

1. Ve a [Firebase Console](https://console.firebase.google.com)
2. Haz clic en "Agregar proyecto"
3. Nombre del proyecto: `MusicTheory` (o el que prefieras)
4. Sigue los pasos del asistente

### Paso 2: Habilitar Authentication

1. En el menú lateral, ve a **Authentication**
2. Haz clic en **Get Started**
3. En la pestaña **Sign-in method**, habilita:
   - ✅ **Email/Password**
4. Guarda los cambios

### Paso 3: Crear Firestore Database

1. En el menú lateral, ve a **Firestore Database**
2. Haz clic en **Create Database**
3. Selecciona **Modo de producción**
4. Elige la ubicación más cercana a ti
5. Haz clic en **Habilitar**

### Paso 4: Configurar Security Rules

1. En Firestore Database, ve a la pestaña **Reglas**
2. Las reglas ya están en el archivo `firestore.rules`
3. Puedes copiarlas manualmente o desplegarlas con Firebase CLI (ver más abajo)

### Paso 5: Obtener Configuración de Firebase

1. Ve a **Project Settings** (⚙️ en el menú lateral)
2. En la sección **General**, baja hasta **Your apps**
3. Haz clic en el ícono **</>** (Web)
4. Registra tu app con un nombre (ej: "MusicTheory Web")
5. Copia el objeto `firebaseConfig`

### Paso 6: Actualizar firebase-config.js

Abre el archivo `firebase-config.js` y reemplaza las credenciales:

```javascript
const firebaseConfig = {
  apiKey: "TU_API_KEY_AQUI",
  authDomain: "tu-project-id.firebaseapp.com",
  projectId: "tu-project-id",
  storageBucket: "tu-project-id.appspot.com",
  messagingSenderId: "TU_MESSAGING_SENDER_ID",
  appId: "TU_APP_ID"
};
```

### Paso 7: Actualizar .firebaserc

Abre `.firebaserc` y actualiza con tu Project ID:

```json
{
  "projects": {
    "default": "tu-project-id"
  }
}
```

## 🖥️ Ejecución Local

### Opción 1: Servidor HTTP Simple

```bash
# Python 3
python -m http.server 8000

# Python 2
python -m SimpleHTTPServer 8000

# Node.js (si tienes http-server instalado)
npx http-server -p 8000
```

Luego abre: `http://localhost:8000`

### Opción 2: Live Server (VS Code)

1. Instala la extensión "Live Server" en VS Code
2. Haz clic derecho en `index.html`
3. Selecciona "Open with Live Server"

## 🌐 Despliegue a Firebase Hosting

### Instalar Firebase CLI

```bash
npm install -g firebase-tools
```

### Login a Firebase

```bash
firebase login
```

### Inicializar Firebase (si es necesario)

```bash
firebase init
```

Selecciona:
- ✅ Firestore
- ✅ Hosting

### Desplegar

```bash
# Desplegar Firestore rules
firebase deploy --only firestore:rules

# Desplegar aplicación
firebase deploy --only hosting

# O desplegar todo
firebase deploy
```

Tu app estará disponible en: `https://tu-project-id.web.app`

## 📁 Estructura del Proyecto

```
ghost-magnetosphere/
├── index.html              # Estructura HTML principal
├── styles.css              # Estilos y animaciones
├── app.js                  # Lógica principal de la aplicación
├── audio.js                # Sistema de audio (Web Audio API)
├── piano.js                # Piano virtual interactivo
├── lessons.js              # Sistema de lecciones
├── firebase-config.js      # Configuración de Firebase
├── firebase-auth.js        # Servicio de autenticación
├── firebase-db.js          # Servicio de base de datos
├── firebase.json           # Configuración de hosting
├── firestore.rules         # Reglas de seguridad
├── .firebaserc             # Proyecto Firebase
├── .gitignore              # Archivos ignorados
└── README.md               # Este archivo
```

## 🔒 Seguridad

### Firestore Security Rules

Las reglas de seguridad garantizan que:
- ✅ Los usuarios solo pueden acceder a sus propios datos
- ✅ Todas las escrituras requieren autenticación
- ✅ Los datos están validados en el servidor

### Authentication

- ✅ Contraseñas hasheadas automáticamente (bcrypt)
- ✅ Gestión segura de sesiones
- ✅ Tokens de autenticación JWT

## 📊 Estructura de Datos en Firestore

```
users/
  {userId}/
    profile/
      name: string
      email: string
      createdAt: timestamp
      
    progress/
      notes: number (0-100)
      intervals: number (0-100)
      chords: number (0-100)
      scales: number (0-100)
      rhythm: number (0-100)
      
    streaks/
      notes_beginner: number
      notes_intermediate: number
      notes_advanced: number
      ... (todas las combinaciones)
      
    settings/
      theme: string ("light" | "dark")
      lastActive: timestamp
      
    scores/ (subcollection)
      {scoreId}/
        lessonType: string
        difficulty: string
        score: number
        timestamp: timestamp
```

## 🎮 Uso de la Aplicación

### Registro e Inicio de Sesión

1. Abre la aplicación
2. Haz clic en "Regístrate aquí"
3. Completa el formulario
4. Automáticamente serás redirigido al dashboard

### Lecciones

1. Selecciona una lección del dashboard
2. Elige el nivel de dificultad
3. Responde las preguntas
4. Tu progreso se guarda automáticamente

### Piano Virtual

- **Clic**: Haz clic en las teclas
- **Teclado**: Usa las teclas A-Z para tocar
- **Táctil**: Toca las teclas en dispositivos móviles

### Atajos de Teclado

- **1-4**: Seleccionar respuesta
- **Espacio**: Siguiente pregunta
- **Escape**: Volver al dashboard

## 🔧 Solución de Problemas

### Error: "Firebase not initialized"

- Verifica que hayas actualizado `firebase-config.js` con tus credenciales
- Asegúrate de que los scripts de Firebase se carguen antes de tu código

### Error: "Permission denied"

- Verifica que las reglas de Firestore estén desplegadas
- Asegúrate de estar autenticado

### La aplicación no carga

- Verifica la consola del navegador para errores
- Asegúrate de estar usando un servidor HTTP (no `file://`)

### Los datos no se sincronizan

- Verifica tu conexión a internet
- Revisa la consola de Firebase para errores

## 💰 Costos de Firebase

### Plan Gratuito (Spark)

- **Firestore**: 50,000 lecturas/día, 20,000 escrituras/día
- **Authentication**: Ilimitado
- **Hosting**: 10GB almacenamiento, 360MB/día transferencia
- **Capacidad estimada**: ~500-1000 usuarios activos/día

### Cuándo Actualizar

Si excedes los límites gratuitos, considera el plan Blaze (pago por uso).
Costo estimado: $25-50/mes para 10,000+ usuarios.

## 🤝 Contribuciones

Las contribuciones son bienvenidas. Por favor:

1. Haz fork del proyecto
2. Crea una rama para tu feature
3. Haz commit de tus cambios
4. Push a la rama
5. Abre un Pull Request

## 📝 Licencia

Este proyecto está bajo la Licencia MIT.

## 🆘 Soporte

Si tienes problemas o preguntas:

1. Revisa la documentación de [Firebase](https://firebase.google.com/docs)
2. Consulta la [documentación de Firestore](https://firebase.google.com/docs/firestore)
3. Abre un issue en el repositorio

## 🎓 Recursos de Aprendizaje

- [Firebase Documentation](https://firebase.google.com/docs)
- [Firestore Security Rules](https://firebase.google.com/docs/firestore/security/get-started)
- [Firebase Authentication](https://firebase.google.com/docs/auth)
- [Web Audio API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API)

---

Hecho con ❤️ para estudiantes de música
