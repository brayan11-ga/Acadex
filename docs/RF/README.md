# Requisitos funcionales de Acadex

**Proyecto: Acadex**

Total: **75** requisitos funcionales. Cada uno tiene su archivo con la descripción, la historia de usuario y los escenarios.

El campo **Tipo de cambio** clasifica la modificación editorial respecto de una versión anterior del requisito. No representa un estado de implementación ni una evidencia de pruebas. Para planificar o validar un cambio, consulta el RF original y registra la evidencia en su Issue o Pull Request. El mapa de fuentes canónicas está en [docs/README.md](../README.md).

| ID | Módulo | Requisito | Tipo de cambio |
|---|---|---|---|
| [RF-001](RF-001.md) | Cuenta y sesión | Registro de usuarios | Modificado |
| [RF-002](RF-002.md) | Cuenta y sesión | Recuperar contraseña | Sin cambios |
| [RF-003](RF-003.md) | Cuenta y sesión | Inicio de sesión | Modificado |
| [RF-004](RF-004.md) | Cuenta y sesión | Cerrar sesión | Sin cambios |
| [RF-005](RF-005.md) | Cuenta y sesión | Bloqueo de cuenta por intentos fallidos | Nuevo |
| [RF-006](RF-006.md) | Perfil | Editar perfil | Modificado |
| [RF-007](RF-007.md) | Tareas | Gestión de tareas | Modificado |
| [RF-008](RF-008.md) | Tareas | Revisar estados y avances de tareas | Sin cambios |
| [RF-009](RF-009.md) | Tareas | Marcar tarea como completada | Aclarado |
| [RF-010](RF-010.md) | Tareas | Dificultad real al terminar una tarea | Sin cambios |
| [RF-011](RF-011.md) | Tareas | Historial de tareas completadas | Sin cambios |
| [RF-012](RF-012.md) | Tareas | Buscar tareas | Sin cambios |
| [RF-013](RF-013.md) | Tareas | Autocompletar tarea con IA desde un PDF | Nuevo |
| [RF-014](RF-014.md) | Tareas | Categorías predefinidas | Nuevo |
| [RF-015](RF-015.md) | Tareas | Tareas vencidas | Nuevo |
| [RF-016](RF-016.md) | Archivos | Adjuntar archivos a tareas | Modificado |
| [RF-017](RF-017.md) | Archivos | Ver y descargar los archivos de una tarea grupal | Nuevo |
| [RF-018](RF-018.md) | Archivos | Eliminar un archivo propio de una tarea grupal | Nuevo |
| [RF-019](RF-019.md) | Archivos | Límite de archivos por tarea grupal | Nuevo |
| [RF-020](RF-020.md) | Cronómetro | Registro automático del tiempo real | Sin cambios |
| [RF-021](RF-021.md) | Cronómetro | Ver el cronómetro en tiempo real | Sin cambios |
| [RF-022](RF-022.md) | Cronómetro | Iniciar y pausar el cronómetro | Aclarado |
| [RF-023](RF-023.md) | Cronómetro | Pausa automática por límite | Modificado |
| [RF-024](RF-024.md) | Cronómetro | Configurar el límite del cronómetro | Aclarado |
| [RF-025](RF-025.md) | Cronómetro | Reiniciar el cronómetro | Modificado |
| [RF-026](RF-026.md) | Cronómetro | Finalizar una tarea individual | Modificado |
| [RF-027](RF-027.md) | Cronómetro | Descartar una sesión de cronómetro abierta | Nuevo |
| [RF-028](RF-028.md) | Prioridad | Prioridad automática | Modificado |
| [RF-029](RF-029.md) | Prioridad | Actualizar prioridad al completar una tarea | Aclarado |
| [RF-030](RF-030.md) | Prioridad | Prioridad inicial sin historial | Modificado |
| [RF-031](RF-031.md) | Prioridad | Prioridad de tareas grupales | Aclarado |
| [RF-032](RF-032.md) | Notificaciones | Notificación de la tarea de mayor prioridad | Fusionado |
| [RF-033](RF-033.md) | Notificaciones | Fusionado en RF-032 | Fusionado |
| [RF-034](RF-034.md) | Notificaciones | Activar o desactivar notificaciones | Sin cambios |
| [RF-035](RF-035.md) | Notificaciones | Notificación de mejora de rendimiento | Versión futura |
| [RF-036](RF-036.md) | Notificaciones | Notificación de tarea por vencer | Nuevo |
| [RF-037](RF-037.md) | Grupos | Crear grupo de trabajo | Sin cambios |
| [RF-038](RF-038.md) | Grupos | Código de acceso al grupo | Sin cambios |
| [RF-039](RF-039.md) | Grupos | Unirse a un grupo por código | Sin cambios |
| [RF-040](RF-040.md) | Grupos | Expulsar integrantes | Sin cambios |
| [RF-041](RF-041.md) | Grupos | Abandonar un grupo | Modificado |
| [RF-042](RF-042.md) | Grupos | Eliminar grupo | Sin cambios |
| [RF-043](RF-043.md) | Grupos | Ver mis grupos con mi rol | Nuevo |
| [RF-044](RF-044.md) | Grupos | Ver integrantes del grupo | Nuevo |
| [RF-045](RF-045.md) | Grupos | Transferir el liderazgo del grupo | Nuevo |
| [RF-046](RF-046.md) | Tareas grupales | Crear tarea grupal y asignarla | Sin cambios |
| [RF-047](RF-047.md) | Tareas grupales | Notificación al líder por archivo subido | Modificado |
| [RF-048](RF-048.md) | Tareas grupales | Ver mis tareas grupales asignadas | Sin cambios |
| [RF-049](RF-049.md) | Tareas grupales | Ver las tareas del grupo | Nuevo |
| [RF-050](RF-050.md) | Tareas grupales | Ver quién tiene asignada una tarea | Nuevo |
| [RF-051](RF-051.md) | Tareas grupales | Editar tarea grupal | Nuevo |
| [RF-052](RF-052.md) | Tareas grupales | Eliminar tarea grupal | Nuevo |
| [RF-053](RF-053.md) | Tareas grupales | Reasignar integrantes de una tarea grupal | Nuevo |
| [RF-054](RF-054.md) | Tareas grupales | Completar mi parte de una tarea grupal | Nuevo |
| [RF-055](RF-055.md) | Tareas grupales | Reabrir tarea grupal | Nuevo |
| [RF-056](RF-056.md) | Estadísticas | Promedio de tiempo por categoría en el grupo | Modificado |
| [RF-057](RF-057.md) | Estadísticas | Tiempo real de los integrantes por tarea | Aclarado |
| [RF-058](RF-058.md) | Estadísticas | Dificultad promedio del grupo por categoría | Modificado |
| [RF-059](RF-059.md) | Panel y calendario | Panel de inicio | Nuevo |
| [RF-060](RF-060.md) | Panel y calendario | Calendario de tareas | Nuevo |
| [RF-061](RF-061.md) | Panel de líder | Acceso al panel de líder | Nuevo |
| [RF-062](RF-062.md) | Panel de líder | Datos, código e integrantes en el panel de líder | Nuevo |
| [RF-063](RF-063.md) | Panel de líder | Restringir el panel de líder | Nuevo |
| [RF-064](RF-064.md) | Panel de líder | Gestionar tareas grupales desde el panel | Nuevo |
| [RF-065](RF-065.md) | Panel de líder | Estadísticas del grupo en el panel | Nuevo |
| [RF-066](RF-066.md) | Administración | Identificar al usuario administrador | Nuevo |
| [RF-067](RF-067.md) | Administración | Enlace “Admin” en el menú | Nuevo |
| [RF-068](RF-068.md) | Administración | Proteger la ruta /admin | Nuevo |
| [RF-069](RF-069.md) | Administración | Consultar todos los grupos (administrador) | Nuevo |
| [RF-070](RF-070.md) | Estadísticas | Meta semanal global | Nuevo |
| [RF-071](RF-071.md) | Estadísticas | Rendimiento por categoría | Nuevo |
| [RF-072](RF-072.md) | Estadísticas | Mejora de tiempo por categoría | Nuevo |
| [RF-073](RF-073.md) | Estadísticas | Recomendación de dificultad por categoría | Nuevo |
| [RF-074](RF-074.md) | Estadísticas | Tareas con retraso y vencidas por categoría | Nuevo |
| [RF-075](RF-075.md) | Estadísticas | Alternar estadísticas individual y grupal | Nuevo |
