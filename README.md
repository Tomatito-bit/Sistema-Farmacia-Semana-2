# Sistema de Farmacia semana 2 Modulos Gestion de Usuarios + Inventarios

## Descripción

Sistema web para la gestión de una farmacia que permite administrar usuarios y controlar el inventario de medicamentos en tiempo real.

El sistema incluye funcionalidades como:

* Registro y login de usuarios
* Gestión de inventario
* Control de caducidad de medicamentos
* Alertas de stock bajo
* Edición y eliminación de productos

---

## 🛠️ Tecnologías utilizadas

* Frontend: HTML, CSS, JavaScript
* Backend: Node.js con Express
* Base de datos: PostgreSQL
* Librerías:

  * SweetAlert2
  * Fetch API

---

## Estructura del proyecto

```
sistema-farmacia/
│
├── backend/
│   └── server.js
│
├── frontend/
│   ├── inventario.html
│   ├── registrar_medicamento.html
│   ├── login.html
│   ├── js/
│   │   └── sistema.js
│
├── database/
│   └── script.sql
│
└── README.md
```

---

## Instalación y ejecución

### 1. Clonar repositorio

```
git clone https://github.com/TU-USUARIO/TU-REPO.git
```

### 2. Instalar dependencias

```
npm install
```

### 3. Ejecutar servidor

```
node server.js
```

### 4. Abrir el sistema

Usar Live Server o abrir en navegador:

```
http://localhost:5500
```

---

## Base de datos

Tabla principal:

**inventario**

* id
* codigo
* nombre
* precio
* lote
* caducidad
* cantidad

---

## Seguridad

* Validación de contraseña (8 dígitos numéricos)
* Control de acceso mediante login

---

## Funcionalidades principales

### Usuarios

* Crear usuarios
* Validar login
* Editar usuarios
* Eliminar usuarios

### Inventario

* Registrar medicamentos
* Visualizar inventario en tiempo real
* Editar medicamentos
* Eliminar medicamentos
* Indicador de:

  * Caducados
  * Próximos a caducar
  * Stock bajo


---

## Fecha

2026
