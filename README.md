# SQL Quest — Estudio Interactivo de SQL

Aplicación web interactiva y gamificada para aprender SQL de nivel **básico a avanzado**, con ejecución de consultas reales en el navegador mediante **SQLite WebAssembly (`sql.js`)**.

## Características

- **Aventura SQL (6 Mundos · 24 Misiones):** progresión guiada desde `SELECT`, `WHERE` y `GROUP BY` hasta `INNER/LEFT/SELF JOIN`, subconsultas, `EXISTS`, `UNION`, CTEs (`WITH`), Window Functions (`RANK()`, `SUM() OVER`, `LAG()`) y DML/DDL (`INSERT`, `UPDATE`, `CREATE TABLE`).
- **Guía de Teoría Interactiva:** puntos clave, sintaxis, *Pro Tips*, errores comunes y ejemplos ejecutables en vivo.
- **Reto Relámpago (Quiz):** preguntas teóricas y detección de errores SQL con explicación inmediata.
- **Laboratorio SQL Libre:** sandbox interactivo con 3 bases de datos relacionales (*Academia Galáctica*, *Nebula Store* y *Pulse Analytics*).
- **Gamificación:** XP, 7 rangos, estrellas (1–3) por misión, rachas y logros desbloqueables persistidos en `localStorage`.

## Desarrollo local

```bash
pnpm install
pnpm run dev
```

## Verificación

```bash
pnpm run build
pnpm run verify-missions
```
