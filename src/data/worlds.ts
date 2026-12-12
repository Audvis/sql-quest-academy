import type { World } from '../types/sql';

export const WORLDS: World[] = [
  {
    id: 'world-1',
    order: 1,
    name: 'Mundo 1: Fundamentos',
    subtitle: 'SELECT, WHERE, ORDER BY y LIMIT',
    difficulty: 'Básico',
    icon: '🚀',
    accentColor: 'from-sky-500 to-indigo-500',
    description:
      'Aprende el lenguaje base para consultar tablas, seleccionar columnas específicas, filtrar datos con precisión y ordenar tus resultados.',
    datasetId: 'academy',
    theory: [
      {
        id: 't1-select',
        title: 'Anatomía de SELECT y FROM',
        summary:
          'Toda consulta de lectura en SQL comienza indicando QUÉ columnas quieres ver (SELECT) y DE QUÉ tabla provienen (FROM).',
        keyPoints: [
          'SELECT * devuelve todas las columnas de la tabla (útil para explorar, evítalo en producción).',
          'Puedes renombrar columnas en la salida usando alias con la palabra clave AS.',
          'SQL no distingue mayúsculas en palabras clave (SELECT = select), pero escribirlas en MAYÚSCULAS es buena práctica.',
        ],
        syntax: `SELECT columna1, columna2 AS alias_legible\nFROM nombre_tabla;`,
        examples: [
          {
            title: 'Ver todos los estudiantes',
            sql: 'SELECT * FROM estudiantes;',
            explanation: 'Trae todas las filas y columnas de la tabla estudiantes.',
          },
          {
            title: 'Seleccionar columnas con alias',
            sql: 'SELECT nombre AS alumno, casa, creditos FROM estudiantes;',
            explanation: 'Muestra solo tres columnas y renombra "nombre" a "alumno".',
          },
        ],
        proTip: 'Usa DISTINCT después de SELECT (SELECT DISTINCT casa FROM estudiantes) para eliminar duplicados.',
        commonMistake: 'Olvidar separar las columnas con coma o poner una coma sobrante justo antes de FROM.',
      },
      {
        id: 't1-where',
        title: 'Filtrando filas con WHERE',
        summary:
          'La cláusula WHERE evalúa una condición fila por fila y conserva únicamente las que cumplen la regla.',
        keyPoints: [
          'Operadores de comparación: =, != (o <>), >, >=, <, <=.',
          'Combina condiciones con AND (ambas deben cumplirse) y OR (al menos una).',
          'IN (...) verifica si un valor está en una lista; BETWEEN a AND b verifica un rango inclusivo.',
          'LIKE busca patrones de texto: % representa cualquier secuencia de caracteres y _ un solo carácter.',
        ],
        syntax: `SELECT columnas\nFROM tabla\nWHERE condicion1 AND (condicion2 OR condicion3);`,
        examples: [
          {
            title: 'Estudiantes de Orion con más de 400 créditos',
            sql: "SELECT nombre, creditos FROM estudiantes WHERE casa = 'Orion' AND creditos > 400;",
            explanation: 'Los textos en SQL siempre van entre comillas simples.',
          },
          {
            title: 'Cursos cuyo título contiene "Datos"',
            sql: "SELECT titulo, precio FROM cursos WHERE titulo LIKE '%Datos%';",
            explanation: 'El comodín % permite texto antes y después de la palabra Datos.',
          },
        ],
        proTip: 'Cuando mezcles AND y OR en el mismo WHERE, usa siempre paréntesis para evitar sorpresas de precedencia.',
        commonMistake: 'Usar = NULL en lugar de IS NULL. En SQL, NULL representa "desconocido", así que nada es igual a NULL.',
      },
      {
        id: 't1-order',
        title: 'Ordenando y limitando con ORDER BY y LIMIT',
        summary:
          'Las bases de datos relacionales no garantizan un orden de salida. Usa ORDER BY para ordenar y LIMIT para obtener el Top N.',
        keyPoints: [
          'ASC ordena de menor a mayor (es el valor por defecto); DESC ordena de mayor a menor.',
          'Puedes ordenar por múltiples columnas: ORDER BY casa ASC, creditos DESC.',
          'LIMIT N restringe el resultado a las primeras N filas.',
        ],
        syntax: `SELECT columnas\nFROM tabla\nWHERE condicion\nORDER BY columna DESC\nLIMIT 5;`,
        examples: [
          {
            title: 'Top 3 estudiantes con más créditos',
            sql: 'SELECT nombre, creditos FROM estudiantes ORDER BY creditos DESC LIMIT 3;',
            explanation: 'Ordena de mayor a menor crédito y toma solo los primeros 3.',
          },
        ],
      },
    ],
  },

  {
    id: 'world-2',
    order: 2,
    name: 'Mundo 2: Agregaciones y Grupos',
    subtitle: 'COUNT, SUM, AVG, GROUP BY, HAVING y CASE',
    difficulty: 'Básico',
    icon: '📊',
    accentColor: 'from-emerald-500 to-teal-500',
    description:
      'Convierte cientos de filas en métricas clave de negocio: promedios, totales, agrupaciones por categoría y columnas condicionales.',
    datasetId: 'academy',
    theory: [
      {
        id: 't2-agg',
        title: 'Funciones de Agregación',
        summary:
          'Las funciones de agregación colapsan múltiples filas en un solo valor resumido.',
        keyPoints: [
          'COUNT(*) cuenta todas las filas; COUNT(columna) cuenta solo los valores NO nulos.',
          'SUM(col) suma valores numéricos; AVG(col) calcula el promedio.',
          'MIN(col) y MAX(col) encuentran los extremos; ROUND(valor, 2) redondea decimales.',
        ],
        syntax: `SELECT COUNT(*) AS total, ROUND(AVG(creditos), 2) AS promedio\nFROM estudiantes;`,
        examples: [
          {
            title: 'Resumen general de la academia',
            sql: 'SELECT COUNT(*) AS total_estudiantes, SUM(creditos) AS total_creditos, MAX(creditos) AS maximo FROM estudiantes;',
            explanation: 'Calcula tres métricas globales en una sola consulta.',
          },
        ],
      },
      {
        id: 't2-groupby',
        title: 'GROUP BY y HAVING',
        summary:
          'GROUP BY divide la tabla en cubetas (grupos) antes de aplicar COUNT/SUM/AVG. HAVING filtra esos grupos ya calculados.',
        keyPoints: [
          'Regla de oro: toda columna en SELECT que no esté dentro de una función agregada debe ir en GROUP BY.',
          'WHERE filtra filas ANTES de agrupar; HAVING filtra grupos DESPUÉS de agrupar.',
          'Orden lógico de ejecución SQL: FROM → WHERE → GROUP BY → HAVING → SELECT → ORDER BY → LIMIT.',
        ],
        syntax: `SELECT categoria, COUNT(*) AS cantidad\nFROM cursos\nGROUP BY categoria\nHAVING COUNT(*) >= 2;`,
        examples: [
          {
            title: 'Promedio de créditos por casa',
            sql: 'SELECT casa, COUNT(*) AS alumnos, ROUND(AVG(creditos), 1) AS promedio_creditos FROM estudiantes GROUP BY casa;',
            explanation: 'Agrupa por casa y calcula el conteo y promedio de cada una.',
          },
        ],
        commonMistake: 'Intentar usar WHERE COUNT(*) > 2. Las agregaciones nunca van en WHERE; siempre van en HAVING.',
      },
      {
        id: 't2-case',
        title: 'Lógica Condicional con CASE WHEN',
        summary:
          'CASE es el equivalente al if / else if / else dentro de SQL para clasificar o transformar valores dinámicamente.',
        keyPoints: [
          'Se evalúa de arriba hacia abajo y devuelve el primer THEN cuya condición sea verdadera.',
          'ELSE define el valor por defecto si ninguna condición coincide (si se omite, devuelve NULL).',
          'Siempre cierra el bloque con END (y opcionalmente un alias AS).',
        ],
        syntax: `CASE\n  WHEN creditos >= 700 THEN 'Élite'\n  WHEN creditos >= 400 THEN 'Avanzado'\n  ELSE 'Aprendiz'\nEND AS rango`,
        examples: [
          {
            title: 'Clasificar cursos por precio',
            sql: "SELECT titulo, CASE WHEN precio = 0 THEN 'Gratis' WHEN precio < 60 THEN 'Accesible' ELSE 'Premium' END AS segmento FROM cursos;",
            explanation: 'Crea una columna calculada "segmento" según el precio.',
          },
        ],
      },
    ],
  },

  {
    id: 'world-3',
    order: 3,
    name: 'Mundo 3: Relaciones y JOINs',
    subtitle: 'INNER JOIN, LEFT JOIN, Multi-JOIN y Self-JOIN',
    difficulty: 'Intermedio',
    icon: '🔗',
    accentColor: 'from-violet-500 to-purple-600',
    description:
      'El verdadero poder del modelo relacional: combina información distribuida en múltiples tablas usando llaves primarias y foráneas.',
    datasetId: 'ecommerce',
    theory: [
      {
        id: 't3-inner',
        title: 'INNER JOIN: Intersección de tablas',
        summary:
          'Une filas de dos tablas únicamente cuando existe coincidencia en la condición ON (normalmente FK = PK).',
        keyPoints: [
          'Usa alias cortos (c para clientes, p para pedidos) para escribir consultas limpias.',
          'Si un cliente no tiene pedidos, NO aparecerá en un INNER JOIN.',
          'Siempre especifica el prefijo de tabla cuando una columna existe en ambas tablas (ej. c.id).',
        ],
        syntax: `SELECT c.nombre, p.id AS pedido_id, p.total\nFROM clientes c\nINNER JOIN pedidos p ON c.id = p.cliente_id;`,
        examples: [
          {
            title: 'Pedidos con el nombre del cliente',
            sql: 'SELECT p.id, c.nombre, p.estado, p.total FROM pedidos p INNER JOIN clientes c ON p.cliente_id = c.id;',
            explanation: 'Conecta cada pedido con su cliente correspondiente.',
          },
        ],
      },
      {
        id: 't3-left',
        title: 'LEFT JOIN y detección de ausencias',
        summary:
          'Conserva TODAS las filas de la tabla izquierda, rellenando con NULL las columnas de la tabla derecha cuando no hay coincidencia.',
        keyPoints: [
          'Patrón Anti-Join: LEFT JOIN + WHERE tabla_derecha.id IS NULL encuentra registros "huérfanos" o sin actividad.',
          'Ideal para responder: "¿Qué clientes nunca han comprado?" o "¿Qué productos no se han vendido?".',
        ],
        syntax: `SELECT c.nombre\nFROM clientes c\nLEFT JOIN pedidos p ON c.id = p.cliente_id\nWHERE p.id IS NULL;`,
        examples: [
          {
            title: 'Todos los clientes y sus pedidos (aunque sean NULL)',
            sql: 'SELECT c.nombre, p.id AS pedido_id FROM clientes c LEFT JOIN pedidos p ON c.id = p.cliente_id;',
            explanation: 'Paula Castro y Fernando Reyes aparecen con pedido_id = NULL.',
          },
        ],
      },
      {
        id: 't3-self',
        title: 'SELF JOIN (Auto-unión)',
        summary:
          'Una tabla se une consigo misma usando dos alias distintos para modelar jerarquías (empleados y jefes, categorías y subcategorías).',
        keyPoints: [
          'Piensa en los dos alias como dos copias independientes de la misma tabla: e (empleado) y j (jefe).',
          'Usa LEFT JOIN si quieres incluir también al nodo raíz (como el CEO cuyo jefe_id es NULL).',
        ],
        syntax: `SELECT e.nombre AS empleado, j.nombre AS jefe\nFROM empleados e\nLEFT JOIN empleados j ON e.jefe_id = j.id;`,
        examples: [
          {
            title: 'Organigrama de empleados y jefes',
            sql: 'SELECT e.nombre AS empleado, e.puesto, j.nombre AS jefe FROM empleados e INNER JOIN empleados j ON e.jefe_id = j.id;',
            explanation: 'Muestra cada empleado que tiene jefe junto al nombre de su superior.',
          },
        ],
      },
    ],
  },

  {
    id: 'world-4',
    order: 4,
    name: 'Mundo 4: Subconsultas y Conjuntos',
    subtitle: 'Subqueries en WHERE/FROM, EXISTS y UNION',
    difficulty: 'Intermedio',
    icon: '🧩',
    accentColor: 'from-amber-500 to-orange-500',
    description:
      'Resuelve preguntas de varios pasos anidando consultas dentro de otras consultas y combinando conjuntos de resultados.',
    datasetId: 'ecommerce',
    theory: [
      {
        id: 't4-subquery',
        title: 'Subconsultas en WHERE y FROM',
        summary:
          'Una subconsulta es un SELECT entre paréntesis que produce un valor escalar, una lista o una tabla temporal para la consulta externa.',
        keyPoints: [
          'Escalar: WHERE salario > (SELECT AVG(salario) FROM empleados).',
          'Lista: WHERE id IN (SELECT cliente_id FROM pedidos WHERE estado = \'Entregado\').',
          'Tabla derivada: FROM (SELECT ...) AS subtabla.',
        ],
        syntax: `SELECT nombre, precio\nFROM productos\nWHERE precio > (SELECT AVG(precio) FROM productos);`,
        examples: [
          {
            title: 'Productos por encima del precio promedio',
            sql: 'SELECT nombre, precio FROM productos WHERE precio > (SELECT AVG(precio) FROM productos);',
            explanation: 'Primero calcula el promedio global y luego filtra los productos más caros.',
          },
        ],
      },
      {
        id: 't4-exists',
        title: 'EXISTS y Operadores de Conjuntos (UNION)',
        summary:
          'EXISTS comprueba si una subconsulta correlacionada devuelve al menos una fila. UNION apila verticalmente los resultados de dos SELECT.',
        keyPoints: [
          'EXISTS se detiene apenas encuentra la primera coincidencia (muy eficiente).',
          'UNION elimina filas duplicadas; UNION ALL conserva todas las filas y es más rápido.',
          'En UNION, ambos SELECT deben tener exactamente el mismo número de columnas.',
        ],
        syntax: `SELECT nombre, 'Cliente' AS tipo FROM clientes\nUNION ALL\nSELECT nombre, 'Empleado' AS tipo FROM empleados;`,
        examples: [
          {
            title: 'Clientes que tienen al menos un pedido entregado',
            sql: "SELECT c.nombre FROM clientes c WHERE EXISTS (SELECT 1 FROM pedidos p WHERE p.cliente_id = c.id AND p.estado = 'Entregado');",
            explanation: 'Verifica existencia sin duplicar filas aunque el cliente tenga varios pedidos.',
          },
        ],
      },
    ],
  },

  {
    id: 'world-5',
    order: 5,
    name: 'Mundo 5: SQL Avanzado',
    subtitle: 'CTEs (WITH), Window Functions, RANK, SUM OVER y LAG',
    difficulty: 'Avanzado',
    icon: '⚡',
    accentColor: 'from-fuchsia-500 to-pink-600',
    description:
      'Domina las técnicas que usan los Data Engineers y Analistas Senior: consultas modulares con CTEs y análisis avanzado con Funciones de Ventana.',
    datasetId: 'analytics',
    theory: [
      {
        id: 't5-cte',
        title: 'CTEs: Common Table Expressions (WITH)',
        summary:
          'Las CTEs definen resultados temporales con nombre al inicio de tu consulta, reemplazando subconsultas anidadas difíciles de leer.',
        keyPoints: [
          'Se declaran con WITH nombre_cte AS (SELECT ...).',
          'Puedes encadenar múltiples CTEs separadas por coma: WITH cte1 AS (...), cte2 AS (...) SELECT ...',
          'Hacen que las consultas complejas se lean de arriba hacia abajo como pasos lógicos.',
        ],
        syntax: `WITH resumen AS (\n  SELECT region, SUM(monto) AS total\n  FROM ventas_mensuales\n  GROUP BY region\n)\nSELECT * FROM resumen WHERE total > 80000;`,
        examples: [
          {
            title: 'Total por vendedor usando CTE',
            sql: 'WITH totales AS (SELECT vendedor, SUM(monto) AS total_ventas FROM ventas_mensuales GROUP BY vendedor) SELECT * FROM totales ORDER BY total_ventas DESC;',
            explanation: 'Separa el cálculo agregado de la consulta final.',
          },
        ],
      },
      {
        id: 't5-window',
        title: 'Funciones de Ventana (Window Functions)',
        summary:
          'A diferencia de GROUP BY, las Window Functions calculan rankings, acumulados o comparaciones SIN colapsar las filas originales.',
        keyPoints: [
          'Sintaxis clave: FUNCION() OVER (PARTITION BY grupo ORDER BY orden).',
          'ROW_NUMBER(): numera 1, 2, 3... sin empates. RANK(): deja saltos tras empates. DENSE_RANK(): sin saltos.',
          'SUM(monto) OVER (PARTITION BY vendedor ORDER BY mes): suma acumulada (running total).',
          'LAG(col, 1) accede al valor de la fila anterior; LEAD(col, 1) a la fila siguiente.',
        ],
        syntax: `SELECT\n  vendedor,\n  mes,\n  monto,\n  SUM(monto) OVER (PARTITION BY vendedor ORDER BY mes) AS acumulado\nFROM ventas_mensuales;`,
        examples: [
          {
            title: 'Ranking de ventas por mes',
            sql: 'SELECT mes, vendedor, monto, RANK() OVER (PARTITION BY mes ORDER BY monto DESC) AS posicion FROM ventas_mensuales;',
            explanation: 'Asigna un ranking independiente dentro de cada mes sin perder ninguna fila.',
          },
          {
            title: 'Comparar con el mes anterior (LAG)',
            sql: 'SELECT vendedor, mes, monto, LAG(monto) OVER (PARTITION BY vendedor ORDER BY mes) AS mes_anterior FROM ventas_mensuales;',
            explanation: 'Trae el monto del mes previo para el mismo vendedor.',
          },
        ],
        proTip: 'No puedes filtrar una Window Function directamente en WHERE; envuélvela en una CTE y filtra en el SELECT externo.',
      },
    ],
  },

  {
    id: 'world-6',
    order: 6,
    name: 'Mundo 6: Manipulación y Diseño',
    subtitle: 'INSERT, UPDATE, DELETE y CREATE TABLE',
    difficulty: 'Experto',
    icon: '🏗️',
    accentColor: 'from-rose-500 to-red-600',
    description:
      'Pasa de solo leer datos a gestionar y modelar bases de datos reales: inserciones, actualizaciones seguras, borrados y creación de tablas con restricciones.',
    datasetId: 'ecommerce',
    theory: [
      {
        id: 't6-dml',
        title: 'DML: INSERT, UPDATE y DELETE',
        summary:
          'Los comandos de Manipulación de Datos (DML) modifican los registros almacenados en las tablas.',
        keyPoints: [
          'INSERT INTO tabla (col1, col2) VALUES (val1, val2) agrega nuevas filas.',
          'UPDATE tabla SET col = valor WHERE condicion modifica filas existentes.',
          'DELETE FROM tabla WHERE condicion elimina filas.',
        ],
        syntax: `UPDATE productos\nSET precio = precio * 1.10\nWHERE categoria = 'Audio';`,
        examples: [
          {
            title: 'Insertar un nuevo producto',
            sql: "INSERT INTO productos (id, nombre, categoria, precio, stock) VALUES (8, 'Hub USB-C', 'Periféricos', 45.00, 25);",
            explanation: 'Agrega una fila nueva especificando explícitamente cada columna.',
          },
        ],
        commonMistake: '¡NUNCA ejecutes UPDATE o DELETE sin cláusula WHERE a menos que realmente quieras modificar o borrar TODA la tabla!',
      },
      {
        id: 't6-ddl',
        title: 'DDL: CREATE TABLE y Restricciones',
        summary:
          'El Lenguaje de Definición de Datos (DDL) crea y estructura las tablas con reglas de integridad.',
        keyPoints: [
          'PRIMARY KEY identifica de forma única cada fila.',
          'NOT NULL impide valores vacíos; UNIQUE evita duplicados.',
          'CHECK (condicion) valida reglas de negocio directamente en la base de datos.',
        ],
        syntax: `CREATE TABLE cupones (\n  id INTEGER PRIMARY KEY,\n  codigo TEXT NOT NULL UNIQUE,\n  descuento INTEGER NOT NULL CHECK (descuento > 0 AND descuento <= 100)\n);`,
        examples: [
          {
            title: 'Crear tabla con restricciones e insertar datos',
            sql: "CREATE TABLE etiquetas (id INTEGER PRIMARY KEY, nombre TEXT NOT NULL UNIQUE);\nINSERT INTO etiquetas VALUES (1, 'Oferta');\nSELECT * FROM etiquetas;",
            explanation: 'Define el esquema y verifica la inserción.',
          },
        ],
      },
    ],
  },
];
