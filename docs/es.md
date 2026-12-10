# Southern California Edison

Sigue en Gladys la tarifa por horario **TOU-D-PRIME** de SCE: precio actual, periodo tarifario y eventos de punta.

## Instalación

En Gladys, abra **Integraciones** y luego la tienda de integraciones externas. Busque **Southern California Edison** y pulse **Instalar**. Espere a que arranque el contenedor.

## Configuración

El horario está integrado (hora del Pacífico, todos los días): punta de 16 a 21 h, súper valle de 8 a 16 h de octubre a mayo, y fuera de punta el resto. SCE cambia a menudo sus precios: introduzca sus propios precios ($/kWh) según su tarifa. Los precios por defecto son aproximados. No hace falta una cuenta SCE: la integración solo calcula el horario. Solo para Estados Unidos (clientes de SCE).

## Uso

El dispositivo **SCE TOU-D-PRIME** muestra el precio, el periodo (0 súper valle, 1 fuera de punta, 2 punta), un indicador de punta y los minutos hasta la próxima punta. El botón **Mostrar la tarifa actual** de la configuración permite comprobarlo.

## Escenas y paneles

- Disparadores **Comienza la hora punta** / **Termina la hora punta**, filtrables por temporada, con las variables `season` y `price`.
- Acción de escena **Obtener la tarifa actual**: salidas `price`, `period`, `is_peak`, `minutes_to_next_peak`.
- Widget **Tarifa SCE**: precio, periodo, cuenta atrás y botón de actualización.

## Ayuda

¿Una pregunta o un problema? Pregunte en el [foro de la comunidad Gladys](https://community.gladysassistant.com) o abra una issue en el [repositorio de GitHub](https://github.com/gboulvin/gladys-southern-california-edison-sce/issues).
