# Morae - Directrices de Diseño Web y UI
## Enfoque: Ruta de la Dualidad Neoclásica

> **Nota de Neuromarketing para el desarrollador/diseñador:** > La interfaz de este sitio web debe equilibrar con absoluta precisión el **lujo silencioso** (estatus/serotonina) con la **calidez de un postre artesanal** entregado como un obsequio (afecto/oxitocina).  
> Buscamos una estética *"Modern Aesthetic"*: limpia, espaciada, sofisticada y profundamente visual.

---

### 1. Arquitectura de Color (Paleta Cromática UI)
Para mantener la consistencia cognitiva y el valor percibido, se deben utilizar estrictamente los siguientes códigos cromáticos. **Es vital dejar que el diseño "respire" evitando la saturación.**

* **Color Primario (Estatus y Contraste):** `#4A1521` (**Vino Profundo**). Destinado exclusivamente a textos principales, títulos, botones de acción principal (CTA) y elementos activos de navegación.
* **Color Secundario (Calidez y Ternura):** `#C18276` (**Rosa Terracota / Antiguo**) o su variante suave `#D291BC`. Ideal para fondos de secciones secundarias, acentos, bordes sutiles, iconos decorativos o etiquetas de categoría.
* **Fondo Principal de la Interfaz:** `#F9F6F0` (**Champagne / Marfil Suave**).  
    *Crucial:* Se prefiere evitar el blanco puro (`#FFFFFF`) en las secciones principales de la línea premium para que la pantalla se perciba orgánica, acogedora y de alta gama.
* **Fondo de Contraste (Línea Mayorista):** Aquí se permite la transición hacia el `#FFFFFF` o grises sumamente limpios y atenuados, con el fin de proyectar orden, simetría e higiene industrial en las compras de volumen.

### 2. Arquitectura Tipográfica (Jerarquía Cognitiva)
Buscamos un contraste nítido entre la elegancia clásica/artística y la pulcritud geométrica moderna.

* **Títulos y Encabezados (H1, H2, H3):** Utilizar fuentes Serif de exhibición estilizada como **Playfair Display** o **Cormorant Garamond**. Sus trazos finos e históricos capturan de inmediato la atención del lóbulo temporal y elevan el estatus visual del producto.
* **Cuerpo de Texto y Microcopias (Body, Inputs, UI Text):** Utilizar fuentes Sans-Serif geométricas y altamente legibles como **Montserrat**, **Inter** o **DM Sans**. Se sugiere un *tracking* (espaciado entre caracteres) sutilmente amplio en menús y subtítulos para potenciar la sensación de "lujo silencioso".

### 3. Psicología de las Formas y Componentes UI
El cerebro humano asocia de manera subconsciente las esquinas puntiagudas con peligro o agresividad, reduciendo la palatabilidad percibida. Por lo tanto:

* **Botones y Tarjetas de Producto (Cards):** Aplicar esquinas suavizadas mediante un `border-radius` controlado (entre **8px y 12px**). Evitar tanto las esquinas ortogonales a 90° como los botones completamente circulares para la línea de detalles premium.
* **Líneas de Separación y Contenedores:** Mantener un grosor mínimo (**1px**) utilizando opacidades bajas del tono terracota o champaña oscuro. El orden visual debe estructurarse mediante el espacio en blanco, no mediante bordes toscos.
* **Iconografía:** Uso mandatorio de familias tipográficas de **iconos lineales finos (Outline o Minimal)**. Quedan descartados los iconos con rellenos pesados, caricaturescos o de estéticas infantiles.

### 4. Dirección de Arte Fotográfica y Visual
El postre se procesa a través de la corteza orbitofrontal (anticipación del placer y recompensa). Las imágenes deben ser impecables:

* **Línea de Detalle Premium (Emoción):** Fotografías con iluminación natural, fondos sutilmente desenfocados (*efecto bokeh*) que resalten los detalles del decorado, las texturas de las mini donas, las fresas, la sofisticación de la caja con tapa transparente, las cintas y las tarjetas de regalo.
* **Línea Al por Mayor (Estructura):** Planos cenitales u ordenados matemáticamente. Composiciones limpias y simétricas que demuestren volumen, capacidad logística y estandarización impecable de calidad en cajas sobrias.
* **Espacio en Blanco (White Space):** El aire entre componentes es el indicador número uno de una marca de lujo en la web. No sature de texto ni de imágenes amontonadas.

### 5. El Viaje del Usuario (Estructura UX Dual)
El embudo de conversión web debe canalizar al usuario según su necesidad biológica inmediata:

1.  **Sección Hero (Inicio):** Un gran banner conceptual enfocado 100% en la experiencia emocional.  
    *Copy sugerido:* `"No es un postre, es lo que sientes por esa persona hecho arte."`
2.  **La Bifurcación de Canales:** Un módulo claro, estético y dividido de forma equilibrada que ofrezca dos intenciones de compra nítidas:
    * **«Regala un Detalle Premium»**: Enfoque en la experiencia, personalización y empaques de gala.
    * **«Pedidos al por Mayor y Eventos»**: Enfoque en volumen, sobriedad, cotizaciones directas y eficiencia.

---

> "El objetivo es que navegar por la interfaz de Morae se sienta exactamente igual que entrar a una pastelería boutique de alta gama en París, manteniendo la calidez de un regalo inolvidable."