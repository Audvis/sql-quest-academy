import type { SchemaTable } from '../types/sql';

export interface DatasetDefinition {
  id: 'academy' | 'ecommerce' | 'analytics';
  name: string;
  description: string;
  seedSql: string;
  schema: SchemaTable[];
}

export const DATASETS: Record<DatasetDefinition['id'], DatasetDefinition> = {
  academy: {
    id: 'academy',
    name: 'Academia Galáctica de Datos',
    description: 'Base de datos escolar con estudiantes, cursos e inscripciones.',
    seedSql: `
      CREATE TABLE estudiantes (
        id INTEGER PRIMARY KEY,
        nombre TEXT NOT NULL,
        casa TEXT NOT NULL,
        nivel INTEGER NOT NULL,
        creditos INTEGER NOT NULL,
        activo INTEGER NOT NULL,
        fecha_ingreso TEXT NOT NULL
      );

      CREATE TABLE cursos (
        id INTEGER PRIMARY KEY,
        titulo TEXT NOT NULL,
        categoria TEXT NOT NULL,
        dificultad TEXT NOT NULL,
        duracion_horas INTEGER NOT NULL,
        precio REAL NOT NULL
      );

      CREATE TABLE inscripciones (
        id INTEGER PRIMARY KEY,
        estudiante_id INTEGER NOT NULL,
        curso_id INTEGER NOT NULL,
        calificacion REAL,
        completado INTEGER NOT NULL,
        FOREIGN KEY (estudiante_id) REFERENCES estudiantes(id),
        FOREIGN KEY (curso_id) REFERENCES cursos(id)
      );

      INSERT INTO estudiantes VALUES
        (1, 'Sofía Martínez', 'Orion', 3, 450, 1, '2024-01-15'),
        (2, 'Mateo Rojas', 'Nova', 1, 120, 1, '2024-09-02'),
        (3, 'Valentina Cruz', 'Orion', 5, 890, 1, '2023-03-10'),
        (4, 'Lucas Herrera', 'Vega', 2, 260, 0, '2024-02-20'),
        (5, 'Camila Navarro', 'Nova', 4, 620, 1, '2023-08-11'),
        (6, 'Diego Morales', 'Vega', 5, 950, 1, '2022-11-05'),
        (7, 'Elena Vargas', 'Orion', 2, 310, 1, '2024-05-19'),
        (8, 'Andrés Silva', 'Nova', 1, 80, 0, '2024-10-01'),
        (9, 'Lucía Mendoza', 'Vega', 4, 710, 1, '2023-06-25'),
        (10, 'Javier Ortega', 'Orion', 3, 500, 1, '2023-11-14');

      INSERT INTO cursos VALUES
        (101, 'SQL desde Cero', 'Datos', 'Básico', 12, 0.0),
        (102, 'Modelado Relacional', 'Datos', 'Intermedio', 18, 49.99),
        (103, 'Python para Ciencia de Datos', 'Programación', 'Intermedio', 25, 59.99),
        (104, 'Optimización de Consultas', 'Datos', 'Avanzado', 20, 89.99),
        (105, 'Visualización con Dashboards', 'Analítica', 'Básico', 10, 29.99),
        (106, 'Arquitectura de Data Warehouses', 'Datos', 'Avanzado', 30, 119.99),
        (107, 'Estadística Aplicada', 'Analítica', 'Intermedio', 16, 39.99);

      INSERT INTO inscripciones VALUES
        (1, 1, 101, 95.0, 1),
        (2, 1, 102, 88.5, 1),
        (3, 2, 101, 78.0, 1),
        (4, 3, 101, 100.0, 1),
        (5, 3, 104, 92.0, 1),
        (6, 3, 106, 94.5, 1),
        (7, 4, 101, 65.0, 0),
        (8, 5, 102, 91.0, 1),
        (9, 5, 103, 84.0, 1),
        (10, 6, 104, 98.0, 1),
        (11, 6, 106, 96.0, 1),
        (12, 7, 105, 82.0, 1),
        (13, 9, 103, 89.0, 1),
        (14, 9, 107, 93.0, 1),
        (15, 10, 102, NULL, 0);
    `,
    schema: [
      {
        name: 'estudiantes',
        description: 'Registro de aprendices de la academia',
        columns: [
          { name: 'id', type: 'INTEGER', pk: true },
          { name: 'nombre', type: 'TEXT', notNull: true },
          { name: 'casa', type: 'TEXT', notNull: true },
          { name: 'nivel', type: 'INTEGER', notNull: true },
          { name: 'creditos', type: 'INTEGER', notNull: true },
          { name: 'activo', type: 'INTEGER', notNull: true },
          { name: 'fecha_ingreso', type: 'TEXT', notNull: true },
        ],
      },
      {
        name: 'cursos',
        description: 'Catálogo de cursos disponibles',
        columns: [
          { name: 'id', type: 'INTEGER', pk: true },
          { name: 'titulo', type: 'TEXT', notNull: true },
          { name: 'categoria', type: 'TEXT', notNull: true },
          { name: 'dificultad', type: 'TEXT', notNull: true },
          { name: 'duracion_horas', type: 'INTEGER', notNull: true },
          { name: 'precio', type: 'REAL', notNull: true },
        ],
      },
      {
        name: 'inscripciones',
        description: 'Relación entre estudiantes y cursos tomados',
        columns: [
          { name: 'id', type: 'INTEGER', pk: true },
          { name: 'estudiante_id', type: 'INTEGER', fk: 'estudiantes.id' },
          { name: 'curso_id', type: 'INTEGER', fk: 'cursos.id' },
          { name: 'calificacion', type: 'REAL' },
          { name: 'completado', type: 'INTEGER', notNull: true },
        ],
      },
    ],
  },

  ecommerce: {
    id: 'ecommerce',
    name: 'Nebula Store (E-Commerce)',
    description: 'Tienda tecnológica con clientes, productos, pedidos, detalles y equipo.',
    seedSql: `
      CREATE TABLE clientes (
        id INTEGER PRIMARY KEY,
        nombre TEXT NOT NULL,
        ciudad TEXT NOT NULL,
        pais TEXT NOT NULL,
        tier TEXT NOT NULL,
        fecha_registro TEXT NOT NULL
      );

      CREATE TABLE productos (
        id INTEGER PRIMARY KEY,
        nombre TEXT NOT NULL,
        categoria TEXT NOT NULL,
        precio REAL NOT NULL,
        stock INTEGER NOT NULL
      );

      CREATE TABLE pedidos (
        id INTEGER PRIMARY KEY,
        cliente_id INTEGER NOT NULL,
        fecha TEXT NOT NULL,
        estado TEXT NOT NULL,
        total REAL NOT NULL,
        FOREIGN KEY (cliente_id) REFERENCES clientes(id)
      );

      CREATE TABLE detalle_pedidos (
        id INTEGER PRIMARY KEY,
        pedido_id INTEGER NOT NULL,
        producto_id INTEGER NOT NULL,
        cantidad INTEGER NOT NULL,
        precio_unitario REAL NOT NULL,
        FOREIGN KEY (pedido_id) REFERENCES pedidos(id),
        FOREIGN KEY (producto_id) REFERENCES productos(id)
      );

      CREATE TABLE empleados (
        id INTEGER PRIMARY KEY,
        nombre TEXT NOT NULL,
        puesto TEXT NOT NULL,
        departamento TEXT NOT NULL,
        salario REAL NOT NULL,
        jefe_id INTEGER,
        FOREIGN KEY (jefe_id) REFERENCES empleados(id)
      );

      INSERT INTO clientes VALUES
        (1, 'Ana Torres', 'Madrid', 'España', 'Gold', '2023-01-12'),
        (2, 'Carlos Ruiz', 'Ciudad de México', 'México', 'Silver', '2023-04-22'),
        (3, 'Laura Gómez', 'Bogotá', 'Colombia', 'Gold', '2023-06-15'),
        (4, 'Miguel Ángel Díaz', 'Buenos Aires', 'Argentina', 'Bronze', '2024-01-08'),
        (5, 'Paula Castro', 'Lima', 'Perú', 'Silver', '2024-02-19'),
        (6, 'Fernando Reyes', 'Santiago', 'Chile', 'Bronze', '2024-05-03'),
        (7, 'Isabel Romero', 'Barcelona', 'España', 'Gold', '2023-09-29');

      INSERT INTO productos VALUES
        (1, 'Teclado Mecánico RGB', 'Periféricos', 120.00, 35),
        (2, 'Monitor 4K 27"', 'Monitores', 450.00, 12),
        (3, 'Mouse Inalámbrico Pro', 'Periféricos', 75.00, 50),
        (4, 'Laptop Dev Pro 16"', 'Computadoras', 1800.00, 8),
        (5, 'Auriculares Noise Cancel', 'Audio', 240.00, 20),
        (6, 'Webcam HD 1080p', 'Periféricos', 65.00, 0),
        (7, 'SSD NVMe 2TB', 'Almacenamiento', 190.00, 28);

      INSERT INTO pedidos VALUES
        (1001, 1, '2024-08-01', 'Entregado', 570.00),
        (1002, 2, '2024-08-03', 'Entregado', 195.00),
        (1003, 1, '2024-08-10', 'Entregado', 1800.00),
        (1004, 3, '2024-08-12', 'Enviado', 690.00),
        (1005, 4, '2024-08-15', 'Cancelado', 75.00),
        (1006, 7, '2024-08-20', 'Entregado', 430.00),
        (1007, 3, '2024-08-25', 'Entregado', 315.00);

      INSERT INTO detalle_pedidos VALUES
        (1, 1001, 1, 1, 120.00),
        (2, 1001, 2, 1, 450.00),
        (3, 1002, 1, 1, 120.00),
        (4, 1002, 3, 1, 75.00),
        (5, 1003, 4, 1, 1800.00),
        (6, 1004, 2, 1, 450.00),
        (7, 1004, 5, 1, 240.00),
        (8, 1005, 3, 1, 75.00),
        (9, 1006, 5, 1, 240.00),
        (10, 1006, 7, 1, 190.00),
        (11, 1007, 1, 2, 120.00),
        (12, 1007, 3, 1, 75.00);

      INSERT INTO empleados VALUES
        (1, 'Marta Solís', 'CEO', 'Dirección', 9500.00, NULL),
        (2, 'Roberto Gil', 'CTO', 'Tecnología', 8200.00, 1),
        (3, 'Clara Méndez', 'VP Ventas', 'Comercial', 7800.00, 1),
        (4, 'Hugo Paredes', 'Lead Backend', 'Tecnología', 5600.00, 2),
        (5, 'Nadia León', 'Data Engineer', 'Tecnología', 5400.00, 2),
        (6, 'Sergio Blanco', 'Account Manager', 'Comercial', 4100.00, 3),
        (7, 'Daniela Paz', 'Analista SQL', 'Tecnología', 4300.00, 4);
    `,
    schema: [
      {
        name: 'clientes',
        description: 'Clientes registrados en Nebula Store',
        columns: [
          { name: 'id', type: 'INTEGER', pk: true },
          { name: 'nombre', type: 'TEXT', notNull: true },
          { name: 'ciudad', type: 'TEXT', notNull: true },
          { name: 'pais', type: 'TEXT', notNull: true },
          { name: 'tier', type: 'TEXT', notNull: true },
          { name: 'fecha_registro', type: 'TEXT', notNull: true },
        ],
      },
      {
        name: 'productos',
        description: 'Inventario de productos tecnológicos',
        columns: [
          { name: 'id', type: 'INTEGER', pk: true },
          { name: 'nombre', type: 'TEXT', notNull: true },
          { name: 'categoria', type: 'TEXT', notNull: true },
          { name: 'precio', type: 'REAL', notNull: true },
          { name: 'stock', type: 'INTEGER', notNull: true },
        ],
      },
      {
        name: 'pedidos',
        description: 'Órdenes de compra realizadas',
        columns: [
          { name: 'id', type: 'INTEGER', pk: true },
          { name: 'cliente_id', type: 'INTEGER', fk: 'clientes.id' },
          { name: 'fecha', type: 'TEXT', notNull: true },
          { name: 'estado', type: 'TEXT', notNull: true },
          { name: 'total', type: 'REAL', notNull: true },
        ],
      },
      {
        name: 'detalle_pedidos',
        description: 'Líneas de productos dentro de cada pedido',
        columns: [
          { name: 'id', type: 'INTEGER', pk: true },
          { name: 'pedido_id', type: 'INTEGER', fk: 'pedidos.id' },
          { name: 'producto_id', type: 'INTEGER', fk: 'productos.id' },
          { name: 'cantidad', type: 'INTEGER', notNull: true },
          { name: 'precio_unitario', type: 'REAL', notNull: true },
        ],
      },
      {
        name: 'empleados',
        description: 'Organigrama de empleados con jerarquía (jefe_id)',
        columns: [
          { name: 'id', type: 'INTEGER', pk: true },
          { name: 'nombre', type: 'TEXT', notNull: true },
          { name: 'puesto', type: 'TEXT', notNull: true },
          { name: 'departamento', type: 'TEXT', notNull: true },
          { name: 'salario', type: 'REAL', notNull: true },
          { name: 'jefe_id', type: 'INTEGER', fk: 'empleados.id' },
        ],
      },
    ],
  },

  analytics: {
    id: 'analytics',
    name: 'Pulse Analytics (Series Temporales)',
    description: 'Ventas mensuales por región/vendedor y métricas de suscripciones para SQL avanzado.',
    seedSql: `
      CREATE TABLE ventas_mensuales (
        id INTEGER PRIMARY KEY,
        region TEXT NOT NULL,
        vendedor TEXT NOT NULL,
        mes TEXT NOT NULL,
        monto REAL NOT NULL
      );

      CREATE TABLE suscripciones (
        id INTEGER PRIMARY KEY,
        usuario TEXT NOT NULL,
        plan TEXT NOT NULL,
        fecha_inicio TEXT NOT NULL,
        monto_mensual REAL NOT NULL,
        activa INTEGER NOT NULL
      );

      INSERT INTO ventas_mensuales VALUES
        (1, 'Norte', 'Elena', '2025-01', 12000),
        (2, 'Norte', 'Elena', '2025-02', 15000),
        (3, 'Norte', 'Elena', '2025-03', 14000),
        (4, 'Norte', 'Marco', '2025-01', 9000),
        (5, 'Norte', 'Marco', '2025-02', 11000),
        (6, 'Norte', 'Marco', '2025-03', 16000),
        (7, 'Sur', 'Lucía', '2025-01', 18000),
        (8, 'Sur', 'Lucía', '2025-02', 17500),
        (9, 'Sur', 'Lucía', '2025-03', 21000),
        (10, 'Sur', 'Tomás', '2025-01', 13000),
        (11, 'Sur', 'Tomás', '2025-02', 14500),
        (12, 'Sur', 'Tomás', '2025-03', 13500);

      INSERT INTO suscripciones VALUES
        (1, 'user_01', 'Pro', '2025-01-05', 29.0, 1),
        (2, 'user_02', 'Basic', '2025-01-10', 9.0, 1),
        (3, 'user_03', 'Enterprise', '2025-01-18', 99.0, 1),
        (4, 'user_04', 'Pro', '2025-02-02', 29.0, 0),
        (5, 'user_05', 'Enterprise', '2025-02-14', 99.0, 1),
        (6, 'user_06', 'Basic', '2025-02-20', 9.0, 1),
        (7, 'user_07', 'Pro', '2025-03-01', 29.0, 1),
        (8, 'user_08', 'Pro', '2025-03-11', 29.0, 1);
    `,
    schema: [
      {
        name: 'ventas_mensuales',
        description: 'Ingresos mensuales por región y vendedor',
        columns: [
          { name: 'id', type: 'INTEGER', pk: true },
          { name: 'region', type: 'TEXT', notNull: true },
          { name: 'vendedor', type: 'TEXT', notNull: true },
          { name: 'mes', type: 'TEXT', notNull: true },
          { name: 'monto', type: 'REAL', notNull: true },
        ],
      },
      {
        name: 'suscripciones',
        description: 'Historial de planes SaaS y facturación recurrente',
        columns: [
          { name: 'id', type: 'INTEGER', pk: true },
          { name: 'usuario', type: 'TEXT', notNull: true },
          { name: 'plan', type: 'TEXT', notNull: true },
          { name: 'fecha_inicio', type: 'TEXT', notNull: true },
          { name: 'monto_mensual', type: 'REAL', notNull: true },
          { name: 'activa', type: 'INTEGER', notNull: true },
        ],
      },
    ],
  },
};
